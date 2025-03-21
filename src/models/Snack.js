/* eslint-disable */

import mongoose from "mongoose"

const ProductSchema = new mongoose.Schema(
    {
        category : {
            type : mongoose.Schema.Types.ObjectId,
            ref : "Category",
        },
        name : {
            type : String,
        },
        info : {
            type : String,
        }, 
        rate : {
            type : Number,
        },
        img : {
            type : String,
        },
        price : {
            type : Number,
        },
        isAvailable : {
            type : Boolean , 
            default : true,
        },
    }
);

const Snack = mongoose.models.Snack || mongoose.model( "Snack" , ProductSchema );
export default Snack;