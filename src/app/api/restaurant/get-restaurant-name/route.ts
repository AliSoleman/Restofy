import { NextResponse, NextRequest } from "next/server";
import connect from "@/utils/db";
import Restaurant from "@/models/Restaurant";

export const POST = async (request: NextRequest) => {
  try {
    await connect();

    const { email } = await request.json();
    console.log(email)

    if (!email) {
      return NextResponse.json(
        { message: "Email is required" },
        { status: 400 }
      );
    }
    const restaurant = await Restaurant.findOne({email: email.toLowerCase()});

    if (!restaurant) {
      return NextResponse.json(
        { message: "Restaurant not found with this email" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        message: "Done",
        name: restaurant.name,
      },
      { status: 200 }
    );

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown Error";
    return NextResponse.json(
      { message: "Failed to fetch restaurant name", errorMessage },
      { status: 500 }
    );
  }
};
