"use client";

import { useAuth } from "@/hooks/useAuth";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Copy, LogOut, Mail, Shield, CheckCircle2 } from "lucide-react";
import Loader from "@/components/general/Loader";
import FetchStateCard from "@/components/general/FetchStateCard";

/* ---------------- helpers ---------------- */
function toBackend(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, "-");
}
function toDisplay(name: string): string {
  return name.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
function initials(name?: string) {
  if (!name) return "U";
  return toDisplay(name)
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}
function passwordScore(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[a-z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(score, 4);
}
function scoreLabel(score: number) {
  return ["Too short", "Weak", "Fair", "Good", "Strong"][score] ?? "Too short";
}

/* ---------------- component ---------------- */
export default function ProfilePage() {
  const { user, isLoading } = useAuth({ required: true });
  const router = useRouter();

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newName, setNewName] = useState("");
  const [dirty, setDirty] = useState(false);

  const [message, setMessage] = useState<string>("");
  const [err, setErr] = useState<string>(""); // <-- will be shown with FetchStateCard
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // keep the last payload for Retry
  const lastPayloadRef = useRef<{
    email?: string;
    oldPassword: string;
    newPassword?: string;
    newName?: string;
  } | null>(null);

  useEffect(() => {
    if (user?.name) setNewName(toDisplay(user.name));
  }, [user?.name]);

  const canSubmit = useMemo(() => {
    const nameChanged = user?.name
      ? toBackend(newName) !== user.name
      : Boolean(newName.trim());
    const pwChanged = newPassword.trim().length > 0;
    return !!oldPassword && (nameChanged || pwChanged) && !loading;
  }, [oldPassword, newName, newPassword, user?.name, loading]);

  const score = passwordScore(newPassword);
  const showMeter = newPassword.length > 0;

  const onBlurName = useCallback(() => {
    setNewName((v) => toDisplay(toBackend(v)));
  }, []);

  if (isLoading || !user) {
    return (
      <div className="p-6">
        <div className="flex justify-center items-center mb-6">
          <div>
            <h1 className="mt-14 font-semibold text-Forange text-2xl text-center">
              Loading profile…
            </h1>
          </div>
        </div>
        <div className="flex justify-center items-center h-64">
          <Loader />
        </div>
      </div>
    );
  }

  async function submit(payload: {
    email?: string;
    oldPassword: string;
    newPassword?: string;
    newName?: string;
  }) {
    setLoading(true);
    setErr("");
    setMessage("");
    setSuccess(false);

    lastPayloadRef.current = payload;

    try {
      const res = await fetch("/api/auth/change", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");

      setSuccess(true);
      setMessage(
        "Profile updated successfully. You’ll be redirected to login…"
      );
      setDirty(false);

      setTimeout(async () => {
        await signOut({ redirect: false });
        router.push("/login");
      }, 1100);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      setErr(e?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload: {
      email?: string;
      oldPassword: string;
      newPassword?: string;
      newName?: string;
    } = {
      email: user.email ?? undefined,
      oldPassword,
    };

    const backendName = toBackend(newName);
    if (backendName !== user?.name) payload.newName = backendName;
    if (newPassword.trim()) payload.newPassword = newPassword;

    await submit(payload);
  };

  const retrySubmit = () => {
    if (lastPayloadRef.current) submit(lastPayloadRef.current);
  };

  const copyEmail = async () => {
    if (!user.email) return;
    try {
      await navigator.clipboard.writeText(user.email);
      setMessage("Email copied to clipboard");
      setSuccess(true);
      setTimeout(() => setMessage(""), 1500);
    } catch {
      setErr("Couldn’t copy email");
      setTimeout(() => setErr(""), 1500);
    }
  };

  return (
    <div className="mx-auto p-5 md:px-10 py-8 container">
      {/* Header */}
      <section className="relative bg-gradient-to-br from-orange-50 via-white to-amber-50 p-6 md:p-8 border rounded-2xl overflow-hidden">
        <div className="flex md:flex-row flex-col md:justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="place-items-center grid bg-Forange/10 rounded-2xl ring-1 ring-Forange/20 w-16 h-16">
              <span className="font-semibold text-Forange">
                {initials(user.name ?? "")}
              </span>
            </div>
            <div>
              <h1 className="font-bold text-2xl tracking-tight">
                {toDisplay(user.name ?? "")}
              </h1>
              <div className="flex flex-wrap items-center gap-2 mt-2 text-muted-foreground text-sm">
                <span className="inline-flex items-center gap-1">
                  <Mail className="w-4 h-4" />
                  <button
                    type="button"
                    className="hover:underline underline-offset-2"
                    onClick={copyEmail}
                    title="Copy email"
                  >
                    {user.email}
                  </button>
                  <Copy className="opacity-70 w-3.5 h-3.5" />
                </span>
                <span className="hidden md:inline-block bg-muted rounded-full w-1 h-1" />
                <Badge
                  variant="secondary"
                  className="inline-flex items-center gap-1"
                >
                  <Shield className="w-3.5 h-3.5" />
                  {user.role}
                </Badge>
              </div>
            </div>
          </div>

          <Button
            variant="default"
            className="bg-Forange hover:bg-Fbrown border-2 border-Forange hover:border-Fbrown font-semibold transition-all duration-500 ease-in-out"
            onClick={() => signOut({ callbackUrl: "/" })}
          >
            <LogOut className="mr-2 w-4 h-4" />
            Logout
          </Button>
        </div>
      </section>

      {/* Success (keep as alert). Errors will use FetchStateCard below */}
      <div className="space-y-3 mt-6">
        {success && message && (
          <Alert className="bg-emerald-50 border-emerald-200">
            <CheckCircle2 className="w-4 h-4" />
            <AlertTitle>Success</AlertTitle>
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}
      </div>

      {/* Content */}
      <div className="gap-6 grid grid-cols-1 md:grid-cols-[1.1fr_1fr] mt-6">
        {/* Overview */}
        <Card className="h-fit">
          <CardHeader className="pb-3">
            <CardTitle>Account Overview</CardTitle>
            <CardDescription>Your personal information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="gap-2 grid grid-cols-2 text-muted-foreground text-sm">
              <span>Name</span>
              <span className="font-medium text-foreground">
                {toDisplay(user.name ?? "")}
              </span>
            </div>
            <div className="gap-2 grid grid-cols-2 text-muted-foreground text-sm">
              <span>Email</span>
              <span className="font-medium text-foreground">{user.email}</span>
            </div>
            <div className="gap-2 grid grid-cols-2 text-muted-foreground text-sm">
              <span>Role</span>
              <span className="font-medium text-foreground">{user.role}</span>
            </div>
          </CardContent>
        </Card>

        {/* Edit (sticky on desktop) */}
        <Card className="md:top-6 md:sticky">
          <CardHeader className="pb-3">
            <CardTitle>Edit Account</CardTitle>
            <CardDescription>Update your name or password</CardDescription>
          </CardHeader>
          <CardContent>
            {err ? (
              <>
                <FetchStateCard
                  variant="error"
                  title="We couldn’t update your profile"
                  message={
                    <>
                      Something went wrong while saving your changes. Please try
                      again.
                      <br />
                      <span className="font-medium text-red-700">
                        Details:
                      </span>{" "}
                      {err}
                    </>
                  }
                  action={{ label: "Retry", onClick: retrySubmit }}
                  className="py-6"
                />
                <Button
                  variant="ghost"
                  className="mt-3 w-full"
                  onClick={() => setErr("")}
                >
                  Dismiss
                </Button>
              </>
            ) : (
              <form onSubmit={handleUpdate} className="space-y-5">
                {/* Name */}
                <div className="space-y-2">
                  <Label htmlFor="newName">New Name</Label>
                  <Input
                    id="newName"
                    value={newName}
                    onChange={(e) => {
                      setNewName(e.target.value);
                      setDirty(true);
                    }}
                    onBlur={onBlurName}
                    placeholder="Enter new name"
                    autoComplete="name"
                  />
                  <p className="text-[12px] text-muted-foreground">
                    We’ll store it as{" "}
                    <span className="font-mono">
                      {toBackend(newName || "")}
                    </span>{" "}
                    and display it nicely everywhere.
                  </p>
                </div>

                {/* Old password */}
                <div className="space-y-2">
                  <Label htmlFor="oldPassword">Current Password</Label>
                  <Input
                    id="oldPassword"
                    type="password"
                    value={oldPassword}
                    onChange={(e) => {
                      setOldPassword(e.target.value);
                      setDirty(true);
                    }}
                    required
                    autoComplete="current-password"
                  />
                </div>

                {/* New password */}
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      setDirty(true);
                    }}
                    placeholder="Leave empty if not changing"
                    autoComplete="new-password"
                  />
                  {showMeter && (
                    <div className="space-y-1">
                      <div className="bg-muted rounded-full w-full h-1.5 overflow-hidden">
                        <div
                          className="rounded-full h-full transition-all"
                          style={{
                            width: `${(score / 4) * 100}%`,
                            background: "currentColor",
                            color:
                              score >= 4
                                ? "rgb(34,197,94)"
                                : score >= 3
                                ? "rgb(59,130,246)"
                                : score >= 2
                                ? "rgb(234,179,8)"
                                : "rgb(239,68,68)",
                          }}
                          aria-hidden
                        />
                      </div>
                      <div className="text-[12px] text-muted-foreground">
                        Strength:{" "}
                        <span className="font-medium">{scoreLabel(score)}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Submit */}
                <Button type="submit" disabled={!canSubmit} className="w-full">
                  {loading ? "Updating…" : "Update Info"}
                </Button>

                {/* Reset form quickly if needed */}
                {dirty && !loading && (
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full"
                    onClick={() => {
                      setNewName(toDisplay(user.name ?? ""));
                      setOldPassword("");
                      setNewPassword("");
                      setDirty(false);
                    }}
                  >
                    Reset changes
                  </Button>
                )}
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
