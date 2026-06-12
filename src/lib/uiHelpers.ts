import { useI18n, type Lang } from "@/lib/i18n";
import { REGIONS_AR } from "@/lib/mockData";

export function regionLabel(region: string, lang: Lang) {
  return lang === "ar" ? REGIONS_AR[region] ?? region : region;
}

export function severityClasses(sev: 1 | 2 | 3 | 4 | 5) {
  switch (sev) {
    case 1:
      return "bg-muted text-muted-foreground border-border";
    case 2:
      return "bg-info/10 text-info border-info/30";
    case 3:
      return "bg-warning/15 text-warning-foreground border-warning/40";
    case 4:
      return "bg-destructive/10 text-destructive border-destructive/30";
    case 5:
      return "bg-destructive text-destructive-foreground border-destructive";
  }
}

export function statusClasses(s: "open" | "progress" | "resolved") {
  switch (s) {
    case "open":
      return "bg-destructive/10 text-destructive border-destructive/30";
    case "progress":
      return "bg-warning/15 text-warning-foreground border-warning/40";
    case "resolved":
      return "bg-success/10 text-success border-success/30";
  }
}

export function useStatusLabel() {
  const { t } = useI18n();
  return (s: "open" | "progress" | "resolved") =>
    s === "open" ? t("st_open") : s === "progress" ? t("st_progress") : t("st_resolved");
}
