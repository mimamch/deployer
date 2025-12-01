import { exec, spawn } from "child_process";
import { existsSync, readFileSync, writeFileSync } from "fs";

export const readLog = (appName: string) => {
  const logPath = `./logs/${appName}.log`;
  if (existsSync(logPath)) {
    return readFileSync(logPath, "utf-8");
  }
  return "";
};

const clearLog = (appName: string) => {
  const logPath = `./logs/${appName}.log`;
  if (existsSync(logPath)) {
    writeFileSync(logPath, "");
  }
};

const createLogger = (appName: string) => {
  const logPath = `./logs/${appName}.log`;
  return (...message: string[]) => {
    // write log in log file
    let log = "";
    if (existsSync(logPath)) {
      log = readLog(appName);
    }
    writeFileSync(logPath, `${log}${message.join("\n")}`);
  };
};

export const deployer = async (props: {
  appName: string;
  prompts: string[];
}) => {
  clearLog(props.appName);
  const logger = createLogger(props.appName);
  await spawner(props.prompts.join(" && "), logger);
};

const spawner = async (
  prompt: string,
  logger: (msg: string) => void
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const child = spawn(prompt, { shell: true });

    const timeout = setTimeout(
      () => {
        exit(`because 15 minutes time exceeded`);
      },
      1000 * 60 * 15 // 15 minutes
    );

    const exit = (reason: string) => {
      child.kill();
      clearTimeout(timeout);
      logger(`Process killed ${reason}`);
      return reject(new Error(`Process killed ${reason}`));
    };

    child.stdout.on("data", (data) => {
      console.log(`stdout: ${data}`);
      logger(`Process killed ${data}`);
    });

    child.stderr.on("data", (data) => {
      logger(String(data));
      //   exit(String(data));
    });

    child.on("close", (code) => {
      child.kill();
      clearTimeout(timeout);
      if (code === 0) return resolve(`child process exited with code ${code}`);
      return exit(`Failed with code ${code}`);
    });
  });
};

const execute = async (prompt: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    exec(prompt, (err, stdout, stderr) => {
      if (err) return reject(err);
      return resolve(stdout.trim());
    });
  });
};
