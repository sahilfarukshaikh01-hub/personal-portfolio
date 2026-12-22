require('dotenv').config();

const express = require('express');
const nodemailer = require('nodemailer');

const app = express();
const port = Number(process.env.PORT) || 3000;
const recipient = process.env.MAIL_TO;
const required = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'MAIL_TO'];
const missing = required.filter((key) => !process.env[key]);

if (missing.length) {
  console.error(`Missing required environment variables: ${missing.join(', ')}`);
  process.exit(1);
}

app.disable('x-powered-by');
app.use(express.json({ limit: '20kb' }));
app.use(express.static(__dirname));

const smtpPort = Number(process.env.SMTP_PORT) || 587;
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: smtpPort,
  secure: smtpPort === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

app.post('/api/contact', async (req, res) => {
  const { name, email, subject, message } = req.body || {};
  const fields = [name, email, subject, message];

  if (fields.some((value) => typeof value !== 'string' || !value.trim())) {
    return res.status(400).json({ success: false, error: 'Please complete all fields.' });
  }

  const clean = {
    name: name.trim().slice(0, 120),
    email: email.trim().slice(0, 254),
    subject: subject.trim().slice(0, 200),
    message: message.trim().slice(0, 10000)
  };

  if (clean.name.length < 2 || clean.subject.length < 3 || clean.message.length < 10 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) {
    return res.status(400).json({ success: false, error: 'Please check your name, email, subject, and message.' });
  }

  try {
    await transporter.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to: recipient,
      replyTo: { name: clean.name, address: clean.email },
      subject: `Portfolio contact: ${clean.subject}`,
      text: `Name: ${clean.name}\nEmail: ${clean.email}\n\n${clean.message}`,
      html: `<h2>New portfolio message</h2><p><strong>Name:</strong> ${escapeHtml(clean.name)}</p><p><strong>Email:</strong> ${escapeHtml(clean.email)}</p><p><strong>Subject:</strong> ${escapeHtml(clean.subject)}</p><p>${escapeHtml(clean.message).replace(/\n/g, '<br>')}</p>`
    });
    return res.json({ success: true });
  } catch (error) {
    console.error('Contact email delivery failed:', error.message);
    return res.status(500).json({ success: false, error: 'Email delivery failed. Please try again later.' });
  }
});

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.listen(port, () => {
  console.log(`Portfolio server listening on http://localhost:${port}`);
});

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}
