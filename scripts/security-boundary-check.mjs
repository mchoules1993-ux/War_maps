import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const clientDirs = ["src/components"];
const forbiddenClientPatterns = [
  /query\.wikidata\.org/,
  /api\.worldbank\.org/,
  /www\.loc\.gov/,
  /SPARQL/i,
  /WAR_MAPS_REFRESH_TOKEN/,
  /fetch\(\s*["'`]https?:\/\//,
];

function files(dir) {
  const abs = join(root, dir);
  return readdirSync(abs).flatMap((name) => {
    const path = join(abs, name);
    if (statSync(path).isDirectory()) return files(join(dir, name));
    return [path];
  });
}

const failures = [];
for (const dir of clientDirs) {
  for (const file of files(dir)) {
    if (!/\.(ts|tsx)$/.test(file)) continue;
    const text = readFileSync(file, "utf-8");
    for (const pattern of forbiddenClientPatterns) {
      if (pattern.test(text)) failures.push(`${file} matched ${pattern}`);
    }
  }
}

if (failures.length) {
  console.error("Security boundary check failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("Security boundary check passed.");
