const nodemailer = require('nodemailer');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return response(405, { success: false, error: 'Method not allowed.' });
  }

  let fields;
  try {
    fields = JSON.parse(event.body || '{}');
  } catch {
    return response(400, { success: false, error: 'Invalid request body.' });
  }

  const { name, email, subject, message } = fields;
  if ([name, email, subject, message].some((value) => typeof value !== 'string' || !value.trim())) {
    return response(400, { success: false, error: 'Please complete all fields.' });
  }

  const clean = {
    name: name.trim().slice(0, 120),
    email: email.trim().slice(0, 254),
    subject: subject.trim().slice(0, 200),
    message: message.trim().slice(0, 10000)
  };
  if (clean.name.length < 2 || clean.subject.length < 3 || clean.message.length < 10 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) {
    return response(400, { success: false, error: 'Please check your name, email, subject, and message.' });
  }

  const { SMTP_HOST, SMTP_USER, SMTP_PASS, MAIL_TO } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !MAIL_TO) {
    console.error('Contact function is missing one or more required SMTP environment variables.');
    return response(500, { success: false, error: 'Email service is not configured yet.' });
  }

  const smtpPort = Number(process.env.SMTP_PORT) || 587;
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS }
  });

  try {
    await transporter.sendMail({
      from: process.env.MAIL_FROM || SMTP_USER,
      to: MAIL_TO,
      replyTo: { name: clean.name, address: clean.email },
      subject: `Portfolio contact: ${clean.subject}`,
      text: `Name: ${clean.name}\nEmail: ${clean.email}\n\n${clean.message}`,
      html: `<h2>New portfolio message</h2><p><strong>Name:</strong> ${escapeHtml(clean.name)}</p><p><strong>Email:</strong> ${escapeHtml(clean.email)}</p><p><strong>Subject:</strong> ${escapeHtml(clean.subject)}</p><p>${escapeHtml(clean.message).replace(/\n/g, '<br>')}</p>`
    });
    return response(200, { success: true });
  } catch (error) {
    console.error('Contact email delivery failed:', error.message);
    return response(500, { success: false, error: 'Email delivery failed. Please try again later.' });
  }
};

function response(statusCode, body) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  };
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}
