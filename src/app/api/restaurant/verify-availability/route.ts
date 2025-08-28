// app/api/restaurant/check-availability/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import connect from '@/utils/db';
import Restaurant from '@/models/Restaurant';
import Subscription from '@/models/Subscription';

export async function POST(req: NextRequest) {
  try {
    await connect();
    
    const { restaurantName , userId} = await req.json();

    if (!restaurantName) {
      return NextResponse.json(
        { message: 'Restaurant name is required' },
        { status: 400 }
      );
    }

    // Check if restaurant exists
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
      customer_email: restaurant.email 
    });
    const currentTime = new Date();
    const isSubscriptionActive = subscription && 
                                subscription.status === 'active' && 
                                subscription.currentPeriodEnd > currentTime;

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