import connect from "@/utils/db";
import Snack from "@/models/Snack"
import { NextRequest, NextResponse } from "next/server";
import Resturant from "@/models/Restaurant";

// show a specific snack
export const GET = async (request: NextRequest) => {
    try {
        await connect();
        const { pathname } = new URL(request.url);
        const p = pathname.split("/");

        const snack_name = decodeURIComponent(p[3]);
        const rest_name = decodeURIComponent(p[4]);

        const res = await Resturant.findOne({ name: rest_name });
        if (!res) {
            return NextResponse.json(
                { message: "Restaurant not found", rest_name },
                { status: 404 }
            );
        }


        const snack = await Snack.findOne({
            name: snack_name,
            restaurant: res._id
        });
        if (!snack) {
            return NextResponse.json(
                { message: "Snack not found", snack_name },
                { status: 404 }
            );
        }

        return NextResponse.json(
            { message: "Snack fetched successfully", snack },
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
        const p = pathname.split("/");
        const resName = decodeURIComponent(p[3]);
        const snackName = decodeURIComponent(p[4]);

        const { name, info, rate, img, price, isAvailable, discount } = await request.json();

        const res = await Resturant.findOne({ name: resName });
        if (!res) {
            return NextResponse.json(
                { message: "Restaurant not found" },
                { status: 404 }
            );
        }
        if (name != snackName) {
            const isExist = await Snack.findOne({ restaurant: res._id, name: name });
            if (isExist) {
                return NextResponse.json(
                    { message: "Please edit your snack name because it is already exist" },
                    { status: 404 }
                );
            }
        }

        const snack = await Snack.findOne({
            name: snackName,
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
        if (snack.discount > 0) {
            snack.specialOrder = true
        } else snack.specialOrder = false;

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
        const p = pathname.split("/");
        const resName = decodeURIComponent(p[3]);
        const snackName = decodeURIComponent(p[4]);

        const res = await Resturant.findOne({ name: resName });
        if (!res) {
            return NextResponse.json(
                { message: "Restaurant not found" },
                { status: 404 }
            );
        }


        const snack = await Snack.findOne({
            name: snackName,
            restaurant: res._id
        });
        if (!snack) {
            return NextResponse.json(
                { message: "Snack not found" },
                { status: 404 }
            );
        }
        await Snack.deleteOne({
            name: snackName,
            restaurant: res._id
        });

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

