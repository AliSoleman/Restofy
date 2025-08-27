import { z } from 'zod';
import Payment from '@/models/Payment';
import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe/client';
import { validateRequest, createPaymentIntentSchema } from '@/lib/security/validation';
import { rateLimit } from '@/lib/security/rateLimit';
import connect from '@/utils/db';
import { Logger } from '@/lib/utils/logging';

export async function POST(request: NextRequest) {
    try {
        
        if (!rateLimit(request, 5, 60000)) {
            return NextResponse.json(
                { error: 'Too many requests' },
                { status: 429 }
            );
        }

        await connect();

        //check Data
        const { amount, currency, email, metadata }  = await validateRequest(
            request,
            createPaymentIntentSchema
        );
        if (amount == 0){
            return NextResponse.json({
                Message : 'amount is invalid '
            } , 
        {status : 404})
        }
        //create payment-intent
        const paymentIntent = await stripe.paymentIntents.create({
            amount,
            currency : 'usd',
            metadata: {
                ip: request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '',
                userAgent: request.headers.get('user-agent') || '',
                ...metadata,
                customer_email : email! ,
            },
            automatic_payment_methods: {
                enabled: true,
            },
            capture_method: 'automatic',
        });

        // save payment-intent in DB 
        const payment = new Payment ({
            paymentIntentId: paymentIntent.id,
            amount,
            currency,
            status: paymentIntent.status,
            clientSecret: paymentIntent.client_secret,
            metadata: {
                customer_email :email,
                ipAddress: request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '',
                userAgent: request.headers.get('user-agent') || '',
                additionalData: metadata
            }
        });

        await payment.save();

        Logger.logPaymentEvent('payment_intent_created', {
            paymentIntentId: paymentIntent.id,
            amount,
            currency
        });

        // return data for client 
        return NextResponse.json({
            success: true,
            paymentIntentId: paymentIntent.id,
            clientSecret: paymentIntent.client_secret,
            email,
            amount: paymentIntent.amount,
            currency: paymentIntent.currency,
            status: paymentIntent.status
        }, {
            status: 201,
            headers: {
                'Cache-Control': 'no-store',
                'CDN-Cache-Control': 'no-store'
            }
        });

    } catch (error) {
        Logger.error('Failed to create payment intent', error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            {
                success: false,
                error: errorMessage || 'Internal server error'
            },
            { status: error instanceof z.ZodError ? 400 : 500 }
        );
    }
}


export async function GET() {
    return NextResponse.json(
        { error: 'Method not allowed' },
        { status: 405 }
    );
}