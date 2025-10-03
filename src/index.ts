import { deployer, readLog } from "./deployer";
import { Hono } from "hono";
import { logger } from "hono/logger";
import { cors } from "hono/cors";
import { serve } from "@hono/node-server";
import { existsSync, write, writeFileSync } from "fs";
import { sendDeployFailedEmail, sendDeploySuccessEmail } from "./notify";
import mainRouter from "./app/route";
import { Application } from "./type";
import { getApps } from "./get-apps";
import { basicAuth } from "hono/basic-auth";
import { env, shouldEnableBasicAuth } from "./env";

const app = new Hono();

app.use(logger());
app.use(cors());

if (shouldEnableBasicAuth(env)) {
  app.use(
    basicAuth({
      username: env.BASIC_AUTH_USERNAME,
      password: env.BASIC_AUTH_PASSWORD,
    })
  );
}

if (!existsSync("./apps.json")) {
  writeFileSync("./apps.json", "[]");
}

const deployerRunning = new Map<string, Date>();

app.route("/", mainRouter);

app.post("/redeploy", async (c) => {
  const apps = (await getApps()) as Application[];

  const body = await c.req.formData();

  const app = apps.find((app) => app.name === body.get("app"));
  if (!app) {
    return c.text("App not found", 404);
  }

  if (deployerRunning.has(app.name)) {
    return c.text(`Deployer is already running for ${app.name}`, 400);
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

  return c.text(`Deploying ${app.name}`);
});

serve(
  {
    fetch: app.fetch,
    port: Number(env.PORT),
  },
  (info) => {
    console.log(
      `Server is running on port http://${info.address}:${info.port}`
    );
  }
);
