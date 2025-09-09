"use client";

import { PropsWithChildren, useEffect } from "react";
import { useSearchParams } from "next/navigation";

import { Provider as ReduxProvider } from "react-redux";
import store from "@/redux/store";

import { QueryClientProvider } from "@tanstack/react-query";
import queryClient from "@/query/queryClient";

import { Footer, NavBar } from "@/components";
import AuthProvider from "@/utils/SessionProvider";

export default function Children({ children }: PropsWithChildren) {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");

  useEffect(() => {
    if (error === "forbidden") {
      alert("Forbidden - Access Denied");
    }
  }, [error]);

  return (
    <AuthProvider>
      <div className="bg-Fwhite font-robo">
        <ReduxProvider store={store}>
          <QueryClientProvider client={queryClient}>
            <NavBar />
            {children}
            <div id="contact">
              <Footer />
            </div>
          </QueryClientProvider>
        </ReduxProvider>
      </div>
    </AuthProvider>
  );
}
