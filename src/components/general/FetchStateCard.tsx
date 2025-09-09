"use client";

import React from "react";
import Link from "next/link";
import clsx from "clsx";

type Action =
  | { label: string; onClick: () => void; href?: never }
  | { label: string; href: string; onClick?: never };

type Variant = "empty" | "error" | "info" | "success";

type Props = {
  variant?: Variant;
  title: string;
  message?: React.ReactNode;
  action?: Action;
  className?: string; // override width/margins if needed
};

const VARIANT = {
  empty: {
    border: "border-orange-200/70",
    bg: "bg-orange-50/50",
    iconWrap: "bg-white",
    icon: (
      <svg viewBox="0 0 24 24" className="w-8 h-8 text-Forange" fill="currentColor" aria-hidden>
        <path d="M12 .587l3.668 7.431 8.2 1.193-5.934 5.787 1.401 8.168L12 18.896l-7.335 3.87 1.401-8.168L.132 9.211l8.2-1.193z" />
      </svg>
    ),
    cta:
      "rounded-xl bg-Forange px-6 py-3 font-medium text-white transition hover:opacity-90",
  },
  error: {
    border: "border-red-200/80",
    bg: "bg-red-50/70",
    iconWrap: "bg-white",
    icon: (
      <svg viewBox="0 0 24 24" className="w-8 h-8 text-red-600" fill="currentColor" aria-hidden>
        <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z" />
      </svg>
    ),
    cta:
      "rounded-xl bg-red-600 px-6 py-3 font-medium text-white transition hover:opacity-90",
  },
  info: {
    border: "border-blue-200/70",
    bg: "bg-blue-50/50",
    iconWrap: "bg-white",
    icon: (
      <svg viewBox="0 0 24 24" className="w-8 h-8 text-blue-600" fill="currentColor" aria-hidden>
        <path d="M11 17h2v-6h-2v6zm0-8h2V7h-2v2zm1-7C5.48 2 1 6.48 1 12s4.48 10 10 10 10-4.48 10-10S16.52 2 12 2z" />
      </svg>
    ),
    cta:
      "rounded-xl bg-blue-600 px-6 py-3 font-medium text-white transition hover:opacity-90",
  },
  success: {
    border: "border-green-200/70",
    bg: "bg-green-50/50",
    iconWrap: "bg-white",
    icon: (
      <svg viewBox="0 0 24 24" className="w-8 h-8 text-green-600" fill="currentColor" aria-hidden>
        <path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z" />
      </svg>
    ),
    cta:
      "rounded-xl bg-green-600 px-6 py-3 font-medium text-white transition hover:opacity-90",
  },
};

export default function FetchStateCard({
  variant = "empty",
  title,
  message,
  action,
  className,
}: Props) {
  const v = VARIANT[variant];

  return (
    <div className={clsx("mx-auto py-10 w-[60%] max-md:w-[90%]", className)}>
      <div className={clsx("shadow-sm p-8 border rounded-2xl text-center", v.border, v.bg)}>
        <div className="flex justify-center items-center bg-white shadow-sm mx-auto mb-4 rounded-full w-16 h-16">
          {v.icon}
        </div>

        <h3 className="font-semibold text-Fbrown text-xl">{title}</h3>
        {message && <p className="mt-2 text-FdarkGray">{message}</p>}

        {action && action.label.length > 0 && (
          <div className="mt-6">
            {"onClick" in action ? (
              <button onClick={action.onClick} className={v.cta}>
                {action.label}
              </button>
            ) : (
              <Link href={action.href} className={v.cta}>
                {action.label}
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
