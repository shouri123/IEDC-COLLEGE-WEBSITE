import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const dataFile = path.join(root, "js/data.js");
const source = fs.readFileSync(dataFile, "utf8");

const slugMatches = [...source.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
const imageMatches = [
  ...source.matchAll(/(?:coverImage|src):\s*"(images\/projects\/[^"]+)"/g),
].map((m) => m[1]);

const errors = [];

if (slugMatches.length === 0) {
  console.log("No static sample hardware projects in js/data.js (catalog starts empty).");
}

const seenSlugs = new Set();
for (const slug of slugMatches) {
  if (!/^[a-z0-9-]+$/.test(slug)) {
    errors.push(`Invalid slug format: "${slug}"`);
  }
  if (seenSlugs.has(slug)) {
    errors.push(`Duplicate slug found: "${slug}"`);
  }
  seenSlugs.add(slug);
}

for (const imgPath of new Set(imageMatches)) {
  const fullPath = path.join(root, imgPath);
  if (!fs.existsSync(fullPath)) {
    errors.push(`Missing image file: ${imgPath}`);
  }
}

const cssFile = path.join(root, "css/styles.css");
if (!fs.existsSync(cssFile)) {
  errors.push("Compiled Tailwind stylesheet missing: css/styles.css (run npm run build:css)");
}

if (errors.length > 0) {
  console.error(
    "Project catalog validation failed:\n" +
      errors.map((e) => `- ${e}`).join("\n")
  );
  process.exit(1);
}

console.log(
  `Validated ${slugMatches.length} hardware projects and ${new Set(imageMatches).size} local image assets.`
);
