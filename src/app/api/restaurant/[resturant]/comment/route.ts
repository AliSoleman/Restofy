import { NextRequest, NextResponse } from "next/server";
import connect from "@/utils/db";
import Restaurant from "@/models/Restaurant";
import User from "@/models/User";
import CommentRestaurant from "@/models/CommentRestaurant";

//add new comment to restaurant page
export const POST = async (request: NextRequest) => {
    try {
        await connect();

        const { pathname } = new URL(request.url);
        const p = pathname.split("/");
        const encodedName = p[3];
        const restname = decodeURIComponent(encodedName);
        const rest = await Restaurant.findOne({ name: restname });
        if (!rest) {
            return NextResponse.json(
                { message: "Invalid Restaurant name", restname },
                { status: 400 },
            );
        }

        const createdAt = new Date();
        const { content, name } = await request.json();
        const user = await User.findOne({ name: name });
        if (!user) {
            return NextResponse.json(
                { message: "Invalid Username", name },
                { status: 400 },
            );
        }

        const comment = new CommentRestaurant({
            content,
            createdAt,
            user: user._id,
            restaurant: rest._id,
        });
        await comment.save();
        return NextResponse.json(
            { comment },
            { status: 200 },
        );
    } catch (error: unknown) {
        console.log("Error in fetching comments", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            { message: "Error in getting comments : ", errorMessage },
            { status: 500 },
        )
    }
}

// Get all comments for this restaurant
export const GET = async (request: NextRequest) => {
    try {
        await connect();
        const { pathname } = new URL(request.url);
        const p = pathname.split("/");
        const encodedName = p[3];
        const restname = decodeURIComponent(encodedName);

        const restaurant = await Restaurant.findOne({ name: restname });
        if (!restaurant) {
            return NextResponse.json(
                { message: "Invalid Restaurant name" },
                { status: 400 },
            );
        }

        // console.log(`Found restaurant ID: ${restaurant._id}`);

        // // Debug: Check if any comments exist in the entire collection
        const allCommentsCount = await CommentRestaurant.countDocuments({});
        console.log(`Total comments in database: ${allCommentsCount}`);

        // Debug: Find all comments without filtering
        const allComments = await CommentRestaurant.find({}).limit(5);
        // console.log("Sample of all comments:", allComments);

        // Find comments for this restaurant
        const comments = await CommentRestaurant.find({
            restaurant: restaurant._id
        })
            .populate('user', 'name')
            .lean();

        // console.log(`Found ${comments.length} comments for this restaurant`);
        // console.log("Comments details:", comments);

        return NextResponse.json(
            { comments },
            { status: 200 }
        );


    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            { message: "Error fetching comments", error: errorMessage },
            { status: 500 },
        );
    }
};