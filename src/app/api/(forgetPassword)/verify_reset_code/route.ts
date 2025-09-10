import  connect from "@/utils/db";
import User from '@/models/User';
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const { email, code } = await request.json();

  if (!email || !code) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  try {
    await connect();
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const now = new Date();
    const windowMs = 10 * 60 * 1000; // 10 min
    const maxAttempts = 3;

    //  check of windowsMs
    if (
      user.resetLastAttempt &&
      now.getTime() - user.resetLastAttempt.getTime() < windowMs
    ) {
      if (user.resetAttemptCount >= maxAttempts) {
        return NextResponse.json(
          { error: "Too many attempts. Please try again later." },
          { status: 429 }
        );
      }
    } else {
      // if the process is finished , the counter is zeroed
      user.resetAttemptCount = 0;
    }

    // Update attempt time and increase counter 
    user.resetLastAttempt = now;
    user.resetAttemptCount += 1;
    await user.save();

    
    if (
      user.resetCode !== code ||
      !user.resetCodeExpires ||
      user.resetCodeExpires < now
    ) {
      return NextResponse.json(
        { error: "Invalid or expired code" },
        { status: 400 }
      );
    }

  
     user.resetCode = undefined;
    // user.resetCodeExpires = undefined;
    user.resetAttemptCount = 0;
    user.resetLastAttempt = undefined;
    await user.save();

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
     const errorMessage =
      error instanceof Error ? error.message : "unknown error";
    return NextResponse.json(
      { Message : errorMessage },
      { status: 500 }
    );
  }
}
