import mongoose from "mongoose"
const CommentSchema = new mongoose.Schema(
    {
        content : {
            type : String,
            default : "",
        },
        createdAt : {
            type : Date,
        },
        user : {
            type : mongoose.Schema.Types.ObjectId,
            ref : "User",
            
        },
        restaurant : {
            type : mongoose.Schema.Types.ObjectId,
            ref : "Restaurant",
        },
    }
);

const CommentRestaurant = mongoose.models.CommentRestaurant || mongoose.model ( "CommentRestaurant" , CommentSchema );
export default CommentRestaurant;