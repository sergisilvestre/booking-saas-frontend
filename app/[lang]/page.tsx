import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import UserTimezoneInitializer from "@/components/UserTimezoneInitializer";
import { apiFetch } from "@/lib/api";
import ClickTracker from "@/components/ClickTracker";
import CookieSettingsButton from "@/components/CookieSettingsButton";

type HomePageProps = {
  params: Promise<{
    lang: string;
  }>;
};

type ConfigOptions = {
  languages: string[];
  default_language: string;
};

type SubscriptionPlanFeature = {
  key: string;
  name: string;
  sortOrder: number;
};

type SubscriptionPlan = {
  id: string;
  slug: string;
  name: string | null;
  description: string | null;
  price: {
    amount: number;
    currency: string;
  };
  interval: string;
  active: boolean;
  features: SubscriptionPlanFeature[];
};

type SubscriptionPlansResponse = {
  data: SubscriptionPlan[];
};

async function getConfigOptions(): Promise<ConfigOptions> {
  const response = await apiFetch("config/options", {
    auth: false,
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch config options: ${response.status}`
    );
  }

  return response.json();
}

async function getSubscriptionPlans(
  locale: string
): Promise<SubscriptionPlan[]> {
  const response = await apiFetch(
    `public/plans?locale=${encodeURIComponent(locale)}`,
    {
      auth: false,
    }
  );

  if (!response.ok) {
    const body = await response.text();

    console.error("Failed to fetch subscription plans:", {
      status: response.status,
      body,
    });

    throw new Error(
      `Failed to fetch subscription plans: ${response.status}`
    );
  }

  const result: SubscriptionPlansResponse = await response.json();

  return result.data;
}

export async function generateMetadata({
  params,
}: HomePageProps): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "home.seo" });

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${lang}`,
      languages: { es: "/es", en: "/en", ca: "/ca" },
    },
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
      locale: lang,
    },
  };
}

export default async function HomePage({
  params,
}: HomePageProps) {
  const { lang } = await params;

  const config = await getConfigOptions();

  if (!config.languages.includes(lang)) {
    redirect(`/${config.default_language}`);
  }

  const t = await getTranslations({
    locale: lang,
    namespace: "home",
  });

  const faqItems = t.raw("faq.items") as { question: string; answer: string }[];

  const [plans] = await Promise.all([
    getSubscriptionPlans(lang),
  ]);

  const features = [
    {
      key: "onlineBookings",
      icon: "📅",
    },
    {
      key: "availability",
      icon: "⏰",
    },
    {
      key: "bookingPage",
      icon: "🔗",
    },
    {
      key: "customers",
      icon: "👥",
    },
    {
      key: "calendar",
      icon: "🗓️",
    },
    {
      key: "payments",
      icon: "💳",
    },
  ];

  const steps = [
    {
      number: "01",
      key: "createAccount",
    },
    {
      number: "02",
      key: "configureServices",
    },
    {
      number: "03",
      key: "shareLink",
    },
  ];

  return (
    <main className="min-h-screen bg-white text-gray-900">
      <UserTimezoneInitializer />
      <ClickTracker />

      <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-8">
          <Link
            href={`/${lang}`}
            className="text-xl font-bold tracking-tight"
          >
            Booking
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            <a
              href={`/${lang}#features`}
              className="text-sm text-gray-600 transition hover:text-gray-900"
            >
              {t("header.features")}
            </a>

            <a
              href={`/${lang}#how-it-works`}
              className="text-sm text-gray-600 transition hover:text-gray-900"
            >
              {t("header.howItWorks")}
            </a>

            <a
              href={`/${lang}#pricing`}
              className="text-sm text-gray-600 transition hover:text-gray-900"
            >
              {t("header.pricing")}
            </a>

            <a
              href={`/${lang}#faq`}
              className="text-sm text-gray-600 transition hover:text-gray-900"
            >
              {t("header.faq")}
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <LanguageSwitcher currentLang={lang} />

            <Link
              href={`/${lang}/auth/login`}
              className="hidden px-4 py-2 text-sm font-medium text-gray-700 transition hover:text-gray-900 sm:block"
            >
              {t("header.login")}
            </Link>

            <Link
              data-track="register_header" href={`/${lang}/auth/register`}
              className="rounded-lg bg-gradient-to-r from-blue-600 to-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:shadow-md hover:shadow-blue-500/30"
            >
              {t("header.register")}
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden">
        {/* Decorative background: animated aurora, grid and noise-free glow */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-slate-50 via-white to-white">
          <div className="animate-aurora absolute -top-32 left-[8%] h-[480px] w-[620px] rounded-full bg-blue-400/40 blur-3xl" />
          <div className="animate-aurora-slow absolute -top-20 right-[6%] h-[420px] w-[560px] rounded-full bg-sky-300/50 blur-3xl" />
          <div className="animate-aurora absolute top-[420px] left-1/3 h-72 w-96 rounded-full bg-blue-200/50 blur-3xl" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a0d_1px,transparent_1px),linear-gradient(to_bottom,#0f172a0d_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]" />
        </div>

        <div className="mx-auto max-w-7xl px-6 pb-24 pt-20 lg:px-8 lg:pb-32 lg:pt-28">
          <div className="animate-rise mx-auto max-w-4xl text-center">
            <div className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-blue-200/80 bg-white/70 px-4 py-2 text-sm font-medium text-blue-700 shadow-sm ring-4 ring-blue-500/5 backdrop-blur">
              <span className="relative flex h-2 w-2"><span className="animate-ping-soft absolute inline-flex h-full w-full rounded-full bg-blue-500" /><span className="relative inline-flex h-2 w-2 rounded-full bg-blue-600" /></span>
              {t("hero.badge")}
            </div>

            <h1 className="text-5xl font-extrabold tracking-tighter text-slate-900 sm:text-6xl lg:text-8xl">
              {t("hero.title")}

              <span className="animate-gradient-x block bg-gradient-to-r from-blue-600 via-sky-500 to-blue-700 bg-clip-text pb-3 text-transparent">
                {t("hero.titleHighlight")}
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-600 sm:text-xl sm:leading-9">
              {t("hero.description")}
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                data-track="register_hero" href={`/${lang}/auth/register`}
                className="w-full rounded-2xl bg-gradient-to-b from-blue-500 to-blue-700 px-8 py-4 text-center text-base font-semibold text-white shadow-[0_10px_40px_-8px_rgba(37,99,235,0.7)] ring-1 ring-inset ring-white/20 transition hover:-translate-y-0.5 hover:shadow-[0_16px_50px_-8px_rgba(37,99,235,0.8)] sm:w-auto"
              >
                {t("hero.register")}
              </Link>

              <a
                href={`/${lang}#how-it-works`}
                className="w-full rounded-2xl border border-slate-200 bg-white/70 px-8 py-4 text-center text-base font-semibold text-slate-700 shadow-sm backdrop-blur transition hover:bg-white hover:shadow-md sm:w-auto"
              >
                {t("hero.discover")}
              </a>
            </div>

            <p className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-gray-500">
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="text-blue-500">✓</span>
                {t("hero.noCreditCard")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="text-blue-500">✓</span>
                {t("hero.setup")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="text-blue-500">✓</span>
                {t("hero.cancelAnytime")}
              </span>
            </p>
          </div>

          <div className="relative mx-auto mt-20 max-w-5xl">
            <div aria-hidden="true" className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-r from-blue-400/40 via-sky-300/40 to-blue-500/40 blur-3xl" />
            <div className="animate-float absolute -right-4 top-24 z-10 hidden items-center gap-3 rounded-2xl border border-white/60 bg-white/80 px-4 py-3 shadow-xl shadow-blue-900/10 backdrop-blur-xl md:flex lg:-right-10">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-lg text-white">✓</span>
              <div><p className="text-sm font-semibold text-slate-900">10:30 · 11:15</p><p className="text-xs text-slate-500">+1 ✦</p></div>
            </div>
            <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-gray-50 shadow-[0_40px_100px_-20px_rgba(30,58,138,0.35)] ring-1 ring-black/5">
              <div className="flex h-10 items-center gap-2 border-b border-gray-200 bg-white px-4">
                <span className="h-3 w-3 rounded-full bg-red-300" />
                <span className="h-3 w-3 rounded-full bg-amber-300" />
                <span className="h-3 w-3 rounded-full bg-blue-300" />
              </div>

              <div className="grid min-h-[420px] grid-cols-12">
                <aside className="col-span-3 hidden border-r border-gray-200 bg-white p-5 md:block">
                  <div className="mb-8 h-5 w-24 rounded bg-gray-200" />

                  <div className="space-y-3">
                    <div className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700">
                      {t("dashboard.dashboard")}
                    </div>

                    <div className="px-3 py-2 text-sm text-gray-500">
                      {t("dashboard.bookings")}
                    </div>

                    <div className="px-3 py-2 text-sm text-gray-500">
                      {t("dashboard.services")}
                    </div>

                    <div className="px-3 py-2 text-sm text-gray-500">
                      {t("dashboard.availability")}
                    </div>
                  </div>
                </aside>

                <div className="col-span-12 bg-gray-50 p-6 md:col-span-9 md:p-8">
                  <div className="grid gap-4 sm:grid-cols-3">
                    {[
                      ["bookingsCount", "128", "from-blue-500 to-blue-500"],
                      ["customers", "84", "from-sky-500 to-sky-500"],
                      ["upcoming", "24", "from-amber-400 to-orange-500"],
                    ].map(([label, value, accent]) => (
                      <div
                        key={label}
                        className="relative overflow-hidden rounded-xl border border-gray-200 bg-white p-5"
                      >
                        <span
                          aria-hidden="true"
                          className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accent}`}
                        />
                        <p className="text-sm text-gray-500">
                          {t(
                            `dashboard.${label}`
                          )}
                        </p>

                        <p className="mt-2 text-2xl font-bold">
                          {value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 rounded-xl border border-gray-200 bg-white p-5">
                    <div className="space-y-4">
                      {[
                        ["bg-blue-200", "bg-blue-100"],
                        ["bg-sky-200", "bg-amber-100"],
                        ["bg-sky-200", "bg-blue-100"],
                        ["bg-blue-200", "bg-blue-100"],
                      ].map(([avatar, pill], item) => (
                        <div
                          key={item}
                          className="flex items-center justify-between border-b border-gray-100 pb-4 last:border-0 last:pb-0"
                        >
                          <div className="flex items-center gap-3">
                            <div className={`h-9 w-9 rounded-full ${avatar}`} />

                            <div>
                              <div className="h-3 w-28 rounded bg-gray-200" />
                              <div className="mt-2 h-3 w-20 rounded bg-gray-100" />
                            </div>
                          </div>

                          <div className={`h-6 w-16 rounded-full ${pill}`} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-24 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">{t("problem.eyebrow")}</p>
            <h2 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">{t("problem.title")}</h2>
            <p className="mt-4 text-lg text-slate-600">{t("problem.description")}</p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {["calls", "noshows", "chaos"].map((k) => (
              <div key={k} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-100">
                <div className="flex items-start gap-3 bg-red-50/70 p-6">
                  <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-100 text-sm font-bold text-red-600">✕</span>
                  <p className="font-medium text-slate-600 line-through decoration-red-300">{t(`problem.items.${k}.before`)}</p>
                </div>
                <div className="flex items-start gap-3 p-6">
                  <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">✓</span>
                  <p className="font-semibold text-slate-900">{t(`problem.items.${k}.after`)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="features"
        className="border-t border-blue-100 bg-gradient-to-b from-blue-50/60 to-white py-28"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
              {t("features.eyebrow")}
            </p>

            <h2 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              {t("features.title")}
            </h2>

            <p className="mt-4 text-lg text-gray-600">
              {t("features.description")}
            </p>
          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-6">
            {features.map((feature, i) => (
              <Feature
                key={feature.key}
                index={i}
                icon={feature.icon}
                title={t(
                  `features.items.${feature.key}.title`
                )}
                description={t(
                  `features.items.${feature.key}.description`
                )}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-24 lg:px-8">
        <div className="mx-auto max-w-5xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">{t("sectors.eyebrow")}</p>
          <h2 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">{t("sectors.title")}</h2>
          <p className="mt-4 text-lg text-slate-600">{t("sectors.description")}</p>

          <div className="mt-12 flex flex-wrap justify-center gap-3">
            {[["beauty", "💇"], ["health", "🩺"], ["coaching", "🎯"], ["fitness", "🏋️"], ["education", "📚"], ["other", "✨"]].map(([k, e]) => (
              <span key={k} className="inline-flex items-center gap-2.5 rounded-full border border-slate-200 bg-white px-6 py-3 text-base font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:text-blue-700 hover:shadow-lg hover:shadow-blue-100">
                <span aria-hidden="true" className="text-xl">{e}</span>
                {t(`sectors.items.${k}`)}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-20 py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              {t("howItWorks.title")}
            </h2>

            <p className="mt-4 text-lg text-gray-600">
              {t("howItWorks.description")}
            </p>
          </div>

          <div className="relative mt-20 grid gap-12 md:grid-cols-3">
            <div aria-hidden="true" className="absolute left-[16%] right-[16%] top-7 hidden h-0.5 bg-gradient-to-r from-blue-200 via-sky-400 to-blue-200 md:block" />
            {steps.map((step) => (
              <Step
                key={step.key}
                number={step.number}
                title={t(
                  `howItWorks.steps.${step.key}.title`
                )}
                description={t(
                  `howItWorks.steps.${step.key}.description`
                )}
              />
            ))}
          </div>
        </div>
      </section>

      <section
        id="pricing"
        className="relative scroll-mt-20 overflow-hidden border-t border-slate-100 bg-gradient-to-b from-slate-50 to-white py-28"
      >
        <div aria-hidden="true" className="animate-aurora pointer-events-none absolute left-1/2 top-0 h-80 w-[700px] -translate-x-1/2 rounded-full bg-blue-200/40 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
              {t("pricing.eyebrow")}
            </p>

            <h2 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              {t("pricing.title")}
            </h2>

            <p className="mt-4 text-lg text-gray-600">
              {t("pricing.description")}
            </p>
          </div>

          <div
            className="mx-auto mt-16 grid max-w-6xl gap-8 lg:[grid-template-columns:repeat(var(--plan-cols),minmax(0,1fr))]"
            style={
              {
                // One row on desktop: as many columns as plans (up to 4).
                "--plan-cols": Math.max(1, Math.min(plans.length, 4)),
              } as React.CSSProperties
            }
          >
            {plans.map((plan) => {
              const price = plan.price.amount / 100;
              const highlighted = plan.slug === "pro";

              const sortedFeatures = [...plan.features].sort(
                (a, b) => a.sortOrder - b.sortOrder
              );

              return (
                <div
                  key={plan.id}
                  className={`relative flex flex-col rounded-3xl border p-8 transition duration-300 hover:-translate-y-2 ${highlighted
                      ? "border-transparent bg-gradient-to-b from-slate-900 via-blue-950 to-blue-900 text-white shadow-2xl shadow-blue-900/30 ring-1 ring-blue-400/40 lg:scale-105"
                      : "border-slate-200 bg-white hover:border-blue-300 hover:shadow-xl hover:shadow-blue-100"
                    }`}
                >
                  {highlighted && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-white shadow-lg shadow-blue-500/40">
                      {t("pricing.mostPopular")}
                    </div>
                  )}

                  <h3 className={`text-xl font-bold ${highlighted ? "text-white" : "text-slate-900"}`}>
                    {plan.name}
                  </h3>

                  <p className={`mt-3 min-h-[48px] text-sm leading-6 ${highlighted ? "text-blue-100/80" : "text-slate-600"}`}>
                    {plan.description}
                  </p>

                  <div className="mt-8">
                    <span className="text-5xl font-extrabold tracking-tight">
                      {price}
                      {plan.price.currency === "EUR"
                        ? "€"
                        : ` ${plan.price.currency}`}
                    </span>

                    <span className={`ml-1 text-sm ${highlighted ? "text-blue-200/80" : "text-slate-500"}`}>
                      {t("pricing.perMonth")}
                    </span>
                  </div>

                  <Link
                    data-track="register_pricing" href={`/${lang}/auth/register`}
                    className={`mt-8 rounded-2xl px-5 py-3.5 text-center text-sm font-bold transition ${highlighted
                        ? "bg-white text-blue-700 shadow-[0_0_40px_-8px_rgba(125,211,252,0.8)] hover:bg-blue-50"
                        : "border border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-blue-50"
                      }`}
                  >
                    {price === 0
                      ? t("pricing.startFree")
                      : t("pricing.startNow")}
                  </Link>

                  <div className={`my-8 border-t ${highlighted ? "border-white/10" : "border-slate-100"}`} />

                  <ul className="space-y-4">
                    {sortedFeatures.map((feature) => (
                      <li
                        key={feature.key}
                        className={`flex items-start gap-3 text-sm ${highlighted ? "text-blue-50" : "text-slate-600"}`}
                      >
                        <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${highlighted ? "bg-sky-400 text-slate-900" : "bg-blue-100 text-blue-700"}`}>
                          ✓
                        </span>

                        <span>{feature.name}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 px-6 pb-24 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            {t("faq.title")}
          </h2>

          <p className="mt-4 text-center text-gray-600">
            {t("faq.description")}
          </p>

          <div className="mt-12 space-y-3">
            {faqItems.map((item) => (
              <details key={item.question} className="group rounded-2xl border border-slate-200 bg-white px-6 py-5 shadow-sm transition open:border-blue-300 open:shadow-lg open:shadow-blue-100/60 hover:border-blue-200">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-lg font-semibold text-slate-900">
                  {item.question}
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xl text-slate-500 transition group-open:rotate-45 group-open:bg-blue-600 group-open:text-white"
                  >
                    +
                  </span>
                </summary>

                <p className="mt-4 leading-7 text-slate-600">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 pb-24 lg:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 px-6 py-24 text-center shadow-2xl shadow-blue-900/30 sm:px-12">
          <div aria-hidden="true" className="animate-aurora pointer-events-none absolute -left-20 -top-20 h-80 w-80 rounded-full bg-blue-500/40 blur-3xl" />
          <div aria-hidden="true" className="animate-aurora-slow pointer-events-none absolute -bottom-24 -right-10 h-96 w-96 rounded-full bg-sky-400/30 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.10)_1px,transparent_0)] bg-[size:28px_28px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
          <h2 className="mx-auto max-w-2xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            {t("cta.title")}
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-lg text-blue-100">
            {t("cta.description")}
          </p>

          <Link
            data-track="register_cta" href={`/${lang}/auth/register`}
            className="relative mt-10 inline-flex rounded-2xl bg-white px-9 py-4 text-base font-semibold text-blue-700 shadow-[0_0_60px_-5px_rgba(125,211,252,0.7)] transition hover:-translate-y-0.5 hover:shadow-[0_0_80px_0px_rgba(125,211,252,0.9)]"
          >
            {t("cta.button")}
          </Link>
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/90 p-3 backdrop-blur-xl md:hidden">
        <Link
          data-track="register_sticky" href={`/${lang}/auth/register`}
          className="block rounded-2xl bg-gradient-to-b from-blue-500 to-blue-700 px-6 py-3.5 text-center text-base font-semibold text-white shadow-lg shadow-blue-500/40"
        >
          {t("stickyCta")}
        </Link>
      </div>

      <footer className="border-t border-gray-100 pb-20 md:pb-0">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-sm text-gray-500 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p>{t("footer.copyright")}</p>

          <div className="flex gap-6">
            <Link href={`/${lang}/privacy`} className="hover:text-gray-900">
              {t("footer.privacy")}
            </Link>

            <a href="#" className="hover:text-gray-900">
              {t("footer.terms")}
            </a>

            <CookieSettingsButton />
          </div>
        </div>
      </footer>
    </main>
  );
}

const featureSpans = [
  "lg:col-span-4",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-3",
  "lg:col-span-3",
];

function Feature({
  title,
  description,
  icon,
  index,
}: {
  title: string;
  description: string;
  icon: string;
  index: number;
}) {
  const featured = index === 0;
  const span = featureSpans[index] ?? "lg:col-span-2";

  if (featured) {
    return (
      <div className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-blue-800 p-9 text-white shadow-2xl shadow-blue-900/20 md:col-span-2 ${span}`}>
        <div aria-hidden="true" className="animate-aurora absolute -right-16 -top-16 h-72 w-72 rounded-full bg-sky-400/30 blur-3xl" />
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.12)_1px,transparent_0)] bg-[size:24px_24px] [mask-image:linear-gradient(to_bottom_right,transparent,black)]" />
        <div className="relative flex h-full flex-col justify-between gap-10">
          <div>
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-3xl ring-1 ring-white/20 backdrop-blur">{icon}</div>
            <h3 className="mt-6 text-3xl font-bold tracking-tight">{title}</h3>
            <p className="mt-3 max-w-lg text-lg leading-8 text-blue-100/90">{description}</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {["09:00", "09:45", "10:30", "11:15", "12:00", "16:30"].map((h, i) => (
              <span
                key={h}
                className={`rounded-xl px-4 py-2 text-sm font-semibold ring-1 transition group-hover:-translate-y-0.5 ${i === 2 ? "bg-white text-blue-700 ring-white shadow-lg" : "bg-white/10 text-white ring-white/20 backdrop-blur"}`}
              >
                {h}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:border-blue-300 hover:shadow-2xl hover:shadow-blue-200/60 ${span}`}>
      <div aria-hidden="true" className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br from-blue-100 to-sky-100 opacity-0 blur-2xl transition duration-500 group-hover:opacity-100" />
      <span className="absolute right-6 top-5 text-5xl font-black tracking-tighter text-slate-100 transition group-hover:text-blue-100">
        {String(index + 1).padStart(2, "0")}
      </span>
      <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-sky-500 text-2xl shadow-lg shadow-blue-500/30 transition group-hover:scale-110 group-hover:rotate-3">
        {icon}
      </div>
      <h3 className="relative mt-6 text-xl font-bold text-slate-900">{title}</h3>
      <p className="relative mt-3 leading-7 text-slate-600">{description}</p>
    </div>
  );
}

function Step({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="group relative text-center">
      <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 text-lg font-extrabold text-white shadow-xl shadow-blue-500/40 ring-8 ring-white transition group-hover:scale-110 group-hover:rotate-6">
        {number}
      </div>

      <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition group-hover:-translate-y-1 group-hover:border-blue-300 group-hover:shadow-xl group-hover:shadow-blue-100">
        <h3 className="text-xl font-bold text-slate-900">{title}</h3>
        <p className="mt-3 leading-7 text-slate-600">{description}</p>
      </div>
    </div>
  );
}
