const env = require('../config/env');

async function sendPasswordResetEmail({ email, token }) {
  if (!env.BREVO_API_KEY || !env.BREVO_SENDER_EMAIL) {
    throw new Error('Brevo email is not configured');
  }
  const resetUrl = new URL(`/reset-password?token=${encodeURIComponent(token)}`, env.CLIENT_BASE_URL).toString();
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'api-key': env.BREVO_API_KEY,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      sender: { email: env.BREVO_SENDER_EMAIL, name: env.BREVO_SENDER_NAME },
      to: [{ email }],
      subject: 'Reset your CrewUp password',
      textContent: `Use this link to reset your CrewUp password. The link expires in 15 minutes: ${resetUrl}`,
      htmlContent: `<p>Use the link below to reset your CrewUp password. It expires in 15 minutes.</p><p><a href="${resetUrl}">Reset your password</a></p>`,
    }),
  });
  console.log('Brevo password reset email response:', await response.text());
  if (!response.ok) {
    throw new Error(`Brevo password reset email failed with status ${response.status}`);
  }
}

module.exports = { sendPasswordResetEmail };
