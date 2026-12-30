"use client";

import { useEffect, useState } from "react";
import { NOTICE_EVENT } from "@/lib/client";

export function Toaster() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const show = (event: Event) => {
      clearTimeout(timer);
      setMessage((event as CustomEvent<string>).detail);
      timer = setTimeout(() => setMessage(""), 4000);
    };
    window.addEventListener(NOTICE_EVENT, show);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(NOTICE_EVENT, show);
    };
  }, []);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-6 z-50 flex justify-center">
      {message && (
        <p className="rounded-lg bg-foreground px-4 py-3 text-sm font-medium text-background shadow-lg">
          {message}
        </p>
      )}
    </div>
  );
}
