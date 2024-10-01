import { exec, spawn } from "child_process";
import { deployer, readLog } from "./deployer";
import { Hono } from "hono";
import { logger } from "hono/logger";
import { cors } from "hono/cors";
import { serve } from "@hono/node-server";
import { existsSync, write, writeFileSync } from "fs";
import { Resend } from "resend";
// import apps from "./apps.json";
import "dotenv/config";
import { sendDeployFailedEmail, sendDeploySuccessEmail } from "./notify";

const app = new Hono();

app.use(logger());
app.use(cors());

if (!existsSync("./apps.json")) {
  writeFileSync("./apps.json", "[]");
}

const deployerRunning = new Map<string, Date>();

app.get("/redeploy/:app_name", async (c) => {
  const apps = require("../apps.json") as {
    name: string;
    path: string;
    cmd: string[];
    notify: {
      email: string[];
    };
  }[];

  const app = apps.find((app) => app.name === c.req.param().app_name);
  if (!app) {
    return c.json(
      {
        message: "App not found",
      },
      404
    );
  }

  if (deployerRunning.has(app.name)) {
    return c.json(
      {
        message: `Deployer is already running for ${app.name}`,
      },
      400
    );
  }
  deployerRunning.set(app.name, new Date());

  const deployStart = new Date();

  deployer({
    appName: app.name,
    prompts: [`cd ${app.path}`, ...app.cmd],
  })
    .then((res) => {
      const deployEnd = new Date();
      const deployTime = Math.ceil(
        (deployEnd.getTime() - deployStart.getTime()) / 1000
      );
      sendDeploySuccessEmail({
        appName: app.name,
        deployTime,
        emails: app.notify.email,
      }).catch((err) => console.log(err));
    })
    .catch((err) => {
      const deployEnd = new Date();
      const deployTime = Math.ceil(
        (deployEnd.getTime() - deployStart.getTime()) / 1000
      );
      sendDeployFailedEmail({
        appName: app.name,
        deployTime,
        emails: app.notify.email,
        reason: readLog(app.name),
      }).catch((err) => console.log(err));
    })
    .finally(() => {
      deployerRunning.delete(app.name);
    });

  return c.json({
    message: "Deploy is in progress",
  });
});

serve(
  {
    fetch: app.fetch,
    port: 12345,
  },
  (info) => {
    console.log(
      `Server is running on port http://${info.address}:${info.port}`
    );
  }
);
