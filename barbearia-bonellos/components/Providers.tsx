"use client";
import type { ReactNode } from "react";
import { SmoothScroll } from "./SmoothScroll";
import { BookingProvider } from "./booking/BookingContext";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <SmoothScroll>
      <BookingProvider>{children}</BookingProvider>
    </SmoothScroll>
  );
}
