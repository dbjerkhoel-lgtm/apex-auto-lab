"use client";

import { useEffect, useMemo, useState } from "react";

export type ApexTourState = {
  active: boolean;
  step: number;
  phase: string;
  complete: boolean;
  returnUrl: string;
  recordId: string;
};

export const apexTourStorageKey = "hits_guided_apex_auto_lab_v2";
const fallbackReturn = "https://handsinthesmoke.com/showroom?demo=apex_auto_lab&tour=resume&tour_step=6&tour_version=2";
const initial: ApexTourState = { active: false, step: 0, phase: "choose", complete: false, returnUrl: fallbackReturn, recordId: "" };
const steps = [
  { title: "Choose a service", copy: "Open the estimate builder. The selected service will carry into the request." },
  { title: "Build a sample estimate", copy: "Use fictional sample information, then move through the builder. The highlighted action is always the next one." },
  { title: "Submit the fictional estimate", copy: "Review the request and submit it. No message, appointment, or payment leaves this browser." },
  { title: "Open the Owner Command Center", copy: "Follow the newly created request into the owner-side workflow." },
  { title: "Find the exact request", copy: "The request you just submitted is selected in Requests. Open it to inspect the connected customer, vehicle, photos, and preferences." },
  { title: "Create the connected quote", copy: "Start an itemized quote from this request. Customer and vehicle details carry forward without re-entry." },
  { title: "Preview the quote experience", copy: "Simulate sending the quote to open the customer review page. Nothing is emailed or charged." },
];

function safeReturn(value: string | null) {
  try {
    const url = new URL(value || fallbackReturn);
    return url.origin === "https://handsinthesmoke.com" && url.pathname === "/showroom" ? url.toString() : fallbackReturn;
  } catch {
    return fallbackReturn;
  }
}

export function apexTourAction(action: string, detail: Record<string, string> = {}) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("hits-apex-tour", { detail: { action, ...detail } }));
}

export function GuidedDemoTour() {
  const [tour, setTour] = useState<ApexTourState>(initial);
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [side, setSide] = useState<"left" | "right">("right");

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const requested = query.get("hits_guided") === "1";
    const action = query.get("hits_tour_action");
    let stored: ApexTourState | null = null;
    try { stored = JSON.parse(sessionStorage.getItem(apexTourStorageKey) || "null"); } catch {}
    let restored = stored;
    if (requested) {
      restored = action === "restart"
        ? { ...initial, active: true, returnUrl: safeReturn(query.get("hits_return")) }
        : { ...(stored || initial), active: true, complete: false, returnUrl: safeReturn(query.get("hits_return") || stored?.returnUrl || null) };
    }
    const next = restored && location.pathname === "/estimate" && (restored.step === 1 || restored.step === 2)
      ? { ...restored, step: 1, phase: "sample" }
      : restored;
    if (next) queueMicrotask(() => setTour(next));
  }, []);

  useEffect(() => {
    if (tour.active || tour.complete || tour.step > 0) {
      sessionStorage.setItem(apexTourStorageKey, JSON.stringify(tour));
      window.dispatchEvent(new CustomEvent("hits-apex-tour-state", { detail: tour }));
    }
  }, [tour]);

  const selector = useMemo(() => {
    if (tour.step === 0) return '.header-actions a[href^="/estimate"],.hero a[href^="/estimate"]';
    if (tour.step === 1) return tour.phase === "sample" ? ".estimate-card .sample-link" : ".estimate-nav .btn:not(.secondary)";
    if (tour.step === 2) return ".estimate-nav .btn:not(.secondary)";
    if (tour.step === 3) return '.success a[href^="/admin"]';
    if (tour.step === 4) return ".selected-row .record-link";
    if (tour.step === 5) return ".record-detail .actions .btn:first-child,.selected-row .row-actions button:first-child";
    return ".modal-actions .btn:not(.secondary)";
  }, [tour.step, tour.phase]);

  useEffect(() => {
    if (!tour.active) return;
    let current: HTMLElement | null = null;
    const find = () => {
      const next = document.querySelector<HTMLElement>(selector);
      if (next !== current) {
        current?.removeAttribute("data-tour-active");
        current = next;
        current?.setAttribute("data-tour-active", "true");
        setTarget(current);
        if (current) {
          setSide(current.getBoundingClientRect().left > innerWidth / 2 ? "left" : "right");
          current.style.scrollMarginTop = "140px";
          requestAnimationFrame(() => current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" }));
        }
      }
    };
    find();
    const observer = new MutationObserver(find);
    observer.observe(document.body, { subtree: true, childList: true, attributes: true });
    return () => {
      observer.disconnect();
      if (current) {
        current.removeAttribute("data-tour-active");
        current.style.removeProperty("scroll-margin-top");
      }
    };
  }, [selector, tour.active]);

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<Record<string, string>>).detail || {};
      setTour(current => {
        if (detail.action === "restart") return { ...initial, active: true };
        if (detail.action === "resume") return { ...current, active: true, complete: false };
        if (!current.active) return current;
        if (detail.action === "estimate-open") return { ...current, step: 1, phase: "sample" };
        if (detail.action === "sample-used") return { ...current, phase: "continue" };
        if (detail.action === "estimate-step") return { ...current, phase: `${current.phase}-next` };
        if (detail.action === "estimate-review") return { ...current, step: 2, phase: "submit" };
        if (detail.action === "estimate-submitted") return { ...current, step: 3, recordId: detail.recordId || current.recordId };
        if (detail.action === "admin-open") return { ...current, step: 4 };
        if (detail.action === "request-open") return { ...current, step: 5 };
        if (detail.action === "quote-open") return { ...current, step: 6, phase: "send" };
        if (detail.action === "quote-sent") return { ...current, active: false, complete: true };
        return current;
      });
    };
    window.addEventListener("hits-apex-tour", handler);
    return () => window.removeEventListener("hits-apex-tour", handler);
  }, []);

  useEffect(() => {
    if (!tour.active) return;
    const click = (event: Event) => {
      const el = event.target as HTMLElement;
      if (el.closest<HTMLAnchorElement>('a[href^="/estimate"]')) apexTourAction("estimate-open");
      if (el.closest(".estimate-card .sample-link")) apexTourAction("sample-used");
      if (el.closest('.success a[href^="/admin"]')) apexTourAction("admin-open");
      if (el.closest(".selected-row .record-link")) apexTourAction("request-open");
      if (tour.step === 5 && el.closest(".record-detail .actions .btn:first-child,.selected-row .row-actions button:first-child")) apexTourAction("quote-open");
    };
    document.addEventListener("click", click, true);
    const observer = new MutationObserver(() => {
      if (tour.step === 1 && document.querySelector(".step-title span")?.textContent === "06") apexTourAction("estimate-review");
      const ref = document.querySelector(".success b")?.textContent;
      if (tour.step === 2 && ref) apexTourAction("estimate-submitted", { recordId: ref });
    });
    observer.observe(document.body, { subtree: true, childList: true });
    return () => {
      document.removeEventListener("click", click, true);
      observer.disconnect();
    };
  }, [tour.active, tour.step]);

  const exit = () => setTour(current => ({ ...current, active: false }));
  const restart = () => {
    sessionStorage.setItem(apexTourStorageKey, JSON.stringify({ ...initial, active: true }));
    // Full-document navigation is intentional: it is the stable cross-route Sites path.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    location.assign("/?hits_guided=1&hits_tour_action=restart");
  };

  if (!tour.active && !tour.complete) return null;
  if (tour.complete) return <aside className="hits-tour hits-tour-complete" role="dialog" aria-label="Guided experience complete">
    <button className="hits-tour-close" onClick={() => setTour({ ...tour, active: false, complete: false })} aria-label="Close tour">×</button>
    <small>GUIDED EXPERIENCE COMPLETE</small>
    <h2>YOU&apos;VE SEEN HOW IT CONNECTS.</h2>
    <p>You&apos;ve experienced what customers see and how owners turn that request into a connected quote.</p>
    <div>
      <button onClick={() => setTour({ ...tour, active: false, complete: false })}>EXPLORE FREELY</button>
      <a href="https://handsinthesmoke.com/websites?source=showroom&demo=apex_auto_lab&industry=Service%20Businesses#project-inquiry">DISCUSS YOUR PROJECT</a>
      <a href={tour.returnUrl}>RETURN TO SHOWROOM</a>
      <button onClick={restart}>RESTART TOUR</button>
    </div>
  </aside>;

  const current = steps[tour.step];
  return <aside className={`hits-tour hits-tour-${side}`} role="dialog" aria-label="APEX AUTO LAB guided experience">
    <header><small>STEP {tour.step + 1} OF {steps.length}</small><button className="hits-tour-close" onClick={exit} aria-label="Exit tour">×</button></header>
    <progress value={tour.step + 1} max={steps.length}/><h2>{current.title}</h2><p>{current.copy}</p>
    {!target && <p className="hits-tour-fallback">That control is on the next screen. Use the action below to continue.</p>}
    {tour.step === 0 && !target && <button className="hits-tour-primary" onClick={() => {
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      location.assign("/estimate?hits_guided=1");
    }}>START SAMPLE ESTIMATE</button>}
    {tour.step === 3 && !target && tour.recordId && <a className="hits-tour-primary" href={`/admin?workspace=Requests&record=${encodeURIComponent(tour.recordId)}`} onClick={() => apexTourAction("admin-open")}>OPEN OWNER COMMAND CENTER</a>}
    {tour.step === 4 && !target && tour.recordId && <a className="hits-tour-primary" href={`/admin?workspace=Requests&record=${encodeURIComponent(tour.recordId)}`}>OPEN EXACT REQUEST</a>}
    <footer><button disabled={tour.step === 0} onClick={() => setTour({ ...tour, step: Math.max(0, tour.step - 1), phase: "choose" })}>BACK</button><button onClick={exit}>EXIT TOUR</button><button onClick={restart}>RESTART</button><a href={tour.returnUrl}>RETURN TO HITS</a></footer>
  </aside>;
}
