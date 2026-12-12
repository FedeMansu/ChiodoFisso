import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import SignPanel from "@/components/wall/SignPanel";
import "./globals.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });

export const metadata: Metadata = {
  title: "404 · Chiodo Fisso",
};

// Shown for any URL that matches no route. It bypasses the [lang] layout,
// so the message is written in all three languages.
export default function GlobalNotFound() {
  return (
    <html lang="it" className={archivo.variable}>
      <body className="grid min-h-screen place-items-center px-6 text-center">
        <main className="sign max-w-md p-8">
          <SignPanel />
          <Image src="/brand/capretta.png" alt="" width={120} height={123} className="mx-auto" />
          <p className="display mt-4 text-7xl text-orange">404</p>
          <p className="display-narrow mt-3 text-sm">Pagina non trovata · Seite nicht gefunden · Page not found</p>
          <nav className="mt-8 flex flex-wrap justify-center gap-3">
            <Link className="btn btn-sm" href="/it">Italiano</Link>
            <Link className="btn btn-sm" href="/de">Deutsch</Link>
            <Link className="btn btn-sm" href="/en">English</Link>
          </nav>
        </main>
      </body>
    </html>
  );
}
