import type { Dictionary } from "@/app/[lang]/dictionaries";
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
 * prices (tiers) shows them as a price list; add-ons (shoe rental) go in a centred strip underneath.
 * The highlighted plan (the yearly membership) has a button to sign up online (Golee).
 * Shown inside the hours sign (see Hours), with its own anchor for the "Abbonamenti" menu link.
 */
export default async function Plans({ lang, dict }: { lang: Locale; dict: Dictionary["plans"] }) {
  const all = await getPlans();
  const plans = all.filter((plan) => !plan.addon);
  const addons = all.filter((plan) => plan.addon);

  return (
    <section id="plans" aria-labelledby="plans-title" className="mt-10">
      <h3 id="plans-title" className="display mb-4 text-[clamp(1.3rem,4.6vw,2rem)]">
        {dict.title}
      </h3>
      {plans.length === 0 ? (
        <p className="display text-xl">{dict.empty}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]">
          {plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} lang={lang} signup={dict.signup} />
          ))}
        </ul>
      )}

      {addons.length > 0 && (
        <ul className="mt-4 space-y-3">
          {addons.map((addon) => {
            const period = pick(addon.period, lang);
            return (
              <li
                key={addon.id}
                className="rise flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-xl border-2 border-dashed border-ink bg-paper px-3 py-3 text-center sm:px-4"
              >
                <span
                  aria-hidden="true"
                  className="display grid size-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-orange text-xl leading-none"
                >
                  +
                </span>
                <p className="min-w-0">
                  <span className="display break-words text-base hyphens-auto sm:text-lg">{pick(addon.name, lang)}</span>
                  {period && <span className="ml-2 text-sm font-semibold">{period}</span>}
                </p>
                {/* Centred; wraps under the name when the strip is narrow */}
                <span className="pop display shrink-0 text-[2rem] text-orange">{formatPrice(addon.priceCents, lang)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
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
        <dl className="mt-4 space-y-1">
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
