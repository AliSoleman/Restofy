import { NextRequest, NextResponse } from "next/server";
import  connect from "@/utils/db";
import User from '@/models/User';
import bcrypt from 'bcryptjs' ;
import nodemailer from 'nodemailer';

export async function POST(req: NextRequest) {
  const { email, newPassword } = await req.json();
  if (!email || !newPassword)
    return NextResponse.json({ error: "Missing data" }, { status: 400 });

  await connect();
  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user  || user.resetCodeExpires! < new Date()) {
    return NextResponse.json({ error: "Invalid or expired code" }, { status: 400 });
  }
  const isSamePassword = await bcrypt.compare(newPassword, user.password);

if (isSamePassword){
    return NextResponse.json({message : "Please choose another password"},{status: 400 })
  }
  else{
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  user.password = hashedPassword;
  user.resetCode = undefined;
  user.resetCodeExpires = undefined;
  await user.save();
  }
  
  const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_SENDER,
          pass: process.env.EMAIL_PASSWORD,
        },
      });

  await transporter.sendMail({
  to: email,
  subject: "Password Successfully Reset",
  html: `<p>Hello ${user.name}, your password has been changed successfully.</p>`
});
  return NextResponse.json({ message: "Password reset successful" });
}
