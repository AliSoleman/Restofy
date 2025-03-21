import mongoose from "mongoose"
const CategorySchema = new mongoose.Schema (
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
        }
    }
);
const Category = mongoose.models.Category || mongoose.model ( "Category" , CategorySchema );
export default Category;