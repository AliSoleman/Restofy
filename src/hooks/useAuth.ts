"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function useAuth({ required = false, redirectTo = "/login", role = null }: {
  required?: boolean;
  redirectTo?: string;
  role?: string | null;
} = {}) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const isLoading = status === "loading";
  const isAuthenticated = status === "authenticated";
  const user = session?.user || null;

  useEffect(() => {
    // If auth is required and not loading and not authenticated
    if (required && !isLoading && !isAuthenticated) {
      router.push(redirectTo);
    }

    // If role is specified and user doesn't have that role
    if (
      role && 
      !isLoading && 
      isAuthenticated && 
      user?.role !== role
    ) {
      router.push("/");
    }
  }, [required, role, isLoading, isAuthenticated, user, router, redirectTo]);

  return {
    user,
    isLoading,
    isAuthenticated,
  };
} 