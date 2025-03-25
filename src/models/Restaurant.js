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
        },
        logo : {
            type : String,
        },
        info : {
            type : String,
        },
        open : {
            type : Boolean,
        },
        role : {
            type : String,
            default : "resturant",
        },
        time : {
            type : Date,
        },

    }
);
const Resturant = mongoose.models.Restaurant || mongoose.model("Restaurant" , ResturantSchema );
export default Resturant;