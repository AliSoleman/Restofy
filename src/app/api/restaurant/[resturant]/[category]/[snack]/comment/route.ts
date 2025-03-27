import { NextRequest, NextResponse } from "next/server";
import connect from "@/utils/db";
import Category from "@/models/Category";
import Restaurant from "@/models/Restaurant";
import User from "@/models/User";
import Snack from "@/models/Snack"
import CommentSnack from "@/models/CommentSnack";

interface RouteParams {
    restaurant : string,
    snack : string
}
//add new comment to snack page
export const POST = async (request: NextRequest, {params}: { params : RouteParams } ) => {
    const { restaurant: restname, snack: snackname } = params;
    try {
        await connect();

        const rest = await Restaurant.findOne({ name : restname });
        if (!rest) {
            return NextResponse.json(
                { message: "Invalid Restaurant name" },
                { status: 404 },
            );
        }

        const snack = await Snack.findOne({ name : snackname });
        if (!snack) {
            return NextResponse.json(
                { message: "Invalid Snack name" },
                { status: 404 },
            );
        }
        
        const createdAt = new Date();
        const { content, username } = await request.json();

        const user = await User.findOne({name : username});
        if ( !user ) {
            return NextResponse.json(
                { message: "Invalid Username" },
                { status: 400 },
            );
        }

        const comment = new CommentSnack({
            content,
            createdAt,
            user: user._id,
            restaurant : rest._id,
            snack : snack._id,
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

// Get all comments for this snack
export const GET = async (request: NextRequest, {params} : { params: RouteParams } ) => {
    const { restaurant: restname, snack: snackname } = params;
    
    try {
        await connect();
        
        const restaurant = await Restaurant.findOne({ name: restname });
        if (!restaurant) {
            return NextResponse.json(
                { message: "Invalid Restaurant name" },
                { status: 400 },
            );
        }

        const snack = await Snack.findOne({ name : snackname });
        if (!snack) {
            return NextResponse.json(
                { message: "Invalid Snack name" },
                { status: 400 },
            );
        }

        // Find all available comments and populate the user's name
        const comments = await CommentSnack.find({ restaurant: restaurant._id , snack : snack._id })
            .populate({
                path: 'user',
                select: 'name', // Only select the name field from User
                model: User
            })
            .sort({ createdAt: -1 }); // sort by newest first

        return NextResponse.json(
            { comments },
            { status: 200 }
        );
        
    } catch (error: any) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            { message: "Something went wrong", errorMessage },
            { status: 500 },
        );
    }
}