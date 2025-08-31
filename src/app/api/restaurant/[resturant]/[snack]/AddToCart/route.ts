import { NextRequest, NextResponse } from "next/server";
import connect from "@/utils/db";
import Restaurant from "@/models/Restaurant";
import User from "@/models/User";
import Snack from "@/models/Snack"
import AddToCart from "@/models/AddToCart"

// Add new item to cart
export const POST = async (request: NextRequest) => {
    try {
        await connect();
        const { pathname } = new URL(request.url);
        const p = pathname.split("/");
        const snackname = decodeURIComponent(p[4]);
        const restname = decodeURIComponent(p[3]);
        const rest = await Restaurant.findOne({ name: restname });
        if (!rest) {
            return NextResponse.json(
                { message: `Invalid Restaurant name ${restname}` },
                { status: 404 },
            );
        }

        const snack = await Snack.findOne({ name: snackname });
        if (!snack) {
            return NextResponse.json(
                { message: "Invalid Snack" },
                { status: 404 },
            );
        }

        const { email, count } = await request.json();

        const user = await User.findOne({ email });
        if (!user) {
            return NextResponse.json(
                { message: "Invalid email" },
                { status: 400 },
            );
        }
        console.log(rest._id);
        const newAdd = new AddToCart({
            user: user._id,
            restaurnat: rest._id,
            snack: snack._id,
            count: count
        });
        await newAdd.save();
        return NextResponse.json(
            { message: "item added successfully", newAdd },
            { status: 200 },
        );
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            { message: "Error in getting comments : ", errorMessage },
            { status: 500 },
        )
    }
}

// Get all items the user made then delete it
export const GET = async (request: NextRequest) => {
    try {
        
        await connect();
        const { pathname } = new URL(request.url);
        const p = pathname.split("/");
        const restname = decodeURIComponent(p[3]);

        const { email } = await request.json();

        const restaurant = await Restaurant.findOne({ name: restname });
        if (!restaurant) {
            return NextResponse.json(
                { message: `Invalid Restaurant name ${restname}` },
                { status: 400 },
            );
        }

        const user = await User.findOne({ email });
        if (!user) {
            return NextResponse.json(
                { message: "Invalid email" },
                { status: 400 },
            );
        }

        const cartItems = await AddToCart.find({
            user: user._id,
            restaurnat: restaurant._id,
        }).populate("snack");
        console.log(cartItems);

        if (cartItems.length === 0) {
            return NextResponse.json(
                { message: "Cart is empty for this restaurant." },
                { status: 200 },
            );
        }

        let total = 0;
        const items = [];

        for (const item of cartItems) {
            const snack = item.snack;
            const price = snack.price;
            const discount = snack.discount || 0;
            const count = item.count;

            const itemTotal = price * (1 - discount) * count;
            total += itemTotal;

            items.push({
                snack: snack.name,
                price,
                discount,
                count,
                itemTotal,
            });
        }

        await AddToCart.deleteMany({
            user: user._id,
            restaurnat: restaurant._id,
        });
        return NextResponse.json(
            {
                message: "Cart items retrieved successfully",
                items,
                total,
            },
            { status: 200 },
        );
    } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            { message: "Something went wrong", errorMessage },
            { status: 500 },
        );
    }
};
