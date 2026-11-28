import { env } from '../config/env.js';

export const isSmtpConfigured = () =>
  Boolean(
    env.SMTP_HOST &&
      env.SMTP_PORT &&
      env.SMTP_USER &&
      env.SMTP_PASSWORD &&
      env.SMTP_FROM_EMAIL
  );

/**
 * Email delivery adapter for transactional & recovery emails.
 * Never fakes delivery when SMTP credentials are absent and never logs secrets/tokens.
 */
export const sendPasswordResetEmail = async ({ to, name, resetUrl }) => {
  if (!isSmtpConfigured()) {
    return {
      delivered: false,
      configured: false,
      reason: 'SMTP_NOT_CONFIGURED',
    };
  }

  try {
    const nodemailer = await import('nodemailer');
    const port = Number(env.SMTP_PORT) || 587;
    const transporter = nodemailer.default.createTransport({
      host: env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASSWORD,
      },
    });

    await transporter.sendMail({
      from: env.SMTP_FROM_EMAIL,
      to,
      subject: 'La Primora - Password Reset Request',
      text: `Hello ${name || 'Valued Client'},\n\nUse the link below within 30 minutes to reset your La Primora password:\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`,
    });

    return {
      delivered: true,
      configured: true,
    };
  } catch (err) {
    return {
      delivered: false,
      configured: true,
      reason: err?.message || 'SMTP_DELIVERY_FAILED',
    };
  }
};
