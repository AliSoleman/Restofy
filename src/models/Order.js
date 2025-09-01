import mongoose from "mongoose"

const OrderSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
        resturant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Resturant",
        },
        amount: {
            type: Number,
            require: true
        },
        snacks: [{
            snack: String,
            id: mongoose.Schema.Types.ObjectId,
            img: String,
            rate: Number,
            clients: Number,
            price: Number,
            discount: Number,
            count: Number,
            PriceItem: Number
        }]

    },
    { timestamps: true },
);

const Order = mongoose.models.Order || mongoose.model("Order", OrderSchema);
export default Order;


