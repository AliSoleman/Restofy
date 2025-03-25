import connect from "@/utils/db";
import Category from "@/models/Category";
import Snack from "@/models/Snack"
import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import Resturant from "@/models/Restaurant";

// show a specific snack
export const GET = async (request: Request) => {
    try {
        await connect();
        const { pathname } = new URL(request.url);
        const [, , rest_name, category_name, snack_name] = pathname.split("/");
        if (!rest_name || !category_name || !snack_name) {
            return NextResponse.json(
                { message: "Invalid URL" },
                { status: 400 }
            )
        }
        const restaurant = await Resturant.findOne({ name: rest_name });
        if (!restaurant) {
            return NextResponse.json(
                { message: "Restaurant not found" },
                { status: 404 }
            );
        }

        const category = await Category.findOne({
            name: category_name,
            restaurant: restaurant._id
        });
        if (!category) {
            return NextResponse.json(
                { message: "Category not found" },
                { status: 404 }
            );
        }

        const snack = await Snack.findOne({
            name: snack_name,
            category: category._id
        });
        if (!snack) {
            return NextResponse.json(
                { message: "Snack not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(
            { message: "Snacks fetched successfully", snack },
            { status: 200 }
        );
    } catch (error: any) {

        console.error('Error deleting category and snacks:', error);

        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return NextResponse.json(
            { message: 'Error deleting snacks', error: errorMessage },
            { status: 500 }
        )
    }
}

// edit a snack ...
export const PATCH = async (request: Request) => {
    try {
        await connect();
        const { pathname } = new URL(request.url);
        const [, , rest_name, category_name, snack_name] = pathname.split("/");
        if (!rest_name || !category_name || !snack_name) {
            return NextResponse.json(
                { message: "Invalid URL" },
                { status: 400 },
            )
        }
        const { name, info, rate, img, price, isAvailable } = await request.json();
        if (!rest_name || !category_name || !snack_name) {
            return NextResponse.json(
                { message: "Invalid URL" },
                { status: 400 }
            )
        }
        const restaurant = await Resturant.findOne({ name: rest_name });
        if (!restaurant) {
            return NextResponse.json(
                { message: "Restaurant not found" },
                { status: 404 }
            );
        }

        const category = await Category.findOne({
            name: category_name,
            restaurant: restaurant._id
        });
        if (!category) {
            return NextResponse.json(
                { message: "Category not found" },
                { status: 404 }
            );
        }

        const snack = await Snack.findOne({
            name: snack_name,
            category: category._id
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
        const [, , rest_name, category_name, snack_name] = pathname.split("/");
        if (!rest_name || !category_name || !snack_name) {
            return NextResponse.json(
                { message: "Invalid URL" },
                { status: 400 },
            )
        }
        const { name, info, rate, img, price, isAvailable } = await request.json();
        if (!rest_name || !category_name || !snack_name) {
            return NextResponse.json(
                { message: "Invalid URL" },
                { status: 400 }
            )
        }
        const restaurant = await Resturant.findOne({ name: rest_name });
        if (!restaurant) {
            return NextResponse.json(
                { message: "Restaurant not found" },
                { status: 404 }
            );
        }

        const category = await Category.findOne({
            name: category_name,
            restaurant: restaurant._id
        });
        if (!category) {
            return NextResponse.json(
                { message: "Category not found" },
                { status: 404 }
            );
        }

        const snack = await Snack.findOne({
            name: snack_name,
            category: category._id
        });
        if (!snack) {
            return NextResponse.json(
                { message: "Snack not found" },
                { status: 404 }
            );
        }
        await Snack.deleteOne({category : category._id});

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

