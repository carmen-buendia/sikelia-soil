import Link from "next/link";
import { getLocale } from "@sikelia-soil/core";
import { Sprout, ShieldCheck, UserPlus, ArrowLeft } from "lucide-react";
import { register } from "./actions";
import { Button } from "@sikelia-soil/ui";
import { ClearCacheOnMount } from "@/components/features/auth/ClearCacheOnMount";
import { getRequestLocale } from "@/i18n/getRequestLocale";

export async function generateMetadata() {
  const locale = getLocale(await getRequestLocale());
  return { title: locale.ui.auth.registerTitle };
}

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const locale = getLocale(await getRequestLocale());
  const authContent = locale.ui.auth;
  const navContent = locale.ui.nav;
  const formsContent = locale.forms;
  const registerQuote = locale.content.auth.quotes.register;
  const params = await searchParams;

  return (
    <>
      <ClearCacheOnMount />
      <div className="min-h-screen w-full flex items-center justify-center bg-paper p-4 sm:p-8 relative overflow-hidden">
        {/* Rejilla de fondo sutil */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(#2B363C 1px, transparent 1px), linear-gradient(90deg, #2B363C 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        <div className="w-full max-w-md md:max-w-5xl bg-card border border-ink/20 shadow-sm flex flex-col md:flex-row relative z-10 md:h-[650px]">
          {/* LADO IZQUIERDO: Formulario */}
          <div className="w-full md:w-1/2 p-8 sm:p-10 md:p-12 flex flex-col justify-center h-full relative">
            <Link
              href="/login"
              className="absolute top-6 left-6 sm:top-8 sm:left-8 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest font-bold text-ink/50 hover:text-ink transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> {navContent.backToLogin}
            </Link>

            <div className="mb-6 mt-6 sm:mt-0">
              <Link
                href="/"
                className="inline-flex items-center gap-2 mb-6 group"
              >
                <div className="p-2 bg-chloro text-paper group-hover:bg-solar transition-colors">
                  <Sprout className="w-5 h-5" />
                </div>
                <span className="font-serif font-bold text-2xl tracking-tight text-ink">
                  Sikelia Soil<span className="text-solar">.</span>Protocol
                </span>
              </Link>

              <h1 className="text-3xl font-serif font-bold text-ink mb-2">
                {authContent.registerTitle}
              </h1>
              <p className="font-mono text-xs uppercase tracking-widest text-ink/50">
                {authContent.registerSubtitle}
              </p>
            </div>

            {params.error === "user_exists" ? (
              <div className="mb-5 p-3 bg-solar/5 border border-solar/20 text-solar font-mono text-[10px] uppercase tracking-wider font-bold">
                {authContent.userExists}{" "}
                <Link
                  href="/login"
                  className="underline hover:text-ink transition-colors"
                >
                  {authContent.goToLogin}
                </Link>
              </div>
            ) : params.error ? (
              <div className="mb-5 p-3 bg-red-500/5 border border-red-500/20 text-red-500 font-mono text-[10px] uppercase tracking-wider font-bold flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>
                  {(authContent.errors as Record<string, string>)[
                    params.error
                  ] || authContent.errors.unknown}
                </span>
              </div>
            ) : null}

            <form action={register as unknown as string} className="space-y-4">
              <div>
                <label
                  htmlFor="name"
                  className="block font-mono text-[10px] uppercase tracking-widest font-bold text-ink/70 mb-1.5"
                >
                  {formsContent.name.label}
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  className="w-full px-4 py-3 border border-ink/20 focus:outline-none focus:border-ink bg-paper font-mono text-sm transition-colors"
                  placeholder={formsContent.name.placeholder}
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block font-mono text-[10px] uppercase tracking-widest font-bold text-ink/70 mb-1.5"
                >
                  {formsContent.email.label}
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="w-full px-4 py-3 border border-ink/20 focus:outline-none focus:border-ink bg-paper font-mono text-sm transition-colors"
                  placeholder={formsContent.email.placeholder}
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block font-mono text-[10px] uppercase tracking-widest font-bold text-ink/70 mb-1.5"
                >
                  {formsContent.password.label}
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  className="w-full px-4 py-3 border border-ink/20 focus:outline-none focus:border-ink bg-paper font-mono text-sm transition-colors"
                  placeholder={formsContent.password.newPlaceholder}
                />
              </div>

              <Button
                type="submit"
                variant="bare"
                size="none"
                className="!rounded-none flex items-center justify-center gap-2 w-full px-8 py-4 bg-ink text-paper font-mono text-xs uppercase tracking-widest font-bold hover:bg-chloro hover:!scale-100 transition-colors"
              >
                {authContent.registerButton} <UserPlus className="w-4 h-4" />
              </Button>
            </form>

            <p className="mt-6 font-mono text-xs text-ink/60 text-center font-bold uppercase tracking-wider">
              {authContent.haveAccount}{" "}
              <Link
                href="/login"
                className="text-solar hover:text-ink transition-colors"
              >
                {authContent.loginLink}
              </Link>
            </p>
          </div>

          {/* LADO DERECHO: Visualización */}
          <div className="hidden md:flex w-1/2 bg-ink relative items-center justify-center overflow-hidden border-l border-ink h-full">
            <div className="absolute inset-0 flex items-center justify-center opacity-20">
              <div className="w-[500px] h-[500px] border border-paper rounded-full animate-[spin_60s_linear_infinite]" />
              <div className="absolute w-[350px] h-[350px] border-2 border-dashed border-chloro rounded-full animate-[spin_40s_linear_infinite_reverse]" />
              <div className="absolute w-[200px] h-[200px] border border-solar rounded-full" />
            </div>

            <div className="relative z-10 w-32 h-32 bg-ink border-2 border-chloro rotate-45 flex items-center justify-center">
              <Sprout className="w-16 h-16 text-chloro -rotate-45" />
            </div>

            <div className="absolute bottom-10 left-8 right-8 text-center">
              <div className="bg-ink/80 border border-ink/20 p-6">
                <p className="text-paper font-serif italic text-lg leading-relaxed mb-3">
                  {registerQuote.text}
                </p>
                <p className="font-mono text-[10px] uppercase tracking-widest text-solar font-bold">
                  — {registerQuote.author}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
