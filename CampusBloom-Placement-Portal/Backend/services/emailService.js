import nodemailer from "nodemailer";

export const isEmailConfigured = () => Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);

const getTransporter = () => {
  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false, // true only for port 465
    family: 4, // force IPv4
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const buildOtpTemplate = ({ otp, action }) => `
  <div style="font-family: Poppins, Arial, sans-serif; background:#fff1f7; padding:32px;">
    <div style="max-width:460px; margin:auto; background:#ffffff; border-radius:24px; padding:32px; border:1px solid #fbcfe8;">
      <h1 style="margin:0; color:#db2777; font-size:26px;">CampusBloom 🌸</h1>
      <p style="color:#6b4a5e; font-size:15px; line-height:24px;">Use this one-time password to ${action}:</p>
      <p style="font-size:34px; letter-spacing:10px; font-weight:700; color:#831843; background:#fdf2f8; border-radius:16px; padding:16px; text-align:center; margin:24px 0;">${otp}</p>
      <p style="color:#9d7a8f; font-size:13px;">This code expires in 5 minutes. If you didn't ask for it, you can ignore this email.</p>
    </div>
  </div>
`;

/**
 * Sends the OTP by email.
 * While developing (EMAIL_USER / EMAIL_PASS not set) the OTP is printed in the terminal instead.
 * Returns "email" or "console" so the controller can tell the user where to look.
 */
export const sendOtpEmail = async ({ email, otp, purpose }) => {
  const action =
    purpose === "password-reset"
      ? "reset your CampusBloom password"
      : "verify your CampusBloom email address";

  if (!isEmailConfigured()) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Email service is not configured. Set EMAIL_USER and EMAIL_PASS.");
    }

    console.log(`\n💌 [DEV OTP] ${email} (${purpose}) → ${otp}\n`);
    return "console";
  }

  await getTransporter().sendMail({
    from: `CampusBloom Placement Portal <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `Your OTP to ${action}`,
    html: buildOtpTemplate({ otp, action }),
  });

  return "email";
};
