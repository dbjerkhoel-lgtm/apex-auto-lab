"use client";

import { useEffect, useState } from "react";

const defaultShowroomUrl =
  "https://handsinthesmoke.com/showroom?demo=apex_auto_lab&demo_id=apex_auto_lab&utm_source=apex_auto_lab&utm_medium=demo_navigation&utm_campaign=interactive_demos&utm_content=return_showroom#interactive-demos";
const contactUrl =
  "https://handsinthesmoke.com/websites?source=showroom&demo=apex_auto_lab&demo_id=apex_auto_lab&industry=Service+Businesses&return=https%3A%2F%2Fapex-auto-lab.handsinthesmoke.com#project-inquiry";
const returnStorageKey = "hits_showroom_tour_return_apex_auto_lab";

function safeShowroomReturn(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.origin !== "https://handsinthesmoke.com" || url.pathname !== "/showroom") return null;
    if (url.searchParams.get("demo") !== "apex_auto_lab" || url.searchParams.get("tour") !== "resume" || !["1","2"].includes(url.searchParams.get("tour_version")||"")) return null;
    const step = Number(url.searchParams.get("tour_step"));
    return Number.isInteger(step) && step >= 1 && step <= 6 ? url.toString() : null;
  } catch {
    return null;
  }
}

export function HitsDemoNav() {
  const [showroomUrl, setShowroomUrl] = useState(defaultShowroomUrl);

  useEffect(() => {
    const incoming = safeShowroomReturn(new URLSearchParams(window.location.search).get("hits_return"));
    if (incoming) {
      sessionStorage.setItem(returnStorageKey, incoming);
    }
    const referrerOrigin = document.referrer ? new URL(document.referrer).origin : "";
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const continueExisting = referrerOrigin === window.location.origin || navigation?.type === "reload" || navigation?.type === "back_forward";
    if (!incoming && !continueExisting) sessionStorage.removeItem(returnStorageKey);
    const destination = incoming ?? (continueExisting ? safeShowroomReturn(sessionStorage.getItem(returnStorageKey)) : null);
    let cancelled = false;
    if (destination) queueMicrotask(() => { if (!cancelled) setShowroomUrl(destination); });
    return () => { cancelled = true; };
  }, []);

  return (
    <aside
      className="hits-demo-nav"
      aria-label="Hands in the Smoke demonstration navigation"
    >
      <p className="hits-demo-nav__identity">
        <span className="hits-demo-nav__mark" aria-hidden="true">
          HITS
        </span>
        <span>A Hands in the Smoke Demonstration</span>
      </p>

      <nav className="hits-demo-nav__links" aria-label="Hands in the Smoke links">
        <a href={showroomUrl}>Return to HITS Showroom</a>
        <a href={contactUrl}>Contact the Builder</a>
      </nav>
    </aside>
  );
}
