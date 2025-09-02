import connect from '@/utils/db';
import { rateLimit } from "@/lib/security/rateLimit";
// import Restaurant from '@/models/Restaurant';
import Subscription from "@/models/Subscription";
import { stripe } from '@/lib/stripe/client';
import { NextRequest, NextResponse } from "next/server";
import User from '@/models/User';

export async function POST(request: NextRequest) {
    try {
        if (!rateLimit(request, 5, 6000)) {
            return NextResponse.json({
                error: "Too many requests "
            }, {
                status: 429
            })
        }
        await connect();

        const { planType, email, RestaurantName } = await request.json();
        const subscription = await Subscription.findOne({ customer_email: email,planType:planType });
        const planPrices = {
            basic: 1999,
            premium: 4999,
            enterprise: 9999
        };

        const price = planPrices[planType as keyof typeof planPrices] || planPrices.basic;
        if (subscription) {
            if (subscription.price > price && subscription.status == 'active') {
                return NextResponse.json({
                    message: `You cannot do this now because your subscription is on a higher plan. Please wait ${Math.ceil((subscription.currentPeriodEnd.getTime() - Date.now()) / (1000 * 60 * 60 * 24))} dayes`
                }, { status: 500 });
            }
            console.log("find Subscription !");
        }

        const user = await User.findOne({ email: email });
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
        //const RestaurantName =  user.name;


        const paymentIntent = await stripe.paymentIntents.create({
            amount: price,
            currency: 'usd',
            metadata: {
                RestaurantName,
                planType,
                customer_email: email,
            },
            automatic_payment_methods: {
                enabled: true,
            }
        });
        console.log('payment created !')
        // const subscription = new Subscription({
        //     customer_email: paymentIntent.metadata.customer_email,
        //     restaurantId: '',
        //     planType,
        //     paymentIntentId: paymentIntent.id,
        //     status : 'inactive',
        //     currentPeriodStart: Date.now(),
        //     currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        //     price,
        //     currency: 'usd',
        //     features: getPlanFeatures(planType)
        // });

        // await subscription.save();
        // console.log('subscription created');

        // const restaurant = new Restaurant({
        //     name: RestaurantName,
        //     email: email,
        //     user : user._id,
        //     subscriptionId: subscription.id.toString(),
        //     isActive: false,
        //     metadata: {
        //         customer_email: paymentIntent.metadata.customer_email
        //     },
        // });

        // await restaurant.save();

        // console.log('restaurant created !');
        // subscription.restaurantId = restaurant._id.toString() ;
        // subscription.save();

        return NextResponse.json({
            success: true,
            paymentIntentId: paymentIntent.id,
            clientSecret: paymentIntent.client_secret,
            amount: paymentIntent.amount
        }, {
            status: 201
        })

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
    } catch (error) {
        console.log("Error in create Subscription", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json({
            success: false,
            error: errorMessage,
        }, {
            status: 500
        })
    }
}  