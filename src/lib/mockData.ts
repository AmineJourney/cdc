export const REGIONS = [
  "Casablanca-Settat",
  "Rabat-Sale-Kenitra",
  "Marrakech-Safi",
  "Fes-Meknes",
  "Tanger-Tetouan-Al Hoceima",
  "Souss-Massa",
  "Oriental",
  "Beni Mellal-Khenifra",
  "Draa-Tafilalet",
  "Laayoune-Sakia El Hamra",
  "Guelmim-Oued Noun",
  "Dakhla-Oued Ed-Dahab",
] as const;

export const REGIONS_AR: Record<string, string> = {
  "Casablanca-Settat": "الدار البيضاء - سطات",
  "Rabat-Sale-Kenitra": "الرباط - سلا - القنيطرة",
  "Marrakech-Safi": "مراكش - آسفي",
  "Fes-Meknes": "فاس - مكناس",
  "Tanger-Tetouan-Al Hoceima": "طنجة - تطوان - الحسيمة",
  "Souss-Massa": "سوس - ماسة",
  Oriental: "الجهة الشرقية",
  "Beni Mellal-Khenifra": "بني ملال - خنيفرة",
  "Draa-Tafilalet": "درعة - تافيلالت",
  "Laayoune-Sakia El Hamra": "العيون - الساقية الحمراء",
  "Guelmim-Oued Noun": "كلميم - واد نون",
  "Dakhla-Oued Ed-Dahab": "الداخلة - وادي الذهب",
};

export type Severity = 1 | 2 | 3 | 4 | 5;
export type ObsStatus = "open" | "progress" | "resolved";
export type CategoryKey =
  | "cat_opening"
  | "cat_agents"
  | "cat_lists"
  | "cat_voters"
  | "cat_candidates"
  | "cat_material"
  | "cat_secrecy"
  | "cat_other";

export interface Observation {
  id: string;
  bureau: string;
  region: string;
  observer: string;
  category: CategoryKey;
  severity: Severity;
  status: ObsStatus;
  time: string;
  summary_fr: string;
  summary_ar: string;
}

const observers = [
  "A. Benani",
  "S. El Idrissi",
  "K. Tazi",
  "F. Bouazza",
  "M. Cherkaoui",
  "L. Amrani",
  "Y. Berrada",
  "N. El Fassi",
  "R. Sebti",
  "H. Bennis",
];

const samples: Array<{ category: CategoryKey; severity: Severity; fr: string; ar: string }> = [
  { category: "cat_opening", severity: 1, fr: "Bureau ouvert a 08:02 sans incident.", ar: "تم فتح المكتب على الساعة 08:02 دون حادث." },
  { category: "cat_voters", severity: 4, fr: "Suspicion d achat de voix pres de l entree.", ar: "شبهة شراء أصوات قرب المدخل." },
  { category: "cat_material", severity: 3, fr: "Stock insuffisant de bulletins pour une liste locale.", ar: "نقص في بطاقات إحدى اللوائح المحلية." },
  { category: "cat_agents", severity: 2, fr: "Un agent oriente les electeurs de facon inappropriee.", ar: "أحد الأعوان يوجه الناخبين بشكل غير مناسب." },
  { category: "cat_secrecy", severity: 5, fr: "Isoloir mal positionne, secret du vote compromis.", ar: "موضع المعزل غير مناسب وسرية التصويت مهددة." },
  { category: "cat_lists", severity: 2, fr: "Plusieurs electeurs absents des listes.", ar: "عدة ناخبين غير موجودين في اللوائح." },
  { category: "cat_candidates", severity: 3, fr: "Representant d une liste refuse de quitter la salle.", ar: "ممثل لائحة يرفض مغادرة القاعة." },
  { category: "cat_opening", severity: 2, fr: "Retard d ouverture de 25 minutes.", ar: "تأخر الافتتاح بخمس وعشرين دقيقة." },
  { category: "cat_other", severity: 1, fr: "Affluence importante en milieu de matinee.", ar: "إقبال مرتفع في منتصف الصباح." },
  { category: "cat_voters", severity: 5, fr: "Pression visible sur des electeurs ages.", ar: "ضغط واضح على ناخبين مسنين." },
  { category: "cat_material", severity: 4, fr: "Urne deplacee hors de la vue des observateurs.", ar: "تم نقل الصندوق بعيدا عن أنظار المراقبين." },
  { category: "cat_agents", severity: 3, fr: "Refus de tampon sur le proces-verbal d ouverture.", ar: "رفض ختم محضر الافتتاح." },
];

let counter = 1000;

function makeId() {
  counter += 1;
  return `OBS-${counter}`;
}

const statuses: ObsStatus[] = ["open", "progress", "resolved"];

function pick<T>(items: readonly T[], index: number): T {
  return items[index % items.length]!;
}

export const OBSERVATIONS: Observation[] = Array.from({ length: 28 }).map((_, index) => {
  const sample = pick(samples, index + 3);
  const region = pick(REGIONS, index + 1);
  const hour = 8 + Math.floor(index / 3);
  const minute = (index * 7) % 60;

  return {
    id: makeId(),
    bureau: `BV ${1200 + index * 7}`,
    region,
    observer: pick(observers, index),
    category: sample.category,
    severity: sample.severity,
    status: pick(statuses, sample.severity >= 4 ? index : index + 2),
    time: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
    summary_fr: sample.fr,
    summary_ar: sample.ar,
  };
});

export const KPIS = {
  bureaus: { value: 39812, total: 43500 },
  observers: 11240,
  observations: 4726,
  critical: 38,
  coverageRate: 91.5,
};

export const REGION_STATS = REGIONS.map((region, index) => ({
  region,
  observations: 80 + ((index * 47) % 320),
  critical: (index * 3) % 7,
  coverage: 70 + ((index * 13) % 28),
}));

export const CATEGORY_STATS: Array<{ key: CategoryKey; count: number }> = [
  { key: "cat_opening", count: 612 },
  { key: "cat_agents", count: 487 },
  { key: "cat_lists", count: 398 },
  { key: "cat_voters", count: 1043 },
  { key: "cat_candidates", count: 221 },
  { key: "cat_material", count: 765 },
  { key: "cat_secrecy", count: 304 },
  { key: "cat_other", count: 896 },
];
