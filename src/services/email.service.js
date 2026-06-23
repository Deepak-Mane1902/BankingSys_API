import dotenv from 'dotenv';
import nodemailer from 'nodemailer';

dotenv.config();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL_USER,
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"BankSystem_API" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html,
    });

    console.log('Message sent:', info.messageId);
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

export async function sendRegistrationEmail(userEmail, name) {
  const subject = "Welcome to Bank System";

  const text = `Hello ${name}.

Thank you for registering at Banking System.

Best regards,
The Banking System Team`;

  const html = `
    <p>Hello ${name}</p>
    <p>Thank you for registering at Banking System.</p>
    <p>Best regards,<br>The Banking System Team</p>
  `;

  await sendEmail(userEmail, subject, text, html);
}
export async function sendTransactionEmail(
  userEmail,
  name,
  amount,
  toAccount
) {
  const subject = "Transaction Successful";

  const text = `
Hello ${name},

Your transaction has been completed successfully.

Amount: ₹${amount}
Transferred To: ${toAccount}

Thank you for using Banking System.

Best regards,
The Banking System Team
  `;

  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6;">
      <h2 style="color: #28a745;">Transaction Successful</h2>

      <p>Hello <strong>${name}</strong>,</p>

      <p>Your transaction has been completed successfully.</p>

      <table style="border-collapse: collapse; margin: 15px 0;">
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd;"><strong>Amount</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">₹${amount}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd;"><strong>Transferred To</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${toAccount}</td>
        </tr>
      </table>

      <p>Thank you for using Banking System.</p>

      <p>
        Best regards,<br>
        <strong>The Banking System Team</strong>
      </p>
    </div>
  `;

  await sendEmail(userEmail, subject, text, html);
}
export default {
  sendRegistrationEmail,
  sendTransactionEmail
};