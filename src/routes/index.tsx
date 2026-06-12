import { createFileRoute, Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { LangSwitch } from "@/components/LangSwitch";
import { BrandMark } from "@/components/BrandMark";
import {
  Activity,
  ArrowRight,
  Building2,
  ChevronRight,
  Languages as LanguagesIcon,
  Lock,
  Map as MapIcon,
  Sparkles,
  Tablet,
  WifiOff,
} from "lucide-react";
import heroImg from "@/assets/hero-network.jpg";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  const { t, dir } = useI18n();

  const roles = [
    {
      to: "/observer" as const,
      icon: Tablet,
      title: t("role_observer"),
      desc: t("role_observer_desc"),
      tone: "from-primary to-primary-glow",
    },
    {
      to: "/coordinator" as const,
      icon: MapIcon,
      title: t("role_coord"),
      desc: t("role_coord_desc"),
      tone: "from-info to-primary",
    },
    {
      to: "/central" as const,
      icon: Building2,
      title: t("role_central"),
      desc: t("role_central_desc"),
      tone: "from-accent to-primary-glow",
    },
  ];

  const features = [
    { icon: Activity, title: t("feat_realtime"), desc: t("feat_realtime_d") },
    { icon: WifiOff, title: t("feat_offline"), desc: t("feat_offline_d") },
    { icon: Lock, title: t("feat_secure"), desc: t("feat_secure_d") },
    { icon: LanguagesIcon, title: t("feat_bilingual"), desc: t("feat_bilingual_d") },
  ];

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandMark />
          <div className="flex items-center gap-3">
            <a
              href="#roles"
              className="hidden text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline"
            >
              {t("explore_demo")}
            </a>
            <LangSwitch />
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 -z-10 opacity-40"
          style={{
            backgroundImage: `url(${heroImg})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
          aria-hidden
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background/40 via-background/80 to-background" aria-hidden />
        <div className="mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-6 sm:pb-24 sm:pt-24 lg:px-8 lg:pb-32 lg:pt-32">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground shadow-sm backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              {t("hero_kicker")}
            </span>
            <h1 className="mt-6 text-balance text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              {t("hero_title")}
            </h1>
            <p className="mt-5 text-balance text-base text-muted-foreground sm:text-xl">{t("hero_sub")}</p>
            <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href="#roles"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gradient-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-elegant-lg transition-transform hover:scale-[1.02]"
              >
                {t("explore_demo")}
                {dir === "rtl" ? <ArrowRight className="h-4 w-4 rotate-180" /> : <ArrowRight className="h-4 w-4" />}
              </a>
              <a
                href="#features"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border bg-card/80 px-6 py-3 text-sm font-semibold text-foreground backdrop-blur transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                {t("read_specs")}
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="roles" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{t("pick_role")}</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {roles.map((role) => (
            <Link
              key={role.to}
              to={role.to}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-elegant transition-all hover:-translate-y-1 hover:shadow-elegant-lg sm:p-6"
            >
              <div className={`grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br ${role.tone} shadow-elegant`}>
                <role.icon className="h-6 w-6 text-primary-foreground" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-foreground">{role.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{role.desc}</p>
              <span className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                {t("open")}
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section id="features" className="border-t border-border bg-card/50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div key={feature.title} className="rounded-xl border border-border bg-card p-5 shadow-sm">
                <feature.icon className="h-5 w-5 text-primary" />
                <h3 className="mt-3 font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-center text-xs text-muted-foreground sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <span>© 2026 - Conseil National des Droits de l Homme</span>
          <span className="font-mono">{t("prototype_badge")}</span>
        </div>
      </footer>
    </div>
  );
}
