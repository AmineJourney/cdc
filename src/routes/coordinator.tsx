import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState, type ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { LangSwitch } from "@/components/LangSwitch";
import { BrandMark } from "@/components/BrandMark";
import { usePrototype, type PrototypeObservation } from "@/lib/prototype";
import { regionLabel, severityClasses, statusClasses, useStatusLabel } from "@/lib/uiHelpers";
import {
  AlertTriangle,
  ArrowLeft,
  ClipboardList,
  MapPin,
  MessageSquare,
  RefreshCw,
  Search,
  Users,
  WifiOff,
} from "lucide-react";

export const Route = createFileRoute("/coordinator")({
  head: () => ({
    meta: [
      { title: "Coordinateur regional - CNDH 2026" },
      { name: "description", content: "Prototype de supervision regionale avec alertes et suivi de synchronisation." },
    ],
  }),
  component: CoordinatorDashboard,
});

function CoordinatorDashboard() {
  const { t, lang } = useI18n();
  const statusLabel = useStatusLabel();
  const {
    alerts,
    messages,
    observations,
    observers,
    regions,
    offices,
    setAlertStatus,
  } = usePrototype();
  const [region, setRegion] = useState(regions[0]!);
  const [search, setSearch] = useState("");

  const regionObservations = useMemo(
    () =>
      observations.filter(
        (item) =>
          item.region === region &&
          (!search ||
            item.bureau.toLowerCase().includes(search.toLowerCase()) ||
            item.observer.toLowerCase().includes(search.toLowerCase()) ||
            item.subcategoryFr.toLowerCase().includes(search.toLowerCase())),
      ),
    [observations, region, search],
  );
  const regionAlerts = alerts.filter((item) => item.region === region);
  const regionObservers = observers.filter((item) => item.region === region);
  const regionMessages = messages.filter((item) => !item.region || item.region === region).slice(0, 4);
  const regionOffices = offices.filter((item) => item.region === region);
  const pendingSync = regionObservations.filter((item) => item.pending).length;
  const openAlerts = regionAlerts.filter((item) => item.status !== "resolved").length;
  const resolvedToday = regionAlerts.filter((item) => item.status === "resolved").length;
  const activeObservers = regionObservers.filter((item) => item.connection !== "offline").length;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <BrandMark compact />
            <div className="min-w-0">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("coord_title")}</span>
              <p className="truncate text-sm font-bold text-foreground">{regionLabel(region, lang)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <LangSwitch />
            <Link
              to="/"
              className="hidden items-center gap-1 rounded-full px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground sm:inline-flex"
            >
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
              {t("back")}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-4 sm:py-6">
        <section className="rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-5">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,260px)_minmax(0,1fr)] lg:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("coord_filter_region")}</p>
              <select
                value={region}
                onChange={(event) => setRegion(event.target.value)}
                className="mt-2 min-h-11 w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm font-semibold outline-none ring-ring focus:ring-2"
              >
                {regions.map((item) => (
                  <option key={item} value={item}>
                    {regionLabel(item, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative">
              <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t("search")}
                className="min-h-11 w-full rounded-2xl border border-input bg-background py-3 ps-10 pe-4 text-sm outline-none ring-ring focus:ring-2"
              />
            </div>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Kpi label={t("kpi_observers")} value={`${activeObservers}/${regionObservers.length}`} icon={<Users className="h-4 w-4" />} tone="primary" />
          <Kpi label={t("kpi_observations")} value={String(regionObservations.length)} icon={<ClipboardList className="h-4 w-4" />} tone="info" />
          <Kpi label={t("kpi_open_alerts")} value={String(openAlerts)} icon={<AlertTriangle className="h-4 w-4" />} tone="destructive" />
          <Kpi label={t("kpi_pending_sync")} value={String(pendingSync)} icon={<RefreshCw className="h-4 w-4" />} tone="warning" />
        </section>

        <section className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_360px]">
          <div className="space-y-6">
            <section className="rounded-3xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("coord_alert_inbox")}</p>
                  <h2 className="mt-1 text-lg font-bold text-foreground">{regionAlerts.length}</h2>
                </div>
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </div>
              <div className="mt-4 space-y-3">
                {regionAlerts.slice(0, 6).map((alert) => {
                  const linkedObservation = observations.find((item) => item.id === alert.observationId);
                  return (
                    <article key={alert.id} className="rounded-2xl border border-border bg-background p-4">
                      <div className="flex items-start gap-3">
                        <span className={`inline-grid h-9 w-9 shrink-0 place-items-center rounded-full border text-xs font-bold ${severityClasses(alert.severity)}`}>
                          {alert.severity}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-foreground">{lang === "ar" ? alert.titleAr : alert.titleFr}</p>
                            <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${statusClasses(alert.status)}`}>
                              {statusLabel(alert.status)}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {linkedObservation ? (lang === "ar" ? linkedObservation.summary_ar : linkedObservation.summary_fr) : ""}
                          </p>
                          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                            <button
                              onClick={() => setAlertStatus(alert.id, "progress", "Coordinateur regional")}
                              className="min-h-10 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-accent"
                            >
                              {t("coord_take")}
                            </button>
                            <button
                              onClick={() => setAlertStatus(alert.id, "resolved", "Coordinateur regional")}
                              className="min-h-10 rounded-full bg-success px-3 py-1.5 text-xs font-semibold text-success-foreground"
                            >
                              {t("coord_mark_resolved")}
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            <section className="rounded-3xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("live_feed")}</p>
                  <h2 className="mt-1 text-lg font-bold text-foreground">{regionObservations.length}</h2>
                </div>
                <ClipboardList className="h-5 w-5 text-primary" />
              </div>

              <div className="mt-4 space-y-3 md:hidden">
                {regionObservations.slice(0, 8).map((item) => (
                  <ObservationMobileCard key={item.id} item={item} lang={lang} statusLabel={statusLabel} />
                ))}
              </div>

              <div className="mt-4 hidden overflow-x-auto rounded-2xl border border-border md:block">
                <table className="w-full min-w-[720px] text-sm">
                  <thead className="bg-muted/60 text-xs uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="p-3 text-start font-semibold">{t("severity")}</th>
                      <th className="p-3 text-start font-semibold">{t("bureau")}</th>
                      <th className="p-3 text-start font-semibold">{t("category")}</th>
                      <th className="p-3 text-start font-semibold">{t("observer")}</th>
                      <th className="p-3 text-start font-semibold">{t("time")}</th>
                      <th className="p-3 text-start font-semibold">{t("status")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border bg-card">
                    {regionObservations.slice(0, 12).map((item) => (
                      <tr key={item.id} className="transition hover:bg-muted/40">
                        <td className="p-3">
                          <span className={`inline-grid h-7 w-7 place-items-center rounded-full border text-xs font-bold ${severityClasses(item.severity)}`}>
                            {item.severity}
                          </span>
                        </td>
                        <td className="p-3 font-semibold text-foreground">{item.bureau}</td>
                        <td className="p-3 text-muted-foreground">{lang === "ar" ? item.subcategoryAr : item.subcategoryFr}</td>
                        <td className="p-3 text-muted-foreground">{item.observer}</td>
                        <td className="p-3 font-mono text-xs text-muted-foreground">{item.time}</td>
                        <td className="p-3">
                          <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${item.pending ? "bg-warning/15 text-warning-foreground" : statusClasses(item.status)}`}>
                            {item.pending ? t("obs_pending") : statusLabel(item.status)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <aside className="space-y-6">
            <section className="rounded-3xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("nav_observers")}</p>
                  <h2 className="mt-1 text-lg font-bold text-foreground">{regionObservers.length}</h2>
                </div>
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div className="mt-4 space-y-3">
                {regionObservers.map((observer) => {
                  const observerPending = observations.filter((item) => item.observerId === observer.id && item.pending).length;
                  const observerCount = observations.filter((item) => item.observerId === observer.id).length;
                  return (
                    <article key={observer.id} className="rounded-2xl border border-border bg-background p-4">
                      <div className="flex items-start gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-primary text-xs font-bold text-primary-foreground">
                          {observer.name
                            .split(" ")
                            .map((part) => part[0])
                            .join("")}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-foreground">{observer.name}</p>
                          <p className="text-xs text-muted-foreground">{observer.identifier} - {observer.lastSeenAt}</p>
                        </div>
                        <span className={`rounded-full px-2 py-1 text-[11px] font-semibold ${observer.connection === "offline" ? "bg-warning/15 text-warning-foreground" : observer.connection === "syncing" ? "bg-info/10 text-info" : "bg-success/10 text-success"}`}>
                          {observer.connection}
                        </span>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                        <span>{observerCount} obs.</span>
                        <span>{observerPending} queue</span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            <section className="rounded-3xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("coord_queue_watch")}</p>
                  <h2 className="mt-1 text-lg font-bold text-foreground">{regionOffices.length}</h2>
                </div>
                <WifiOff className="h-5 w-5 text-warning-foreground" />
              </div>
              <div className="mt-4 space-y-3">
                {regionOffices.map((office) => {
                  const officeQueue = observations.filter((item) => item.officeId === office.id && item.pending).length;
                  const officeOffline = regionObservers.some((item) => item.officeId === office.id && item.connection === "offline");
                  return (
                    <article key={office.id} className="rounded-2xl border border-border bg-background p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-semibold text-foreground">{office.bureau}</p>
                          <p className="truncate text-xs text-muted-foreground">{office.school}</p>
                        </div>
                        <span className={`rounded-full px-2 py-1 text-[11px] font-semibold ${officeOffline ? "bg-warning/15 text-warning-foreground" : "bg-success/10 text-success"}`}>
                          {officeOffline ? "offline" : "covered"}
                        </span>
                      </div>
                      <p className="mt-3 text-xs text-muted-foreground">{officeQueue} {t("obs_queue_count")}</p>
                    </article>
                  );
                })}
              </div>
            </section>

            <section className="rounded-3xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("coord_message_log")}</p>
                  <h2 className="mt-1 text-lg font-bold text-foreground">{regionMessages.length}</h2>
                </div>
                <MessageSquare className="h-5 w-5 text-primary" />
              </div>
              <div className="mt-4 space-y-3">
                {regionMessages.map((message) => (
                  <article key={message.id} className="rounded-2xl border border-border bg-background p-4">
                    <p className="font-semibold text-foreground">{lang === "ar" ? message.titleAr : message.titleFr}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{lang === "ar" ? message.bodyAr : message.bodyFr}</p>
                    <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                      <span>{message.author}</span>
                      <span>{new Date(message.createdAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</span>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </aside>
        </section>

        <section className="rounded-3xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("nav_map")}</p>
              <h2 className="mt-1 text-lg font-bold text-foreground">{regionLabel(region, lang)}</h2>
            </div>
            <MapPin className="h-5 w-5 text-primary" />
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {regionOffices.map((office) => {
              const officeObservations = observations.filter((item) => item.officeId === office.id);
              const officeAlerts = alerts.filter((item) => item.bureau === office.bureau && item.status !== "resolved");
              return (
                <article key={office.id} className="rounded-2xl border border-border bg-background p-4">
                  <p className="font-semibold text-foreground">{office.bureau}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{office.school}</p>
                  <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                    <StatBadge label="obs" value={String(officeObservations.length)} />
                    <StatBadge label="alerts" value={String(officeAlerts.length)} />
                  </div>
                </article>
              );
            })}
          </div>
          <p className="mt-4 text-sm text-muted-foreground">{t("kpi_resolved_today")}: {resolvedToday}</p>
        </section>
      </main>
    </div>
  );
}

function ObservationMobileCard({
  item,
  lang,
  statusLabel,
}: {
  item: PrototypeObservation;
  lang: "fr" | "ar";
  statusLabel: ReturnType<typeof useStatusLabel>;
}) {
  return (
    <article className="rounded-2xl border border-border bg-background p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-foreground">{item.bureau}</p>
          <p className="mt-1 text-sm text-muted-foreground">{lang === "ar" ? item.subcategoryAr : item.subcategoryFr}</p>
        </div>
        <span className={`inline-grid h-8 w-8 shrink-0 place-items-center rounded-full border text-xs font-bold ${severityClasses(item.severity)}`}>
          {item.severity}
        </span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
        <span>{item.observer}</span>
        <span>{item.time}</span>
      </div>
      <div className="mt-3">
        <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${item.pending ? "bg-warning/15 text-warning-foreground" : statusClasses(item.status)}`}>
          {item.pending ? "queue" : statusLabel(item.status)}
        </span>
      </div>
    </article>
  );
}

function Kpi({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: string;
  icon: ReactNode;
  tone: "primary" | "info" | "destructive" | "warning";
}) {
  const toneClasses = {
    primary: "bg-primary/10 text-primary",
    info: "bg-info/10 text-info",
    destructive: "bg-destructive/10 text-destructive",
    warning: "bg-warning/15 text-warning-foreground",
  }[tone];

  return (
    <article className="rounded-3xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{label}</span>
        <span className={`grid h-9 w-9 place-items-center rounded-xl ${toneClasses}`}>{icon}</span>
      </div>
      <p className="mt-3 text-3xl font-extrabold tracking-tight text-foreground">{value}</p>
    </article>
  );
}

function StatBadge({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-card px-3 py-2">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 font-bold text-foreground">{value}</p>
    </div>
  );
}
