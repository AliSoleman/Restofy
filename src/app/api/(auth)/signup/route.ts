import User from "@/models/User"
import bcrypt from "bcryptjs"
import { NextRequest, NextResponse } from "next/server"
import connect from "@/utils/db"

export const POST = async ( req : NextRequest ) => {
    try {
       
       await connect();
       
       const {email , password , name } = await req.json();
       if ( !email || !password || !name ) {
         return NextResponse.json(
            {message : "Email , Username , and Password are required"},
            {status : 400},
         );
       }

       const existEmail = await User.findOne({email : email});
       if ( existEmail ) {
          return NextResponse.json(
            {message : "Email already exist"},
            {status : 400},
          );
       }

       const existName = await User.findOne({name : name});
       if ( existName ) {
         return NextResponse.json(
            {message : "Username already exist"},
            {status : 400},
         );
       }

       const salt = await bcrypt.genSalt(10);
       const hashPassword = await bcrypt.hash(password , salt);

       const user = new User (
        {
            email , 
            name , 
            password : hashPassword,
            role : "User",
        }
       );
       await user.save();
       
       return NextResponse.json(
        {message : "User created successfully"},
        {status : 201},
       );

    } catch ( error ) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            {message : "Something went wrong " , error: errorMessage },
            {status : 500},
        );
    }
}