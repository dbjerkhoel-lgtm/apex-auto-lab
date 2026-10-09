import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const source = await readFile(path.join(root, "app/site-app-v2.tsx"), "utf8");
const css = await readFile(path.join(root, "app/globals.css"), "utf8");
const services = [
  "Window Tint",
  "Interior Detailing",
  "Exterior Detailing",
  "Ceramic Coating",
  "Paint Correction",
  "Paint Protection Film",
  "Interior Restoration",
];
const newPairs = [
  "window-tint-suv",
  "interior-detail-sedan",
  "exterior-detail-crossover",
  "ceramic-coating-suv",
  "paint-correction-classic",
];

test("the authoritative gallery seeds twelve published examples across all services", () => {
  const records = source.match(/\["gal-/g) ?? [];
  assert.equal(records.length, 12);
  for (const service of services) assert.ok(source.includes(`"${service}"`), `${service} is missing`);
  for (const vehicle of ["Sedan", "SUV", "Coupe", "Crossover", "Classic Coupe"]) assert.ok(source.includes(`"${vehicle}"`), `${vehicle} is missing`);
});

test("every new V4 comparison has equal, substantial before and after frames", async () => {
  for (const slug of newPairs) {
    const [before, after] = await Promise.all([
      sharp(path.join(root, "public", `gallery-${slug}-v4-before.jpg`)).metadata(),
      sharp(path.join(root, "public", `gallery-${slug}-v4-after.jpg`)).metadata(),
    ]);
    assert.equal(before.width, after.width, `${slug} widths differ`);
    assert.equal(before.height, after.height, `${slug} heights differ`);
    assert.ok((before.width ?? 0) >= 850);
    assert.ok((before.height ?? 0) >= 850);
  }
});

test("smart filters prevent invalid combinations and provide a reset", () => {
  assert.match(source, /availableVehicles/);
  assert.match(source, /disabled=\{disabled\}/);
  assert.match(source, /setVehicleFilter\("All"\)/);
  assert.match(source, /Reset filters/);
  assert.match(source, /aria-pressed=\{serviceFilter === f\}/);
  assert.match(css, /\.filters\.compact button:disabled/);
});

test("owner gallery editor manages both optimized photos and lifecycle controls", () => {
  assert.match(source, /Choose before photo/);
  assert.match(source, /Choose after photo/);
  assert.match(source, /optimizePhoto\(file/);
  assert.match(source, /15 MB per original/);
  assert.match(source, /Feature this example/);
  assert.match(source, /Restored gallery example/);
  assert.match(source, /Archived gallery example/);
  assert.match(source, /Published gallery example/);
  assert.match(source, /Updated gallery example and photo pair/);
});

test("public, homepage, service pages, and admin share state.gallery records", () => {
  assert.match(source, /const items = state\.gallery\.filter/);
  assert.match(source, /const publishedGallery = state\.gallery\.filter/);
  assert.match(source, /const related = state\.gallery\.filter/);
  assert.match(source, /const active = state\.gallery\.filter/);
  assert.match(source, /apex-demo-state-v4/);
});
