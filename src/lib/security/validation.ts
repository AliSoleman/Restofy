import { NextRequest } from 'next/server';
import { z } from 'zod';

//Validatin of creating a PaymentIntent
export const createPaymentIntentSchema = z.object({
    amount: z.number().min(50).max(9999999), // Minimum 0.50 USD
    currency: z.string().length(3).default('usd'),
    email : z.string().default('example@gmail.com'),
    metadata: z.record(z.string(), z.any()).optional()
});

export const validateRequest = async <T>(request: NextRequest, schema: z.ZodSchema<T>): Promise<T> => {
    try {
        const body = await request.json();
        return schema.parse(body);
    } catch (error) {
        if (error instanceof z.ZodError) {
            const errorMessages = error.issues.map(issue => 
                `${issue.path.join('.')}: ${issue.message}`
            );
            throw new Error(`Validation error: ${errorMessages.join(', ')}`);
        }
        throw new Error('Invalid request data');
    }
};

//Check Ip Address for Stripe Webhook
export const isValidStripeIP = (ip: string) => {
    const stripeIPs = [
        //Ip for Stripe
        '54.187.174.169', '54.187.205.235', '54.187.216.72',
        '54.241.31.99', '54.241.31.102', '54.241.34.107'
    ];

    return stripeIPs.includes(ip);
};