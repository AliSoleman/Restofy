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
        isAvailable : {
            type : Boolean,
            default : true,
        }
    }
);

const Comment = mongoose.models.Comment || mongoose.model ( "Comment" , CommentSchema );
export default Comment;