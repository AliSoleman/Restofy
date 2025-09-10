import { NextRequest, NextResponse } from "next/server";
import connect from "@/utils/db";
import Restaurant from "@/models/Restaurant";
import User from "@/models/User";
import AddToCart from "@/models/AddToCart"
export const POST = async (request: NextRequest) => {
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

        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return NextResponse.json(
                { message: "Invalid email" },
                { status: 400 },
            );
        }
        console.log(1);
        const cartItems = await AddToCart.find({
            user: user._id,
            restaurant: restaurant._id,
        }).populate("snack");
        console.log(cartItems);

        if (cartItems.length === 0) {
            const items = await AddToCart.find({
                user: user._id
            });
            return NextResponse.json(
                { message: "Cart is empty for this restaurant.", items },
                { status: 200 },
            );
        }

        let totalPrice = 0;
        const items = [];

        for (const item of cartItems) {
            const snack = item.snack;
            const price = snack.price;
            const discount = snack.discount || 0;
            const count = item.count;

            const rawPriceItem = price * (1 - discount / 100) * count;
            totalPrice += rawPriceItem;

            items.push({
                snack: snack.name,
                img: snack.img,
                rate: snack.rate,
                clients: snack.numberOfUser,
                price,
                discount,
                count,
                PriceItem: Number(rawPriceItem.toFixed(2)),

            });
        }
        totalPrice = Number(totalPrice.toFixed(2));
        return NextResponse.json(
            {
                message: "Cart items retrieved successfully",
                items,
                totalPrice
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

