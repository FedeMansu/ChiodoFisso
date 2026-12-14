import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import Footer from "@/components/Footer";
import Logo from "@/components/Logo";
import Sign from "@/components/wall/Sign";
import { hasLocale, intlLocale, localeNames, locales, type Locale } from "@/lib/i18n";
import { site } from "@/lib/site";
import { getDictionary } from "../dictionaries";

/**
 * The privacy notice (GDPR art. 13), in each language. The association's details come from
 * site.legal in lib/site.ts; while some are missing the text falls back to the site's name and
 * its contacts, and the build prints a reminder. Have the text checked by the association.
 */

/** Change it whenever the text below changes */
const UPDATED = "2026-12-14";

const { legal } = site;

const TITLES: Record<Locale, string> = {
  it: "Informativa sulla privacy",
  de: "Datenschutzerklärung",
  en: "Privacy notice",
};

const BACK: Record<Locale, string> = { it: "Torna al sito", de: "Zurück zur Website", en: "Back to the site" };

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return {
    title: `${TITLES[lang]} · ${site.name}`,
    alternates: {
      canonical: `/${lang}/privacy`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}/privacy`])),
    },
  };
}

export default async function Privacy({ params }: PageProps<"/[lang]/privacy">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  const missing = (["name", "address", "taxCode", "privacyEmail"] as const).filter((key) => !legal[key]);
  if (missing.length > 0) {
    console.warn(`Privacy notice: fill in site.legal (${missing.join(", ")}) in lib/site.ts before going live.`);
  }

  const updated = new Intl.DateTimeFormat(intlLocale[lang], { dateStyle: "long", timeZone: "Europe/Rome" }).format(
    new Date(`${UPDATED}T12:00:00+01:00`),
  );

  return (
    <>
      <header className="border-b-2 border-ink bg-paper">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 sm:px-8">
          <Link href={`/${lang}`} aria-label={site.name}>
            <Logo />
          </Link>
          <ul aria-label={dict.nav.language} className="flex gap-1">
            {locales.map((locale) => (
              <li key={locale}>
                <Link
                  href={`/${locale}/privacy`}
                  hrefLang={locale}
                  lang={locale}
                  title={localeNames[locale]}
                  aria-current={locale === lang ? "true" : undefined}
                  className={`display block rounded-md border-2 px-2 py-1 text-xs transition-colors ${
                    locale === lang ? "border-ink bg-orange" : "border-transparent hover:border-orange"
                  }`}
                >
                  {locale}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </header>

      <main className="flex-1 py-4">
        <Sign id="privacy" side="left" title={TITLES[lang]}>
          <div className="max-w-prose space-y-6 text-[0.95rem] leading-relaxed">
            {TEXT[lang].map((section) => (
              <section key={section.title}>
                <h2 className="display-narrow mb-1 text-base font-black">{section.title}</h2>
                <div className="space-y-2">{section.body}</div>
              </section>
            ))}
            <p className="text-sm text-muted">{format(lang, updated)}</p>
            <Link href={`/${lang}`} className="btn btn-sm">
              {BACK[lang]}
            </Link>
          </div>
        </Sign>
      </main>

      <Footer lang={lang} dict={dict} />
    </>
  );
}

const format = (lang: Locale, date: string) =>
  ({ it: `Ultimo aggiornamento: ${date}`, de: `Zuletzt aktualisiert: ${date}`, en: `Last updated: ${date}` })[lang];

// ---- The text

const controller = legal.name || site.name;
const email = legal.privacyEmail ? (
  <a href={`mailto:${legal.privacyEmail}`} className="font-semibold underline decoration-orange decoration-2 underline-offset-2">
    {legal.privacyEmail}
  </a>
) : null;
const ext = (href: string, label: string) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="font-semibold underline decoration-orange decoration-2 underline-offset-2">
    {label}
  </a>
);

const TEXT: Record<Locale, { title: string; body: ReactNode }[]> = {
  it: [
    {
      title: "Chi tratta i dati",
      body: (
        <p>
          Il titolare del trattamento è {controller}
          {legal.address && `, ${legal.address}`}
          {legal.taxCode && `, C.F. ${legal.taxCode}`}. Questa pagina spiega quali dati personali vengono trattati quando visiti
          il sito, come previsto dall&apos;art. 13 del Regolamento (UE) 2016/679 (GDPR).{" "}
          {email ? <>Per qualsiasi domanda sulla privacy puoi scrivere a {email}.</> : <>Per qualsiasi domanda puoi usare i contatti indicati sul sito.</>}
        </p>
      ),
    },
    {
      title: "Dati di navigazione",
      body: (
        <p>
          Quando visiti il sito, il fornitore che lo ospita registra automaticamente alcuni dati tecnici: indirizzo IP, tipo di
          browser, pagina richiesta, data e ora. Servono a far funzionare il sito e a proteggerlo da abusi (legittimo interesse,
          art. 6.1.f GDPR) e sono conservati solo per il tempo necessario a questi scopi. Non li usiamo per identificarti né per
          profilarti.
        </p>
      ),
    },
    {
      title: "Cookie",
      body: (
        <p>
          Il sito non usa cookie né strumenti di analisi o di tracciamento. La lingua viene scelta in base alle impostazioni del
          tuo browser, senza salvare nulla sul tuo dispositivo. Foto e caratteri sono forniti dal nostro server: per caricarli il
          tuo browser non si collega a Google né ad altri servizi esterni.
        </p>
      ),
    },
    {
      title: "Se ci contatti",
      body: (
        <p>
          Se ci scrivi su WhatsApp o per email, usiamo il tuo numero o indirizzo e quello che ci scrivi solo per risponderti
          (art. 6.1.b GDPR) e li conserviamo per il tempo necessario a farlo.
        </p>
      ),
    },
    {
      title: "Servizi esterni",
      body: (
        <p>
          Il sito contiene link a servizi esterni: WhatsApp, Instagram e Facebook (Meta), Golee (iscrizioni e tesseramento),
          Google Maps e Google Foto (gli album degli eventi). Se li apri, i tuoi dati sono trattati da quei servizi secondo le
          loro informative sulla privacy.
        </p>
      ),
    },
    {
      title: "I tuoi diritti",
      body: (
        <p>
          Puoi chiedere in ogni momento di accedere ai tuoi dati, correggerli, cancellarli, limitarne il trattamento, opporti al
          trattamento o riceverli in un formato portabile (artt. 15–22 GDPR), usando il contatto indicato sopra. Hai anche il
          diritto di presentare reclamo al Garante per la protezione dei dati personali (
          {ext("https://www.garanteprivacy.it", "garanteprivacy.it")}).
        </p>
      ),
    },
  ],
  de: [
    {
      title: "Verantwortlicher",
      body: (
        <p>
          Verantwortlich für die Datenverarbeitung ist {controller}
          {legal.address && `, ${legal.address}`}
          {legal.taxCode && `, Steuernummer (C.F.) ${legal.taxCode}`}. Diese Seite erklärt nach Art. 13 der Verordnung (EU)
          2016/679 (DSGVO), welche personenbezogenen Daten beim Besuch der Website verarbeitet werden.{" "}
          {email ? <>Bei Fragen zum Datenschutz schreib an {email}.</> : <>Bei Fragen nutze die auf der Website angegebenen Kontakte.</>}
        </p>
      ),
    },
    {
      title: "Zugriffsdaten",
      body: (
        <p>
          Beim Besuch der Website speichert der Hosting-Anbieter automatisch einige technische Daten: IP-Adresse, Browsertyp,
          aufgerufene Seite, Datum und Uhrzeit. Sie dienen dem Betrieb der Website und ihrem Schutz vor Missbrauch (berechtigtes
          Interesse, Art. 6 Abs. 1 lit. f DSGVO) und werden nur so lange gespeichert, wie es dafür nötig ist. Wir nutzen sie
          weder, um dich zu identifizieren, noch für Profile.
        </p>
      ),
    },
    {
      title: "Cookies",
      body: (
        <p>
          Die Website verwendet keine Cookies und keine Analyse- oder Tracking-Werkzeuge. Die Sprache wird anhand der
          Einstellungen deines Browsers gewählt, ohne etwas auf deinem Gerät zu speichern. Fotos und Schriften kommen von unserem
          Server: Dein Browser verbindet sich dafür weder mit Google noch mit anderen externen Diensten.
        </p>
      ),
    },
    {
      title: "Wenn du uns kontaktierst",
      body: (
        <p>
          Wenn du uns per WhatsApp oder E-Mail schreibst, nutzen wir deine Nummer oder Adresse und deine Nachricht nur, um dir zu
          antworten (Art. 6 Abs. 1 lit. b DSGVO), und bewahren sie nur so lange auf, wie es dafür nötig ist.
        </p>
      ),
    },
    {
      title: "Externe Dienste",
      body: (
        <p>
          Die Website enthält Links zu externen Diensten: WhatsApp, Instagram und Facebook (Meta), Golee (Anmeldung und
          Mitgliedschaft), Google Maps und Google Fotos (die Alben der Events). Wenn du sie öffnest, verarbeiten diese Dienste
          deine Daten nach ihren eigenen Datenschutzerklärungen.
        </p>
      ),
    },
    {
      title: "Deine Rechte",
      body: (
        <p>
          Du kannst jederzeit Auskunft über deine Daten verlangen, sie berichtigen oder löschen lassen, die Verarbeitung
          einschränken, ihr widersprechen oder die Daten in einem übertragbaren Format erhalten (Art. 15–22 DSGVO), über den oben
          genannten Kontakt. Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren, in Italien beim Garante
          per la protezione dei dati personali ({ext("https://www.garanteprivacy.it", "garanteprivacy.it")}).
        </p>
      ),
    },
  ],
  en: [
    {
      title: "Who handles the data",
      body: (
        <p>
          The data controller is {controller}
          {legal.address && `, ${legal.address}`}
          {legal.taxCode && `, tax code (C.F.) ${legal.taxCode}`}. This page explains which personal data is processed when you
          visit the site, as required by art. 13 of Regulation (EU) 2016/679 (GDPR).{" "}
          {email ? <>For any privacy question, write to {email}.</> : <>For any question, use the contacts given on the site.</>}
        </p>
      ),
    },
    {
      title: "Browsing data",
      body: (
        <p>
          When you visit the site, the hosting provider automatically records some technical data: IP address, browser type,
          page requested, date and time. It is needed to run the site and protect it from abuse (legitimate interest, art. 6.1.f
          GDPR) and is kept only as long as needed for that. We do not use it to identify you or to build a profile.
        </p>
      ),
    },
    {
      title: "Cookies",
      body: (
        <p>
          The site uses no cookies and no analytics or tracking tools. The language is chosen from your browser&apos;s settings,
          without storing anything on your device. Photos and fonts are served by our own server: your browser does not connect
          to Google or other outside services to load them.
        </p>
      ),
    },
    {
      title: "If you contact us",
      body: (
        <p>
          If you write to us on WhatsApp or by email, we use your number or address and your message only to reply to you (art.
          6.1.b GDPR), and keep them only as long as needed to do so.
        </p>
      ),
    },
    {
      title: "Outside services",
      body: (
        <p>
          The site links to outside services: WhatsApp, Instagram and Facebook (Meta), Golee (sign-up and membership), Google
          Maps and Google Photos (the event albums). If you open them, those services process your data under their own privacy
          policies.
        </p>
      ),
    },
    {
      title: "Your rights",
      body: (
        <p>
          You can ask at any time to access your data, correct or delete it, restrict or object to its processing, or receive it
          in a portable format (arts. 15–22 GDPR), using the contact above. You also have the right to complain to a data
          protection authority; in Italy, the Garante per la protezione dei dati personali (
          {ext("https://www.garanteprivacy.it", "garanteprivacy.it")}).
        </p>
      ),
    },
  ],
};
