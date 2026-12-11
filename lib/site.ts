// Site-wide settings that are the same in every language.

export const site = {
  name: "Chiodo Fisso",
  town: "Tolmezzo",

  /** WhatsApp number in international format, digits only. */
  whatsapp: "393387865786",
  whatsappDisplay: "338 786 5786",

  /** Social handle from the design. Check that each profile URL is correct. */
  socialHandle: "@chiodofissotolmezzo",
  social: [
    { name: "Instagram", url: "https://www.instagram.com/chiodofissotolmezzo" },
    { name: "Facebook", url: "https://www.facebook.com/chiodofissotolmezzo" },
    { name: "TikTok", url: "https://www.tiktok.com/@chiodofissotolmezzo" },
  ],

  mapsUrl: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Chiodo Fisso Tolmezzo"),

  sponsors: ["Farco", "Brazz", "FASI", "Megaintersport", "Primacassa"],
} as const;

export function whatsappUrl(message?: string) {
  return `https://wa.me/${site.whatsapp}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}
