import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

// Default sender - update RESEND_FROM_EMAIL in production with your verified domain
const DEFAULT_FROM = process.env.RESEND_FROM_EMAIL || 'FreelancersBB <onboarding@resend.dev>';

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  if (!process.env.RESEND_API_KEY) {
    console.warn('RESEND_API_KEY is not set. Email not sent.');
    return;
  }

  try {
    const data = await resend.emails.send({
      from: DEFAULT_FROM,
      to,
      subject,
      html,
    });
    return data;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
}

