import mongoose from "mongoose"

const OrderSchema = new mongoose.Schema (
    {
        user : {
            type : mongoose.Schema.Types.ObjectId,
            ref : "User",
        },
        food : {
            type : String,
        },
        resturant : {
            type : mongoose.Schema.Types.ObjectId,
            ref : "Resturant",
        },
    },
    { timestamps: true },
);

const Order = mongoose.models.Order || mongoose.model ( "Order" , OrderSchema );
export default Order;