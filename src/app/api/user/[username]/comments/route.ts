import { NextRequest, NextResponse } from "next/server";
import connect from "@/utils/db";
import Category from "@/models/Category";
import Restaurant from "@/models/Restaurant";
import User from "@/models/User";
import Comment from "@/models/Comment";
import Order from "@/models/Order"

// retreive all comments for this user
export const GET = async (request: NextRequest, context: { promise: any }) => {
    const username = context.promise.username;
    try {
        await connect();
        const user = await User.findOne({ name: username });
        if (!user) {
            return NextResponse.json(
                { message: "Invalid username" },
                { status: 400 },
            );
        }
        const comments = await Comment.find({ user: user._id });
        if (comments.length == 0) {
            return NextResponse.json(
                { message: "Nothing to show" },
                { status: 200 },
            );
        }
        return NextResponse.json(
            { message: "Comments retrieved successfully", comments },
            { status: 200 },
        )
    } catch (error: any) {
        console.log("Error in fetching comments", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            { message: "Error in getting comments : ", errorMessage },
            { status: 500 },
        )
    }
}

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

        const { time, content, rest_name } = await request.json();
        const restaurant = await Restaurant.findOne({ name: rest_name });
        if (!restaurant) {
            return NextResponse.json(
                { message: "Invalid Restaurant" },
                { status: 400 },
            );
        }

        const comment = new Comment({
            content,
            time,
            restaurant: restaurant._id,
            user: user._id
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