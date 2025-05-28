import mongoose from "mongoose"
//test for push
const ResturantSchema = new mongoose.Schema (
    {
        email : {
            type : String ,
            required : true,
        },
        password : {
            type : String, 
            required : true,
        },
        name : {
            type : String , 
            required : true,
            unique : true
        },
        logo : {
            type : String,
            default : ""
        },
        info : {
            type : String,
            default : ""
        },
        open : {
            type : Boolean,
            default : true
        },
        time : {
            type : Date,
        },

    }
);
const Resturant = mongoose.models.Restaurant || mongoose.model("Restaurant" , ResturantSchema );
export default Resturant;