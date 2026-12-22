// app/(public)/layout.tsx
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="fixed right-4 top-4 z-[100]">
        <LanguageSwitcher />
      </div>
      <main>{children}</main>
    </>
  );
}
