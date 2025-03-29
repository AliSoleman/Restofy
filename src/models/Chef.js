import mongoose from "mongoose"
const ChefSchema = new mongoose.Schema (
    {
        name : {
            type : String,
            required : true,
        },
        info : {
            type : String ,
        },
        image : {
           type : String,
        },
        restaurant : {
            type : mongoose.Schema.Types.ObjectId , 
            ref : "Restaurant",
        },
    }
);
const Chef = mongoose.models.Chef || mongoose.model ( "Chef" , CategorySchema );
export default Chef;