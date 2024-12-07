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
            type : Image,
        },
        resturant : {
            type : mongoose.Schema.Types.ObjectId , 
            ref : "Resturant",
        }
    }
);
const Category = mongoose.models.Category || mongoose.mode ( "Category" , CategorySchema );
export default Category;