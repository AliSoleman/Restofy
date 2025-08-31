import mongoose from "mongoose"

const ProductSchema = new mongoose.Schema(
    {
        restaurant : {
            type : mongoose.Schema.Types.ObjectId,
            ref : "Restaurant",
        },
        type : {
            type: String,
            enum: ["largeMeals", "fastFood", "Sweets", "Drinks"],
            required: true,
        },
        name : {
            type : String,
        },
        info : {
            type : String,
        }, 
        img : {
            type : String,
        },
        price : {
            type : Number,
        },
        discount : {
            type : Number,
            default : 0,
        },
        numberOfUser : {
            type : Number , 
            default : 0,
        },
        rate : {
            type : Number ,
            default : 0
        },
        isAvailable : {
            type : Boolean , 
            default : true,
        },
        popular : {
            type : Boolean , 
            default : false,
        },
        specialOrder : {
            type : Boolean,
            default : false
        },
        
    }
);

const Snack = mongoose.models.Snack || mongoose.model( "Snack" , ProductSchema );
export default Snack;