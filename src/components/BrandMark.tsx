import { ShieldCheck } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const brandLabel = t("brand").split(" - ")[1] ?? t("brand");

  return (
    <Link to="/" className="group inline-flex items-center gap-3">
      <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-gradient-primary shadow-elegant">
        <ShieldCheck className="h-5 w-5 text-primary-foreground" />
        <span className="absolute inset-0 rounded-xl bg-gradient-primary opacity-0 blur-md transition-opacity group-hover:opacity-60" />
      </span>
      {!compact && (
        <span className="flex flex-col leading-tight">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">CNDH</span>
          <span className="text-sm font-bold text-foreground">{brandLabel}</span>
        </span>
      )}
    </Link>
  );
}
