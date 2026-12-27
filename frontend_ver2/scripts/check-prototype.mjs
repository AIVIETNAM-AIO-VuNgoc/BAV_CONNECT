import { accessSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
const runtime = "src/features/prototype/runtime";
for (const name of ["app.js", "terms.js", "about.js", "scene.js"]) {
  // Parse as ESM even in a package that does not declare type: module.
  execFileSync(process.execPath, ["--input-type=module", "--check"], {
    input: readFileSync(join(runtime, name)), stdio: ["pipe", "pipe", "inherit"],
  });
}
for (const css of ["style.css", "ux.css", "about.css", "mobile.css"]) {
  const content = readFileSync(join("public", css), "utf8");
  for (const [, name] of content.matchAll(/url\(\s*['"]?(?:\.\/)?assets\/([^'")\s]+)['"]?\s*\)/g)) {
    accessSync(join("public/assets", name));
  }
}
for (const asset of ["logo.png", "search.png", "hero-voxel.png", "auth-library.png", "products-photo.png", "bav-campus-pixel.woff"]) {
  accessSync(join("public/assets", asset));
}
const app = readFileSync(join(runtime, "app.js"), "utf8");
for (const token of ["mobile-dock", "dock-search", "mobile-more", "pegboard", "mountAbout", "mountTerms"]) {
  if (!app.includes(token)) throw new Error("Missing V35 feature: " + token);
}
console.log("V35 runtime syntax, asset references and feature markers: PASS");
