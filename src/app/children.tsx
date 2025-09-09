/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { Provider } from "react-redux";
import "./globals.css";
import store from "@/redux/store";
import { QueryClientProvider } from "@tanstack/react-query";
import queryClient from "@/query/queryClient";
import { Footer, NavBar } from "@/components";
import AuthProvider from "@/utils/SessionProvider";
import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

const Children = ({ children }: { children: any }) => {
  const searchParams = useSearchParams();
  const error = searchParams.get('error');

  useEffect(() => {
    if (error === 'forbidden') {
      alert('Forbidden - Access Denied');
    }
  }, [error]);
  return (
    <AuthProvider>
      <div className='bg-Fwhite font-robo'>
        <Provider store={store}>
          <QueryClientProvider client={queryClient}>
            <NavBar/>
            {/* <AnimatePresence mode="wait"> */}
              {children}
            {/* </AnimatePresence> */}
            <div id="contact">
              <Footer/>
            </div>
          </QueryClientProvider>
        </Provider>
      </div>
    </AuthProvider>
  )
}

export default Children