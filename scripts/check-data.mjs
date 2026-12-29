import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const serialized = readFileSync("data/road-signs.json", "utf8").trim();
const signs = JSON.parse(serialized);
const source = JSON.parse(readFileSync("data/source.json", "utf8"));
const hash = createHash("sha256").update(serialized).digest("hex");
const codes = new Set(signs.map((sign) => sign.sign_metadata.topic_code));
const groups = new Set(signs.map((sign) => sign.sign_metadata.sub_group));

if (signs.length !== 247 || source.count !== signs.length) throw new Error("Sign count changed");
if (codes.size !== signs.length) throw new Error("Duplicate topic code found");
if (groups.size !== 15) throw new Error("Road safety category count changed");
if (hash !== source.sha256) throw new Error("Road safety source hash changed");
for (const sign of signs) {
  const data = sign.sign_metadata;
  for (const key of ["topic_code", "sub_group", "name_km", "name_en", "description_km", "description_en"]) {
    if (!data[key]) throw new Error(`Missing ${key}: ${data.topic_code}`);
  }
  if (!data.media.primary_image_url || !sign.master_video_prompt || !sign.synchronized_dialogue_script?.lines?.length) {
    throw new Error(`Incomplete sign: ${data.topic_code}`);
  }
}

if (process.argv.includes("--live")) {
  const response = await fetch(source.source);
  if (!response.ok) throw new Error(`Live page returned ${response.status}`);
  const html = await response.text();
  const match = html.match(/var ROAD_SIGNS = (\[[\s\S]*?\]);\s*<\/script>/);
  if (!match) throw new Error("Live road safety data not found");
  if (JSON.stringify(JSON.parse(match[1])) !== serialized) throw new Error("Live road safety data no longer matches snapshot");
}

console.log(`Verified ${signs.length} signs in ${groups.size} categories${process.argv.includes("--live") ? " against live page" : ""}.`);
