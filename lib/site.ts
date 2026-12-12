// Site-wide settings that are the same in every language.

export const site = {
  name: "Chiodo Fisso",
  town: "Tolmezzo",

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

  /**
   * The content spreadsheet on Google Sheets: courses, prices and events (see README).
   * Each tab's "Publish to web" link as CSV (https://docs.google.com/spreadsheets/d/e/.../pub?gid=...&single=true&output=csv).
   * While a link is empty, the site uses the template in content/ (corsi.csv, prezzi.csv, eventi.csv).
   */
  sheets: {
    corsi:
      "https://docs.google.com/spreadsheets/d/e/2PACX-1vTdrG3AX82cc1errKR4HdS1z77ISNPdBHHZD1g5_z5Ie-wtysJQ6F3Tld1Q_pHN-IFcU-pBCjkL17hv/pub?gid=1922743949&single=true&output=csv",
    prezzi: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSCuMpxrttL0DV8rMSI31O6P5aq2otspv0_sAP1W-oWX8X_lR0VnrydKY_pd3nawJpka-tk2_ziqvLC/pub?gid=455842323&single=true&output=csv",
    eventi: "https://docs.google.com/spreadsheets/d/e/2PACX-1vTA3siAVNa0PYNFpS2DYCqa6qEkiDofwyHrkn20HtLA5w9FttPbVipewvxiGZ-vy-RfLVLM1twpmvE-/pub?gid=1357096295&single=true&output=csv",
  },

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
