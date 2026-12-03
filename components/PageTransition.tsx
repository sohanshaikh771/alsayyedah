"use client";

import React from "react";

export default function PageTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex-1 flex flex-col w-full max-w-full overflow-x-clip">
      {children}
    </div>
  );
}
