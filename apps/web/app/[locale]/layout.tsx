// apps/web/app/layout.tsx
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import {
  getLocale,
  LOCALE_KEYS,
  isLocaleKey,
} from "@sikelia-soil/core";
import "../globals.css";
import { NotificationsProvider } from "@/contexts/NotificationsContext";
import { LocaleProvider } from "@/i18n/LocaleProvider";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export function generateStaticParams() {
  return LOCALE_KEYS.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: localeKey } = await params;
  if (!isLocaleKey(localeKey)) notFound();

  const locale = getLocale(localeKey);
  return {
    title: {
      default: `SikeliaSoil — ${locale.ui.app.subtitle}`,
      template: "%s · SikeliaSoil",
    },
    description: locale.content.landing.intro,
    applicationName: "SikeliaSoil",
    authors: [{ name: "Carmen María Buendía Sánchez" }],
  };
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocaleKey(locale)) notFound();

  return (
    <html lang={locale}>
      <body className="min-h-screen flex flex-col bg-[#F5F2EA] text-ink font-sans antialiased overflow-x-hidden">
        <LocaleProvider locale={locale}>
          <NotificationsProvider>{children}</NotificationsProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
