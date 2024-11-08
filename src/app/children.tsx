/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { Provider } from "react-redux";
import "./globals.css";
import store from "@/redux/store";
import { QueryClientProvider } from "@tanstack/react-query";
import queryClient from "@/query/queryClient";
const children =  ({ children }: { children: any }) => {
  
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        {/* <AnimatePresence mode="wait"  > */}
          {children}
        {/* </AnimatePresence> */}
        
      </QueryClientProvider>
    </Provider>
  )
}

export default children