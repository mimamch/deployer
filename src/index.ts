import { exec, spawn } from "child_process";
import { deployer } from "./deployer";
import { Hono } from "hono";
import { logger } from "hono/logger";
import { cors } from "hono/cors";
import { serve } from "@hono/node-server";
import apps from "./apps.json";

const main = async () => {
  try {
    // await deployer([
    //   "cd /Users/mymacbook/Documents/CODING/giant-ubl/apps/lms-server",
    //   "pnpm dev",
    // ]);
  } catch (error: any) {
    console.log("error:", error.message);
  }
};

const app = new Hono();

app.use(logger());
app.use(cors());

app.get("/redeploy/:app_name", async (c) => {
  const app = apps.find((app) => app.name === c.req.param().app_name);
  if (!app) {
    return c.json(
      {
        message: "App not found",
      },
      404
    );
  }

  try {
    await deployer({
      appName: app.name,
      prompts: [`cd ${app.path}`, ...app.cmd],
    });
  } catch (error: any) {
    return c.json(
      {
        message: error.message ?? "Unknown error",
      },
      400
    );
  }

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
