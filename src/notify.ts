import { Resend } from "resend";
import { env } from "./env";

export const sendDeploySuccessEmail = async (props: {
  emails: string[];
  appName: string;
  deployTime: number;
}) => {
  if (!props.emails || !props.emails.length) return;
  const resend = new Resend(env.RESEND_API_KEY);

  await resend.emails.send({
    from: env.RESEND_EMAIL_SENDER ?? "",
    subject: `✅ [${props.appName.toUpperCase()}] Your Application Was Deployed Successfully`,
    to: props.emails,
    text: `Your app ${props.appName} has been deployed successfully in ${props.deployTime} seconds`,
  });
};

export const sendDeployFailedEmail = async (props: {
  emails: string[];
  appName: string;
  deployTime: number;
  reason: string;
}) => {
  if (!props.emails || !props.emails.length) return;
  const resend = new Resend(env.RESEND_API_KEY);

  await resend.emails.send({
    from: env.RESEND_EMAIL_SENDER ?? "",
    subject: `❌ [${props.appName.toUpperCase()}] Your Application Failed To Deploy`,
    to: props.emails,
    text: `Your app ${props.appName} has failed to deploy in ${props.deployTime} seconds\n\nReason: \n${props.reason}`,
  });
};
