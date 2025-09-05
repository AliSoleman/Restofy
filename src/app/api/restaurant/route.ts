import Restaurant from "@/models/Restaurant";
import { NextRequest, NextResponse } from "next/server";
import connect from "@/utils/db";

// GET: Fetch all restaurants
//
//
//
export const GET = async () => {
    try {
        await connect();

        const restaurantsWithStats = await Restaurant.aggregate([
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
                    email: 1,
                    logo: 1, 
                    title : 1,
                    subtitle : 1,   
                    facebook : 1,
                    instagram : 1,
                    linkedIn : 1,
                    rate: {
                        $cond: {
                            if: { $gt: [{ $size: "$snacks" }, 0] },
                            then: { $divide: [{ $sum: "$snacks.rate" }, { $size: "$snacks" }] },
                            else: 0
                        }
                    },
                    totalUsers: { $sum: "$snacks.numberOfUser" },
                    snackCount: { $size: "$snacks" }
                }
            }
        ]);

        return NextResponse.json(
            {
                message: `Restaurants fetched successfully ${restaurantsWithStats.length} `,
                restaurants: restaurantsWithStats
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

// //don't use in frontend
// export const POST = async (req: NextRequest) => {
//   try {
//     await connect();
//     const { name, email , logo } = await req.json();

//     if (!name || !email) {
//       return NextResponse.json(
//         { message: "Name, email, and password are required" },
//         { status: 400 }
//       );
//     }
//     const user = await User.findOne({email : email});
//     if (!user) {
//       return NextResponse.json(
//         { message: "No user found with this email address" , email },
//         { status: 404 }
//       );
//     }
//     const isExist = await Restaurant.findOne({ email });
//     if (isExist) {
//       return NextResponse.json(
//         { message: "Restaurant already exists" , isExist , user },
//         { status: 400 }
//       );
//     }

//     const newRestaurant = new Restaurant({
//       name,
//       email,
//       logo,
//       user : user._id
//     });

//     await newRestaurant.save();

//     return NextResponse.json(
//       { message: "Restaurant created successfully" },
//       { status: 201 } // Changed to 201 for resource creation
//     );

//   } catch (error) {
//     const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
//     return NextResponse.json(
//       { message: errorMessage },
//       { status: 500 }
//     );
//   }
// };

// PUT  : Update a restaurant's info via email
export const PUT = async (req: NextRequest) => {
    try {
        await connect();

        // Extract data from request body
        const { email, ...updateData } = await req.json();

        // Validate required fields
        if (!email) {
            return NextResponse.json(
                { message: "Restaurant email is required" },
                { status: 400 },
            );
        }

        // Update the restaurant
        const updatedRestaurant = await Restaurant.findOneAndUpdate(
            { email },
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