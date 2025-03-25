import mongoose from "mongoose"

const OrderSchema = new mongoose.Schema (
    {
        user : {
            type : mongoose.Schema.Types.ObjectId,
            ref : "User",
        },
        resturant : {
            type : mongoose.Schema.Types.ObjectId,
            ref : "Resturant",
        },
        amount : {
            type : Number,
            required : true,
        },
        snacks: {
            type: [String], // Array of snack names
        },
         
    },  
    { timestamps: true },
);

const Order = mongoose.models.Order || mongoose.model ( "Order" , OrderSchema );
export default Order;