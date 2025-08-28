import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe/client';
import Payment from '@/models/Payment';
import connect from '@/utils/db';
import { Logger } from '@/lib/utils/logging';

//GET /api/payment-intent/[id]
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }>}
) {
    try {
        const {id} = await params ;
        await connect();
        const payment = await Payment.findOne({ paymentIntentId: id });

        if (!payment) {
            return NextResponse.json(
                { error: 'Payment not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            payment: {
                id: payment.paymentIntentId,
                amount: payment.amount,
                currency: payment.currency,
                status: payment.status,
                createdAt: payment.createdAt
            }
        });

    } catch (error) {
        Logger.error('Failed to retrieve payment intent', error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            { success: false, error: errorMessage },
            { status: 500 }
        );
    }
}

// DELETE /api/payment-intent/[id]
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params ;
    try {
        await connect();
        const payment = await Payment.findOne({ paymentIntentId: id });

        if (!payment) {
            return NextResponse.json(
                { error: 'Payment not found' },
                { status: 404 }
            );
        }

        if (!['requires_payment_method', 'requires_confirmation'].includes(payment.status)) {
            return NextResponse.json(
                { error: 'Cannot cancel payment in current status' },
                { status: 400 }
            );
        }

        await stripe.paymentIntents.cancel(id);
        payment.status = 'canceled';
        await payment.save();

        Logger.logPaymentEvent('payment_intent_canceled', {
            paymentIntentId: id
        });

        return NextResponse.json({
            success: true,
            message: 'Payment intent canceled successfully'
        });

    } catch (error) {
        Logger.error('Failed to cancel payment intent', error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            { success: false, error: errorMessage },
            { status: 500 }
        );
    }
}
