/* eslint-disable */

import connect from "@/utils/db";
import Resturant from "@/models/Resturant";
import Snack from "@/models/Snack";
import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";

export const GET = async (request: NextRequest,context : {params : any}) => {
    try {
        await connect();

        const resturant_id = context.params.resturant;

        if (!resturant_id || !Types.ObjectId.isValid(resturant_id)) {
            return NextResponse.json(
                { message: "Invalid restaurant ID" },
                { status: 400 }
            );
        }

        const restaurant = await Resturant.findById(resturant_id);
        if (!restaurant) {
            return NextResponse.json(
                { message: "Restaurant not found" },
                { status: 404 }
            );
        }

        // Query the snacks related to the restaurant and where discount < 1
        const snacks = await Snack.find({
            resturant: resturant_id,
            discount: { $lt: 1.0 },
        });

        return NextResponse.json(snacks, { status: 200 });
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    }
};
