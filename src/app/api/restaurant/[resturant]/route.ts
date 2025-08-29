import connect from "@/utils/db";
import Snack from "@/models/Snack"
import Restaurant from "@/models/Restaurant";
import { NextRequest, NextResponse } from "next/server";

// Show all snacks related to this restaurant
export const GET = async (req: NextRequest) => {
  try {
    await connect();
    const { pathname } = new URL(req.url);
    const encodedRestaurantName = pathname.split("/").pop() as string;
    const restaurantName = decodeURIComponent(encodedRestaurantName);
    const res = await Restaurant.findOne({ name: restaurantName });
    if (!res) {
      return NextResponse.json(
        { message: "Invalid Restaurant Name" },
        { status: 400 },
      );
    }
    const snacks = await Snack.find({ restaurant: res._id });
    if (!snacks) {
      return NextResponse.json(
        { message: "There is no Snacks to show" },
        { status: 200 },
      );
    }
    return NextResponse.json(
      { message: `the number of snacks is ${snacks.length} `, snacks },
      { status: 200 },
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown Error";
    return NextResponse.json(
      { message: "Something went wrong ", errorMessage },
      { status: 500 },
    );
  }
}

// add a snack...
export const POST = async (request: NextRequest) => {
  try {
    await connect();
    const { pathname } = new URL(request.url);
    const encodedRestaurantName = pathname.split("/").pop() as string;
    const rest_name = decodeURIComponent(encodedRestaurantName);
    const { name, info, rate, img, price, isAvailable, type, popular } = await request.json();
    const res = await Restaurant.findOne({ name: rest_name });
    if (!res) {
      return NextResponse.json(
        { message: "Invalid Restaurant name" },
        { status: 404 },
      )
    }

    const existingSnack = await Snack.findOne({ name: name, restaurant: res._id });
    if (existingSnack) {
      return NextResponse.json(
        { message: "Snack already existing" },
        { status: 400 },
      );
    }
    const newSnack = new Snack({
      name,
      info,
      rate,
      price,
      isAvailable,
      img,
      type,
      popular,
      restaurant: res._id
    });
    await newSnack.save();
    return NextResponse.json(
      { message: "Snack created successfully", newSnack },
      { status: 200 },
    );

  } catch (error: unknown) {
    console.error('Error fetching categories:', error);

    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json(
      { message: 'Error fetching categories', error: errorMessage },
      { status: 500 }
    );
  }
}
