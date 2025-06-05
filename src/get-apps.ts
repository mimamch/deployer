import { existsSync, readFileSync } from "fs";
import { Application } from "./type";

export const getApps = async (): Promise<Application[]> => {
  if (!existsSync("./apps.json")) {
    return [];
  }
  const app = readFileSync("./apps.json");
  return JSON.parse(app.toString());
};
