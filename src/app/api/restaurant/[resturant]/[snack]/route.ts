import connect from "@/utils/db";
import Snack from "@/models/Snack"
import { NextRequest, NextResponse } from "next/server";
import Resturant from "@/models/Restaurant";

// show a specific snack
export const GET = async (request: NextRequest) => {
    try {
        await connect();
        const { pathname } = new URL(request.url);
        const [, , , encodedRestaurantName , encodedSnackName] = pathname.split("/");

        // Decode the URL-encoded snack name (e.g., "Grilled%20Chicken" → "Grilled Chicken")
        const snack_name = decodeURIComponent(encodedSnackName);

        const rest_name = decodeURIComponent(encodedRestaurantName);
        
        const res = await Resturant.findOne({ name: rest_name });
        if (!res) {
            return NextResponse.json(
                { message: "Restaurant not found" , rest_name },
                { status: 404 }
            );
        }

        
        const snack = await Snack.findOne({
            name: snack_name,
            restaurant : res._id
        });
        if (!snack) {
            return NextResponse.json(
                { message: "Snack not found" , snack_name },
                { status: 404 }
            );
        }

        return NextResponse.json(
            { message: "Snacks fetched successfully", snack },
            { status: 200 }
        );
    } catch (error: unknown) {

        console.error('Error deleting category and snacks:', error);

        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return NextResponse.json(
            { message: 'Error deleting snacks', error: errorMessage },
            { status: 500 }
        )
    }
}

// edit a snack ...
export const PATCH = async (request: NextRequest) => {
    try {
        await connect();
        const { pathname } = new URL(request.url);
        const [, , rest_name, snack_name] = pathname.split("/");
        
        const { name, info, rate, img, price, isAvailable , discount } = await request.json();
        
        const res = await Resturant.findOne({ name: rest_name });
        if (!res) {
            return NextResponse.json(
                { message: "Restaurant not found" },
                { status: 404 }
            );
        }

        const snack = await Snack.findOne({
            name: snack_name,
            restaurant: res._id
        });
        if (!snack) {
            return NextResponse.json(
                { message: "Snack not found" },
                { status: 404 }
            );
        }

        if (name) snack.name = name;
        if (img) snack.img = img;
        if (isAvailable) snack.isAvailable = isAvailable;
        if (price) snack.price = price;
        if (info) snack.info = info;
        if (rate) snack.rate = rate;
        if (discount) snack.discount = discount;

        await snack.save();

        return NextResponse.json(
            { message: "Snack updated successfully" },
            { status: 200 }
        );

    } catch (error: unknown) {
        console.error('Error deleting category and snacks:', error);

        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return NextResponse.json(
            { message: 'Error deleting snacks', error: errorMessage },
            { status: 500 }
        )
    }
}

// delete a snack ...
export const DELETE = async (request: Request) => {
    try {
        await connect();
        const { pathname } = new URL(request.url);
        const [, , rest_name, snack_name] = pathname.split("/");

        const res = await Resturant.findOne({ name: rest_name });
        if (!res) {
            return NextResponse.json(
                { message: "Restaurant not found" },
                { status: 404 }
            );
        }


        const snack = await Snack.findOne({
            name: snack_name,
            restaurant: res._id
        });
        if (!snack) {
            return NextResponse.json(
                { message: "Snack not found" },
                { status: 404 }
            );
        }
        await Snack.deleteOne({restaurant : res._id});

        return NextResponse.json(
            { message: "Snack deleted successfully" },
            { status: 200 }
        );

    } catch (error: unknown) {
        console.error('Error deleting category and snacks:', error);

        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return NextResponse.json(
            { message: 'Error deleting snacks', error: errorMessage },
            { status: 500 }
        )
    }
}

