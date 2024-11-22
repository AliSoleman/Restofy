import mongoose from "mongoose"

const CommentSchema = new mongoose.Schema(
    {
        name : {
            type : String ,
        },
        content : {
            type : String,
            default : "",
        },
        time : {
            type : Date,
        },
        product : {
            type : mongoose.Schema.Types.ObjectId,
            ref : "Product",
        },
    }
);

const Comment = mongoose.models.Comment || mongoose.model ( "Comment" , CommentSchema );
export default Comment;