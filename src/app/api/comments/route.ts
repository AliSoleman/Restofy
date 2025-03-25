import { NextRequest, NextResponse } from "next/server";
import connect from "@/utils/db";
import Category from "@/models/Category";
import Restaurant from "@/models/Restaurant";
import User from "@/models/User";
import Comment from "@/models/Comment";
import Order from "@/models/Order"

export const GET = async ( request : NextRequest ) => {
   try {
      await connect();
      
      // Find all available comments and populate the user's name
      const comments = await Comment.find({ isAvailable: true })
         .populate({
            path: 'user',
            select: 'name', // Only select the name field from User
            model: 'User'
         })
         .sort({ createdAt: -1 }); // Optional: sort by newest first

      return NextResponse.json(
         { comments },
         { status: 200 }
      );
      
   } catch( error : any ) {
      const errorMessage = error instanceof Error ? error.message : "Unkown error";
      return NextResponse.json(
        {message : "Something went wrong" , errorMessage },
        {status : 500},
      );
   }
}