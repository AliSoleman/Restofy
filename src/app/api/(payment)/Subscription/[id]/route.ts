import  Subscription  from '@/models/Subscription';
import connect from '@/utils/db';
import { NextRequest, NextResponse } from "next/server";
import Restaurant from '@/models/Restaurant';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        await connect();
        const subscription = await Subscription.findOne({ paymentIntentId : id });

        if (!subscription) {
            return NextResponse.json({
                success: false, error: "Subscription not found"
            },
                {
                    status: 404
                })
        }

        const restaurant = await Restaurant.findOne({ subscriptionId: id });
        return NextResponse.json({
            success: true,
            subscription: {
                id: subscription._id,
                planType: subscription.planType,
                status: subscription.status,
                currentPeriodEnd: subscription.currentPeriodEnd,
                price: subscription.price,
                currency: subscription.currency,
                features: subscription.features
            },
            restaurant: restaurant ? {
                id: restaurant._id,
                name: restaurant.name,
                isActive: restaurant.isActive
            } : null
        });
    } catch (error) {
        console.log("Error in fetching Subscription", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json({
            success: false,
            error: errorMessage,
        }, {
            status: 500
        })
    }
}