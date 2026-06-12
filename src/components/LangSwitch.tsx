import { useI18n } from "@/lib/i18n";
import { Languages } from "lucide-react";

export function LangSwitch({ className = "" }: { className?: string }) {
  const { lang, setLang } = useI18n();

  return (
    <button
      onClick={() => setLang(lang === "fr" ? "ar" : "fr")}
      className={`inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-1.5 text-sm font-medium text-foreground backdrop-blur transition-colors hover:bg-accent hover:text-accent-foreground ${className}`}
      aria-label="Switch language"
    >
      <Languages className="h-4 w-4" />
      <span className="font-semibold">{lang === "fr" ? "العربية" : "Francais"}</span>
    </button>
  );
}
