import { NextRequest, NextResponse } from 'next/server';
import  connect from "@/utils/db";
import User from '@/models/User';
import nodemailer from 'nodemailer';

export async function POST(request: NextRequest) {
  const { email } = await request.json();

  if (!email) {
    return NextResponse.json({ Message: "Email is required." }, { status: 400 });
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expires = new Date(Date.now() + 10 * 60 * 1000);
  const now = new Date();

  try {
    await connect();
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return NextResponse.json({ Message: "This email is not registered." }, { status: 404 });
    }

//Check  code ordered time
    if (user.resetCodeSentAt) {
      const minutesSinceLastCode = (now.getTime() - user.resetCodeSentAt.getTime()) / 1000 / 60;
      if (minutesSinceLastCode < 3) {
        const waitMinutes = Math.ceil(3 - minutesSinceLastCode);
        return NextResponse.json(
          { message: `Please wait ${waitMinutes} minute(s) before requesting another code.` },
          { status: 429 }
        );
      }
    }

    
    user.resetCode = code;
    user.resetCodeExpires = expires;
    user.resetCodeSentAt = now;
    await user.save();

    //  Send Email 
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_SENDER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
    try{
    await transporter.sendMail({
      from: process.env.EMAIL_SENDER,
      to: email,
      subject: 'Password Reset Verification Code',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee;">
          <h2 style="color: #333;">Hi ${user.name || ""},</h2>
          <p>You requested to reset your password. Your verification code is:</p>
          <div style="font-size: 24px; font-weight: bold; color: #2d3748; background: #f7fafc; padding: 10px; border-radius: 8px; width: fit-content;">
            ${code}
          </div>
          <p style="margin-top: 20px;">This code will expire in <b>10 minutes</b>.</p>
          <p style="margin-top: 10px;">If you didn’t request a password reset, you can safely ignore this email.</p>
          <hr style="margin-top: 30px;" />
          <p style="font-size: 12px; color: #999;">Thanks,<br/>Your App Team</p>
        </div>
      `,
    });
  }catch(error){
    const errorMessage = error instanceof Error ? error.message : "We can not send email ";
    // console.error("Stripe Error:", errorMessage);
    return NextResponse.json({Message : errorMessage} ,{status : 500})
  }
    
    return NextResponse.json({ Message: 'Reset code sent successfully.' }, { status: 200 });

  } catch (error) {
     const errorMessage = error instanceof Error ? error.message : "unknown error";
    // console.error("Error:", error);
    return NextResponse.json({ Message : errorMessage }, { status: 500 });
  }
}
