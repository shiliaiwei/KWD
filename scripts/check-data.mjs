import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const serialized = readFileSync("data/road-signs.json", "utf8").trim();
const signs = JSON.parse(serialized);
const versionData = readFileSync("data/sign-image-versions.json", "utf8").trim();
const imageVersions = JSON.parse(versionData);
const source = JSON.parse(readFileSync("data/source.json", "utf8"));
const sha256 = (text) => createHash("sha256").update(text).digest("hex");
const codes = new Set(signs.map((sign) => sign.sign_metadata.topic_code));
const groups = new Set(signs.map((sign) => sign.sign_metadata.sub_group));
const imageReference = /\b(?:reference|attached|uploaded|provided|input|source) images?\b|\(image [a-z]\)|\.(?:svg|png|jpe?g|webp)\b/i;

if (signs.length !== 247 || source.count !== signs.length) throw new Error("Sign count changed");
if (codes.size !== signs.length) throw new Error("Duplicate topic code found");
if (groups.size !== 15) throw new Error("Road safety category count changed");
for (const sign of signs) {
  const data = sign.sign_metadata;
  for (const key of ["topic_code", "sub_group", "name_km", "name_en", "description_km", "description_en"]) {
    if (!data[key]) throw new Error(`Missing ${key}: ${data.topic_code}`);
  }
  if ("primary_image_url" in data.media || /https?:\/\//i.test(JSON.stringify(sign))) {
    throw new Error("Unexpected URL in prompt record: " + data.topic_code);
  }
  if (!Number.isInteger(imageVersions[data.media.primary_image_code])) {
    throw new Error("Missing image version: " + data.topic_code);
  }
  if (!sign.master_video_prompt || !sign.synchronized_dialogue_script?.lines?.length) {
    throw new Error(`Incomplete sign: ${data.topic_code}`);
  }
  const promptText = [
    sign.master_video_prompt,
    sign.cast.instructor.prompt,
    sign.cast.child.prompt,
    ...sign.synchronized_dialogue_script.lines.flatMap(({ action, dialogue }) => [action, dialogue]),
  ];
  if (promptText.some((text) => imageReference.test(text))) {
    throw new Error(`Unexpected image reference in prompt: ${data.topic_code}`);
  }
}
if (sha256(serialized) !== source.sha256) throw new Error("Road safety source hash changed");
if (sha256(versionData) !== source.imageVersionsSha256) throw new Error("Image versions hash changed");

if (process.argv.includes("--live")) {
  const response = await fetch(source.source);
  if (!response.ok) throw new Error(`Live page returned ${response.status}`);
  const html = await response.text();
  const match = html.match(/var ROAD_SIGNS = (\[[\s\S]*?\]);\s*<\/script>/);
  if (!match) throw new Error("Live road safety data not found");
  // Check the original import independently of edits to the prompts.
  if (sha256(JSON.stringify(JSON.parse(match[1]))) !== source.importedSha256) {
    throw new Error("Live road safety data no longer matches the imported snapshot");
  }
}

console.log(`Verified ${signs.length} signs in ${groups.size} categories${process.argv.includes("--live") ? " against live page" : ""}.`);
