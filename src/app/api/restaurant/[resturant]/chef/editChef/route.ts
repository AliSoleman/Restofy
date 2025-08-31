import { NextRequest, NextResponse } from "next/server";
import connect from "@/utils/db";
import Restaurant from "@/models/Restaurant";
import Chef from "@/models/Chef";

export const PATCH = async (req: NextRequest) => {
    try {
        await connect();

        const { pathname } = new URL(req.url);
        const segments = pathname.split("/");
        const encodedName = segments[3];
        const resName = decodeURIComponent(encodedName);

        const restaurant = await Restaurant.findOne({ name: resName });
        if (!restaurant) {
            return NextResponse.json(
                { message: `Invalid Restaurant Name: ${resName}` },
                { status: 400 }
            );
        }

        const { originalName, updatedChef } = await req.json();

        if (!originalName || !updatedChef?.name || !updatedChef?.bio || !updatedChef?.image) {
            return NextResponse.json(
                { message: "Missing required fields for update." },
                { status: 400 }
            );
        }
        if (originalName !== updatedChef.name) {
            const isExist = await Chef.findOne({ name: updatedChef.name, restaurant: restaurant._id });
            if (isExist) {
                return NextResponse.json(
                    { message: `Chef with name "${updatedChef.name}" already exist.` },
                    { status: 404 }
                );
            }
        }

        const updated = await Chef.findOneAndUpdate(
            { name: originalName, restaurant: restaurant._id },
            {
                name: updatedChef.name,
                bio: updatedChef.bio,
                image: updatedChef.image,
            },
            { new: true }
        );

        if (!updated) {
            return NextResponse.json(
                { message: `Chef with name "${originalName}" not found.` },
                { status: 404 }
            );
        }

        return NextResponse.json(
            { message: "Chef updated successfully", chef: updated },
            { status: 200 }
        );
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            { message: "Something went wrong", errorMessage },
            { status: 500 }
        );
    }
};
