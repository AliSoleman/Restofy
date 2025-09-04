"use client";

import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";


export default function ProfilePage() {
  const { user, isLoading } = useAuth({ required: true });
  const router = useRouter();
  function formatForBackend(name: string): string {
    return name.trim().toLowerCase().replace(/\s+/g, "-");
  }

  function formatForDisplay(name: string): string {
    return name
      .replace(/-/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }


  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newName, setNewName] = useState(() =>
    formatForDisplay(user?.name || "")
  );
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-lg">Loading...</p>
      </div>
    );
  }

  const handleUpdate = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);
  setMessage("");
  setIsSuccess(false);

  try {
    const res = await fetch("/api/auth/change", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: user?.email,
        oldPassword,
        newPassword: newPassword || undefined,
        newName:
          formatForBackend(newName) !== user?.name
            ? formatForBackend(newName)
            : undefined,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Something went wrong");
    }

    setMessage("Profile updated successfully! Redirecting to login...");
    setIsSuccess(true);

    setTimeout(async () => {
      await signOut({ redirect: false });
      router.push("/login");
    }, 1500);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    setMessage(error.message || "Update failed");
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="mx-auto py-10 container">
      <h1 className="mb-6 font-bold text-2xl">Profile</h1>

      <div className="gap-6 grid grid-cols-1 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>User Information</CardTitle>
            <CardDescription>Your personal information</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="font-medium text-gray-500 text-sm">Name</p>
                <p className="font-medium text-lg">{formatForDisplay(user?.name || "")}</p>
              </div>
              <div>
                <p className="font-medium text-gray-500 text-sm">Email</p>
                <p className="font-medium text-lg">{user?.email}</p>
              </div>
              <div>
                <p className="font-medium text-gray-500 text-sm">Role</p>
                <p className="font-medium text-lg">{user?.role}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Edit Account</CardTitle>
            <CardDescription>Update your name or password</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <Label htmlFor="newName">New Name</Label>
                <Input
                  id="newName"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Enter new name"
                />
              </div>

              <div>
                <Label htmlFor="oldPassword">Old Password</Label>
                <Input
                  id="oldPassword"
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="newPassword">New Password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Leave empty if not changing"
                />
              </div>

              {message && (
                <p
                  className={`text-sm text-center ${isSuccess ? "text-green-600" : "text-red-500"
                    }`}
                >
                  {message}
                </p>
              )}

              <Button type="submit" disabled={loading}>
                {loading ? "Updating..." : "Update Info"}
              </Button>
            </form>
          </CardContent>
        </Card>
        <Button
          variant={"default"}
          className="bg-Forange hover:bg-Fbrown px-[50px] py-[20px] border-2 border-Forange hover:border-Fbrown font-semibold text-white text-base transition-all duration-500 ease-in-out"
          onClick={() => signOut({ callbackUrl: "/" })}
        >
          Logout
        </Button>
      </div>
    </div>
  );
}
