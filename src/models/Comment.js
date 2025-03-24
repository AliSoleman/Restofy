import mongoose from "mongoose"

const CommentSchema = new mongoose.Schema(
    {
        content : {
            type : String,
            default : "",
        },
        time : {
            type : Date,
        },
        user : {
            type : mongoose.Schema.Types.ObjectId,
            ref : "User",
        },
        restaurant : {
            type : mongoose.Schema.Types.ObjectId,
            ref : "Restaurant",
        }
    }
);

const Comment = mongoose.models.Comment || mongoose.model ( "Comment" , CommentSchema );
export default Comment;