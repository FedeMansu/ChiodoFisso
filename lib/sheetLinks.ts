import "server-only";

/**
 * The content spreadsheet on Google Sheets: courses, prices and events (see README).
 * Each tab's "Publish to web" link as CSV (https://docs.google.com/spreadsheets/d/e/.../pub?gid=...&single=true&output=csv).
 * While a link is empty, the site uses the template in content/ (corsi.csv, prezzi.csv, eventi.csv).
 *
 * Kept apart from lib/site.ts, which is also used in the browser: "server-only" makes the build
 * fail if browser code imports this file, so the links never end up in the public JavaScript.
 */
export const sheetLinks = {
  corsi:
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vTdrG3AX82cc1errKR4HdS1z77ISNPdBHHZD1g5_z5Ie-wtysJQ6F3Tld1Q_pHN-IFcU-pBCjkL17hv/pub?gid=1922743949&single=true&output=csv",
  prezzi: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSCuMpxrttL0DV8rMSI31O6P5aq2otspv0_sAP1W-oWX8X_lR0VnrydKY_pd3nawJpka-tk2_ziqvLC/pub?gid=455842323&single=true&output=csv",
  eventi: "https://docs.google.com/spreadsheets/d/e/2PACX-1vTA3siAVNa0PYNFpS2DYCqa6qEkiDofwyHrkn20HtLA5w9FttPbVipewvxiGZ-vy-RfLVLM1twpmvE-/pub?gid=1357096295&single=true&output=csv",
};
