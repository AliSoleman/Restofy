import { NextRequest, NextResponse } from "next/server";
import connect from "@/utils/db";
import Category from "@/models/Category";
import Restaurant from "@/models/Restaurant";
import User from "@/models/User";
import Comment from "@/models/Comment";
import Order from "@/models/Order"

//add new comment to a specific restaurant
export const POST = async (request: NextRequest, context: { promise: any }) => {
    const username = context.promise.username;
    try {
        await connect();
        const user = await User.findOne({ name: username });
        if (!user) {
            return NextResponse.json(
                { message: "Invalid User name" },
                { status: 400 },
            );
        }
        const createdAt = new Date();
        const { content, rest_name } = await request.json();
        const isAvailable = true;
        
        const comment = new Comment({
            content,
            createdAt,
            user: user._id,
            isAvailable,
        });
        await comment.save();
        return NextResponse.json(
            { message: "Comment added successfully" },
            { status: 200 },
        );
    } catch (error: any) {
        console.log("Error in fetching comments", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            { message: "Error in getting comments : ", errorMessage },
            { status: 500 },
        )
    }
}