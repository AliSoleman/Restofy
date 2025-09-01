import connect from "@/utils/db";
import Restaurant from "@/models/Restaurant";
import { NextRequest, NextResponse } from "next/server";
export const POST = async (request: NextRequest) => {
    try {
        await connect();
        const { pathname } = new URL(request.url);
        const p = pathname.split("/");
        const encodedName = p[3];
        const resName = decodeURIComponent(encodedName);
        console.log(resName)
        const { name, logo, info, open , title , subtitle } = await request.json();
        const res = await Restaurant.findOne({ name: resName });
        if (!res) {
            return NextResponse.json(
                { message: "Invalid Restaurant name" },
                { status: 404 },
            )
        }
        const newRes = await Restaurant.findOneAndUpdate(
            { name: resName },
            { name, logo, info, open , title , subtitle },
            { new: true }
        );
        await newRes.save();
        return NextResponse.json(
            { message: "Restaurnat Updated Successfully", newRes },
            { status: 200 },
        );

    } catch (error: unknown) {
        console.error('Error edit retaurant', error);

        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return NextResponse.json(
            { message: 'Error edit restaurnat', error: errorMessage },
            { status: 500 }
        );
    }
}

// GET: Fetch restaurant info by name
export const GET = async (req: NextRequest) => {
  try {
    await connect();
    const { pathname } = new URL(req.url);
    const resName = decodeURIComponent(pathname.split('/')[3]);
    console.log(resName);

    const restaurant = await Restaurant.findOne({ name: resName }).select('name logo info open title subtitle');

    if (!restaurant) {
      return NextResponse.json(
        { message: 'Restaurant not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Restaurant data retrieved', restaurant },
      { status: 200 }
    );
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { message: `Error fetching restaurant data : ${errMsg}`, error: errMsg },
      { status: 500 }
    );
  }
};