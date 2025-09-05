import Restaurant from "@/models/Restaurant";
import Snack from "@/models/Snack";
import { NextResponse, NextRequest } from "next/server";
import connect from "@/utils/db";

export const GET = async (request: NextRequest) => {
    try {
        await connect();

        const { pathname } = new URL(request.url);
        const p = pathname.split("/");
        const restname = decodeURIComponent(p[3]);

        const rest = await Restaurant.findOne({ name: restname });
        if (!rest) {
            return NextResponse.json(
                { message: "Please enter a valid restaurant name" },
                { status: 400 }
            );
        }

        const snacks = await Snack.find({ restaurant: rest._id });

        const customers = snacks.reduce((sum, snack) => sum + (snack.numberOfUser || 0), 0);
        const meals = snacks.length;
        console.log(meals);

        return NextResponse.json(
            {
                message: "Info about a specific restaurant",
                restaurant: {
                    _id: rest._id,
                    name: rest.name,
                    logo: rest.logo,
                    title: rest.title,
                    subtitle: rest.subtitle,
                    info: rest.info,
                    facebook : rest.facebook,
                    email : rest.email,
                    instagram : rest.instagram,
                    linkedIn : rest.linkedIn,
                    customers,
                    meals,

                }
            },
            { status: 200 }
        );
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Unknown Error";
        return NextResponse.json(
            { message: "Failed to fetch restaurant info", errorMessage },
            { status: 500 }
        );
    }
};
