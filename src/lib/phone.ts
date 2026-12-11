/** Маска +7 (XXX) XXX-XX-XX для российских номеров; иные номера оставляет как есть. */
export function formatPhoneInput(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (!d) return "";
  if (d[0] === "8") d = "7" + d.slice(1);
  if (d[0] === "9") d = "7" + d;
  if (d[0] !== "7") return "+" + d.slice(0, 15);
  d = d.slice(0, 11);
  let out = "+7";
  if (d.length > 1) out += " (" + d.slice(1, 4);
  if (d.length >= 4) out += ")";
  if (d.length > 4) out += " " + d.slice(4, 7);
  if (d.length > 7) out += "-" + d.slice(7, 9);
  if (d.length > 9) out += "-" + d.slice(9, 11);
  return out;
}

export function isValidPhone(p: string) {
  const d = p.replace(/\D/g, "");
  return d.length >= 10 && d.length <= 15;
}
