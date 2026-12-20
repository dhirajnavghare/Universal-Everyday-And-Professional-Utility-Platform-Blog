"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { getReaderFontSize, READER_STORE_EVENT, type ReaderFontSize } from "@/lib/reader-store";

function subscribe(cb: () => void) {
  window.addEventListener(READER_STORE_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(READER_STORE_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function ArticleProseClient({ children }: { children: ReactNode }) {
  const fontSize = useSyncExternalStore(subscribe, getReaderFontSize, () => "md" as ReaderFontSize);
  return (
    <div className="editorial-prose" data-font-size={fontSize}>
      {children}
    </div>
  );
}
