import {NextResponse} from 'next/server';
import connect from '@/utils/db';
import User from "@/models/User"
import Snack from '@/models/Snack';

export async function GET() {
    try {
        await connect();
        const user = await User.find({});
        const snack = await Snack.find({});
        return NextResponse.json(
            {
                message: "Data Fetched Successfully",
                customers : user.length,
                meals : snack.length
            },
            { status: 200 },
        );
    } catch (error) {
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}
