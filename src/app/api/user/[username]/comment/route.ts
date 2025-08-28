import { NextRequest, NextResponse } from "next/server";
import connect from "@/utils/db";
import User from "@/models/User";
import CommentHome from "@/models/CommentHome";
//add new comment to homepage
export const POST = async (request: NextRequest) => {
    try {
        
        await connect();
        
        const { pathname } = new URL(request.url);
        const parts = pathname.split('/');
        const encodedUsername = parts[3];
        const decodedUsername = decodeURIComponent(encodedUsername);
        
        const user = await User.findOne({ name: decodedUsername });
        
        if (!user) {
            return NextResponse.json(
                { 
                    message: "User is not exist",
                    receivedEncoded: encodedUsername,
                    receivedDecoded: decodedUsername,
                    searchedInDB: decodedUsername
                },
                { status: 404 }
            );
        }


        const createdAt = new Date();
        const { content } = await request.json();
        const isAvailable = true;
        
        const comment = new CommentHome({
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
    } catch (error: unknown) {
        console.log("Error in fetching comments", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            { message: "Error in getting comments : ", errorMessage },
            { status: 500 },
        )
    }
}