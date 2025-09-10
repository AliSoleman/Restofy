import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import connect from "@/utils/db";
import User from "@/models/User";
import Restaurant from "@/models/Restaurant";
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      role?: string | null;
    };
    restName?: string | null;
  }


  interface User {
    id: string;
    name?: string | null;
    email?: string | null;
    role?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    email?: string | null;
    role?: string | null;
  }
}

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        // Check if credentials exist
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required");
        }

        try {
          // Connect to the database
          await connect();

          // Find the user with the provided email (case-insensitive)
          const user = await User.findOne({ email: credentials.email.toLowerCase() });

          // If user doesn't exist or password doesn't match
          if (!user || !user.password) {
            throw new Error("Invalid credentials");
          }

          // Compare the provided password with the stored hash
          const isPasswordCorrect = await bcrypt.compare(
            credentials.password,
            user.password
          );

          if (!isPasswordCorrect) {
            throw new Error("Invalid credentials");
          }

          // Return user data (except password) if authentication is successful
          return {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role,
          };
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "unknown error";
          throw new Error(errorMessage || "Authentication failed");
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id;
        session.user.email = token.email as string;
        session.user.role = token.role as string;

        let restName = session.user.name || "";
        console.log("next-auth : " + token.email);
        if (token.role === "Restaurant" && token.email) {
          try {
            await connect();
            const restaurant = await Restaurant.findOne({ email: token.email?.toLowerCase() });
            if (restaurant) {
              restName = restaurant.name;
            }
          } catch (err) {
            console.error("Error fetching restaurant:", err);
          }
          console.log(restName);
        }

        // Add restName to session
        (session).restName = restName;
      }

      return session;
    },
  },
  pages: {
    signIn: "/login",
    signOut: "/",
    error: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 2 * 60 * 60, // 2 hours in seconds
  },
  secret: process.env.NEXTAUTH_SECRET || "default-secret-key-change-in-production",
});

export { handler as GET, handler as POST }; 