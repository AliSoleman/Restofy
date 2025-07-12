import Restaurant from "@/models/Restaurant";
import { NextRequest, NextResponse } from "next/server";
import connect from "@/utils/db";

// GET: Fetch all restaurants
export const GET = async (req: NextRequest) => {
    try {
        await connect();
        const restaurants = await Restaurant.find({});
        return NextResponse.json(
            { message: "Restaurants fetched successfully", restaurants },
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

// PUT: Update a restaurant's info via email
export const PUT = async (req: NextRequest) => {
    try {
        await connect();
        
        // Extract data from request body
        const { email , ...updateData } = await req.json();

        // Validate required fields
        if (!email) {
            return NextResponse.json(
                { message: "Restaurant name is required" },
                { status: 400 },
            );
        }

        // Update the restaurant
        const updatedRestaurant = await Restaurant.findOneAndUpdate(
            email,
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