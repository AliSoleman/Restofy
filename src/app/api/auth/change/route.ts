import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connect from "@/utils/db";
import User from "@/models/User";
import { getToken } from "next-auth/jwt";

export async function PATCH(request: NextRequest) {
    try {
        const token = await getToken({
            req: request,
            secret: process.env.NEXTAUTH_SECRET,
        });
        const { email, oldPassword, newPassword, newName } = await request.json();
        const u = await User.findOne({ email: email.toLowerCase() });
        if (!token?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        if (u._id.toString() !== token.id) {
            return NextResponse.json(
                { error: "Forbidden: Cannot update another user's information" },
                { status: 403 }
            );
        }
        if (!email || !oldPassword) {
            return NextResponse.json(
                { error: "Email and old password are required" },
                { status: 400 }
            );
        }

        await connect();

        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            );
        }

        const isPasswordValid = await bcrypt.compare(oldPassword, user.password);
        if (!isPasswordValid) {
            return NextResponse.json(
                { error: "Incorrect old password" },
                { status: 401 }
            );
        }

        if (newName && newName !== user.name) {
            const nameExists = await User.findOne({ name: newName });
            if (nameExists) {
                return NextResponse.json(
                    { error: "Username is already taken" },
                    { status: 409 }
                );
            }
            user.name = newName;
        }

        if (newPassword) {
            const hashedNewPassword = await bcrypt.hash(newPassword, 10);
            user.password = hashedNewPassword;
        }

        await user.save();

        return NextResponse.json({
            message: "User updated successfully",
            user: {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });

    } catch (error) {
        console.error("Update error:", error);
        const errorMessage = error instanceof Error ? error.message : "unknown error";
        return NextResponse.json(
            { error: errorMessage },
            { status: 500 }
        );
    }
}
