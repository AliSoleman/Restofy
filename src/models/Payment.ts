import mongoose, { Document, Schema } from 'mongoose';

export interface IPayment extends Document {
    paymentIntentId: string;
    amount: number;
    currency: string;
    status: 'requires_payment_method' | 'requires_confirmation' | 'requires_action' | 'processing' | 'requires_capture' | 'canceled' | 'succeeded';
    clientSecret?: string;
    metadata: {
        ipAddress: string;
        userAgent: string;
        key: string;
        email : string;     
    };
    createdAt: Date;
    updatedAt: Date;
}

const PaymentSchema: Schema = new Schema({
    paymentIntentId: {
        type: String,
        required: true,
        unique: true
    },

    // userId: {
    //     type: String,
    //     required: true
    // },
    // orderId: {
    //     type: String,
    //     required: true
    // },
    amount: {
        type: Number,
        required: true
    },
    currency: {
        type: String,
        default: 'usd'
    },
    status: {
        type: String,
        enum: ['requires_payment_method', 'requires_confirmation', 'requires_action', 'processing', 'requires_capture', 'canceled', 'succeeded'],
        default: 'requires_payment_method'
    },
    clientSecret: {
        type: String,
        required: false
    },
    metadata: {
        customer_email: {
            type: String,
            required: true,
            // unique: true,
            trim : true ,
            lowercase  : true , 
            match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
        },
        ipAddress: String,
        userAgent: String,
        additionalData: Schema.Types.Mixed
    }
}, {
    timestamps: true,
    toJSON: {
        transform: function (doc, ret) {
            delete ret.clientSecret;
            return ret;
        }
    }
});

// فهرسة للحصول على أداء أفضل
// PaymentSchema.index({ paymentIntentId: 1 });
PaymentSchema.index({ userId: 1 });
PaymentSchema.index({ status: 1 });
PaymentSchema.index({ createdAt: 1 });

// Create and export the model
const Payment = mongoose.models.Payment || mongoose.model<IPayment>('Payment', PaymentSchema);

export default Payment;