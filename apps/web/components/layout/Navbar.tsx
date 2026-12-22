// apps/web/components/layout/Navbar.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Droplets,
  Settings,
  Menu,
  X,
  User,
  Sprout,
  Brain,
  Layers,
  LogOut,
  Trees,
} from "lucide-react";
import { BrandLogo, Button } from "@sikelia-soil/ui";
import { NotificationBell } from "@/components/features/notifications";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { ServerStatus } from "@/components/features/dashboard/components/ServerStatus";
import { useServerStatus } from "@/hooks/useServerStatus";
import { invalidateAllClientCaches } from "@/lib/cache/clientCacheRegistry";
import { logout } from "@/app/[locale]/(auth)/login/actions";
import { useLocale, useTranslations } from "@/i18n/LocaleProvider";

export function Navbar({
  userName,
  userEmail,
}: {
  userName: string;
  userEmail: string;
}) {
  const locale = useTranslations();
  const language = useLocale();
  const appContent = locale.ui.app;
  const navContent = locale.ui.nav;
  const navItems = [
    { id: "/dashboard", label: navContent.dashboard, icon: Home },
    { id: "/soil-health", label: navContent.soilHealth, icon: Layers },
    { id: "/water", label: navContent.water, icon: Droplets },
    { id: "/crops", label: navContent.groundCover, icon: Sprout },
    { id: "/engine", label: navContent.engine, icon: Brain },
  ];
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { satellite, sensors } = useServerStatus();

  const isActive = (path: string) => pathname === `/${language}${path}`;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMenuOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    try {
      invalidateAllClientCaches();
    } catch (e) {
      console.warn(e);
    }
    try {
      await logout();
    } catch (e) {
      // NEXT_REDIRECT (si logout usa redirect) → no navegar, framework se encarga
      const digest = (e as { digest?: string })?.digest;
      if (digest?.startsWith?.("NEXT_REDIRECT")) return;
      console.error("[logout] failed:", e);
      return;
    }
    router.replace("/login");
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-paper border-b-2 border-ink">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 sm:h-20">
          <Link
            href="/dashboard"
            prefetch={false}
            className="flex flex-col items-start gap-1 group"
          >
            <BrandLogo />
            <span className="font-mono text-[9px] uppercase tracking-widest text-chloro font-bold whitespace-nowrap hidden lg:flex items-center gap-1.5">
              <Trees className="w-3 h-3 shrink-0" aria-hidden="true" />
              {appContent.subtitle}
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.id);
              return (
                <Link
                  key={item.id}
                  href={item.id}
                  prefetch={item.id === "/dashboard" ? false : undefined}
                  className={`flex items-center gap-2 px-4 py-2 font-mono text-xs uppercase tracking-widest font-bold transition-colors ${
                    active
                      ? "bg-ink text-paper"
                      : "text-ink/60 hover:text-ink hover:bg-ink/5"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <ServerStatus sensors={sensors} satellite={satellite} />
            <NotificationBell />
            <LanguageSwitcher />

            <Link
              href="/configuration"
              className={`hidden sm:flex items-center justify-center w-8 h-8 transition-colors ${
                pathname === `/${language}/configuration`
                  ? "text-solar"
                  : "text-ink/60 hover:text-ink"
              }`}
              aria-label={navContent.configuration}
              title={navContent.configuration}
            >
              <Settings className="w-5 h-5" />
            </Link>

            <div className="hidden sm:flex items-center gap-3 border-l-2 border-ink/10 pl-4">
              <div className="flex flex-col items-end">
                <p className="font-mono text-xs font-bold text-ink uppercase tracking-wider leading-tight">
                  {userName}
                </p>
                <p className="font-sans text-[10px] text-ink/50 leading-tight">
                  {userEmail}
                </p>
              </div>
              <Button
                type="button"
                onClick={handleLogout}
                variant="bare"
                size="none"
                className="!rounded-none hover:scale-100 p-2 text-ink/50 hover:text-solar transition-colors"
                title={navContent.logout}
              >
                <LogOut className="w-5 h-5" />
              </Button>
            </div>

            <Button
              variant="bare"
              size="none"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="!rounded-none hover:scale-100 md:hidden p-2 text-ink"
            >
              {isMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </Button>
          </div>
        </div>

        {isMenuOpen && (
          <div className="md:hidden py-4 border-t-2 border-ink/10 bg-paper">
            <div className="flex items-center justify-between border-2 border-ink/10 p-3 mb-4 bg-paper-dark/30">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-ink text-paper rounded-full flex items-center justify-center">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-mono text-xs font-bold text-ink uppercase">
                    {userName}
                  </p>
                  <p className="font-sans text-[10px] text-ink/50">
                    {userEmail}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                onClick={handleLogout}
                variant="bare"
                size="none"
                className="!rounded-none hover:scale-100 p-2 text-solar"
                title={navContent.logout}
              >
                <LogOut className="w-5 h-5" />
              </Button>
            </div>

            <div className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.id);
                return (
                  <Link
                    key={item.id}
                    href={item.id}
                    prefetch={item.id === "/dashboard" ? false : undefined}
                    className={`flex items-center gap-3 w-full px-4 py-3 font-mono text-sm uppercase tracking-widest font-bold transition-all ${
                      active
                        ? "bg-ink text-paper"
                        : "text-ink/60 hover:bg-ink/5 hover:text-ink"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
