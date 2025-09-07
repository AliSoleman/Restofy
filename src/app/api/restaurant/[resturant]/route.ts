import connect from "@/utils/db";
import Snack from "@/models/Snack"
import Restaurant from "@/models/Restaurant";
import { NextRequest, NextResponse } from "next/server";
import User from "@/models/User";
import Subscription from "@/models/Subscription"
// Show all snacks related to this restaurant
export const GET = async (req: NextRequest) => {
  try {
    await connect();

    const { pathname } = new URL(req.url);
    const encodedRestaurantName = pathname.split("/").pop() as string;
    const restaurantName = decodeURIComponent(encodedRestaurantName);

    const restaurant = await Restaurant.findOne({ name: restaurantName });
    if (!restaurant) {
      return NextResponse.json(
        { message: "Invalid Restaurant Name" },
        { status: 400 },
      );
    }

    // Fetch and sort snacks by numberOfUser descending
    const snacks = await Snack.find({ restaurant: restaurant._id }).sort({ numberOfUser: -1 });

    if (!snacks || snacks.length === 0) {
      return NextResponse.json(
        { message: "There are no snacks to show" },
        { status: 200 },
      );
    }

    const updatedSnacks = [];

    for (let i = 0; i < snacks.length; i++) {
      const snack = snacks[i];
      const shouldBePopular = i < 4;

      if (snack.popular !== shouldBePopular) {
        snack.popular = shouldBePopular;
        await snack.save();
      }

      updatedSnacks.push(snack);
    }

    return NextResponse.json(
      {
        message: "Snacks popularity updated successfully",
        snacks: updatedSnacks,
      },
      { status: 200 }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown Error";
    return NextResponse.json(
      { message: "Something went wrong", errorMessage },
      { status: 500 }
    );
  }
};

// add a snack...
export const POST = async (request: NextRequest) => {
  try {
    await connect();
    const { pathname } = new URL(request.url);
    const encodedRestaurantName = pathname.split("/").pop() as string;
    const rest_name = decodeURIComponent(encodedRestaurantName);
    const { name, info, img, price, isAvailable,discount,type, popular } = await request.json();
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
    // check if he can add
    const user = await User.findOne({ _id: res.user });
    if (!user) {
      return NextResponse.json(
        { message: "User not found for this restaurant" },
        { status: 404 }
      );
    }
    const sub = await Subscription.findOne({ customer_email: user.email });
    const snacks = await Snack.find({ restaurant: res._id });
    if (!sub) {
      return NextResponse.json(
        { message: "No subscription found for this user" },
        { status: 404 }
      );
    }
    if ( sub.features.productsLimit >= snacks.length ) {
      const newSnack = new Snack({
        name,
        info,
        rate : Math.floor(Math.random() * 5) + 1, 
        discount,
        price,
        isAvailable,
        img,
        type,
        popular,
        restaurant: res._id,

      });
      await newSnack.save();
      return NextResponse.json(
        { message: "Snack created successfully", newSnack },
        { status: 200 },
      );
    }
    return NextResponse.json(
      { message: `You can't add more only ${sub.features.productsLimit} snacks you can have` },
      { status: 400 },
    );

  } catch (error: unknown) {
    console.error(`Error fetching categories: ${error}`);

    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json(
      { message: 'Error fetching categories', error: errorMessage },
      { status: 500 }
    );
  }
}
