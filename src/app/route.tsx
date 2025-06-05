import { Hono } from "hono";
import type { FC } from "hono/jsx";
import { jsxRenderer } from "hono/jsx-renderer";
import IndexPage from "./pages";
import { getApps } from "../get-apps";

const mainRouter = new Hono();

mainRouter.get("/", async (c) => {
  const apps = await getApps();
  return c.render(<IndexPage apps={apps} />);
});

export default mainRouter;
