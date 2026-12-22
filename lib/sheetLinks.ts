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
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vTdrG3AX82cc1errKR4HdS1z77ISNPdBHHZD1g5_z5Ie-wtysJQ6F3Tld1Q_pHN-IFcU-pBCjkL17hv/pub?output=csv",
  prezzi: "https://docs.google.com/spreadsheets/d/e/2PACX-1vRTEU3k9ykz-KKlDOxXO_7u_3Y_5UAXplzv2sTl03dSMMnQEMlTigR6MuGqH5gnmWpsvfwqoNCkf3hq/pub?gid=905609407&single=true&output=csv",
  eventi: "https://docs.google.com/spreadsheets/d/e/2PACX-1vRokJWPRWJIXQGpJI7_Ut9FM1_y1o_FfbGVuL7K6ua_qcc2DnKamFOKn0FgAQZqQw8xh2mgYFF2K7f2/pub?gid=0&single=true&output=csv",
};
