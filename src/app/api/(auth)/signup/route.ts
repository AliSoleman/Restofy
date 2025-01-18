/* eslint-disable */

import User from '@/models/User';
import connect from '@/utils/db';
import bcrypt from 'bcryptjs'
import { NextResponse } from 'next/server';

export const POST = async ( request : any ) => {
    const {email , password , name } = await request.json();
    await connect();
    const exist = await User.findOne({email});
    if ( exist ) {
        return new NextResponse ( "Email is already exist " , { status : 400 } );
    }
    const hashPassword = await bcrypt.hash(password , 5);
    const newUser = new User ({
        email ,
        password : hashPassword,
        name,
    });
    try {
       await newUser.save ();
       return new NextResponse ( "user is signed up" , {status : 200});
    }
    catch ( err : any ) {
       console.log("something went wrong")
       return new NextResponse ( err , {status : 500 }) ;
    }
}