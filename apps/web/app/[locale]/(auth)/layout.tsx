// app/(auth)/layout.tsx
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="fixed right-4 top-4 z-[100]">
        <LanguageSwitcher />
      </div>
      <div className="min-h-screen flex items-center justify-center bg-offWhite">
        {children}
      </div>
    </>
  );
}