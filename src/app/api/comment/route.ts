import { NextResponse } from "next/server";
import connect from "@/utils/db";
import CommentHome from "@/models/CommentHome";

export const GET = async () => {
   try {
      await connect();
      // Find all available comments and populate the user's name
      const comments = await CommentHome.find({ isAvailable: true })
         .populate({
            path: 'user',
            select: 'name', // Only select the name field from User
            model: 'User'
         })
         .sort({ createdAt: -1 }); // sort by newest first

      return NextResponse.json(
         { comments },
         { status: 200 }
      );
      
   } catch( error : unknown ) {
      const errorMessage = error instanceof Error ? error.message : "Unkown error";
      return NextResponse.json(
        {message : "Something went wrong" , errorMessage },
        {status : 500},
      );
   }
}