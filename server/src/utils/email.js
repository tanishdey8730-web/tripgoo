import nodemailer from 'nodemailer';

async function createTransport(env) {
  const hasSmtp =
    env.SMTP_HOST &&
    env.SMTP_PORT &&
    env.SMTP_USER &&
    env.SMTP_PASS;

  if (hasSmtp) {
    return nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: Number(env.SMTP_PORT),
      secure: Number(env.SMTP_PORT) === 465,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    });
  }

  // Dev-friendly: Ethereal.
  const testAcc = await nodemailer.createTestAccount();
  return nodemailer.createTransport({
    host: testAcc.smtp.host,
    port: testAcc.smtp.port,
    secure: testAcc.smtp.secure,
    auth: { user: testAcc.user, pass: testAcc.pass },
  });
}

export async function sendMail({ to, subject, html, text }, env) {
  const transporter = await createTransport(env);
  const info = await transporter.sendMail({
    from: env.MAIL_FROM || 'TripGo <no-reply@tripgo.local>',
    to,
    subject,
    text,
    html,
  });

  const preview = nodemailer.getTestMessageUrl(info);
  return { messageId: info.messageId, previewUrl: preview || null };
}

