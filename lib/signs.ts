import roadSigns from "@/data/road-signs.json";
import signImageVersions from "@/data/sign-image-versions.json";
export { signHref } from "@/lib/urls";

type Character = { name: string; role: string; prompt: string };

export type RoadSign = {
  index: number;
  sign_metadata: {
    topic_code: string;
    sub_group: string;
    name_en: string;
    name_km: string;
    description_en: string;
    description_km: string;
    media: {
      primary_image_code: string;
      audio_en_code: string;
      audio_km_code: string;
    };
  };
  cast: {
    instructor: Character | null;
    child: Character;
    supporting_children: Character[];
    animals: Character[];
  };
  environment: { name: string; description: string };
  master_video_prompt: string;
  synchronized_dialogue_script: {
    language: string;
    lines: { timecode: string; speaker: string; action: string; dialogue: string }[];
  };
};

export type SignSummary = {
  code: string;
  group: string;
  nameKm: string;
  nameEn: string;
  imageUrl: string;
};

export const signs = roadSigns as RoadSign[];

// Keep display URLs out of the records used for copy and JSON export.
const imageVersions: Record<string, number> = signImageVersions;

export function getSignImageUrl(sign: RoadSign) {
  const file = sign.sign_metadata.media.primary_image_code;
  const version = imageVersions[file];
  if (!version) throw new Error(`Missing image version for ${file}`);
  return `https://res.cloudinary.com/dpgivqzrl/image/upload/v${version}/${file}`;
}

export const categoryLabels: Record<string, string> = {
  "Warning Signs": "សញ្ញាព្រមាន",
  "Prohibitory Signs": "សញ្ញាហាមឃាត់",
  "Informative Signs": "សញ្ញាផ្តល់ព័ត៌មាន",
  "Supplementary Signs": "សញ្ញាបន្ថែម",
  "Longitudinal Markings": "គំនូសតាមបណ្តោយ",
  "Temporary Signs": "សញ្ញាបណ្តោះអាសន្ន",
  "Traffic Lights": "ភ្លើងសញ្ញាចរាចរណ៍",
  "Priority Signs": "សញ្ញាអាទិភាព",
  "Sign Posts": "បង្គោលសញ្ញា",
  "Other Road Markings": "គំនូសផ្លូវផ្សេងៗ",
  "Arrows Markings": "គំនូសព្រួញ",
  "Street Name Signs": "ស្លាកឈ្មោះផ្លូវ",
  "Traffic Police Signals": "សញ្ញានគរបាលចរាចរណ៍",
  "Buildup Area Boundary Signs": "សញ្ញាព្រំប្រទល់ទីប្រជុំជន",
  "Transverse Markings": "គំនូសកាត់ទទឹង",
};

const preferredCategoryOrder = Object.keys(categoryLabels);

export const categories = preferredCategoryOrder.map((name) => ({
  name,
  label: categoryLabels[name],
  count: signs.filter((sign) => sign.sign_metadata.sub_group === name).length,
}));

const featuredCodes = ["PW03-R3-01", "PW03-G4-03", "PW03-W2-01"];

export const summaries: SignSummary[] = signs
  .map((sign) => ({
    code: sign.sign_metadata.topic_code,
    group: sign.sign_metadata.sub_group,
    nameKm: sign.sign_metadata.name_km,
    nameEn: sign.sign_metadata.name_en,
    imageUrl: getSignImageUrl(sign),
  }))
  .sort((a, b) => {
    const aPosition = featuredCodes.indexOf(a.code);
    const bPosition = featuredCodes.indexOf(b.code);
    return (aPosition < 0 ? featuredCodes.length : aPosition) - (bPosition < 0 ? featuredCodes.length : bPosition);
  });

export function getSign(code: string) {
  return signs.find((sign) => sign.sign_metadata.topic_code.toLowerCase() === code.toLowerCase());
}
