import { NextApiRequest, NextApiResponse } from "next";
import stripe from "@/lib/stripe";
import { NextResponse } from "next/server";
import connect from "@/utils/db";
import User from "@/models/User";
import Resturant from "@/models/Restaurant";
import { any } from "zod";


export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { amount, currency, Id, email, region } = body;
    let typeUser = "";

    if (!amount || !Id) {
      return new NextResponse("amount or Id is not found ");
    }
    await connect();
    const user = await User.findById(Id);
    if (user) {
      typeUser = "User";
      
    }
      else {
        const res = await Resturant.findById(Id);
        typeUser = "Resturant";
        if (!res && !user) {
          return new NextResponse(JSON.stringify("User id is not found in User Template Or Resturant Template !"), {status :404 });
        }
      }

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency,
      metadata: {
        userId: Id,
        email: email,
        region: region,
      },

    });

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "unknown error";
    console.error("Stripe Error:", errorMessage);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
