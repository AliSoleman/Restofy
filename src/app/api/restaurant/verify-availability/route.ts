// app/api/restaurant/check-availability/route.ts
import { NextRequest, NextResponse } from 'next/server';
import connect from '@/utils/db';
import Restaurant from '@/models/Restaurant';
import Subscription from '@/models/Subscription';
import nodemailer from 'nodemailer';

export async function POST(req: NextRequest) {
  try {
    await connect();

    const { restaurantName, userId } = await req.json();
    console.log("Verify availability")

    if (!restaurantName) {
      return NextResponse.json(
        { message: 'Restaurant name is required' },
        { status: 400 }
      );
    }

    const restaurant = await Restaurant.findOne({ name: restaurantName })
    if (!restaurant) {
      return NextResponse.json({
        exists: false,
        isActive: false,
        isOwner: false
      });
    }

    // Check subscription status
    const subscription = await Subscription.findOne({
      _id: restaurant.subscriptionId
    });
    // console.log(subscription);
    const currentTime = new Date();
    const isSubscriptionActive = subscription &&
      subscription.status === 'active' &&
      subscription.currentPeriodEnd > currentTime;
    if (subscription.status === 'active' && subscription.currentPeriodEnd <= currentTime) {
      await Subscription.findOneAndUpdate(
        { _id: restaurant.subscriptionId },
        { status: "expired" }
      );

      // Send Payment Reminder Email
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_SENDER,
          pass: process.env.EMAIL_PASSWORD,
        },
      });

      try {
        await transporter.sendMail({
          from: process.env.EMAIL_SENDER,
          to: restaurant.email,
          subject: 'Your Subscription Has Expired – Action Required',
          html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee;">
          <h2 style="color: #333;">Hi ${restaurant.name || "Restaurant"},</h2>
          <p>We wanted to let you know that your subscription has <strong>expired</strong> as of <b>${new Date(subscription.currentPeriodEnd).toLocaleDateString()}</b>.</p>
          <p>To continue receiving orders and using our services, please renew your subscription as soon as possible.</p>
          <div style="margin: 20px 0; padding: 15px; background: #fff3cd; border: 1px solid #ffeeba; border-radius: 5px;">
            <strong>Next Steps:</strong>
            <ul style="margin-top: 10px;">
              <li>Log in to your dashboard</li>
              <li>Go to the "Subscription" section</li>
              <li>Choose a plan and complete your payment</li>
            </ul>
          </div>
          <p>If you have any questions or need assistance, feel free to reach out to our support team.</p>
          <hr style="margin-top: 30px;" />
          <p style="font-size: 12px; color: #999;">Thanks,<br/>Your App Team</p>
        </div>
      `,
        });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "We cannot send the email.";
        return NextResponse.json({ Message: errorMessage }, { status: 500 });
      }
    }


    const isOwner = restaurant.user._id.toString() === userId;

    return NextResponse.json({
      exists: true,
      isActive: isSubscriptionActive,
      isOwner: isOwner,
      restaurantId: restaurant._id.toString()
    });

  } catch (error) {
    console.error('Availability check error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}