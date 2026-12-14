// Site-wide settings that are the same in every language.

export const site = {
  name: "Chiodo Fisso",
  town: "Tolmezzo",

  /**
   * The site's address once it is online, e.g. "https://www.chiodofisso.it" (no slash at the end).
   * Search engines need it for the full links to each language. Empty: links stay relative.
   */
  url: "",

  /**
   * Who runs the site: shown in the footer and in the privacy notice (/it/privacy).
   * TO FILL IN before going live. An empty value is simply not shown, and the build prints
   * a reminder while any is missing.
   */
  legal: {
    /** Full legal name, e.g. "ASD Chiodo Fisso" */
    name: "",
    /** Registered address (sede legale) */
    address: "",
    /** Codice fiscale */
    taxCode: "",
    /** Partita IVA, if the association has one (it must then be shown on the site) */
    vatNumber: "",
    /** Email for privacy questions and requests */
    privacyEmail: "",
  },

  /** WhatsApp number in international format, digits only. */
  whatsapp: "393386768193",
  whatsappDisplay: "338 676 8193",

  social: [
    { name: "Instagram", url: "https://www.instagram.com/chiodofisso_climbing/" },
    { name: "Facebook", url: "https://www.facebook.com/associazionechiodofisso" },
  ],

  /** The club's management system (Golee), where members sign up for the membership. */
  signupUrl: "https://golee.it/clubs/asd-chiodo-fisso",

  mapsUrl: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Via Officina Elettrica 7, 33028 Tolmezzo UD"),

  /** Merch section and menu entry. Temporarily off: set to true to show it again. */
  merch: false,

  /**
   * In the footer, each as its logo (in public/brand/sponsors/) linking to its site.
   */
  sponsors: [
    {
      name: "Il Farco",
      logo: { src: "/brand/sponsors/farco.png", width: 700, height: 536 },
      url: "https://ilfarco.it/",
    },
    {
      name: "Brazz",
      logo: { src: "/brand/sponsors/brazz-logo.png", width: 800, height: 513 },
      url: "https://brazz.it/",
    },
    {
      name: "FASI",
      logo: { src: "/brand/sponsors/fasi.png", width: 378, height: 506 },
      url: "https://www.federclimb.it/",
    },
    {
      name: "Mega Intersport",
      logo: { src: "/brand/sponsors/megaintersport.png", width: 900, height: 385 },
      url: "https://www.megaintersport.it/",
    },
    {
      name: "PrimaCassa",
      logo: { src: "/brand/sponsors/primacassa.png", width: 1300, height: 160 },
      url: "https://www.primacassafvg.it/filiali/tolmezzo/",
    },
  ],
} as const;

export function whatsappUrl(message?: string) {
  return `https://wa.me/${site.whatsapp}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}
