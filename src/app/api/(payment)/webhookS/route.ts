import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe/client';
import Subscription from '@/models/Subscription';
import Restaurant from '@/models/Restaurant';
import connect from '@/utils/db';
import nodemailer from 'nodemailer';
import User from '@/models/User';
import Stripe from 'stripe';

export async function POST(request: NextRequest) {
    function getPlanFeatures(planType: string) {
        const plans = {
            basic: {
                productsLimit: 25,
                customDomain: false,
                analytics: false,
                support: 'basic'
            },
            premium: {
                productsLimit: 50,
                customDomain: true,
                analytics: true,
                support: 'priority'
            },
            enterprise: {
                productsLimit: 9999,
                customDomain: true,
                analytics: true,
                support: '24/7'
            }
        }
        return plans[planType as keyof typeof plans] || plans.basic;
    }
    try {
        await connect();

        const body = await request.text();
        const signature = request.headers.get('stripe-signature')!;

        const event = stripe.webhooks.constructEvent(
            body,
            signature,
            process.env.STRIPE_WEBHOOKS_SECRET!
        );
        console.log(event.type);
        switch (event.type) {
            case 'payment_intent.succeeded': {

                const paymentIntent = event.data.object as Stripe.PaymentIntent;
                const customer_email = paymentIntent.metadata.customer_email;
                const planType = paymentIntent.metadata.subscriptionType;
                const planPrices = {
                    basic: 1999,
                    premium: 4999,
                    enterprise: 9999
                };
                const price = planPrices[planType as keyof typeof planPrices] || planPrices.basic;

                const find_subscription = await Subscription.findOne({ customer_email });

                if (find_subscription) {
                    if ((find_subscription.price > price || find_subscription.price < price) && find_subscription.status == 'active') {
                        console.log('error in create Subscription');
                        return NextResponse.json({
                            message: `You cannot do this now because your subscription is on a higher plan. Please wait ${Math.ceil((find_subscription.currentPeriodEnd.getTime() - Date.now()) / (1000 * 60 * 60 * 24))} dayes`
                        }, { status: 502 });
                    }
                    if (find_subscription.status == 'inactive') {
                        try {
                            find_subscription.status = 'active';
                            find_subscription.currentPeriodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
                            find_subscription.price = paymentIntent.amount;
                            find_subscription.planType = planType;
                            find_subscription.features = getPlanFeatures(planType);
                            await find_subscription.save();
                            console.log('update Subscription ! ');
                        } catch (error) {
                            const MessageError = error instanceof Error ? error.message : "Unknown error";
                            return NextResponse.json({
                                error: MessageError
                            }, {
                                status: 501
                            })
                        }
                    }
                    if (find_subscription.status == 'active' && find_subscription.planType == planType) {
                        find_subscription.currentPeriodEnd = new Date(find_subscription.currentPeriodEnd.getTime() + 30 * 24 * 60 * 60 * 1000);
                        await find_subscription.save();
                        console.log(`we are extending the currentPeriodEnd to ${find_subscription.currentPeriodEnd}`);
                    }

                    await Restaurant.findOneAndUpdate({
                        "metadata.customer_email": customer_email
                    },
                        {
                            isActive: true
                        }
                        , {
                            new: true
                        });
                    console.log('update Restaurant !');
                }

                else {
                    const user = await User.findOne({ email: customer_email.toLowerCase() });
                    if (!user) {
                        return NextResponse.json(
                            {
                                success: false,
                                error: "User is not found !"
                            }, {
                            status: 400
                        }
                        )
                    }
                    const RestaurantName = user.name;
                    const planPrices = {
                        basic: 1999,
                        premium: 4999,
                        enterprise: 9999
                    };

                    const price = planPrices[planType as keyof typeof planPrices] || planPrices.basic;
                    const subscription = new Subscription({
                        customer_email: paymentIntent.metadata.customer_email,
                        restaurantId: '',
                        planType,
                        paymentIntentId: paymentIntent.id,
                        status: 'active',
                        currentPeriodStart: Date.now(),
                        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                        price,
                        currency: 'usd',
                        features: getPlanFeatures(planType)
                    });

                    await subscription.save();
                    console.log('subscription created');

                    const restaurant = new Restaurant({
                        name: RestaurantName.toLowerCase().replace(/\s+/g, '-'),
                        email: paymentIntent.metadata.customer_email,
                        user: user._id,
                        subscriptionId: subscription.id.toString(),
                        isActive: true,
                        metadata: {
                            customer_email: paymentIntent.metadata.customer_email
                        },
                    });

                    await restaurant.save();

                    console.log('restaurant created !');
                    subscription.restaurantId = restaurant._id.toString();
                    subscription.save();

                    if (!subscription) {
                        console.error('Subscription not found for metadata', customer_email);
                        return NextResponse.json({ error: 'Subscription not found' }, { status: 404 });
                    }

                    const x = await User.findOneAndUpdate({ email: customer_email.toLowerCase() }, { role: "Restaurant" }, { new: true });
                    await x.save();

                    // function getPlanFeatures(planType: string) {
                    //     const plans = {
                    //         basic: {
                    //             productsLimit: 25,
                    //             customDomain: false,
                    //             analytics: false,
                    //             support: 'basic'
                    //         },
                    //         premium: {
                    //             productsLimit: 50,
                    //             customDomain: true,
                    //             analytics: true,
                    //             support: 'priority'
                    //         },
                    //         enterprise: {
                    //             productsLimit: 9999,
                    //             customDomain: true,
                    //             analytics: true,
                    //             support: '24/7'
                    //         }
                    //     }
                    //     return plans[planType as keyof typeof plans] || plans.basic;
                    // }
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
                const existing_subscription = await Subscription.findOne({ customer_email });
                // console.log(existing_subscription);
                if (existing_subscription?.status == 'active') {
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
                } else {
                    console.log("subscription status is inactive");
                }

                console.log('Subscription activated for payment intent:', paymentIntent.id);
                break;
            }

            case 'payment_intent.payment_failed': {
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