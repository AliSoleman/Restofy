import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe/client';
import Subscription from '@/models/Subscription';
import Restaurant from '@/models/Restaurant';
import connect from '@/utils/db';
import nodemailer from 'nodemailer';
import User from '@/models/User';
export async function POST(request: NextRequest) {
    try {
        await connect();

        const body = await request.text();
        const signature = request.headers.get('stripe-signature')!;

        const event = stripe.webhooks.constructEvent(
            body,
            signature,
            process.env.STRIPE_WEBHOOKS_SECRET!
        );

        switch (event.type) {
            case 'payment_intent.succeeded':{
                const paymentIntent = event.data.object;


                await Subscription.findOneAndUpdate(
                    { paymentIntentId: paymentIntent.id },
                    {
                        status: 'active',
                        currentPeriodStart: new Date(),
                        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                    }
                );

                const subscription = await Subscription.findOne({ paymentIntentId: paymentIntent.id });
                if (subscription) {
                    await Restaurant.findOneAndUpdate(
                        { subscriptionId: subscription._id.toString() },
                        { isActive: true }
                    );
                    await User.findOneAndUpdate(
                        { subscriptionId: subscription._id.toString() },
                        { role: "Restaurant" }
                    )
                }

                //for send Email (Payment confirmation) ;
                const customerEmail = paymentIntent.metadata.customer_email || "client@example.com";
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
                    } catch(error) {
                        const errorMessage =
                            error instanceof Error ? error.message : "You have baid but we could not send an Email";
                        console.error("Stripe Error:", errorMessage);
                        return
                    }

                console.log('Subscription activated for payment intent:', paymentIntent.id);
                    break;
                }
                    case 'payment_intent.payment_failed':{
                    const failedIntent = event.data.object;
                    await Subscription.findOneAndUpdate(
                        { paymentIntentId: failedIntent.id },
                        { status: 'inactive' }
                    );
                    break;
                }
                    default:
                        console.log(`Unhandled event type: ${event.type}`);
                }

        return NextResponse.json({ received: true });
        } catch (error) {
            console.error('Webhook error:', error);
            const errorMessage = error instanceof Error ? error.message : "Unknown error";
            return NextResponse.json(
                { error: `Webhook Error: ${errorMessage}` },
                { status: 400 }
            );
        }
    }

export const config = {
        api: {
            bodyParser: false,
        },
    };