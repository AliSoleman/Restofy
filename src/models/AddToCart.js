import mongoose from "mongoose"
const AddToCartSchema = new mongoose.Schema (
    {
        user : {
            type : mongoose.Schema.Types.ObjectId , 
            ref : "User",
        },
        restaurant : {
            type : mongoose.Schema.Types.ObjectId , 
            ref : "Restaurant",
        },
        snack : {
            type : mongoose.Schema.Types.ObjectId , 
            ref : "Snack",
        },
        count : {
            type : Number , 
            default : 0,
        }
    }
);
const AddToCart = mongoose.models.AddToCart || mongoose.model ( "AddToCart" , AddToCartSchema );
export default AddToCart;