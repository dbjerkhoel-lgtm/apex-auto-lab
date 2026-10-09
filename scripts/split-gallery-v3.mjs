import { readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const publicDir = path.resolve("public");
const sources = (await readdir(publicDir)).filter((name) => /^gallery-.+-v2\.png$/.test(name));

for (const sourceName of sources) {
  const sourcePath = path.join(publicDir, sourceName);
  const metadata = await sharp(sourcePath).metadata();
  const width = metadata.width ?? 0;
  const height = metadata.height ?? 0;
  if (!width || !height) throw new Error(`Could not read ${sourceName}`);

  const half = Math.floor(width / 2);
  const slug = sourceName.replace(/-v2\.png$/, "");
  const outputs = [
    { suffix: "before", left: 0 },
    { suffix: "after", left: width - half },
  ];

  for (const output of outputs) {
    await sharp(sourcePath)
      .extract({ left: output.left, top: 0, width: half, height })
      .jpeg({ quality: 88, chromaSubsampling: "4:4:4" })
      .toFile(path.join(publicDir, `${slug}-${output.suffix}-v3.jpg`));
  }

  console.log(`${sourceName}: ${width}x${height} -> two ${half}x${height} aligned frames`);
}
