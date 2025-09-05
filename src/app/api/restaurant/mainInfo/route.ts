import { NextResponse } from 'next/server';
import connect from '@/utils/db';
import User from '@/models/User';
import Snack from '@/models/Snack';

export async function GET() {
    try {
        await connect();

        const userCount = await User.countDocuments();
        const snackCount = await Snack.countDocuments();
        console.log(userCount)
        return NextResponse.json(
            {
                message: "Data Fetched Successfully",
                customers: userCount ?? 0,
                meals: snackCount ?? 0  
            },
            { status: 200 },
        );
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}
