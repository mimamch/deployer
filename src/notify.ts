import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
export const sendDeploySuccessEmail = async (props: {
  emails: string[];
  appName: string;
  deployTime: number;
}) => {
  await resend.emails.send({
    from: process.env.RESEND_EMAIL_SENDER ?? "",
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
  await resend.emails.send({
    from: process.env.RESEND_EMAIL_SENDER ?? "",
    subject: `❌ [${props.appName.toUpperCase()}] Your Application Failed To Deploy`,
    to: props.emails,
    text: `Your app ${props.appName} has failed to deploy in ${props.deployTime} seconds\n\nReason: \n${props.reason}`,
  });
};
