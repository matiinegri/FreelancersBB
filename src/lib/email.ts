import nodemailer from 'nodemailer';

// Crear el transporter con configuración de Gmail
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER, // tu email: freelancersbb1@gmail.com
    pass: process.env.GMAIL_APP_PASSWORD, // la contraseña de aplicación de Gmail
  },
});

const DEFAULT_FROM = process.env.GMAIL_USER || 'freelancersbb1@gmail.com';

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
    console.warn('GMAIL_USER o GMAIL_APP_PASSWORD no están configurados. Email no enviado.');
    return;
  }

  try {
    const info = await transporter.sendMail({
      from: `FreelancersBB <${DEFAULT_FROM}>`,
      to,
      subject,
      html,
    });
    console.log('Email enviado exitosamente:', info.messageId);
    return info;
  } catch (error) {
    console.error('Error enviando email:', error);
    throw error;
  }
}
