const nodemailer = require('nodemailer');

let transporterPromise;

const getTransporter = () => {
  if (!process.env.SMTP_HOST) return null;
  if (!transporterPromise) {
    transporterPromise = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: String(process.env.SMTP_SECURE).toLowerCase() === 'true',
      auth:
        process.env.SMTP_USER && process.env.SMTP_PASS
          ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
          : undefined,
    });
  }
  return transporterPromise;
};

const sendSms = async (phone, message) => {
  const provider = process.env.SMS_PROVIDER || 'stub';
  if (provider === 'stub' || !process.env.ESMS_API_KEY) {
    console.log(`[sms:${provider}] ${phone} | ${message}`);
    return { ok: true, channel: 'stub' };
  }
  // Gắn ESMS thật khi có API key (placeholder)
  console.log(`[sms:esms] ${phone} | ${message}`);
  return { ok: true, channel: 'esms' };
};

const sendEmail = async ({ to, subject, text }) => {
  const tx = getTransporter();
  if (!tx) {
    console.log(`[email:stub] ${to} | ${subject} | ${text}`);
    return { ok: true, channel: 'stub' };
  }
  await tx.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
  });
  return { ok: true, channel: 'smtp' };
};

module.exports = {
  sendSms,
  sendEmail,
};
