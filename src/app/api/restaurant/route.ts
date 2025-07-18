import Restaurant from "@/models/Restaurant";
import { NextRequest, NextResponse } from "next/server";
import connect from "@/utils/db";
import bcrypt from "bcryptjs"

// GET: Fetch all restaurants
export const GET = async (req: NextRequest) => {
    try {
        await connect();
        const restaurants = await Restaurant.find({});
        return NextResponse.json(
            { message: `Restaurants fetched successfully ${restaurants.length}`, restaurants  },
            { status: 200 },
        );
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Unknown Error";
        return NextResponse.json(
            { message: "Failed to fetch restaurants", errorMessage },
            { status: 500 },
        );
    }
}

export const POST = async (req: NextRequest) => {
  try {
    await connect();
    const { name, email, password } = await req.json();
    
    if (!name || !email || !password) {
      return NextResponse.json(
        { message: "Name, email, and password are required" },
        { status: 400 }
      );
    }

    const isExist = await Restaurant.findOne({ email });
    if (isExist) {
      return NextResponse.json(
        { message: "Restaurant already exists" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const newRestaurant = new Restaurant({
      name,
      email,
      password: hashedPassword
    });

    await newRestaurant.save();
    
    return NextResponse.json(
      { message: "Restaurant created successfully" },
      { status: 201 } // Changed to 201 for resource creation
    );
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    return NextResponse.json(
      { message: errorMessage },
      { status: 500 }
    );
  }
};

// PUT  : Update a restaurant's info via name
export const PUT = async (req: NextRequest) => {
    try {
        await connect();
        
        // Extract data from request body
        const { name , ...updateData } = await req.json();

        // Validate required fields
        if (!name) {
            return NextResponse.json(
                { message: "Restaurant name is required" },
                { status: 400 },
            );
        }

        // Update the restaurant
        const updatedRestaurant = await Restaurant.findOneAndUpdate(
             name,
            { $set: updateData },
            { new: true }
        );

        if (!updatedRestaurant) {
            return NextResponse.json(
                { message: "Restaurant not found" },
                { status: 404 },
            );
        }

        return NextResponse.json(
            { 
                message: "Restaurant updated successfully", 
                restaurant: updatedRestaurant 
            },
            { status: 200 },
        );
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Unknown Error";
        return NextResponse.json(
            { message: "Failed to update restaurant", errorMessage },
            { status: 500 },
        );
    }
}