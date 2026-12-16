import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import UserTimezoneInitializer from "@/components/UserTimezoneInitializer";
import PricingPlans from "@/components/public/PricingPlans";
import CookieSettingsButton from "@/components/CookieSettingsButton";
import { alternatesFor, ogLocaleFor } from "../seo";

type HomePageProps = {
  params: Promise<{
    lang: string;
  }>;
};

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "home" });
  const title = t("meta.title");
  const description = t("hero.description");

  return {
    title: { absolute: title },
    description,
    alternates: alternatesFor(lang),
    openGraph: { type: "website", url: `/${lang}/`, siteName: "Booking", title, description, locale: ogLocaleFor(lang), images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Booking" }] },
    twitter: { card: "summary_large_image", title, description, images: ["/og-image.png"] },
  };
}

export default async function HomePage({
  params,
}: HomePageProps) {
  const { lang } = await params;

  setRequestLocale(lang);

  const t = await getTranslations({
    locale: lang,
    namespace: "home",
  });

  const features = [
    {
      key: "onlineBookings",
      icon: "📅",
      tone: "bg-indigo-100",
    },
    {
      key: "availability",
      icon: "⏰",
      tone: "bg-violet-100",
    },
    {
      key: "bookingPage",
      icon: "🔗",
      tone: "bg-sky-100",
    },
    {
      key: "customers",
      icon: "👥",
      tone: "bg-emerald-100",
    },
    {
      key: "calendar",
      icon: "🗓️",
      tone: "bg-amber-100",
    },
    {
      key: "payments",
      icon: "💳",
      tone: "bg-rose-100",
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

      <header className="border-b border-gray-100">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-8">
          <Link
            href={`/${lang}`}
            className="bg-linear-to-r from-indigo-600 to-violet-600 bg-clip-text text-xl font-bold tracking-tight text-transparent"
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
              href={`/${lang}/auth/register`}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              {t("header.register")}
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[640px] bg-linear-to-b from-indigo-50 via-violet-50/60 to-white" />
        <div aria-hidden className="pointer-events-none absolute -top-24 left-1/4 h-80 w-80 rounded-full bg-indigo-300/30 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -top-12 right-1/4 h-72 w-72 rounded-full bg-violet-300/30 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute right-10 top-40 h-48 w-48 rounded-full bg-amber-200/30 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-6 pb-24 pt-20 lg:px-8 lg:pb-32 lg:pt-28">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center rounded-full border border-indigo-100 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700">
              {t("hero.badge")}
            </div>

            <h1 className="text-5xl font-bold tracking-tight text-gray-900 sm:text-6xl lg:text-7xl">
              {t("hero.title")}

              <span className="block bg-linear-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                {t("hero.titleHighlight")}
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-gray-600">
              {t("hero.description")}
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href={`/${lang}/auth/register`}
                className="w-full rounded-xl bg-indigo-600 px-7 py-3.5 text-center text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-700 sm:w-auto"
              >
                {t("hero.register")}
              </Link>

              <a
                href={`/${lang}#how-it-works`}
                className="w-full rounded-xl border border-indigo-200 bg-white px-7 py-3.5 text-center text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50 sm:w-auto"
              >
                {t("hero.discover")}
              </a>
            </div>

            <p className="mt-4 text-sm text-gray-500">
              {t("hero.noCreditCard")} ·{" "}
              {t("hero.setup")}
            </p>
          </div>

          <div className="mx-auto mt-20 max-w-5xl">
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 shadow-2xl">
              <div className="flex h-10 items-center gap-2 border-b border-gray-200 bg-white px-4">
                <span className="h-3 w-3 rounded-full bg-rose-300" />
                <span className="h-3 w-3 rounded-full bg-amber-300" />
                <span className="h-3 w-3 rounded-full bg-emerald-300" />
              </div>

              <div className="grid min-h-[420px] grid-cols-12">
                <aside className="col-span-3 hidden border-r border-gray-200 bg-white p-5 md:block">
                  <div className="mb-8 h-5 w-24 rounded bg-linear-to-r from-indigo-300 to-violet-300" />

                  <div className="space-y-3">
                    <div className="rounded-lg bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700">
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
                      ["bookingsCount", "128", "border-t-indigo-500", "text-indigo-600"],
                      ["customers", "84", "border-t-violet-500", "text-violet-600"],
                      ["upcoming", "24", "border-t-amber-400", "text-amber-600"],
                    ].map(([label, value, border, color]) => (
                      <div
                        key={label}
                        className={`rounded-xl border border-t-4 border-gray-200 bg-white p-5 ${border}`}
                      >
                        <p className="text-sm text-gray-500">
                          {t(
                            `dashboard.${label}`
                          )}
                        </p>

                        <p className={`mt-2 text-2xl font-bold ${color}`}>
                          {value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 rounded-xl border border-gray-200 bg-white p-5">
                    <div className="space-y-4">
                      {[
                        [1, "bg-indigo-100", "bg-indigo-200"],
                        [2, "bg-violet-100", "bg-violet-200"],
                        [3, "bg-amber-100", "bg-amber-200"],
                        [4, "bg-emerald-100", "bg-emerald-200"],
                      ].map(([item, avatar, pill]) => (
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

                          <div className={`h-3 w-16 rounded ${pill}`} />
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

      <section
        id="features"
        className="border-t border-gray-100 bg-gray-50 py-24"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
              {t("features.eyebrow")}
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              {t("features.title")}
            </h2>

            <p className="mt-4 text-lg text-gray-600">
              {t("features.description")}
            </p>
          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Feature
                key={feature.key}
                icon={feature.icon}
                tone={feature.tone}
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

      <section id="how-it-works" className="py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {t("howItWorks.title")}
            </h2>

            <p className="mt-4 text-lg text-gray-600">
              {t("howItWorks.description")}
            </p>
          </div>

          <div className="mt-16 grid gap-12 md:grid-cols-3">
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
        className="border-t border-gray-100 bg-gray-50 py-24"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
              {t("pricing.eyebrow")}
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              {t("pricing.title")}
            </h2>

            <p className="mt-4 text-lg text-gray-600">
              {t("pricing.description")}
            </p>
          </div>

          <PricingPlans lang={lang} />
        </div>
      </section>

      <section className="px-6 pb-24 lg:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-linear-to-br from-indigo-600 via-indigo-600 to-violet-700 px-6 py-20 text-center sm:px-12">
          <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {t("cta.title")}
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-lg text-indigo-100">
            {t("cta.description")}
          </p>

          <Link
            href={`/${lang}/auth/register`}
            className="mt-8 inline-flex rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-indigo-700 shadow-lg transition hover:bg-indigo-50"
          >
            {t("cta.button")}
          </Link>
        </div>
      </section>

      <footer className="border-t border-gray-100">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-sm text-gray-500 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p>{t("footer.copyright")}</p>

          <div className="flex gap-6">
            <Link href={`/${lang}/privacy`} className="hover:text-gray-900">
              {t("footer.privacy")}
            </Link>

            <a href={`/blog/${lang}/`} className="hover:text-gray-900">
              Blog
            </a>

            <Link href={`/${lang}/aviso-legal`} className="hover:text-gray-900">
              {t("footer.legal")}
            </Link>

            <Link href={`/${lang}/cookies`} className="hover:text-gray-900">
              {t("footer.cookies")}
            </Link>

            <CookieSettingsButton />
          </div>
        </div>
      </footer>
    </main>
  );
}

function Feature({
  title,
  description,
  icon,
  tone,
}: {
  title: string;
  description: string;
  icon: string;
  tone: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-7 transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg">
      <div className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${tone}`}>
        {icon}
      </div>

      <h3 className="mt-5 text-lg font-semibold">{title}</h3>

      <p className="mt-2 leading-7 text-gray-600">
        {description}
      </p>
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
    <div className="text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-linear-to-br from-indigo-600 to-violet-600 text-sm font-bold text-white shadow-lg shadow-indigo-500/25">
        {number}
      </div>

      <h3 className="mt-6 text-xl font-semibold">
        {title}
      </h3>

      <p className="mt-3 leading-7 text-gray-600">
        {description}
      </p>
    </div>
  );
}