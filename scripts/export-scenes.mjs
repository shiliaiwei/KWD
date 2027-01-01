import { readFileSync, writeFileSync } from "node:fs";

const signs = JSON.parse(readFileSync("data/road-signs.json", "utf8"));
const destination = "docs/characters/KWD-Instructor-Scenes.txt";
const settings = new Map();
const profiles = new Map();
const featured = new Set([
  "PW03-R3-01", "PW03-O1-05", "PW03-W1-43", "PW03-M3-04", "PW03-W1-15", "PW03-R1-19",
  "PW03-W1-17", "PW03-W1-09", "PW03-W2-10", "PW03-G2-02", "PW03-W1-21", "PW03-R1-20",
  "PW03-G4-03", "PW03-R1-02", "PW03-G4-01", "PW03-R1-04", "PW03-R1-31", "PW03-R1-32",
  "PW03-G4-06", "PW03-G4-07", "PW03-G4-08", "PW03-O1-01", "PW03-G4-10", "PW03-W2-01",
]);

for (const sign of signs) {
  const setting = sign.environment.name;
  if (!settings.has(setting)) settings.set(setting, []);
  const group = settings.get(setting);
  if (featured.has(sign.sign_metadata.topic_code)) group.unshift(sign);
  else group.push(sign);

  const { instructor, child, supporting_children, animals } = sign.cast;
  for (const actor of [instructor, child, ...supporting_children, ...animals]) {
    if (!actor) continue;
    const category = actor === instructor ? "Instructors" : animals.includes(actor) ? "Animals" : "Children";
    if (!profiles.has(actor.name)) profiles.set(actor.name, { ...actor, category, count: 0 });
    profiles.get(actor.name).count++;
  }
}

const lead = ({ cast }) => cast.instructor?.name ?? cast.child.name;
const number = (i) => String(i + 1).padStart(2, "0");
const groups = [...settings.entries()];
const adultLed = signs.filter(({ cast }) => cast.instructor).length;
const output = [
  "KWD   /   ROAD SAFETY",
  "Scene prompts and cast",
  `${groups.length} settings   ·   ${profiles.size} characters   ·   ${signs.length} video prompts`,
  `${adultLed} instructor-led lessons   ·   ${signs.length - adultLed} child-led lessons`,
  "",
  "01    One scene per setting",
  "02    Character descriptions",
  "03    Full prompts by setting",
  "",
  "Search for a sign code to find its full prompt. Each full prompt stands on its own.",
  "",
  "01    ONE SCENE PER SETTING",
  "",
];

groups.forEach(([setting, [sign]], index) => {
  const { instructor, child, supporting_children, animals } = sign.cast;
  const people = [instructor, child, ...supporting_children, ...animals].filter(Boolean);
  output.push(
    `${number(index)}   ${setting}   /   ${sign.sign_metadata.topic_code}   /   ${sign.sign_metadata.name_en}`,
    people.map(({ name }) => name).join("   ·   "),
    `Set the scene in ${sign.environment.description}.`
  );
  for (const { timecode, speaker, dialogue, action } of sign.synchronized_dialogue_script.lines) {
    output.push(`${timecode}   ${speaker}   “${dialogue}”`, action);
  }
  output.push("");
});

output.push("", "02    CHARACTER DESCRIPTIONS", "");
for (const section of ["Instructors", "Children", "Animals"]) {
  output.push(section.toUpperCase(), "");
  for (const { name, category, prompt, count } of profiles.values()) {
    if (category === section) output.push(`${name}   /   ${count} scenes`, prompt, "");
  }
}

output.push("", "03    FULL PROMPTS BY SETTING", "");
groups.forEach(([setting, group], index) => {
  output.push(`SETTING ${number(index)}    ${setting.toUpperCase()}    /    ${group.length} prompts`, "");
  for (const sign of group) {
    const { topic_code, name_en } = sign.sign_metadata;
    output.push(`${topic_code}   ·   ${name_en}   ·   ${lead(sign)}`, "", sign.master_video_prompt, "", "");
  }
});

const text = output.join("\n").trimEnd() + "\n";
if (process.argv.includes("--check")) {
  if (readFileSync(destination, "utf8") !== text) throw new Error("Run node scripts/export-scenes.mjs to refresh the scene guide.");
} else {
  writeFileSync(destination, text);
}
