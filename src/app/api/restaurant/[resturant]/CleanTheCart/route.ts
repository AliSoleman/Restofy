/* eslint-disable no-useless-escape */
import { NextRequest, NextResponse } from "next/server";
import connect from "@/utils/db";
import Restaurant from "@/models/Restaurant";
import User from "@/models/User";
import AddToCart from "@/models/AddToCart"
import Order from "@/models/Order"
import Snack from "@/models/Snack";
import nodemailer from 'nodemailer';
export const DELETE = async (request: NextRequest) => {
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
        const test = [];

        for (const item of cartItems) {
            const snack = item.snack;
            const price = snack.price;
            const discount = snack.discount || 0;
            const count = item.count;

            const rawPriceItem = price * (1 - discount / 100) * count;
            totalPrice += rawPriceItem;

            items.push({
                snack: snack.name,
                id: snack._id,
                img: snack.img,
                rate: snack.rate,
                clients: snack.numberOfUser,
                price,
                discount,
                count,
                PriceItem: Number(rawPriceItem.toFixed(2)),

            });
            test.push({
                snack: snack.name,
                count,
                PriceItem: Number(rawPriceItem.toFixed(2)),
                PriceEach : Number(price.toFixed(2))
            })
        }
        totalPrice = Number(totalPrice.toFixed(2));

        const newOrder = new Order({
            user: user._id,
            restaurant: restaurant._id,
            total: totalPrice,
            snacks: items,
        });
        await newOrder.save();

        // Increment numberOfUser for each snack in the order
        const snackUpdatePromises = items.map(({ id }) =>
            Snack.findByIdAndUpdate(
                id,
                { $inc: { numberOfUser: 1 } },
                { new: true }
            )
        );
        await Promise.all(snackUpdatePromises);
        //  Send Email 
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_SENDER,
                pass: process.env.EMAIL_PASSWORD,
            },
        });
        try {
            await transporter.sendMail({
                from: process.env.EMAIL_SENDER,
                to: restaurant.email,
                subject: 'Order Snacks',
                html: `
                <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee;">
               <h2 style="color: #333;">Hi ${restaurant.name || ""},</h2>
                <p>The user ${user.name} requested to order snacks. His Order is:</p>
                <ul style="font-size: 16px; color: #2d3748; background: #f7fafc; padding: 10px; border-radius: 8px; list-style: none;">
                    ${test.map(item => `
                    <li style="margin-bottom: 8px;">
                    <strong>${item.snack}</strong> - ${item.count} x \$${item.PriceEach}
                </li>
                `).join('')}
                </ul>
                <p><strong>Total Price:</strong> \$${totalPrice}</p>
                <p style="font-size: 12px; color: #999;">Thanks,<br/>Your App Team</p>
                </div>
                `,
            });
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "We can not send email ";
            // console.error("Stripe Error:", errorMessage);
            return NextResponse.json({ Message: errorMessage }, { status: 500 })
        }
        await AddToCart.deleteMany({
            user: user._id,
            restaurant: restaurant._id
        })
        return NextResponse.json(
            {
                message: "Cart items Deleted",
                newOrder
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