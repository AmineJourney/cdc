import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { LangSwitch } from "@/components/LangSwitch";
import { BrandMark } from "@/components/BrandMark";
import {
  CATEGORY_CATALOG,
  usePrototype,
  type ObserverProfile,
  type PrototypeObservation,
} from "@/lib/prototype";
import { type CategoryKey, type Severity } from "@/lib/mockData";
import { severityClasses, statusClasses } from "@/lib/uiHelpers";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  DoorClosed,
  DoorOpen,
  FileCheck,
  Globe,
  Image,
  LogOut,
  MapPin,
  RefreshCw,
  Signal,
  TriangleAlert,
  UserRoundCheck,
  Video,
  WifiOff,
} from "lucide-react";

export const Route = createFileRoute("/observer")({
  head: () => ({
    meta: [
      { title: "Observateur - CNDH 2026" },
      { name: "description", content: "Prototype observateur avec saisie structuree et mode hors ligne." },
    ],
  }),
  component: ObserverRoute,
});

const SESSION_KEY = "cndh.observer.session";

const severityKey: Record<Severity, "sev_1" | "sev_2" | "sev_3" | "sev_4" | "sev_5"> = {
  1: "sev_1",
  2: "sev_2",
  3: "sev_3",
  4: "sev_4",
  5: "sev_5",
};

type DraftState = {
  category: CategoryKey;
  subcategoryId: string;
  severity: Severity;
  narrativeFr: string;
  narrativeAr: string;
  peopleCount: number;
  evidence: {
    photo: boolean;
    video: boolean;
    document: boolean;
  };
  confirmationName: string;
  confirmed: boolean;
};

function createDraft(observer: ObserverProfile, category: CategoryKey, subcategoryId: string): DraftState {
  return {
    category,
    subcategoryId,
    severity: 2,
    narrativeFr: "",
    narrativeAr: "",
    peopleCount: 1,
    evidence: {
      photo: false,
      video: false,
      document: false,
    },
    confirmationName: observer.name,
    confirmed: false,
  };
}

function subcategoriesFor(category: CategoryKey) {
  return CATEGORY_CATALOG.find((item) => item.key === category)?.subcategories ?? CATEGORY_CATALOG[0].subcategories;
}

function connectionLabel(connection: ObserverProfile["connection"], lang: "fr" | "ar", t: ReturnType<typeof useI18n>["t"]) {
  if (connection === "online") {
    return t("obs_status_online");
  }

  if (connection === "offline") {
    return t("obs_status_offline");
  }

  return lang === "ar" ? "قيد المزامنة" : "Synchronisation";
}

function ObserverRoute() {
  const { getObserverById } = usePrototype();
  const [sessionId, setSessionId] = useState<string | null>(() =>
    typeof window === "undefined" ? null : localStorage.getItem(SESSION_KEY),
  );
  const observer = sessionId ? getObserverById(sessionId) : undefined;

  useEffect(() => {
    if (!observer && sessionId && typeof window !== "undefined") {
      localStorage.removeItem(SESSION_KEY);
      setSessionId(null);
    }
  }, [observer, sessionId]);

  if (!observer) {
    return (
      <ObserverLogin
        onLogin={(nextObserver) => {
          if (typeof window !== "undefined") {
            localStorage.setItem(SESSION_KEY, nextObserver.id);
          }
          setSessionId(nextObserver.id);
        }}
      />
    );
  }

  return (
    <ObserverWorkspace
      observer={observer}
      onLogout={() => {
        if (typeof window !== "undefined") {
          localStorage.removeItem(SESSION_KEY);
        }
        setSessionId(null);
      }}
    />
  );
}

function ObserverLogin({ onLogin }: { onLogin: (observer: ObserverProfile) => void }) {
  const { t, lang } = useI18n();
  const { observers, authenticateObserver, getOfficeById } = usePrototype();
  const [identifier, setIdentifier] = useState(observers[0]?.identifier ?? "");
  const [pin, setPin] = useState(observers[0]?.pin ?? "");
  const [error, setError] = useState("");

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <header className="flex h-16 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur sm:px-6">
        <BrandMark />
        <div className="flex items-center gap-2">
          <LangSwitch />
          <Link
            to="/"
            className="hidden items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground sm:inline-flex"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            {t("back")}
          </Link>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:gap-8 sm:py-10 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <section className="rounded-3xl border border-border bg-card p-5 shadow-elegant sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("prototype_badge")}</p>
          <h1 className="mt-3 text-3xl font-extrabold text-foreground">{t("obs_login_title")}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{t("obs_login_sub")}</p>

          <form
            className="mt-6 space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              const nextObserver = authenticateObserver(identifier, pin);

              if (!nextObserver) {
                setError(lang === "ar" ? "تعذر التحقق من المعرف أو رمز PIN." : "Profil ou PIN invalide.");
                return;
              }

              setError("");
              onLogin(nextObserver);
            }}
          >
            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("obs_id")}</span>
              <select
                value={identifier}
                onChange={(event) => {
                  const selected = observers.find((item) => item.identifier === event.target.value);
                  setIdentifier(event.target.value);
                  if (selected) {
                    setPin(selected.pin);
                  }
                }}
                className="min-h-11 w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none ring-ring focus:ring-2"
              >
                {observers.map((item) => {
                  const office = getOfficeById(item.officeId);
                  return (
                    <option key={item.id} value={item.identifier}>
                      {item.identifier} - {item.name} - {office?.bureau}
                    </option>
                  );
                })}
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("obs_pw")}</span>
              <input
                value={pin}
                onChange={(event) => setPin(event.target.value)}
                className="min-h-11 w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none ring-ring focus:ring-2"
              />
            </label>

            <button
              type="submit"
              className="min-h-11 w-full rounded-2xl bg-gradient-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-elegant"
            >
              {t("obs_login_btn")}
            </button>
          </form>

          <p className="mt-3 text-xs text-muted-foreground">{t("obs_demo_hint")}</p>
          {error && <p className="mt-3 rounded-2xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">{error}</p>}
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          {observers.map((item) => {
            const office = getOfficeById(item.officeId);

            return (
              <article key={item.id} className="rounded-3xl border border-border bg-card p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-lg font-bold text-foreground">{item.name}</h2>
                    <p className="text-sm text-muted-foreground">{item.identifier}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.connection === "offline" ? "bg-warning/15 text-warning-foreground" : item.connection === "syncing" ? "bg-info/10 text-info" : "bg-success/10 text-success"}`}>
                    {connectionLabel(item.connection, lang, t)}
                  </span>
                </div>
                <p className="mt-4 text-sm text-muted-foreground">{office?.school}</p>
                <p className="mt-1 text-sm font-semibold text-foreground">{office?.bureau} - {office?.municipality}</p>
                <p className="mt-1 text-xs text-muted-foreground">{office?.region}</p>
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}

function ObserverWorkspace({
  observer,
  onLogout,
}: {
  observer: ObserverProfile;
  onLogout: () => void;
}) {
  const { t, lang } = useI18n();
  const {
    getOfficeById,
    observations,
    submitObservation,
    flushObserverQueue,
    setObserverConnection,
  } = usePrototype();
  const office = getOfficeById(observer.officeId)!;
  const observerObservations = observations.filter((item) => item.observerId === observer.id);
  const queuedItems = observerObservations.filter((item) => item.pending);
  const online = observer.connection !== "offline";
  const [draft, setDraft] = useState<DraftState>(() =>
    createDraft(observer, "cat_opening", subcategoriesFor("cat_opening")[0]!.id),
  );
  const [message, setMessage] = useState("");
  const draftKey = `cndh.observer.draft.${observer.id}`;

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const savedDraft = localStorage.getItem(draftKey);
    if (savedDraft) {
      try {
        setDraft(JSON.parse(savedDraft));
        setMessage(t("obs_load_draft"));
      } catch {
        setDraft(createDraft(observer, "cat_opening", subcategoriesFor("cat_opening")[0]!.id));
      }
    } else {
      setDraft(createDraft(observer, "cat_opening", subcategoriesFor("cat_opening")[0]!.id));
    }
  }, [draftKey, observer, t]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    localStorage.setItem(draftKey, JSON.stringify(draft));
  }, [draft, draftKey]);

  const activeSubcategories = useMemo(() => subcategoriesFor(draft.category), [draft.category]);

  useEffect(() => {
    if (!activeSubcategories.some((item) => item.id === draft.subcategoryId)) {
      setDraft((current) => ({ ...current, subcategoryId: activeSubcategories[0]!.id }));
    }
  }, [activeSubcategories, draft.subcategoryId]);

  const latestObservation = observerObservations[0];

  function resetDraft(category: CategoryKey = "cat_opening") {
    const nextSubcategories = subcategoriesFor(category);
    setDraft(createDraft(observer, category, nextSubcategories[0]!.id));
  }

  return (
    <div className="min-h-screen bg-gradient-subtle pb-8">
      <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <BrandMark compact />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("obs_bureau")}</p>
              <h1 className="truncate text-base font-bold text-foreground sm:text-lg">{office.bureau} - {office.school}</h1>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <button
              onClick={() => setObserverConnection(observer.id, !online)}
              className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-3 py-2 text-center text-sm font-semibold ${online ? "border-success/30 bg-success/10 text-success" : "border-warning/40 bg-warning/15 text-warning-foreground"}`}
            >
              {online ? <Signal className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
              {online ? t("obs_status_online") : t("obs_status_offline")}
            </button>
            <button
              onClick={() => {
                flushObserverQueue(observer.id);
                setMessage(t("obs_submit_success"));
              }}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-center text-sm font-semibold text-foreground hover:bg-accent"
            >
              <RefreshCw className="h-4 w-4" />
              {t("obs_sync_now")}
            </button>
            <LangSwitch className="justify-center" />
            <button
              onClick={onLogout}
              className="grid min-h-11 w-full place-items-center rounded-full border border-border text-muted-foreground hover:bg-accent hover:text-accent-foreground sm:h-10 sm:w-10 sm:border-transparent"
              aria-label={t("logout")}
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-4 sm:py-6 xl:grid-cols-[minmax(0,1.45fr)_400px]">
        <section className="space-y-6">
          <section className="rounded-3xl bg-gradient-hero p-5 text-primary-foreground shadow-elegant-lg sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] opacity-80">{t("prototype_badge")}</p>
                <h2 className="mt-2 text-xl font-extrabold sm:text-2xl">{observer.name}</h2>
                <p className="mt-2 inline-flex flex-wrap items-center gap-2 text-sm opacity-90">
                  <MapPin className="h-4 w-4" />
                  {office.municipality} - {office.region}
                </p>
              </div>
              <div className="rounded-2xl bg-primary-foreground/15 px-4 py-3 text-sm backdrop-blur sm:min-w-44">
                <p className="font-semibold">{t("obs_last_sync")}</p>
                <p className="mt-1">{observer.lastSeenAt}</p>
              </div>
            </div>

            <div className="mt-5 grid gap-2 sm:flex sm:flex-wrap">
              <button
                onClick={() => setDraft((current) => ({ ...current, category: "cat_opening" }))}
                className="min-h-11 rounded-full bg-primary-foreground/15 px-4 py-2 text-sm font-semibold backdrop-blur"
              >
                <DoorOpen className="me-2 inline h-4 w-4" />
                {t("obs_open_bureau")}
              </button>
              <button
                onClick={() => setDraft((current) => ({ ...current, category: "cat_opening" }))}
                className="min-h-11 rounded-full bg-primary-foreground/15 px-4 py-2 text-sm font-semibold backdrop-blur"
              >
                <DoorClosed className="me-2 inline h-4 w-4" />
                {t("obs_close_bureau")}
              </button>
              <button
                onClick={() => setDraft((current) => ({ ...current, severity: 4, category: "cat_voters" }))}
                className="min-h-11 rounded-full bg-destructive px-4 py-2 text-sm font-semibold text-destructive-foreground"
              >
                <AlertTriangle className="me-2 inline h-4 w-4" />
                {t("obs_alert")}
              </button>
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("obs_form_title")}</p>
                <h2 className="mt-1 text-lg font-bold text-foreground sm:text-xl">
                  {lang === "ar" ? "إدخال ملاحظة جديدة" : "Saisir une nouvelle observation"}
                </h2>
              </div>
              <span className={`inline-flex w-fit items-center rounded-full border px-3 py-1 text-sm font-semibold ${severityClasses(draft.severity)}`}>
                {t("severity")}: {draft.severity}
              </span>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <article className="rounded-2xl border border-border bg-background p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("step_context")}</p>
                <div className="mt-4 space-y-4">
                  <Field label={t("bureau")}>
                    <div className="rounded-2xl border border-input bg-card px-4 py-3 text-sm font-semibold text-foreground">
                      {office.bureau} - {office.school}
                    </div>
                  </Field>
                  <Field label={t("region")}>
                    <div className="rounded-2xl border border-input bg-card px-4 py-3 text-sm text-foreground">
                      {office.region}
                    </div>
                  </Field>
                </div>
              </article>

              <article className="rounded-2xl border border-border bg-background p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("step_category")}</p>
                <div className="mt-4 space-y-4">
                  <Field label={t("category")}>
                    <select
                      value={draft.category}
                      onChange={(event) => {
                        const category = event.target.value as CategoryKey;
                        const nextSubcategories = subcategoriesFor(category);
                        setDraft((current) => ({
                          ...current,
                          category,
                          subcategoryId: nextSubcategories[0]!.id,
                        }));
                      }}
                      className="min-h-11 w-full rounded-2xl border border-input bg-card px-4 py-3 text-sm outline-none ring-ring focus:ring-2"
                    >
                      {[
                        "cat_opening",
                        "cat_agents",
                        "cat_lists",
                        "cat_voters",
                        "cat_candidates",
                        "cat_material",
                        "cat_secrecy",
                        "cat_other",
                      ].map((category) => (
                        <option key={category} value={category}>
                          {t(category as CategoryKey)}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label={t("obs_subcategory")}>
                    <select
                      value={draft.subcategoryId}
                      onChange={(event) => setDraft((current) => ({ ...current, subcategoryId: event.target.value }))}
                      className="min-h-11 w-full rounded-2xl border border-input bg-card px-4 py-3 text-sm outline-none ring-ring focus:ring-2"
                    >
                      {activeSubcategories.map((subcategory) => (
                        <option key={subcategory.id} value={subcategory.id}>
                          {lang === "ar" ? subcategory.ar : subcategory.fr}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
              </article>

              <article className="rounded-2xl border border-border bg-background p-4 lg:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("severity")}</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  {([1, 2, 3, 4, 5] as Severity[]).map((level) => (
                    <button
                      key={level}
                      onClick={() => setDraft((current) => ({ ...current, severity: level }))}
                      type="button"
                      className={`rounded-2xl border px-4 py-4 text-left transition ${draft.severity === level ? "border-primary bg-primary/5 shadow-elegant" : "border-border bg-card hover:border-primary/40"}`}
                    >
                      <span className={`inline-grid h-9 w-9 place-items-center rounded-full border text-xs font-bold ${severityClasses(level)}`}>
                        {level}
                      </span>
                      <p className="mt-3 text-sm font-semibold text-foreground">{t(severityKey[level])}</p>
                    </button>
                  ))}
                </div>
              </article>

              <article className="rounded-2xl border border-border bg-background p-4 lg:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("step_details")}</p>
                <div className="mt-4 grid gap-4">
                  <Field label={t("obs_narrative")}>
                    <textarea
                      rows={5}
                      value={draft.narrativeFr}
                      onChange={(event) =>
                        setDraft((current) => ({
                          ...current,
                          narrativeFr: event.target.value,
                          narrativeAr: current.narrativeAr || event.target.value,
                        }))
                      }
                      placeholder={t("obs_description_ph")}
                      className="w-full rounded-2xl border border-input bg-card px-4 py-3 text-sm outline-none ring-ring focus:ring-2"
                    />
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label={t("obs_people")}>
                      <input
                        type="number"
                        min={1}
                        value={draft.peopleCount}
                        onChange={(event) => setDraft((current) => ({ ...current, peopleCount: Number(event.target.value) }))}
                        className="min-h-11 w-full rounded-2xl border border-input bg-card px-4 py-3 text-sm outline-none ring-ring focus:ring-2"
                      />
                    </Field>
                    <Field label={t("obs_evidence")}>
                      <div className="grid gap-2 sm:grid-cols-3">
                        <EvidenceToggle
                          active={draft.evidence.photo}
                          label={t("obs_photo")}
                          icon={<Image className="h-4 w-4" />}
                          onClick={() =>
                            setDraft((current) => ({
                              ...current,
                              evidence: { ...current.evidence, photo: !current.evidence.photo },
                            }))
                          }
                        />
                        <EvidenceToggle
                          active={draft.evidence.video}
                          label={t("obs_video")}
                          icon={<Video className="h-4 w-4" />}
                          onClick={() =>
                            setDraft((current) => ({
                              ...current,
                              evidence: { ...current.evidence, video: !current.evidence.video },
                            }))
                          }
                        />
                        <EvidenceToggle
                          active={draft.evidence.document}
                          label={t("obs_document")}
                          icon={<FileCheck className="h-4 w-4" />}
                          onClick={() =>
                            setDraft((current) => ({
                              ...current,
                              evidence: { ...current.evidence, document: !current.evidence.document },
                            }))
                          }
                        />
                      </div>
                    </Field>
                  </div>
                </div>
              </article>

              <article className="rounded-2xl border border-border bg-background p-4 lg:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("obs_confirm")}</p>
                <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
                  <Field label={lang === "ar" ? "اسم المؤكد" : "Nom de confirmation"}>
                    <input
                      value={draft.confirmationName}
                      onChange={(event) => setDraft((current) => ({ ...current, confirmationName: event.target.value }))}
                      className="min-h-11 w-full rounded-2xl border border-input bg-card px-4 py-3 text-sm outline-none ring-ring focus:ring-2"
                    />
                  </Field>
                  <label className="flex min-h-11 items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-sm font-medium text-foreground">
                    <input
                      type="checkbox"
                      checked={draft.confirmed}
                      onChange={(event) => setDraft((current) => ({ ...current, confirmed: event.target.checked }))}
                    />
                    {t("obs_signoff")}
                  </label>
                </div>
              </article>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    localStorage.setItem(draftKey, JSON.stringify(draft));
                  }
                  setMessage(t("obs_save_draft"));
                }}
                className="min-h-11 w-full rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground hover:bg-accent sm:w-auto"
              >
                {t("obs_save_draft")}
              </button>

              <button
                type="button"
                disabled={!draft.narrativeFr.trim() || !draft.confirmed}
                onClick={() => {
                  submitObservation({
                    observerId: observer.id,
                    officeId: office.id,
                    category: draft.category,
                    subcategoryId: draft.subcategoryId,
                    severity: draft.severity,
                    narrativeFr: draft.narrativeFr,
                    narrativeAr: draft.narrativeAr,
                    peopleCount: draft.peopleCount,
                    evidence: draft.evidence,
                    confirmationName: draft.confirmationName,
                    online,
                  });
                  setMessage(online ? t("obs_submit_success") : t("obs_queue_success"));
                  resetDraft(draft.category);
                }}
                className="min-h-11 w-full rounded-full bg-gradient-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-elegant disabled:opacity-50 sm:w-auto"
              >
                {t("submit")}
              </button>
            </div>
          </section>
        </section>

        <aside className="space-y-6">
          <section className="rounded-3xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("obs_sync_center")}</p>
                <h2 className="mt-1 text-lg font-bold text-foreground">
                  {queuedItems.length} {t("obs_queue_count")}
                </h2>
              </div>
              <RefreshCw className="h-5 w-5 text-primary" />
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
              <MetricCard label={t("obs_queue_count")} value={String(queuedItems.length)} icon={<TriangleAlert className="h-4 w-4" />} />
              <MetricCard label={t("obs_last_sync")} value={observer.lastSeenAt} icon={<Clock className="h-4 w-4" />} />
              <MetricCard label={lang === "ar" ? "حالة الاتصال" : "Etat reseau"} value={connectionLabel(observer.connection, lang, t)} icon={<Globe className="h-4 w-4" />} />
            </div>

            <div className="mt-4 space-y-2">
              {queuedItems.length === 0 ? (
                <p className="rounded-2xl bg-success/10 px-4 py-3 text-sm font-medium text-success">
                  {lang === "ar" ? "لا توجد ملاحظات معلقة." : "Aucune observation en attente."}
                </p>
              ) : (
                queuedItems.map((item) => <ObservationCard key={item.id} item={item} lang={lang} compact />)
              )}
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-card p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("obs_reference")}</p>
            <div className="mt-4 space-y-3 text-sm text-foreground">
              <div className="rounded-2xl bg-background p-4">
                <p className="font-semibold">{office.bureau}</p>
                <p className="mt-1 text-muted-foreground">{office.school}</p>
              </div>
              <div className="rounded-2xl bg-background p-4">
                <p className="font-semibold">{office.municipality}</p>
                <p className="mt-1 text-muted-foreground">{office.region}</p>
              </div>
              <div className="rounded-2xl bg-background p-4">
                <p className="font-semibold">GPS</p>
                <p className="mt-1 text-muted-foreground">
                  {office.latitude.toFixed(4)}, {office.longitude.toFixed(4)}
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("obs_history")}</p>
                <h2 className="mt-1 text-lg font-bold text-foreground">{observerObservations.length}</h2>
              </div>
              <UserRoundCheck className="h-5 w-5 text-primary" />
            </div>
            <div className="mt-4 space-y-2">
              {observerObservations.slice(0, 6).map((item) => (
                <ObservationCard key={item.id} item={item} lang={lang} />
              ))}
            </div>
          </section>

          {message && (
            <section className="rounded-3xl bg-primary px-5 py-4 text-sm font-semibold text-primary-foreground shadow-elegant">
              {message}
            </section>
          )}

          {latestObservation && (
            <section className="rounded-3xl border border-border bg-card p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {lang === "ar" ? "آخر حالة" : "Derniere situation"}
              </p>
              <div className="mt-3 rounded-2xl bg-background p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${statusClasses(latestObservation.status)}`}>
                    {latestObservation.status}
                  </span>
                  <span className="text-xs text-muted-foreground">{latestObservation.time}</span>
                </div>
                <p className="mt-3 font-semibold text-foreground">
                  {lang === "ar" ? latestObservation.subcategoryAr : latestObservation.subcategoryFr}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {lang === "ar" ? latestObservation.summary_ar : latestObservation.summary_fr}
                </p>
              </div>
            </section>
          )}
        </aside>
      </main>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

function EvidenceToggle({
  active,
  label,
  icon,
  onClick,
}: {
  active: boolean;
  label: string;
  icon: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-11 items-center justify-center rounded-2xl border px-3 py-3 text-sm font-semibold transition ${active ? "border-primary bg-primary/5 text-foreground" : "border-border bg-card text-muted-foreground"}`}
    >
      <span className="flex items-center justify-center gap-2 text-center">
        {icon}
        {label}
      </span>
    </button>
  );
}

function ObservationCard({
  item,
  lang,
  compact = false,
}: {
  item: PrototypeObservation;
  lang: "fr" | "ar";
  compact?: boolean;
}) {
  return (
    <article className={`rounded-2xl border border-border bg-background p-4 ${compact ? "" : "shadow-sm"}`}>
      <div className="flex items-start gap-3">
        <span className={`inline-grid h-8 w-8 shrink-0 place-items-center rounded-full border text-xs font-bold ${severityClasses(item.severity)}`}>
          {item.severity}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">{lang === "ar" ? item.subcategoryAr : item.subcategoryFr}</p>
          <p className="text-xs text-muted-foreground">{item.bureau} - {item.time}</p>
        </div>
        <span className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${item.pending ? "bg-warning/15 text-warning-foreground" : "bg-success/10 text-success"}`}>
          {item.pending ? <RefreshCw className="me-1 h-3 w-3" /> : <CheckCircle2 className="me-1 h-3 w-3" />}
          {item.pending ? "queue" : "sync"}
        </span>
      </div>
      {!compact && (
        <p className="mt-3 text-sm text-muted-foreground">{lang === "ar" ? item.summary_ar : item.summary_fr}</p>
      )}
    </article>
  );
}

function MetricCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: ReactNode;
}) {
  return (
    <article className="rounded-2xl bg-background p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
        <span className="text-primary">{icon}</span>
      </div>
      <p className="mt-2 text-xl font-extrabold text-foreground">{value}</p>
    </article>
  );
}
