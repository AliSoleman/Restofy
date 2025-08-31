import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe/client';
import Payment from '@/models/Payment';
import connect from '@/utils/db';
import { Logger } from '@/lib/utils/logging';
import nodemailer from 'nodemailer';
export async function POST(request: NextRequest) {
    try {
        //ClientIP verification
        // const clientIP = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '';
        // if (!clientIP || !isValidStripeIP(clientIP)) {
        //     Logger.logPaymentEvent('webhook_unauthorized_ip', { clientIP });
        //     return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        // }

        const body = await request.text();
        const signature = request.headers.get('stripe-signature')!;


        const event = stripe.webhooks.constructEvent(
            body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET!
        );

        await connect();

        switch (event.type) {
            case 'payment_intent.succeeded': {
                const paymentIntent = event.data.object;

                await Payment.findOneAndUpdate(
                    { paymentIntentId: paymentIntent.id },
                    {
                        status: 'succeeded',
                        metadata: {
                            ...paymentIntent.metadata,
                            stripeEventId: event.id
                        }
                    },{new : true}
                );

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
                } catch (error) {
                    const errorMessage =
                        error instanceof Error ? error.message : "You have baid but we could not send an Email";
                    console.error("Stripe Error:", errorMessage);
                    return
                }
                Logger.logPaymentEvent('payment_succeeded', {
                    paymentIntentId: paymentIntent.id,
                    amount: paymentIntent.amount
                });
                break;
            }
            case 'payment_intent.payment_failed': {
                const failedIntent = event.data.object;

                await Payment.findOneAndUpdate(
                    { paymentIntentId: failedIntent.id },
                    {
                        status: 'requires_payment_method',
                        metadata: {
                            ...failedIntent.metadata,
                            error: failedIntent.last_payment_error,
                            stripeEventId: event.id
                        }
                    }
                );

                Logger.logPaymentEvent('payment_failed', {
                    paymentIntentId: failedIntent.id,
                    error: failedIntent.last_payment_error
                });
                break;
            }
            case 'payment_intent.canceled':{
                const canceledIntent = event.data.object;

                await Payment.findOneAndUpdate(
                    { paymentIntentId: canceledIntent.id },
                    {
                        status: 'canceled',
                        metadata: {
                            ...canceledIntent.metadata,
                            stripeEventId: event.id
                        }
                    }
                );

                Logger.logPaymentEvent('payment_canceled', {
                    paymentIntentId: canceledIntent.id
                });
                break;
            }
            default:
                Logger.logPaymentEvent('unhandled_webhook_event', {
                    type: event.type
                });
        }

        return NextResponse.json({ received: true });
    } catch (error) {
        Logger.error('Webhook processing failed', error);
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