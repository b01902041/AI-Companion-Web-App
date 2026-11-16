import sharp from "sharp";
import { writeFile } from "node:fs/promises";
const palettes = {
  pooh: ["#c99d64", "#e1b77c", "#f0d3a5", "#b5824b"],
  clover: ["#eadbd2", "#f6ebe2", "#fff4ec", "#d8b9b3"],
  moss: ["#9daa79", "#b6c590", "#e1dfaf", "#879667"],
  miso: ["#cb9a72", "#e3bc93", "#f4dbc1", "#b88764"],
};
for (const [name, [edge, body, light, dark]] of Object.entries(palettes)) {
  const ears =
    name === "clover"
      ? `<ellipse cx="137" cy="81" rx="25" ry="67" transform="rotate(-10 137 81)"/><ellipse cx="224" cy="80" rx="25" ry="67" transform="rotate(12 224 80)"/><g fill="#e9bcb5" stroke="none"><ellipse cx="137" cy="77" rx="11" ry="44" transform="rotate(-10 137 77)"/><ellipse cx="224" cy="76" rx="11" ry="44" transform="rotate(12 224 76)"/></g>`
      : name === "miso"
        ? '<path d="m105 137-4-77q40 5 64 42m35 0q22-37 56-42l-3 78"/>'
        : name === "moss"
          ? '<ellipse cx="125" cy="112" rx="36" ry="32"/><ellipse cx="235" cy="112" rx="36" ry="32"/>'
          : `<circle cx="111" cy="110" r="34"/><circle cx="249" cy="110" r="34"/><g fill="${dark}" stroke="none" opacity=".35"><circle cx="111" cy="110" r="21"/><circle cx="249" cy="110" r="21"/></g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="400" viewBox="0 0 360 400"><defs><radialGradient id="fur" cx="40%" cy="30%" r="75%"><stop stop-color="${light}"/><stop offset=".5" stop-color="${body}"/><stop offset="1" stop-color="${edge}"/></radialGradient><filter id="soft"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#705440" flood-opacity=".14"/></filter><pattern id="stitch" width="8" height="8" patternUnits="userSpaceOnUse"><path d="m2 2 1 1m3 2 1 1" stroke="#fff" stroke-opacity=".14" stroke-width="1"/></pattern></defs><g stroke="${edge}" stroke-width="2.5" stroke-linejoin="round" fill="url(#fur)" filter="url(#soft)">${ears}<ellipse cx="180" cy="277" rx="77" ry="88"/><ellipse cx="103" cy="267" rx="28" ry="55" transform="rotate(24 103 267)"/><ellipse cx="257" cy="267" rx="28" ry="55" transform="rotate(-24 257 267)"/><ellipse cx="123" cy="343" rx="42" ry="29" transform="rotate(-12 123 343)"/><ellipse cx="237" cy="343" rx="42" ry="29" transform="rotate(12 237 343)"/><ellipse cx="180" cy="171" rx="91" ry="80"/><ellipse cx="180" cy="283" rx="49" ry="58" fill="${light}" stroke="none" opacity=".65"/><ellipse cx="180" cy="200" rx="38" ry="26" fill="${light}" stroke="none"/><g fill="#554437" stroke="none"><ellipse cx="147" cy="166" rx="6" ry="7"/><ellipse cx="213" cy="166" rx="6" ry="7"/><ellipse cx="180" cy="189" rx="10" ry="7"/></g><g fill="white" stroke="none"><circle cx="149" cy="163" r="1.8"/><circle cx="215" cy="163" r="1.8"/></g><path d="M180 194v9m-12-1q12 13 24 0" fill="none" stroke="#66503f" stroke-width="2.5" stroke-linecap="round"/><g fill="#db9785" stroke="none" opacity=".55"><ellipse cx="126" cy="190" rx="14" ry="8"/><ellipse cx="234" cy="190" rx="14" ry="8"/></g><path d="M180 250v71" stroke="${edge}" stroke-width="1.5" stroke-dasharray="3 5" opacity=".5"/>${name === "miso" ? '<path d="m124 193-30-4m29 13-30 4m143-13 30-4m-29 13 30 4" stroke="#ac805e" fill="none"/>' : ""}${name === "pooh" ? '<path d="m147 231 33 9 33-9-6 26-27-8-27 8z" fill="#9a654e" stroke="#8e624e"/><circle cx="180" cy="243" r="7" fill="#ad7b60"/>' : ""}<ellipse cx="180" cy="171" rx="90" ry="79" fill="url(#stitch)" stroke="none"/></g></svg>`;
  await writeFile(`public/plushies/${name}.svg`, svg);
  await sharp(Buffer.from(svg)).png().toFile(`public/plushies/${name}.png`);
}
