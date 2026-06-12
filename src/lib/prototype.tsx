import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { OBSERVATIONS, REGIONS, type CategoryKey, type ObsStatus, type Severity } from "@/lib/mockData";

type ConnectionState = "online" | "offline" | "syncing";

export interface OfficeProfile {
  id: string;
  bureau: string;
  school: string;
  municipality: string;
  region: string;
  latitude: number;
  longitude: number;
}

export interface ObserverProfile {
  id: string;
  identifier: string;
  pin: string;
  name: string;
  officeId: string;
  region: string;
  connection: ConnectionState;
  lastSeenAt: string;
}

export interface PrototypeObservation {
  id: string;
  officeId: string;
  bureau: string;
  school: string;
  municipality: string;
  region: string;
  observerId: string;
  observer: string;
  category: CategoryKey;
  subcategoryId: string;
  subcategoryFr: string;
  subcategoryAr: string;
  severity: Severity;
  status: ObsStatus;
  time: string;
  summary_fr: string;
  summary_ar: string;
  narrativeFr: string;
  narrativeAr: string;
  peopleCount: number;
  evidence: {
    photo: boolean;
    video: boolean;
    document: boolean;
  };
  confirmationName: string;
  pending: boolean;
  createdAt: string;
}

export interface PrototypeAlert {
  id: string;
  observationId: string;
  region: string;
  bureau: string;
  severity: Severity;
  titleFr: string;
  titleAr: string;
  status: ObsStatus;
  assignedTo: string | null;
  updatedAt: string;
}

export interface PrototypeMessage {
  id: string;
  audience: "national" | "region" | "observer";
  titleFr: string;
  titleAr: string;
  bodyFr: string;
  bodyAr: string;
  region?: string;
  createdAt: string;
  author: string;
}

export const CATEGORY_CATALOG: Array<{
  key: CategoryKey;
  subcategories: Array<{ id: string; fr: string; ar: string }>;
}> = [
  {
    key: "cat_opening",
    subcategories: [
      { id: "opening_delay", fr: "Retard d ouverture", ar: "تأخر الافتتاح" },
      { id: "closing_issue", fr: "Probleme de cloture", ar: "إشكال في الإغلاق" },
      { id: "access_issue", fr: "Acces au bureau", ar: "إشكال في الولوج إلى المكتب" },
    ],
  },
  {
    key: "cat_agents",
    subcategories: [
      { id: "agent_behavior", fr: "Comportement inadequat", ar: "سلوك غير مناسب" },
      { id: "observer_blocked", fr: "Acces observateur refuse", ar: "رفض ولوج المراقب" },
      { id: "procedure_gap", fr: "Procedure non respectee", ar: "عدم احترام المسطرة" },
    ],
  },
  {
    key: "cat_lists",
    subcategories: [
      { id: "missing_name", fr: "Electeur absent des listes", ar: "ناخب غير موجود في اللوائح" },
      { id: "identity_dispute", fr: "Litige d identite", ar: "نزاع حول الهوية" },
      { id: "list_error", fr: "Erreur de liste", ar: "خطأ في اللائحة" },
    ],
  },
  {
    key: "cat_voters",
    subcategories: [
      { id: "pressure", fr: "Pression sur les electeurs", ar: "ضغط على الناخبين" },
      { id: "vote_buying", fr: "Suspicion d achat de voix", ar: "شبهة شراء أصوات" },
      { id: "accessibility", fr: "Obstacle d accessibilite", ar: "عائق في الولوج" },
    ],
  },
  {
    key: "cat_candidates",
    subcategories: [
      { id: "campaigning", fr: "Campagne pres du bureau", ar: "حملة قرب المكتب" },
      { id: "representative_dispute", fr: "Conflit avec un representant", ar: "خلاف مع ممثل لائحة" },
      { id: "influence", fr: "Influence non autorisee", ar: "تأثير غير مشروع" },
    ],
  },
  {
    key: "cat_material",
    subcategories: [
      { id: "ballot_shortage", fr: "Manque de bulletins", ar: "نقص في البطاقات" },
      { id: "urn_issue", fr: "Probleme d urne", ar: "إشكال في الصندوق" },
      { id: "logistics", fr: "Probleme logistique", ar: "إشكال لوجستي" },
    ],
  },
  {
    key: "cat_secrecy",
    subcategories: [
      { id: "booth_position", fr: "Position de l isoloir", ar: "وضعية المعزل" },
      { id: "camera_risk", fr: "Atteinte a la confidentialite", ar: "مساس بالسرية" },
      { id: "group_voting", fr: "Vote accompagne", ar: "تصويت جماعي" },
    ],
  },
  {
    key: "cat_other",
    subcategories: [
      { id: "general_note", fr: "Observation generale", ar: "ملاحظة عامة" },
      { id: "security_note", fr: "Point securite", ar: "ملاحظة أمنية" },
      { id: "environment", fr: "Contexte local", ar: "سياق محلي" },
    ],
  },
];

const officesSeed: OfficeProfile[] = [
  {
    id: "office-cas-1284",
    bureau: "BV 1284",
    school: "Ecole Al Massira",
    municipality: "Casablanca",
    region: "Casablanca-Settat",
    latitude: 33.5731,
    longitude: -7.5898,
  },
  {
    id: "office-rab-1042",
    bureau: "BV 1042",
    school: "Lycee Ibn Khaldoun",
    municipality: "Rabat",
    region: "Rabat-Sale-Kenitra",
    latitude: 34.0209,
    longitude: -6.8416,
  },
  {
    id: "office-tan-1217",
    bureau: "BV 1217",
    school: "Ecole Moulay Ismail",
    municipality: "Tangier",
    region: "Tanger-Tetouan-Al Hoceima",
    latitude: 35.7595,
    longitude: -5.834,
  },
  {
    id: "office-mar-1306",
    bureau: "BV 1306",
    school: "College Ennakhil",
    municipality: "Marrakech",
    region: "Marrakech-Safi",
    latitude: 31.6295,
    longitude: -7.9811,
  },
  {
    id: "office-aga-1173",
    bureau: "BV 1173",
    school: "Ecole Al Wifaq",
    municipality: "Agadir",
    region: "Souss-Massa",
    latitude: 30.4278,
    longitude: -9.5981,
  },
];

const observersSeed: ObserverProfile[] = [
  {
    id: "observer-benani",
    identifier: "OBS-2412",
    pin: "241224",
    name: "A. Benani",
    officeId: "office-cas-1284",
    region: "Casablanca-Settat",
    connection: "online",
    lastSeenAt: "08:42",
  },
  {
    id: "observer-idrissi",
    identifier: "OBS-1820",
    pin: "182018",
    name: "S. El Idrissi",
    officeId: "office-rab-1042",
    region: "Rabat-Sale-Kenitra",
    connection: "online",
    lastSeenAt: "08:35",
  },
  {
    id: "observer-tazi",
    identifier: "OBS-3175",
    pin: "317531",
    name: "K. Tazi",
    officeId: "office-tan-1217",
    region: "Tanger-Tetouan-Al Hoceima",
    connection: "syncing",
    lastSeenAt: "08:21",
  },
  {
    id: "observer-bouazza",
    identifier: "OBS-4508",
    pin: "450845",
    name: "F. Bouazza",
    officeId: "office-mar-1306",
    region: "Marrakech-Safi",
    connection: "offline",
    lastSeenAt: "07:59",
  },
  {
    id: "observer-amrani",
    identifier: "OBS-5124",
    pin: "512451",
    name: "L. Amrani",
    officeId: "office-aga-1173",
    region: "Souss-Massa",
    connection: "online",
    lastSeenAt: "08:18",
  },
];

interface PrototypeState {
  observations: PrototypeObservation[];
  alerts: PrototypeAlert[];
  messages: PrototypeMessage[];
  observers: ObserverProfile[];
}

const STORAGE_KEY = "cndh.prototype.state.v2";

function getSubcategory(category: CategoryKey, offset = 0) {
  const group = CATEGORY_CATALOG.find((item) => item.key === category) ?? CATEGORY_CATALOG[0];
  return group.subcategories[offset % group.subcategories.length]!;
}

function formatTime(dateIso: string) {
  const date = new Date(dateIso);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function createSeedState(): PrototypeState {
  const observations = OBSERVATIONS.slice(0, 18).map((item, index) => {
    const office = officesSeed[index % officesSeed.length]!;
    const observer = observersSeed[index % observersSeed.length]!;
    const subcategory = getSubcategory(item.category, index);
    const createdAt = `2026-09-23T${String(8 + Math.floor(index / 3)).padStart(2, "0")}:${String((index * 7) % 60).padStart(2, "0")}:00.000Z`;

    return {
      id: item.id,
      officeId: office.id,
      bureau: office.bureau,
      school: office.school,
      municipality: office.municipality,
      region: office.region,
      observerId: observer.id,
      observer: observer.name,
      category: item.category,
      subcategoryId: subcategory.id,
      subcategoryFr: subcategory.fr,
      subcategoryAr: subcategory.ar,
      severity: item.severity,
      status: item.status,
      time: item.time,
      summary_fr: item.summary_fr,
      summary_ar: item.summary_ar,
      narrativeFr: item.summary_fr,
      narrativeAr: item.summary_ar,
      peopleCount: 1 + (index % 4),
      evidence: {
        photo: index % 2 === 0,
        video: index % 5 === 0,
        document: index % 4 === 0,
      },
      confirmationName: observer.name,
      pending: index % 6 === 0,
      createdAt,
    } satisfies PrototypeObservation;
  });

  const alerts = observations
    .filter((item) => item.severity >= 3)
    .map((item, index) => ({
      id: `ALT-${index + 1}`,
      observationId: item.id,
      region: item.region,
      bureau: item.bureau,
      severity: item.severity,
      titleFr: `${item.subcategoryFr} - ${item.bureau}`,
      titleAr: `${item.subcategoryAr} - ${item.bureau}`,
      status: item.severity >= 4 ? "open" : "progress",
      assignedTo: item.severity >= 4 ? "Cellule centrale" : "Coordinateur regional",
      updatedAt: item.createdAt,
    } satisfies PrototypeAlert));

  const messages: PrototypeMessage[] = [
    {
      id: "MSG-1",
      audience: "national",
      titleFr: "Rappel de confirmation d ouverture",
      titleAr: "تذكير بتأكيد الافتتاح",
      bodyFr: "Tous les observateurs doivent confirmer l etat d ouverture avant 08:30.",
      bodyAr: "يرجى من جميع المراقبين تأكيد وضعية الافتتاح قبل 08:30.",
      createdAt: "2026-09-23T08:05:00.000Z",
      author: "Cellule centrale",
    },
    {
      id: "MSG-2",
      audience: "region",
      region: "Casablanca-Settat",
      titleFr: "Suivi d incident critique",
      titleAr: "متابعة حادث حرج",
      bodyFr: "Merci de documenter toute evolution et de prioriser les bureaux en file.",
      bodyAr: "يرجى توثيق أي تطور وإعطاء الأولوية للمكاتب ذات الطوابير المعلقة.",
      createdAt: "2026-09-23T08:28:00.000Z",
      author: "Coordination Casablanca",
    },
  ];

  return {
    observations,
    alerts,
    messages,
    observers: observersSeed,
  };
}

function readState(): PrototypeState {
  if (typeof window === "undefined") {
    return createSeedState();
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : createSeedState();
  } catch {
    return createSeedState();
  }
}

function writeState(state: PrototypeState) {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

interface SubmitObservationInput {
  observerId: string;
  officeId: string;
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
  online: boolean;
}

interface PrototypeContextValue {
  offices: OfficeProfile[];
  observers: ObserverProfile[];
  observations: PrototypeObservation[];
  alerts: PrototypeAlert[];
  messages: PrototypeMessage[];
  regions: readonly string[];
  authenticateObserver: (identifier: string, pin: string) => ObserverProfile | null;
  getObserverById: (observerId: string) => ObserverProfile | undefined;
  getOfficeById: (officeId: string) => OfficeProfile | undefined;
  getSubcategories: (category: CategoryKey) => Array<{ id: string; fr: string; ar: string }>;
  submitObservation: (input: SubmitObservationInput) => void;
  flushObserverQueue: (observerId: string) => void;
  setObserverConnection: (observerId: string, online: boolean) => void;
  setAlertStatus: (alertId: string, status: ObsStatus, assignee?: string) => void;
  sendBroadcast: (input: {
    audience: "national" | "region" | "observer";
    region?: string;
    titleFr: string;
    titleAr: string;
    bodyFr: string;
    bodyAr: string;
    author: string;
  }) => void;
  resetPrototype: () => void;
}

const PrototypeContext = createContext<PrototypeContextValue | null>(null);

export function PrototypeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PrototypeState>(() => readState());

  useEffect(() => {
    writeState(state);
  }, [state]);

  const value = useMemo<PrototypeContextValue>(() => {
    const getObserverById = (observerId: string) => state.observers.find((item) => item.id === observerId);
    const getOfficeById = (officeId: string) => officesSeed.find((item) => item.id === officeId);
    const getSubcategories = (category: CategoryKey) =>
      CATEGORY_CATALOG.find((item) => item.key === category)?.subcategories ?? CATEGORY_CATALOG[0].subcategories;

    return {
      offices: officesSeed,
      observers: state.observers,
      observations: [...state.observations].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      alerts: [...state.alerts].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
      messages: [...state.messages].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      regions: REGIONS,
      authenticateObserver(identifier, pin) {
        const observer = state.observers.find(
          (item) => item.identifier === identifier && item.pin === pin,
        );

        if (!observer) {
          return null;
        }

        setState((current) => ({
          ...current,
          observers: current.observers.map((item) =>
            item.id === observer.id
              ? {
                  ...item,
                  connection: item.connection === "offline" ? "syncing" : "online",
                  lastSeenAt: formatTime(new Date().toISOString()),
                }
              : item,
          ),
        }));

        return observer;
      },
      getObserverById,
      getOfficeById,
      getSubcategories,
      submitObservation(input) {
        const observer = getObserverById(input.observerId);
        const office = getOfficeById(input.officeId);
        const subcategory = getSubcategories(input.category).find((item) => item.id === input.subcategoryId)
          ?? getSubcategories(input.category)[0]!;

        if (!observer || !office) {
          return;
        }

        const createdAt = new Date().toISOString();
        const observation: PrototypeObservation = {
          id: `OBS-${Math.floor(10000 + Math.random() * 90000)}`,
          officeId: office.id,
          bureau: office.bureau,
          school: office.school,
          municipality: office.municipality,
          region: office.region,
          observerId: observer.id,
          observer: observer.name,
          category: input.category,
          subcategoryId: subcategory.id,
          subcategoryFr: subcategory.fr,
          subcategoryAr: subcategory.ar,
          severity: input.severity,
          status: input.severity >= 4 ? "open" : "progress",
          time: formatTime(createdAt),
          summary_fr: input.narrativeFr,
          summary_ar: input.narrativeAr || input.narrativeFr,
          narrativeFr: input.narrativeFr,
          narrativeAr: input.narrativeAr || input.narrativeFr,
          peopleCount: input.peopleCount,
          evidence: input.evidence,
          confirmationName: input.confirmationName,
          pending: !input.online,
          createdAt,
        };

        const alert =
          input.severity >= 3
            ? {
                id: `ALT-${Math.floor(100 + Math.random() * 900)}`,
                observationId: observation.id,
                region: observation.region,
                bureau: observation.bureau,
                severity: observation.severity,
                titleFr: `${observation.subcategoryFr} - ${observation.bureau}`,
                titleAr: `${observation.subcategoryAr} - ${observation.bureau}`,
                status: observation.status,
                assignedTo: observation.severity >= 4 ? "Cellule centrale" : "Coordinateur regional",
                updatedAt: createdAt,
              } satisfies PrototypeAlert
            : null;

        setState((current) => ({
          ...current,
          observations: [observation, ...current.observations],
          alerts: alert ? [alert, ...current.alerts] : current.alerts,
          observers: current.observers.map((item) =>
            item.id === observer.id
              ? {
                  ...item,
                  connection: input.online ? "online" : "offline",
                  lastSeenAt: observation.time,
                }
              : item,
          ),
        }));
      },
      flushObserverQueue(observerId) {
        const now = new Date().toISOString();

        setState((current) => ({
          ...current,
          observations: current.observations.map((item) =>
            item.observerId === observerId && item.pending
              ? { ...item, pending: false }
              : item,
          ),
          observers: current.observers.map((item) =>
            item.id === observerId
              ? {
                  ...item,
                  connection: "online",
                  lastSeenAt: formatTime(now),
                }
              : item,
          ),
        }));
      },
      setObserverConnection(observerId, online) {
        setState((current) => ({
          ...current,
          observers: current.observers.map((item) =>
            item.id === observerId
              ? {
                  ...item,
                  connection: online ? "online" : "offline",
                  lastSeenAt: formatTime(new Date().toISOString()),
                }
              : item,
          ),
        }));
      },
      setAlertStatus(alertId, status, assignee) {
        setState((current) => ({
          ...current,
          alerts: current.alerts.map((item) =>
            item.id === alertId
              ? {
                  ...item,
                  status,
                  assignedTo: assignee ?? item.assignedTo,
                  updatedAt: new Date().toISOString(),
                }
              : item,
          ),
          observations: current.observations.map((item) => {
            const linkedAlert = current.alerts.find((alert) => alert.id === alertId);
            return linkedAlert && item.id === linkedAlert.observationId
              ? { ...item, status }
              : item;
          }),
        }));
      },
      sendBroadcast(input) {
        setState((current) => ({
          ...current,
          messages: [
            {
              id: `MSG-${Math.floor(100 + Math.random() * 900)}`,
              audience: input.audience,
              region: input.region,
              titleFr: input.titleFr,
              titleAr: input.titleAr,
              bodyFr: input.bodyFr,
              bodyAr: input.bodyAr,
              createdAt: new Date().toISOString(),
              author: input.author,
            },
            ...current.messages,
          ],
        }));
      },
      resetPrototype() {
        setState(createSeedState());
      },
    };
  }, [state]);

  return <PrototypeContext.Provider value={value}>{children}</PrototypeContext.Provider>;
}

export function usePrototype() {
  const context = useContext(PrototypeContext);

  if (!context) {
    throw new Error("usePrototype must be used inside PrototypeProvider");
  }

  return context;
}
