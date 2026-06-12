import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Lang = "fr" | "ar";

type Dict = Record<string, { fr: string; ar: string }>;

export const dict = {
  brand: {
    fr: "CNDH - Observation electorale 2026",
    ar: "المجلس الوطني لحقوق الانسان - مراقبة الانتخابات 2026",
  },
  tagline: {
    fr: "Plateforme nationale de suivi du scrutin du 23 septembre 2026",
    ar: "منصة وطنية لتتبع اقتراع 23 شتنبر 2026",
  },
  demo: { fr: "Demo", ar: "عرض" },
  back: { fr: "Retour", ar: "رجوع" },
  search: { fr: "Rechercher...", ar: "بحث..." },
  submit: { fr: "Soumettre", ar: "ارسال" },
  cancel: { fr: "Annuler", ar: "الغاء" },
  next: { fr: "Suivant", ar: "التالي" },
  save: { fr: "Enregistrer", ar: "حفظ" },
  language: { fr: "Langue", ar: "اللغة" },
  prototype_badge: { fr: "Prototype frontend local", ar: "نموذج اولي محلي للواجهة" },

  hero_kicker: { fr: "Observation electorale", ar: "مراقبة الانتخابات" },
  hero_title: {
    fr: "Une plateforme de terrain jusqu au pilotage national",
    ar: "منصة واحدة من الميدان الى القيادة الوطنية",
  },
  hero_sub: {
    fr: "Saisie mobile, supervision regionale et centre national dans une experience PWA coherente.",
    ar: "ادخال ميداني ومتابعة جهوية وقيادة مركزية داخل تجربة PWA موحدة.",
  },
  explore_demo: { fr: "Explorer la demo", ar: "استكشاف العرض" },
  read_specs: { fr: "Voir les besoins", ar: "عرض المتطلبات" },

  pick_role: {
    fr: "Choisissez un role pour parcourir le prototype",
    ar: "اختر دورا لاستكشاف النموذج الاولي",
  },
  role_observer: { fr: "Observateur terrain", ar: "مراقب ميداني" },
  role_observer_desc: {
    fr: "Interface tablette pour saisir des observations, joindre des preuves et gerer le hors ligne.",
    ar: "واجهة لوحية لتسجيل الملاحظات وارفاق الادلة وادارة العمل دون اتصال.",
  },
  role_coord: { fr: "Coordinateur regional", ar: "منسق جهوي" },
  role_coord_desc: {
    fr: "Vue regionale pour suivre les observateurs, les incidents et les files de synchronisation.",
    ar: "واجهة جهوية لتتبع المراقبين والحوادث وطوابير المزامنة.",
  },
  role_central: { fr: "Cellule centrale CNDH", ar: "الخلية المركزية للمجلس" },
  role_central_desc: {
    fr: "Tableau national pour prioriser les alertes, diffuser des consignes et piloter la couverture.",
    ar: "لوحة وطنية لترتيب التنبيهات وبث التعليمات وقيادة التغطية.",
  },
  open: { fr: "Ouvrir", ar: "فتح" },

  feat_realtime: { fr: "Temps reel", ar: "زمن فعلي" },
  feat_realtime_d: {
    fr: "Les observations circulent vers la coordination et le central sans rupture d usage.",
    ar: "تنتقل الملاحظات الى التنسيق والمركز دون انقطاع في الاستعمال.",
  },
  feat_offline: { fr: "Mode hors ligne", ar: "وضع دون اتصال" },
  feat_offline_d: {
    fr: "Les brouillons et la file locale restent disponibles meme sans reseau.",
    ar: "تبقى المسودات والطوابير المحلية متاحة حتى عند انقطاع الشبكة.",
  },
  feat_secure: { fr: "Flux securise", ar: "تدفق مؤمن" },
  feat_secure_d: {
    fr: "Le prototype met en scene les etapes de confirmation, d attribution et de tracabilite.",
    ar: "يعرض النموذج خطوات التاكيد والاسناد وقابلية التتبع.",
  },
  feat_bilingual: { fr: "Bilingue FR / AR", ar: "ثنائي اللغة" },
  feat_bilingual_d: {
    fr: "Composants compatibles LTR et RTL pour une demonstration plus credible.",
    ar: "مكونات تدعم الاتجاهين LTR وRTL لعرض اكثر اقناعا.",
  },

  obs_login_title: { fr: "Connexion observateur", ar: "تسجيل دخول المراقب" },
  obs_login_sub: {
    fr: "Selectionnez un profil de demonstration pour entrer dans l espace terrain.",
    ar: "اختر ملفا تجريبيا للدخول الى مساحة الميدان.",
  },
  obs_id: { fr: "Identifiant", ar: "المعرف" },
  obs_pw: { fr: "Code PIN", ar: "رمز PIN" },
  obs_login_btn: { fr: "Acceder a la session", ar: "الدخول الى الجلسة" },
  obs_demo_hint: {
    fr: "Les profils proposes sont precharges pour tester le prototype localement.",
    ar: "الملفات المعروضة محملة مسبقا لاختبار النموذج محليا.",
  },
  obs_bureau: { fr: "Bureau de vote", ar: "مكتب التصويت" },
  obs_status_online: { fr: "En ligne", ar: "متصل" },
  obs_status_offline: { fr: "Hors ligne", ar: "غير متصل" },
  obs_open_bureau: { fr: "Confirmer l ouverture", ar: "تاكيد الافتتاح" },
  obs_close_bureau: { fr: "Signaler la cloture", ar: "الابلاغ عن الاغلاق" },
  obs_alert: { fr: "Alerte immediate", ar: "تنبيه فوري" },
  obs_history: { fr: "Historique observateur", ar: "سجل المراقب" },
  obs_pending: { fr: "En file de sync", ar: "في طابور المزامنة" },
  obs_last_sync: { fr: "Derniere synchronisation", ar: "اخر مزامنة" },
  obs_sync_now: { fr: "Synchroniser maintenant", ar: "المزامنة الان" },
  obs_load_draft: { fr: "Brouillon local recharge.", ar: "تم تحميل المسودة المحلية." },
  obs_submit_success: { fr: "Observation envoyee au prototype.", ar: "تم ارسال الملاحظة الى النموذج." },
  obs_queue_success: { fr: "Observation stockee dans la file locale.", ar: "تم حفظ الملاحظة في الطابور المحلي." },
  obs_form_title: { fr: "Formulaire d observation", ar: "استمارة الملاحظة" },
  obs_subcategory: { fr: "Sous-categorie", ar: "التصنيف الفرعي" },
  obs_narrative: { fr: "Recit de terrain", ar: "الوصف الميداني" },
  obs_description_ph: {
    fr: "Resumez la situation, les faits observes et les personnes concernees...",
    ar: "لخص الوضع والوقائع الملاحظة والاشخاص المعنيين...",
  },
  obs_people: { fr: "Personnes concernees", ar: "الاشخاص المعنيون" },
  obs_evidence: { fr: "Pieces jointes", ar: "الادلة المرفقة" },
  obs_photo: { fr: "Photo", ar: "صورة" },
  obs_video: { fr: "Video", ar: "فيديو" },
  obs_document: { fr: "Document", ar: "وثيقة" },
  obs_confirm: { fr: "Validation de l envoi", ar: "تاكيد الارسال" },
  obs_signoff: { fr: "Je confirme cette observation", ar: "اؤكد هذه الملاحظة" },
  obs_save_draft: { fr: "Enregistrer le brouillon", ar: "حفظ المسودة" },
  obs_sync_center: { fr: "Centre de synchronisation", ar: "مركز المزامنة" },
  obs_queue_count: { fr: "elements en attente", ar: "عناصر في الانتظار" },
  obs_reference: { fr: "References du bureau", ar: "مراجع المكتب" },

  cat_opening: { fr: "Ouverture et cloture", ar: "الافتتاح والاغلاق" },
  cat_agents: { fr: "Agents du bureau", ar: "اعوان المكتب" },
  cat_lists: { fr: "Listes electorales", ar: "اللوائح الانتخابية" },
  cat_voters: { fr: "Electeurs", ar: "الناخبون" },
  cat_candidates: { fr: "Candidats et representants", ar: "المرشحون والممثلون" },
  cat_material: { fr: "Materiel et logistique", ar: "العتاد واللوجستيك" },
  cat_secrecy: { fr: "Secret du vote", ar: "سرية التصويت" },
  cat_other: { fr: "Autres remarques", ar: "ملاحظات اخرى" },

  step_context: { fr: "Contexte", ar: "السياق" },
  step_category: { fr: "Categorie", ar: "التصنيف" },
  step_details: { fr: "Details", ar: "التفاصيل" },

  severity: { fr: "Gravite", ar: "الخطورة" },
  sev_1: { fr: "1 - Information", ar: "1 - معلومة" },
  sev_2: { fr: "2 - Mineur", ar: "2 - بسيط" },
  sev_3: { fr: "3 - Important", ar: "3 - مهم" },
  sev_4: { fr: "4 - Grave", ar: "4 - خطير" },
  sev_5: { fr: "5 - Critique", ar: "5 - حرج" },

  live_feed: { fr: "Flux en direct", ar: "التدفق المباشر" },
  region: { fr: "Region", ar: "الجهة" },
  bureau: { fr: "Bureau", ar: "المكتب" },
  observer: { fr: "Observateur", ar: "المراقب" },
  time: { fr: "Heure", ar: "الوقت" },
  status: { fr: "Statut", ar: "الحالة" },
  category: { fr: "Categorie", ar: "التصنيف" },
  st_open: { fr: "Ouverte", ar: "مفتوحة" },
  st_progress: { fr: "En traitement", ar: "قيد المعالجة" },
  st_resolved: { fr: "Resolue", ar: "محلولة" },

  ack: { fr: "Prendre en charge", ar: "التكفل" },
  resolve: { fr: "Resoudre", ar: "حل" },
  export_pdf: { fr: "Exporter en PDF", ar: "تصدير PDF" },
  export_xlsx: { fr: "Exporter en Excel", ar: "تصدير Excel" },
  logout: { fr: "Deconnexion", ar: "خروج" },

  nav_overview: { fr: "Vue d ensemble", ar: "نظرة عامة" },
  nav_observations: { fr: "Observations", ar: "الملاحظات" },
  nav_alerts: { fr: "Alertes", ar: "التنبيهات" },
  nav_observers: { fr: "Observateurs", ar: "المراقبون" },
  nav_map: { fr: "Carte", ar: "الخريطة" },
  nav_reports: { fr: "Rapports", ar: "التقارير" },
  nav_messages: { fr: "Messagerie", ar: "المراسلات" },

  central_title: { fr: "Centre de pilotage national", ar: "مركز القيادة الوطنية" },
  central_broadcast: { fr: "Diffusion nationale", ar: "بث وطني" },
  central_message_title: { fr: "Titre du message", ar: "عنوان الرسالة" },
  central_message_body: { fr: "Contenu du message", ar: "محتوى الرسالة" },
  central_send: { fr: "Envoyer la diffusion", ar: "ارسال البث" },
  central_map_board: { fr: "Couverture territoriale", ar: "التغطية الترابية" },
  central_reports: { fr: "Exports et rapports", ar: "التقارير والتصدير" },
  message_recent: { fr: "Messages recents", ar: "احدث الرسائل" },

  coord_title: { fr: "Supervision regionale", ar: "الاشراف الجهوي" },
  coord_filter_region: { fr: "Region suivie", ar: "الجهة المتابعة" },
  coord_alert_inbox: { fr: "Boite des alertes", ar: "صندوق التنبيهات" },
  coord_take: { fr: "Prendre le dossier", ar: "استلام الملف" },
  coord_mark_resolved: { fr: "Marquer resolu", ar: "وضعه محلولا" },
  coord_queue_watch: { fr: "Surveillance des files", ar: "مراقبة الطوابير" },
  coord_message_log: { fr: "Journal des messages", ar: "سجل الرسائل" },

  kpi_bureaus: { fr: "Bureaux couverts", ar: "المكاتب المغطاة" },
  kpi_observers: { fr: "Observateurs actifs", ar: "المراقبون النشطون" },
  kpi_observations: { fr: "Observations recues", ar: "الملاحظات المستلمة" },
  kpi_critical: { fr: "Alertes critiques", ar: "التنبيهات الحرجة" },
  kpi_coverage: { fr: "Taux de couverture", ar: "نسبة التغطية" },
  kpi_open_alerts: { fr: "Alertes ouvertes", ar: "التنبيهات المفتوحة" },
  kpi_pending_sync: { fr: "Synchronisations en attente", ar: "مزامنات في الانتظار" },
  kpi_resolved_today: { fr: "Resolues aujourd hui", ar: "محلولة اليوم" },
} satisfies Dict;

type DictKey = keyof typeof dict;

interface I18nCtx {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: DictKey) => string;
  dir: "ltr" | "rtl";
}

const Ctx = createContext<I18nCtx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window === "undefined") {
      return "fr";
    }

    return (localStorage.getItem("cndh-lang") as Lang) || "fr";
  });

  useEffect(() => {
    const dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.setAttribute("lang", lang);
    document.documentElement.setAttribute("dir", dir);
    localStorage.setItem("cndh-lang", lang);
  }, [lang]);

  const value = useMemo<I18nCtx>(
    () => ({
      lang,
      setLang: setLangState,
      t: (key) => dict[key][lang],
      dir: lang === "ar" ? "rtl" : "ltr",
    }),
    [lang],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const ctx = useContext(Ctx);

  if (!ctx) {
    throw new Error("useI18n must be used inside I18nProvider");
  }

  return ctx;
}
