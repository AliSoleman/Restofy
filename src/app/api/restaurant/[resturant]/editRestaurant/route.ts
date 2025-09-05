import connect from "@/utils/db";
import Restaurant from "@/models/Restaurant";
import { NextRequest, NextResponse } from "next/server";
export const POST = async (request: NextRequest) => {
  try {
    await connect();

    const { pathname } = new URL(request.url);
    const p = pathname.split('/');
    const encodedName = p[3];
    const resName = decodeURIComponent(encodedName);
    console.log('Restaurant name:', resName);

    const {
      name,
      logo,
      info,
      open,
      title,
      subtitle,
      facebook,
      instagram,
      linkedIn,
    } = await request.json();

    const existingRestaurant = await Restaurant.findOne({ name: resName });

    if (!existingRestaurant) {
      return NextResponse.json(
        { message: 'Invalid Restaurant name' },
        { status: 404 }
      );
    }

    const updatedRestaurant = await Restaurant.findOneAndUpdate(
      { name: resName },
      {
        name,
        logo,
        info,
        open,
        title,
        subtitle,
        facebook,
        instagram,
        linkedIn,
      },
      { new: true }
    );

    await updatedRestaurant.save();

    return NextResponse.json(
      { message: 'Restaurant updated successfully', restaurant: updatedRestaurant },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error('Error editing restaurant:', error);

    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred';

    return NextResponse.json(
      { message: 'Error editing restaurant', error: errorMessage },
      { status: 500 }
    );
  }
};

// GET: Fetch restaurant info by name
export const GET = async (req: NextRequest) => {
  try {
    await connect();
    const { pathname } = new URL(req.url);
    const resName = decodeURIComponent(pathname.split('/')[3]);
    console.log(resName);

    const restaurant = await Restaurant.findOne({ name: resName }).select('name logo info open title subtitle facebook instagram linkedIn');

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