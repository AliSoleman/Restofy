import { model, models, Document, Schema } from 'mongoose';

export interface ISubscription extends Document {
    paymentIntentId: string;
    customer_email: string;
    restaurantId: string;
    planType: 'basic' | 'premium' | 'enterprise';
    status: 'active' | 'inactive' | 'canceled' | 'expired';
    currentPeriodStart: Date;
    currentPeriodEnd: Date;
    price: number;
    currency: string;
    features: {
        productsLimit: number;
        customDomain: boolean;
        analytics: boolean;
        support: string;
    };
    createdAt: Date;
    updatedAt: Date;
}

const SubscriptionSchema = new Schema<ISubscription>({
    customer_email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email'],
    },
    paymentIntentId: {
        type: String,
        required: true,
    },
    restaurantId: {
        type: String,
        //required: true,
    },
    planType: {
        type: String,
        enum: ['basic', 'premium', 'enterprise'],
        default: 'basic',
    },
    status: {
        type: String,
        enum: ['active', 'inactive', 'canceled', 'expired'],
        default: 'inactive',
    },
    currentPeriodStart: {
        type: Date,
        default: Date.now,
    },
    currentPeriodEnd: {
        type: Date,
        required: true,
    },
    price: {
        type: Number,
        default: 10,
    },
    currency: {
        type: String,
        default: 'usd',
    },
    features: {
        productsLimit: {
            type: Number,
            default: 10,
        },
        customDomain: {
            type: Boolean,
            default: false,
        },
        analytics: {
            type: Boolean,
            default: false,
        },
        support: {
            type: String,
            default: 'basic',
        },
    },
}, { timestamps: true });

const Subscription = models.Subscription || model<ISubscription>('Subscription', SubscriptionSchema);
export default Subscription;
    