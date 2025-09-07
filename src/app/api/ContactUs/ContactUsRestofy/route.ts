
import { NextRequest } from "next/server";
import nodemailer from 'nodemailer';
import { NextResponse } from 'next/server';
import connect from '@/utils/db';
import Restaurant from "@/models/Restaurant";
export async function POST(
    request: NextRequest) {
    try {

        await connect();
        const { message, email } = await request.json();
        const res = await Restaurant.findOne({
            "metadata.customer_email":email
        });
        let user = 'Customer' ;
        if(res){
            user = 'Restaurant';
        }
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_SENDER,
                pass: process.env.EMAIL_PASSWORD,
            },
        });

        await transporter.sendMail({
            from: process.env.EMAIL_SENDER,
            to: 'haidarissa21@gmail.com',
            subject: 'New Message From Website',
            html: `
        <div style="font-family: Arial, sans-serif; padding: 10px; line-height: 1.6;">
            <h2 style="color: #4CAF50;">📩New Message From ${user}</h2>
            <p><strong  Email :</strong> ${email}</p>
            <p><strong>Message :</strong></p>
            <blockquote style="border-left: 3px solid #4CAF50; padding-left: 10px; color: #555;">
                ${message}
            </blockquote>
            <hr />
            <p style="font-size: 12px; color: #999;">This message was sent automatically from Restofy Website🍽️</p>
        </div>
    `,
        })
        console.log('email Sended!');
        return NextResponse.json({
            success:true ,
            message: "The Eamil is Sended ! "
        },
            {
                status: 200
            });
    } catch (error) {
        console.log("Error in Send Message", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json({
            success: false,
            error: errorMessage,
        }, {
            status: 500
        })
    }


}