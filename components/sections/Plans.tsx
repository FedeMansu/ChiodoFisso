import type { Dictionary } from "@/app/[lang]/dictionaries";
import Sign, { type Side } from "@/components/wall/Sign";
import { intlLocale, pick, type Locale } from "@/lib/i18n";
import { getPlans } from "@/lib/info";

function formatPrice(cents: number, lang: Locale) {
  return new Intl.NumberFormat(intlLocale[lang], {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

/** "Come accedere": one ticket per plan; the highlighted one is inverted. */
export default async function Plans({ lang, dict, side }: { lang: Locale; dict: Dictionary["plans"]; side: Side }) {
  const plans = await getPlans();

  return (
    <Sign id="plans" side={side} grade="6b" tape="var(--orange)" title={dict.title}>
      {plans.length === 0 ? (
        <p className="display text-xl">{dict.empty}</p>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-3">
          {plans.map((plan) => {
            const period = pick(plan.period, lang);
            const features = pick(plan.features, lang);
            return (
              <li
                key={plan.id}
                className={`rise relative flex flex-col rounded-xl border-2 border-ink p-4 sm:p-5 ${
                  plan.highlighted ? "bg-ink text-paper shadow-[4px_4px_0_var(--orange)]" : "bg-paper"
                }`}
              >
                {plan.highlighted && (
                  <span aria-hidden="true" className="absolute -top-3 right-4 rounded-full border-2 border-ink bg-sun px-2 text-sm text-ink">
                    ★
                  </span>
                )}
                <h3 className="display text-lg">{pick(plan.name, lang)}</h3>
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
                <p className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-4">
                  <span className="pop display text-[2.6rem] text-orange">{formatPrice(plan.priceCents, lang)}</span>
                  {period && <span className="text-sm font-semibold">{period}</span>}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </Sign>
  );
}
