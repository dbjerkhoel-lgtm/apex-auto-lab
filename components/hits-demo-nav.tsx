"use client";

import { useEffect, useState } from "react";
import { apexTourStorageKey, type ApexTourState } from "./guided-demo-tour";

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
  const [tour, setTour] = useState<ApexTourState | null>(null);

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

  useEffect(() => {
    const read = () => {
      try {
        setTour(JSON.parse(sessionStorage.getItem(apexTourStorageKey) || "null"));
      } catch {
        setTour(null);
      }
    };
    const update = (event: Event) => setTour((event as CustomEvent<ApexTourState>).detail);
    read();
    window.addEventListener("hits-apex-tour-state", update);
    return () => window.removeEventListener("hits-apex-tour-state", update);
  }, []);

  const beginTour = (action: "restart" | "resume") => {
    const record = tour?.recordId ? `&record=${encodeURIComponent(tour.recordId)}` : "";
    const destination = action === "restart" || !tour || tour.step === 0
      ? "/"
      : tour.step <= 2
        ? "/estimate"
        : `/admin?workspace=Requests${record}`;
    const join = destination.includes("?") ? "&" : "?";
    // Full-document navigation keeps session state reliable across public/Admin routes.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`${destination}${join}hits_guided=1&hits_tour_action=${action}`);
  };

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
        {tour && !tour.complete ? <>
          <button className="hits-demo-nav__tour" onClick={() => beginTour("resume")}>Resume Tour</button>
          <button onClick={() => beginTour("restart")}>Restart</button>
        </> : <button className="hits-demo-nav__tour" onClick={() => beginTour("restart")}>Start Guided Tour</button>}
        <a href={showroomUrl}>Return to HITS Showroom</a>
        <a href={contactUrl}>Contact the Builder</a>
      </nav>
    </aside>
  );
}
