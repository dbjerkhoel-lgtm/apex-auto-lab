import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const layout = fs.readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
const nav = fs.readFileSync(new URL("../components/hits-demo-nav.tsx", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

test("global layout renders the HITS demo navigation on every route", () => {
  assert.match(layout, /<HitsDemoNav\s*\/>/);
  assert.match(nav, /A Hands in the Smoke Demonstration/i);
  assert.match(nav, /Return to HITS Showroom/i);
  assert.match(nav, /Contact the Builder/i);
  assert.match(nav, /Start Guided Tour/i);
  assert.match(nav, /Resume Tour/i);
  assert.match(nav, /Restart/i);
});

test("outbound links retain APEX attribution and same-tab browser behavior", () => {
  assert.match(nav, /handsinthesmoke\.com\/showroom/);
  assert.match(nav, /handsinthesmoke\.com\/websites/);
  assert.match(nav, /project-inquiry/);
  assert.match(nav, /demo_id=apex_auto_lab/g);
  assert.match(nav, /return=https%3A%2F%2Fapex-auto-lab\.handsinthesmoke\.com/);
  assert.match(nav, /hits_return/);
  assert.match(nav, /sessionStorage/);
  assert.match(nav, /url\.origin !== "https:\/\/handsinthesmoke\.com"/);
  assert.doesNotMatch(nav, /target=["']_blank/);
});

test("persistent bar offsets sticky public and owner navigation", () => {
  assert.match(css, /\.hits-demo-nav\{position:sticky;top:0;z-index:80/);
  assert.match(css, /\.site-header\{top:var\(--hits-demo-nav-height\)\}/);
  assert.match(css, /\.admin-side\{top:var\(--hits-demo-nav-height\);height:calc\(100vh - var\(--hits-demo-nav-height\)\)\}/);
  assert.match(css, /min-height:44px/);
  assert.match(css, /overflow-x:auto/);
});

test("direct tour entry reuses session-local guided state", () => {
  const tour = fs.readFileSync(new URL("../components/guided-demo-tour.tsx", import.meta.url), "utf8");
  assert.match(nav, /apexTourStorageKey/);
  assert.match(nav, /hits_tour_action/);
  assert.match(tour, /sessionStorage/);
  assert.match(tour, /estimate-submitted/);
  assert.match(tour, /request-open/);
  assert.match(tour, /quote-open/);
  assert.match(tour, /quote-sent/);
  assert.match(tour, /EXPLORE FREELY/);
  assert.match(tour, /DISCUSS YOUR PROJECT/);
  assert.match(tour, /RETURN TO SHOWROOM/);
});
