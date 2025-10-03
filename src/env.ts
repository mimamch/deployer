import "dotenv/config";

export const env = {
  PORT: process.env.PORT || "12345",

  // resend config
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  RESEND_EMAIL_SENDER: process.env.RESEND_EMAIL_SENDER,

  // basic auth config
  BASIC_AUTH_USERNAME: process.env.BASIC_AUTH_USERNAME || null,
  BASIC_AUTH_PASSWORD: process.env.BASIC_AUTH_PASSWORD || null,
};

type Env = typeof env;

type EnvWithBasicAuth = Env & {
  BASIC_AUTH_USERNAME: string;
  BASIC_AUTH_PASSWORD: string;
};

export const shouldEnableBasicAuth = (env: Env): env is EnvWithBasicAuth => {
  return !!env.BASIC_AUTH_USERNAME && !!env.BASIC_AUTH_PASSWORD;
};
