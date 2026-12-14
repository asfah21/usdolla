"use client";

import { useEffect } from "react";

/**
 * When the browser restores a page from bfcache (for example after logout and
 * pressing Back), reload it so the server can validate the session again.
 * Without this, an authenticated page can reappear with stale data.
 */
export function PageShowGuard() {
  useEffect(() => {
    function handlePageShow(event: PageTransitionEvent) {
      if (event.persisted) {
        window.location.reload();
      }
    }

    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  return null;
}
