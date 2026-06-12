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
  Bell,
  ClipboardList,
  Download,
  FileText,
  MapPin,
  Radio,
  RefreshCw,
  Send,
  ShieldCheck,
  Users,
} from "lucide-react";

export const Route = createFileRoute("/central")({
  head: () => ({
    meta: [
      { title: "Centre de pilotage national - CNDH 2026" },
      { name: "description", content: "Prototype de pilotage national pour la cellule centrale CNDH." },
    ],
  }),
  component: CentralDashboard,
});

function CentralDashboard() {
  const { t, lang } = useI18n();
  const statusLabel = useStatusLabel();
  const {
    alerts,
    messages,
    observations,
    observers,
    regions,
    sendBroadcast,
    setAlertStatus,
    resetPrototype,
  } = usePrototype();
  const [messageTitle, setMessageTitle] = useState("");
  const [messageBody, setMessageBody] = useState("");
  const [messageInfo, setMessageInfo] = useState("");

  const criticalAlerts = alerts.filter((item) => item.severity >= 4 && item.status !== "resolved");
  const pendingSync = observations.filter((item) => item.pending).length;
  const activeObservers = observers.filter((item) => item.connection !== "offline").length;
  const openAlerts = alerts.filter((item) => item.status !== "resolved").length;
  const resolvedAlerts = alerts.filter((item) => item.status === "resolved").length;

  const nationalBoard = useMemo(
    () =>
      regions.map((region) => {
        const regionObservations = observations.filter((item) => item.region === region);
        const regionAlerts = alerts.filter((item) => item.region === region && item.status !== "resolved");
        const regionPending = regionObservations.filter((item) => item.pending).length;
        const regionObservers = observers.filter((item) => item.region === region);
        const regionActive = regionObservers.filter((item) => item.connection !== "offline").length;

        return {
          region,
          observations: regionObservations.length,
          alerts: regionAlerts.length,
          pending: regionPending,
          coverage: regionObservers.length === 0 ? 0 : Math.round((regionActive / regionObservers.length) * 100),
        };
      }),
    [alerts, observations, observers, regions],
  );

  const navItems = [
    { icon: ShieldCheck, label: t("nav_overview"), active: true },
    { icon: ClipboardList, label: t("nav_observations") },
    { icon: AlertTriangle, label: t("nav_alerts") },
    { icon: Users, label: t("nav_observers") },
    { icon: MapPin, label: t("nav_map") },
    { icon: FileText, label: t("nav_reports") },
    { icon: Radio, label: t("nav_messages") },
  ];

  return (
    <div className="min-h-screen bg-muted/40">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <BrandMark compact />
            <div className="min-w-0">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("central_title")}</span>
              <p className="truncate text-sm font-bold text-foreground">23/09/2026 - 14:32</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="relative grid h-10 w-10 place-items-center rounded-full text-muted-foreground hover:bg-accent">
              <Bell className="h-4 w-4" />
              <span className="absolute -end-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
                {criticalAlerts.length}
              </span>
            </button>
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

      <div className="mx-auto max-w-[1440px] gap-6 px-4 py-4 sm:py-6 xl:flex">
        <aside className="hidden w-60 shrink-0 xl:block">
          <nav className="sticky top-6 space-y-1 rounded-3xl border border-border bg-card p-3 shadow-sm">
            {navItems.map((item) => (
              <button
                key={item.label}
                className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition ${item.active ? "bg-gradient-primary text-primary-foreground shadow-elegant" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 space-y-6">
          <section className="flex gap-2 overflow-x-auto pb-1 xl:hidden">
            {navItems.map((item) => (
              <span
                key={item.label}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold ${item.active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground"}`}
              >
                <item.icon className="h-3.5 w-3.5" />
                {item.label}
              </span>
            ))}
          </section>

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <Kpi label={t("kpi_bureaus")} value={`${nationalBoard.filter((item) => item.observations > 0).length}`} icon={<MapPin className="h-4 w-4" />} tone="primary" />
            <Kpi label={t("kpi_observers")} value={String(activeObservers)} icon={<Users className="h-4 w-4" />} tone="info" />
            <Kpi label={t("kpi_observations")} value={String(observations.length)} icon={<ClipboardList className="h-4 w-4" />} tone="primary" />
            <Kpi label={t("kpi_open_alerts")} value={String(openAlerts)} icon={<AlertTriangle className="h-4 w-4" />} tone="destructive" />
            <Kpi label={t("kpi_pending_sync")} value={String(pendingSync)} icon={<RefreshCw className="h-4 w-4" />} tone="warning" />
          </section>

          <section className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_380px]">
            <section className="rounded-3xl border border-destructive/30 bg-card shadow-sm">
              <div className="flex items-center justify-between border-b border-destructive/30 bg-destructive/5 px-5 py-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-destructive">{t("kpi_critical")}</p>
                  <h2 className="mt-1 text-lg font-bold text-foreground">{criticalAlerts.length}</h2>
                </div>
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </div>
              <div className="space-y-3 p-5">
                {criticalAlerts.slice(0, 6).map((alert) => {
                  const linkedObservation = observations.find((item) => item.id === alert.observationId);
                  return (
                    <article key={alert.id} className="rounded-2xl border border-border bg-background p-4">
                      <div className="flex items-start gap-3">
                        <span className={`inline-grid h-10 w-10 shrink-0 place-items-center rounded-full border text-xs font-bold ${severityClasses(alert.severity)}`}>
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
                          <p className="mt-2 text-xs text-muted-foreground">{alert.bureau} - {regionLabel(alert.region, lang)}</p>
                          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                            <button
                              onClick={() => setAlertStatus(alert.id, "progress", "Cellule centrale")}
                              className="min-h-10 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-accent"
                            >
                              {t("ack")}
                            </button>
                            <button
                              onClick={() => setAlertStatus(alert.id, "resolved", "Cellule centrale")}
                              className="min-h-10 rounded-full bg-success px-3 py-1.5 text-xs font-semibold text-success-foreground"
                            >
                              {t("resolve")}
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
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("central_broadcast")}</p>
                  <h2 className="mt-1 text-lg font-bold text-foreground">{t("message_recent")}</h2>
                </div>
                <Send className="h-5 w-5 text-primary" />
              </div>

              <div className="mt-4 space-y-4">
                <label className="block">
                  <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("central_message_title")}</span>
                  <input
                    value={messageTitle}
                    onChange={(event) => setMessageTitle(event.target.value)}
                    className="min-h-11 w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none ring-ring focus:ring-2"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("central_message_body")}</span>
                  <textarea
                    rows={4}
                    value={messageBody}
                    onChange={(event) => setMessageBody(event.target.value)}
                    className="w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none ring-ring focus:ring-2"
                  />
                </label>
                <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                  <button
                    onClick={() => {
                      if (!messageTitle.trim() || !messageBody.trim()) {
                        return;
                      }

                      sendBroadcast({
                        audience: "national",
                        titleFr: messageTitle,
                        titleAr: messageTitle,
                        bodyFr: messageBody,
                        bodyAr: messageBody,
                        author: "Cellule centrale",
                      });
                      setMessageInfo(lang === "ar" ? "تم إرسال الرسالة." : "Diffusion envoyee.");
                      setMessageTitle("");
                      setMessageBody("");
                    }}
                    className="min-h-11 rounded-full bg-gradient-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-elegant"
                  >
                    {t("central_send")}
                  </button>
                  <button
                    onClick={() => {
                      resetPrototype();
                      setMessageInfo(lang === "ar" ? "تمت إعادة تهيئة النموذج." : "Prototype reinitialise.");
                    }}
                    className="min-h-11 rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground hover:bg-accent"
                  >
                    Reset
                  </button>
                </div>
                {messageInfo && <p className="rounded-2xl bg-primary/10 px-4 py-3 text-sm font-medium text-primary">{messageInfo}</p>}
              </div>

              <div className="mt-5 space-y-3">
                {messages.slice(0, 4).map((message) => (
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
          </section>

          <section className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_420px]">
            <section className="rounded-3xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("central_map_board")}</p>
                  <h2 className="mt-1 text-lg font-bold text-foreground">{regions.length} regions</h2>
                </div>
                <MapPin className="h-5 w-5 text-primary" />
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {nationalBoard.map((item) => (
                  <article key={item.region} className="rounded-2xl border border-border bg-background p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground">{regionLabel(item.region, lang)}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{item.observations} obs.</p>
                      </div>
                      <span className={`rounded-full px-2 py-1 text-[11px] font-semibold ${item.pending > 0 ? "bg-warning/15 text-warning-foreground" : item.alerts > 0 ? "bg-destructive/10 text-destructive" : "bg-success/10 text-success"}`}>
                        {item.coverage}%
                      </span>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
                      <StatTile label="obs" value={String(item.observations)} />
                      <StatTile label="alert" value={String(item.alerts)} />
                      <StatTile label="queue" value={String(item.pending)} />
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="rounded-3xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("central_reports")}</p>
                  <h2 className="mt-1 text-lg font-bold text-foreground">{resolvedAlerts} {t("kpi_resolved_today")}</h2>
                </div>
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div className="mt-4 grid gap-3">
                <button className="inline-flex min-h-11 items-center justify-between rounded-2xl border border-border bg-background px-4 py-3 text-sm font-semibold text-foreground hover:bg-accent">
                  <span>{t("export_pdf")}</span>
                  <Download className="h-4 w-4" />
                </button>
                <button className="inline-flex min-h-11 items-center justify-between rounded-2xl border border-border bg-background px-4 py-3 text-sm font-semibold text-foreground hover:bg-accent">
                  <span>{t("export_xlsx")}</span>
                  <Download className="h-4 w-4" />
                </button>
                <div className="rounded-2xl bg-background p-4 text-sm text-muted-foreground">
                  <p>
                    {lang === "ar"
                      ? "يعرض هذا النموذج منطق التقارير وترتيب الاولويات قبل ربطه بواجهة خلفية فعلية."
                      : "Ce prototype montre la logique de reporting et de priorisation avant raccordement backend."}
                  </p>
                </div>
              </div>
            </section>
          </section>

          <section className="rounded-3xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("live_feed")}</p>
                <h2 className="mt-1 text-lg font-bold text-foreground">{observations.length}</h2>
              </div>
              <Radio className="h-5 w-5 text-primary" />
            </div>

            <div className="mt-4 space-y-3 lg:hidden">
              {observations.slice(0, 10).map((item) => (
                <ObservationMobileCard key={item.id} item={item} lang={lang} statusLabel={statusLabel} />
              ))}
            </div>

            <div className="mt-4 hidden overflow-x-auto rounded-2xl border border-border lg:block">
              <table className="w-full min-w-[920px] text-sm">
                <thead className="bg-muted/60 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="p-3 text-start font-semibold">ID</th>
                    <th className="p-3 text-start font-semibold">{t("severity")}</th>
                    <th className="p-3 text-start font-semibold">{t("region")}</th>
                    <th className="p-3 text-start font-semibold">{t("bureau")}</th>
                    <th className="p-3 text-start font-semibold">{t("category")}</th>
                    <th className="p-3 text-start font-semibold">{t("observer")}</th>
                    <th className="p-3 text-start font-semibold">{t("time")}</th>
                    <th className="p-3 text-start font-semibold">{t("status")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {observations.slice(0, 14).map((item) => (
                    <tr key={item.id} className="transition hover:bg-muted/40">
                      <td className="p-3 font-mono text-xs text-muted-foreground">{item.id}</td>
                      <td className="p-3">
                        <span className={`inline-grid h-7 w-7 place-items-center rounded-full border text-xs font-bold ${severityClasses(item.severity)}`}>
                          {item.severity}
                        </span>
                      </td>
                      <td className="p-3 text-muted-foreground">{regionLabel(item.region, lang)}</td>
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
        </main>
      </div>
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
          <p className="mt-2 text-xs text-muted-foreground">{regionLabel(item.region, lang)} - {item.observer}</p>
        </div>
        <span className={`inline-grid h-8 w-8 shrink-0 place-items-center rounded-full border text-xs font-bold ${severityClasses(item.severity)}`}>
          {item.severity}
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-xs text-muted-foreground">{item.time}</span>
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

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-card px-3 py-2">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 font-bold text-foreground">{value}</p>
    </div>
  );
}
