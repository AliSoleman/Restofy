import { NextRequest , NextResponse } from "next/server";
import connect from "@/utils/db";
import Resturant from "@/models/Restaurant";
import Chef from "@/models/Chef"

// Get all chefs for this restaurant
export const GET = async (req : NextRequest) => {
    try {
      await connect();
      const {pathname} = new URL(req.url);
      const p = pathname.split("/");
      const encodedName = p[3];
      const resName = decodeURIComponent(encodedName);
      console.log(resName);
      const res = await Resturant.findOne({name : resName});
      if ( !res ) {
        return NextResponse.json(
            {message : `Invalid Restaurant Name ${resName}`},
            {status : 400},
        );
      }
      const chefs = await Chef.find({restaurant : res._id});
      if ( !chefs ) {
        return NextResponse.json(
            {message : "Nothing to show"},
            {status : 200},
        );
      }
      return NextResponse.json(
        {message : "Chefs " , chefs },
        {status : 200},
      );
    } catch ( error ) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            {message : "Something went wrong " , errorMessage },
            {status : 500},
        )
    }
}

// add chef for this restaurant
export const POST = async (req : NextRequest) => {
    try {
      await connect();
      const {pathname} = new URL(req.url);
      const p = pathname.split("/");
      const encodedName = p[3];
      const resName = decodeURIComponent(encodedName);
      const res = await Resturant.findOne({name : resName});
      if ( !res ) {
        return NextResponse.json(
            {message : `Invalid Restaurant Name : ${resName}` , },
            {status : 400},
        );
      }
      
      const {name , bio , image} = await req.json();
      if ( !name ) {
        return NextResponse.json(
            {message : "Name is required"},
            {status : 400},
        );
      }
      const existingChef = await Chef.findOne({})
      const chef = new Chef({
        name ,
        bio ,
        image,
        restaurant : res._id
      });
      await chef.save();
      
      return NextResponse.json(
        {message : "Chef created successfully " , chef },
        {status : 200},
      );

    } catch ( error ) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            {message : "Something went wrong " , errorMessage },
            {status : 500},
        )
    }
}

// delete a specific chef for this restaurant
export const DELETE = async (req : NextRequest) => {
    try {
      await connect();
      const {pathname} = new URL(req.url);
      const p = pathname.split("/");
      const encodedName = p[3];
      const resName = decodeURIComponent(encodedName);
      const res = await Resturant.findOne({name : resName});
      if ( !res ) {
        return NextResponse.json(
            {message : "Invalid Restaurant Name"},
            {status : 400},
        );
      }
      
      const {name} = await req.json();
      if ( !name ) {
        return NextResponse.json(
            {message : "Name is required"},
            {status : 400},
        );
      }
      const chef = await Chef.findOneAndDelete ( {name : name , restaurant : res._id});
      
      return NextResponse.json(
        {message : "Chef created successfully " , chef },
        {status : 200},
      );
      
    } catch ( error ) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            {message : "Something went wrong " , errorMessage },
            {status : 500},
        )
    }
}
