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
        snack : {
            type : mongoose.Schema.Types.ObjectId,
            ref : "Snack",
        }
    }
);

const CommentSnack = mongoose.models.CommentSnack || mongoose.model ( "CommentSnack" , CommentSchema );
export default CommentSnack;