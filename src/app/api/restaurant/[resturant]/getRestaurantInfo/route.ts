import Restaurant from "@/models/Restaurant";
import { NextRequest, NextResponse } from "next/server";
import connect from "@/utils/db";

export const GET = async () => {
    try {
        await connect();

        const restaurantWithStats = await Restaurant.aggregate([
            {
                $lookup: {
                    from: "snacks",
                    localField: "_id",
                    foreignField: "restaurant",
                    as: "snacks"
                }
            },
            {
                $project: {
                    name: 1,
                    logo: 1,    
                    title:1,
                    subtitle:1,
                    info:1,
                    customers: { $sum: "$snacks.numberOfUser" },
                    meals: { $size: "$snacks" },
                    
                }
            }
        ]);

        return NextResponse.json(
            {
                message: `info about a specific restaurant`,
                restaurants: restaurantWithStats
            },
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