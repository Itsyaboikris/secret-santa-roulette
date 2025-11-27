import nodemailer from 'nodemailer';
import 'dotenv/config';

/**
 * Email transporter configuration
 * Configured using environment variables from .env file
 * Supports both production SMTP servers and MailHog for testing
 */
const smtpConfig = {
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
};

// Only add auth if credentials are provided (MailHog doesn't need auth)
if (process.env.SMTP_USER && process.env.SMTP_PASS) {
  smtpConfig.auth = {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  };
}

export const transporter = nodemailer.createTransport(smtpConfig);

