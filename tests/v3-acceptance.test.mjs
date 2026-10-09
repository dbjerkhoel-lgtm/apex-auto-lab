import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const source = await readFile(path.join(root, "app/site-app-v2.tsx"), "utf8");
const css = await readFile(path.join(root, "app/globals.css"), "utf8");
const gallerySlugs = [
  "window-tint",
  "interior-detail",
  "exterior-detail",
  "ceramic-coating",
  "paint-correction",
  "paint-protection-film",
  "interior-restoration",
];

test("every gallery comparison has aligned same-size before and after frames", async () => {
  for (const slug of gallerySlugs) {
    const before = path.join(root, "public", `gallery-${slug}-before-v3.jpg`);
    const after = path.join(root, "public", `gallery-${slug}-after-v3.jpg`);
    const [a, b] = await Promise.all([sharp(before).metadata(), sharp(after).metadata()]);
    assert.equal(a.width, b.width, `${slug} widths must match`);
    assert.equal(a.height, b.height, `${slug} heights must match`);
    assert.ok((a.width ?? 0) > 700);
    assert.ok((a.height ?? 0) > 700);
    assert.ok(source.includes(`gallery-${slug}`), `${slug} must be represented in the gallery records`);
  }
});

test("comparison reveal supports full range without resizing images", () => {
  assert.match(source, /min="0" max="100"/);
  assert.match(source, /clipPath/);
  assert.match(source, /100 - slide/);
  assert.match(source, /onPointerMove/);
  assert.match(source, /aria-valuetext/);
  assert.match(css, /\.ba-image\{object-fit:cover;object-position:center\}/);
});

test("mobile upload pipeline enforces original and session limits", () => {
  assert.match(source, /MAX_UPLOAD_BYTES = 15 \* 1024 \* 1024/);
  assert.match(source, /createImageBitmap\(file\)/);
  assert.match(source, /image\/heic/);
  assert.match(source, /SESSION_PHOTO_BUDGET/);
  assert.match(source, /capture="environment"/);
  assert.match(source, /Use sample vehicle photos/);
});

test("schedule and job workflows include required controls and gates", () => {
  for (const phrase of ["Day", "Week", "Today", "Technician conflict", "View job", "View customer", "View quote"]) {
    assert.ok(source.includes(phrase), `missing ${phrase}`);
  }
  for (const stage of ["Appointment Scheduled", "Vehicle Checked In", "Work In Progress", "Quality Check", "Ready for Pickup", "Completed"]) {
    assert.ok(source.includes(stage), `missing ${stage}`);
  }
  assert.match(source, /appointmentConflict/);
  assert.match(source, /statusChangeAllowed/);
  assert.match(source, /viewer\.role !== "Technician" \|\| j\.technicianId === viewer\.id/);
});

test("reset and visitor isolation remain session-local", () => {
  assert.match(source, /sessionStorage\.getItem\("apex-demo-state-v3"\)/);
  assert.match(source, /sessionStorage\.removeItem\("apex-demo-state-v3"\)/);
  assert.doesNotMatch(source, /fetch\([^)]*upload/i);
});
