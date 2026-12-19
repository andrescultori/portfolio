import { readFileSync } from "node:fs";

/* Reads js/social.js as text and extracts SOCIAL_LINKS values with a regex
   (never eval/require it — it's a plain config file, not a module). */
export function loadSocialLinks(filePath) {
  const text = readFileSync(filePath, "utf8");

  const get = (key) => {
    const m = text.match(new RegExp(`${key}\\s*:\\s*["'\`]([^"'\`]*)["'\`]`));
    return m ? m[1] : "";
  };

  return {
    linkedin: get("linkedin"),
    instagram: get("instagram"),
    github: get("github") || "https://github.com/andrescultori",
    email: get("email"),
    resume: get("resume"),
    booking: get("booking"),
    whatsapp: get("whatsapp").replace(/\D/g, ""),
    cv_en: get("cv_en"),
    cv_pt: get("cv_pt"),
  };
}
