import { NextRequest, NextResponse } from "next/server";
import stripe from "@/lib/stripe";
import connect from "@/utils/db";
import Stripe from "stripe";
import PaymentInfo from "@/models/PaymentInfo";
import nodemailer from "nodemailer";
import User from '@/models/User'
import Resturant from "@/models/Restaurant";


export const config = {
    api: {
        bodyParser: false,
    },
};

export async function POST(request: NextRequest) {
    const buf = await request.arrayBuffer();
    const rawBody = Buffer.from(buf);
    const sig = request.headers.get("stripe-signature")!;

    let event: Stripe.Event;

    try {
        event = await stripe.webhooks.constructEvent(
            rawBody,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET!
        );
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "unknown error";
        console.error("❌ webhook Error:", errorMessage);
        return new Response(`Webhook Error: ${errorMessage}`, { status: 400 });
    }

    if (
        ["payment_intent.succeeded", "payment_intent.payment_failed"].includes(
            event.type
        )
    ) {
        await connect();
    }
    const paymentIntent = event.data.object as Stripe.PaymentIntent;
    switch (event.type) {
        case "payment_intent.succeeded": {
            await handlePaymentSuccess(paymentIntent);

            //for send Email (Payment confirmation) ;
            const customerEmail = paymentIntent.metadata.email || "client@example.com";

            const Transporter = nodemailer.createTransport({
                service: "gmail",
                auth: {
                    user: process.env.EMAIL_SENDER,
                    pass: process.env.EMAIL_PASSWORD
                }
            })
            try {
                await Transporter.sendMail({
                    from: process.env.EMAIL_SENDER,
                    to: customerEmail,
                    subject: "Payment Confirmation",
                    html: `
                        <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6;">
                        <h2 style="color: #4CAF50;">Payment Confirmation</h2>
                        <p>Dear Customer,</p>
                        <p>We're pleased to confirm that your payment of 
                            <strong>${paymentIntent.amount} ${paymentIntent.currency.toUpperCase()}</strong> 
                            has been successfully processed.
                        </p>
                        <p>Thank you for your trust in <strong>Restofy</strong>!</p>
                        <p>If you have any questions or need assistance, feel free to reply to this email.</p>
                        <br/>
                        <p>Best regards,</p>
                        <p><strong>The Restofy Team</strong></p>
                        </div>
                    `
                })

                console.log("Email Sended !");

            } catch (error) {
                const errorMessage =
                    error instanceof Error ? error.message : "You have baid but we could not send an Email";
                console.error("Stripe Error:", errorMessage);
                return
            }

            break;
        }
        case "payment_intent.created":
            console.log("payment_intent created");
            break;
        case "charge.updated":
            console.log("charge updated");
            break;
        case "charge.succeeded":
            console.log("charge succeeded");
            break;
        case "payment_intent.payment_failed":
            await handlePaymentFailed(event.data.object as Stripe.PaymentIntent);
            break;

        default:
            console.log(`🔔 Received unexpected event type: ${event.type}`);
    }

    return new NextResponse("Webhook handled", { status: 200 });
}

async function handlePaymentSuccess(paymentIntent: Stripe.PaymentIntent) {
    try {
        const payment = new PaymentInfo({
            paymentIntent: paymentIntent.id,
            amount: paymentIntent.amount,
            currency: paymentIntent.currency,
            status: "paid",
            userId: paymentIntent.metadata.userId,
            receipt_email: paymentIntent.receipt_email,
            customerEmail: paymentIntent.metadata.email,
            region: paymentIntent.metadata.region,
        });
        await payment.save();
        console.log("✅ Payment saved successfully:", paymentIntent.id);
 
        const cur_user = await User.findById(
            paymentIntent.metadata.userId
        );
        const res = new Resturant({
            email: cur_user.email,
            password: cur_user.password,
            name: cur_user.name,
            user: cur_user._id

        });
        await res.save();


        return NextResponse.json({ payment: paymentIntent.id });
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "unknown error";
        console.error("❌ Failed to save payment:", errorMessage);
        return NextResponse.json(errorMessage);
    }
}

async function handlePaymentFailed(paymentIntent: Stripe.PaymentIntent) {
    console.log("❌ Payment failed:", paymentIntent.id);
    return NextResponse.json(`❌ Payment failed:, ${paymentIntent.id}`);
}
