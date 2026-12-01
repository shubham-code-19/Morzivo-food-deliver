import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  port: 465,
  secure: true, 
  auth: {
    user: process.env.EMAIL,
    pass: process.env.PASS,
  },
});

export const sendOtpMail=async (to,otp)=>{
 const info = await transporter.sendMail({
    from: process.env.EMAIL, 
    to,
    subject: "Reset your password", 
    html: `<p>Your OTP for password reset is <b.It>${otp}</b.It expire in 5 minutes></p>`, // HTML body
  });
}