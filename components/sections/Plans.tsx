import { Suspense } from "react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import CardsPlaceholder from "@/components/CardsPlaceholder";
import { ArrowIcon } from "@/components/icons";
import { intlLocale, pick, type Locale } from "@/lib/i18n";
import { getPlans } from "@/lib/content";
import { site } from "@/lib/site";
import type { Plan } from "@/types";

function formatPrice(cents: number, lang: Locale) {
  return new Intl.NumberFormat(intlLocale[lang], {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

/**
 * "Come accedere": one ticket per plan, the highlighted one inverted. A plan with reduced
 * prices (tiers) shows them as a price list; add-ons (shoe rental) are small lines at the bottom of their card.
 * The highlighted plan (the yearly membership) has a button to sign up online (Golee).
 * Shown inside the hours sign (see Hours), with its own anchor for the "Abbonamenti" menu link.
 * The title shows at once; the cards follow when the prices have come from the spreadsheet.
 */
export default function Plans({ lang, dict }: { lang: Locale; dict: Dictionary["plans"] }) {
  return (
    <section id="plans" aria-labelledby="plans-title" className="mt-10">
      <h3 id="plans-title" className="display mb-4 text-[clamp(1.3rem,4.6vw,2rem)]">
        {dict.title}
      </h3>
      <Suspense fallback={<CardsPlaceholder count={2} className={GRID} cardClassName="h-72" />}>
        <PlanList lang={lang} dict={dict} />
      </Suspense>
    </section>
  );
}

const GRID = "grid gap-4 sm:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]";

async function PlanList({ lang, dict }: { lang: Locale; dict: Dictionary["plans"] }) {
  const plans = await getPlans();
  if (plans.length === 0) return <p className="display text-xl">{dict.empty}</p>;
  return (
    <ul className={GRID}>
      {plans.map((plan) => (
        <PlanCard key={plan.id} plan={plan} lang={lang} signup={dict.signup} />
      ))}
    </ul>
  );
}

function PlanCard({ plan, lang, signup }: { plan: Plan; lang: Locale; signup: string }) {
  const period = pick(plan.period, lang);
  const features = plan.features.map((feature) => pick(feature, lang));
  // A price list card (single entry) is centred: name and prices together in the middle
  const list = plan.tiers.length > 0;

  return (
    <li
      className={`rise relative flex min-w-0 flex-col rounded-xl border-2 border-ink p-3 sm:p-5 ${list ? "justify-center" : ""} ${
        plan.highlighted ? "bg-ink text-paper shadow-[4px_4px_0_var(--orange)]" : "bg-paper"
      }`}
    >
      {plan.highlighted && (
        <span aria-hidden="true" className="absolute -top-3 right-4 rounded-full border-2 border-ink bg-sun px-2 text-sm text-ink">
          ★
        </span>
      )}
      {/* Long German words only get hyphenated on the narrowest phones */}
      <h4 className={`display break-words text-base max-[380px]:hyphens-auto sm:text-lg ${list ? "text-center" : ""}`}>
        {pick(plan.name, lang)}
      </h4>
      {features.length > 0 && (
        <ul className={`mt-2 space-y-1 text-sm ${plan.highlighted ? "text-paper/75" : "text-muted"}`}>
          {features.map((feature) => (
            <li key={feature} className="flex gap-2">
              <span aria-hidden="true" className="text-orange">●</span>
              {feature}
            </li>
          ))}
        </ul>
      )}

      {list ? (
        // A price board: who, a dotted leader, the price. The main price is the first row.
        <dl className="mt-4 space-y-3">
          {[{ label: plan.period, priceCents: plan.priceCents }, ...plan.tiers].map((tier) => (
            <div key={pick(tier.label, lang)} className="flex items-baseline gap-2">
              <dt className="whitespace-nowrap text-sm font-semibold">{pick(tier.label, lang)}</dt>
              <span aria-hidden="true" className="min-w-0 flex-1 border-b-2 border-dotted border-ink/30" />
              <dd className="pop display text-[clamp(1.25rem,6.5vw,2rem)] leading-none text-orange tabular-nums">
                {formatPrice(tier.priceCents, lang)}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-4">
          <span className="pop display text-[clamp(2rem,10vw,2.6rem)] text-orange">{formatPrice(plan.priceCents, lang)}</span>
          {period && <span className="text-sm font-semibold">{period}</span>}
        </p>
      )}

      {plan.extras.length > 0 && (
        // Extras (shoe rental) stay quiet: small lines under a dashed rule, so the main prices lead
        <dl className={`mt-5 space-y-1 border-t-2 border-dashed pt-3 ${plan.highlighted ? "border-paper/30" : "border-ink/20"}`}>
          {plan.extras.map((extra) => (
            <div key={pick(extra.label, lang)} className="flex items-baseline justify-center gap-3 text-base">
              <dt className="font-semibold">{pick(extra.label, lang)}</dt>
              <dd className="display text-xl text-orange tabular-nums">{formatPrice(extra.priceCents, lang)}</dd>
            </div>
          ))}
        </dl>
      )}

      {plan.highlighted && (
        // On the dark card the button's hard shadow is paper instead of ink
        <a
          href={site.signupUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn mt-5 w-full shadow-[4px_4px_0_var(--paper)] max-[380px]:px-3 max-[380px]:text-[0.8rem] hover:shadow-[5px_5px_0_var(--paper)] active:shadow-[1px_1px_0_var(--paper)]"
        >
          {signup}
          <ArrowIcon className="h-4 w-4 -rotate-45" />
        </a>
      )}
    </li>
  );
}
