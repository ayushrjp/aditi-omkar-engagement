const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const output = path.join(root, "dist");
const requiredFiles = [
  "index.html",
  "style.css",
  "phase1.css",
  "phase1.js",
  "config.js",
  "assets/scenes/scene-assets.json"
];

for (const relative of requiredFiles) {
  if (!fs.existsSync(path.join(root, relative))) {
    throw new Error(`Required production file is missing: ${relative}`);
  }
}

const mappingPath = path.join(root, "assets/scenes/scene-assets.json");
const mapping = JSON.parse(fs.readFileSync(mappingPath, "utf8"));
if (!Array.isArray(mapping.scenes) || mapping.scenes.length !== 7) {
  throw new Error("Asset manifest must map exactly seven scenes.");
}

for (const [index, scene] of mapping.scenes.entries()) {
  if (scene.id !== index + 1) throw new Error(`Unexpected scene order at index ${index}.`);
  if (!fs.existsSync(path.join(root, scene.src))) {
    throw new Error(`Scene ${scene.id} artwork is missing: ${scene.src}`);
  }
}

fs.mkdirSync(output, { recursive: true });
for (const relative of ["index.html", "style.css", "phase1.css", "phase1.js", "config.js"]) {
  fs.copyFileSync(path.join(root, relative), path.join(output, relative));
}
fs.cpSync(path.join(root, "assets"), path.join(output, "assets"), { recursive: true });

console.log(`Static production build created at ${output}`);
console.log(`Validated ${mapping.scenes.length} mapped scene artworks.`);
