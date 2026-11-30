import type {
  CampusStation,
  DeliveryMode,
  DeliveryTicket,
  GlobalMetrics,
  OrderReceipt,
  PaymentMethod,
  Product,
  UserProfile,
  WebConfig,
} from "@/types";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import { CAMPUS_STATIONS } from "@/data/stations";
import {
  computeDiscountSoles,
  kgToPoints,
  kgToWaterLiters,
  MAX_DISCOUNT_RATIO,
  sheetsToKg,
  SHIPPING_COST_SOLES,
  SOLES_PER_POINT,
  validateCampusEmail,
  validateFullName,
} from "@/lib/utils";

export type BackendMode = "google-sheets" | "supabase" | "local-demo";

interface StoredUser extends UserProfile {
  pin: string;
}

interface LocalDemoState {
  users: Record<string, StoredUser>;
  deliveries: DeliveryTicket[];
  orders: OrderReceipt[];
}

export interface CreateOrderInput {
  correo: string;
  nombre: string;
  items: { id: string; name: string; priceSoles: number; qty: number }[];
  subtotal?: number;
  pointsUsed?: number;
  discountSoles?: number;
  shippingCost?: number;
  finalPaid?: number;
  deliveryMode: DeliveryMode | string;
  deliveryDetail?: string;
  deliveryAddress?: string;
  pickupPoint?: string;
  paymentMethod?: PaymentMethod | string;
  payerName?: string;
  payerPhone?: string;
}

export interface RegisterDeliveryInput {
  correo: string;
  nombre: string;
  puntoAcopio?: string;
  hojas: number;
  confidencial?: boolean | string;
}

export interface ValidateDeliveryInput {
  idTicket: string;
  kilosReales?: number;
  correo?: string;
  kilosTicket?: number;
}

const DEFAULT_STATION = "Eco-Estación 01 · Biblioteca Central";
const DEFAULT_PICKUP_POINT = "Eco-Estación 01 · Biblioteca Central (Pabellón A)";
const EMAIL_FORMAT_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INITIAL_DEMO_USERS: Record<string, StoredUser> = {
  "heydi@continental.edu.pe": {
    correo: "heydi@continental.edu.pe",
    pin: "1234",
    nombre: "Heydi Ferrel",
    rol: "Estudiante",
    ecoPuntos: 180,
    ecoPoints: 180,
    kilos: 2.5,
    agua: 30,
    facultad: "Ingeniería de Sistemas e Informática",
  },
  "cquille@continental.edu.pe": {
    correo: "cquille@continental.edu.pe",
    pin: "1234",
    nombre: "Ing. Cyntia Quille",
    rol: "Docente",
    ecoPuntos: 450,
    ecoPoints: 450,
    kilos: 12,
    agua: 144,
    facultad: "Coordinación de Ingeniería",
  },
  "yherrera@continental.edu.pe": {
    correo: "yherrera@continental.edu.pe",
    pin: "1234",
    nombre: "Yasir Herrera",
    rol: "Estudiante",
    ecoPuntos: 90,
    ecoPoints: 90,
    kilos: 1.2,
    agua: 14.4,
    facultad: "Ciencias de la Empresa",
  },
  "gcurasi@continental.edu.pe": {
    correo: "gcurasi@continental.edu.pe",
    pin: "1234",
    nombre: "Gerson Curasi",
    rol: "Admin",
    ecoPuntos: 870,
    ecoPoints: 870,
    kilos: 13.5,
    agua: 162,
    facultad: "Equipo Fundador C505",
  },
};

const INITIAL_DEMO_DELIVERIES: DeliveryTicket[] = [
  {
    idTicket: "ENT-101",
    codigoValidacion: "UC-DEMO1",
    fecha: "24/11/2026 10:15",
    estudiante: "Heydi Ferrel",
    correo: "heydi@continental.edu.pe",
    estacion: "Eco-Estación 01 · Biblioteca Central",
    hojas: 200,
    kilos: 1.0,
    puntosAcreditar: 100,
    agua: 12,
    confidencial: false,
    estado: "Validado",
  },
  {
    idTicket: "ENT-102",
    codigoValidacion: "UC-DEMO2",
    fecha: "25/11/2026 15:40",
    estudiante: "Ing. Cyntia Quille",
    correo: "cquille@continental.edu.pe",
    estacion: "Eco-Estación 02 · Pabellón de Ingeniería",
    hojas: 600,
    kilos: 3.0,
    puntosAcreditar: 300,
    agua: 36,
    confidencial: false,
    estado: "Validado",
  },
];

const globalForStore = globalThis as unknown as {
  __papelPropositoLocalDemoState?: LocalDemoState;
};

/**
 * Returns the persistent in-memory store for `local-demo` mode across Next.js route reloads.
 */
function getLocalState(): LocalDemoState {
  if (!globalForStore.__papelPropositoLocalDemoState) {
    const seededUsers: Record<string, StoredUser> = {};
    for (const [key, user] of Object.entries(INITIAL_DEMO_USERS)) {
      seededUsers[key] = { ...user };
    }
    globalForStore.__papelPropositoLocalDemoState = {
      users: seededUsers,
      deliveries: INITIAL_DEMO_DELIVERIES.map((d) => ({ ...d })),
      orders: [],
    };
  }
  return globalForStore.__papelPropositoLocalDemoState;
}

/**
 * Determines the active persistence mode based on server environment variables.
 */
export function getBackendMode(): BackendMode {
  if (process.env.APPS_SCRIPT_URL?.trim()) {
    return "google-sheets";
  }
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  ) {
    return "supabase";
  }
  return "local-demo";
}

function normalizeEmail(correo: string | undefined | null): string {
  return String(correo ?? "").trim().toLowerCase();
}

function isValidAllowedEmail(correo: string): boolean {
  return EMAIL_FORMAT_REGEX.test(correo) && validateCampusEmail(correo);
}

function parseBooleanFlag(value: unknown): boolean {
  if (value === true || value === 1) return true;
  if (value === false || value === 0 || value === null || value === undefined) return false;
  const clean = String(value).trim().toLowerCase();
  return clean === "true" || clean === "1" || clean === "sí" || clean === "si" || clean === "yes";
}

function formatPeruTimestamp(date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat("es-PE", {
      timeZone: "America/Lima",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(date);
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
    return `${get("day")}/${get("month")}/${get("year")} ${get("hour")}:${get("minute")}`;
  } catch {
    return date.toISOString();
  }
}

function generateTicketId(): string {
  return `TICKET-${Math.floor(100000 + Math.random() * 900000)}`;
}

function generateValidationCode(): string {
  return `UC-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
}

function generateOrderId(): string {
  return `PED-${Math.floor(10000 + Math.random() * 90000)}`;
}

function formatPaymentMethodLabel(method: string | undefined): string {
  const clean = String(method ?? "").trim().toLowerCase();
  if (clean === "yape") return "Yape / Plin";
  if (clean === "efectivo") return "Pago en Campus";
  return String(method || "Yape / Plin").trim();
}

/**
 * Strips sensitive fields like `pin` and keeps `ecoPuntos`/`ecoPoints` synchronized.
 */
export function sanitizeUser(
  raw: Partial<StoredUser> & { eco_puntos?: number | string | null }
): UserProfile {
  const pts = Math.max(0, Math.round(Number(raw.ecoPuntos ?? raw.ecoPoints ?? raw.eco_puntos) || 0));
  const user: UserProfile = {
    correo: normalizeEmail(String(raw.correo ?? "")),
    nombre: String(raw.nombre ?? "").trim(),
    rol: String(raw.rol || "Usuario").trim(),
    ecoPuntos: pts,
    ecoPoints: pts,
    kilos: Number((Number(raw.kilos) || 0).toFixed(2)),
    agua: Number((Number(raw.agua) || 0).toFixed(1)),
  };
  if (raw.facultad) {
    user.facultad = String(raw.facultad);
  }
  return user;
}

function computeDemoMetrics(state: LocalDemoState): GlobalMetrics {
  const allUsers = Object.values(state.users);
  const totalKg = Number(
    allUsers.reduce((acc, u) => acc + (Number(u.kilos) || 0), 152.0).toFixed(1)
  );
  const totalHojas = state.deliveries.reduce(
    (acc, d) => acc + (Number(d.hojas) || 0),
    30400
  );
  const totalAgua = Math.round(
    allUsers.reduce((acc, u) => acc + (Number(u.agua) || 0), 1824)
  );
  return {
    totalKg,
    totalHojas,
    totalAgua,
    arboles: Math.max(4, Math.round(totalKg / 38)),
    activeUsers: allUsers.length + 96,
  };
}

function normalizeDeliveryRecord(raw: Record<string, unknown>): DeliveryTicket {
  const hojas = Math.max(0, Math.round(Number(raw.hojas) || 0));
  const kilos = Number((Number(raw.kilos) || sheetsToKg(hojas)).toFixed(2));
  const puntosAcreditar = Math.max(
    10,
    Math.round(Number(raw.puntosAcreditar ?? raw.puntosGanados ?? raw.puntos_acreditar) || kgToPoints(kilos))
  );
  const agua = Number((Number(raw.agua ?? raw.aguaAhorrada) || kgToWaterLiters(kilos)).toFixed(1));
  const estadoRaw = String(raw.estado ?? "Pendiente de Validación en Recepción").trim();
  const estado: DeliveryTicket["estado"] =
    estadoRaw === "Validado" ? "Validado" : "Pendiente de Validación en Recepción";

  return {
    idTicket: String(raw.idTicket ?? raw.id_ticket ?? raw.id ?? ""),
    codigoValidacion: String(raw.codigoValidacion ?? raw.codigo_validacion ?? ""),
    fecha: String(raw.fecha ?? formatPeruTimestamp()),
    estudiante: String(raw.estudiante ?? raw.nombre ?? "Estudiante UC"),
    correo: normalizeEmail(String(raw.correo ?? "")),
    estacion: String(raw.estacion ?? raw.puntoAcopio ?? DEFAULT_STATION),
    hojas,
    kilos,
    puntosAcreditar,
    agua,
    confidencial: parseBooleanFlag(raw.confidencial),
    estado,
  };
}

function normalizeOrderRecord(raw: Record<string, unknown>): OrderReceipt {
  const modeRaw = String(raw.deliveryMode ?? raw.delivery_mode ?? raw.metodoEntrega ?? "");
  const deliveryMode: OrderReceipt["deliveryMode"] =
    modeRaw.toLowerCase().includes("env") || modeRaw.toLowerCase().includes("domicilio")
      ? "Envío a Domicilio"
      : "Recojo en Campus";

  const itemsRaw = Array.isArray(raw.items) ? raw.items : [];
  const items = itemsRaw.map((it) => {
    const rec = it as Record<string, unknown>;
    return {
      id: String(rec.id ?? ""),
      name: String(rec.name ?? "Producto"),
      priceSoles: Number(rec.priceSoles) || 0,
      qty: Math.max(1, Math.round(Number(rec.qty) || 1)),
    };
  });

  return {
    orderId: String(raw.orderId ?? raw.order_id ?? raw.idPedido ?? ""),
    buyer: String(raw.buyer ?? raw.nombre ?? "Usuario UC"),
    email: normalizeEmail(String(raw.email ?? raw.correo ?? "")),
    items,
    subtotal: Number((Number(raw.subtotal) || 0).toFixed(2)),
    pointsUsed: Math.max(0, Math.round(Number(raw.pointsUsed ?? raw.points_used ?? raw.puntosUsados) || 0)),
    discountSoles: Number((Number(raw.discountSoles ?? raw.discount_soles) || 0).toFixed(2)),
    shippingCost: Number((Number(raw.shippingCost ?? raw.shipping_cost) || 0).toFixed(2)),
    finalPaid: Number((Number(raw.finalPaid ?? raw.final_paid ?? raw.montoSoles) || 0).toFixed(2)),
    deliveryMode,
    deliveryDetail: String(raw.deliveryDetail ?? raw.delivery_detail ?? raw.direccionEnvio ?? ""),
    method: String(raw.method ?? raw.metodoPago ?? "Yape / Plin"),
    pickupPoint: String(raw.pickupPoint ?? raw.pickup_point ?? DEFAULT_PICKUP_POINT),
    date: String(raw.date ?? raw.fecha ?? formatPeruTimestamp()),
    status: String(raw.status ?? raw.estado ?? "Confirmado"),
    payerName: raw.payerName ? String(raw.payerName) : undefined,
    payerPhone: raw.payerPhone ? String(raw.payerPhone) : undefined,
    trackingMapUrl: raw.trackingMapUrl ? String(raw.trackingMapUrl) : undefined,
  };
}

function normalizeProductRecord(raw: Record<string, unknown>): Product | null {
  const activeFlag = raw.active ?? raw.activo ?? raw.Activo;
  if (activeFlag !== undefined && !parseBooleanFlag(activeFlag) && String(activeFlag).trim() !== "") {
    return null;
  }

  const id = String(raw.id ?? raw.ID ?? "").trim();
  const name = String(raw.name ?? raw.Nombre ?? "").trim();
  if (!id || !name) return null;

  const rawCat = String(raw.category ?? raw.Categoria ?? "Libretas & Estudio").trim();
  const category: Product["category"] =
    rawCat === "Papel que Florece" || rawCat === "Organización"
      ? rawCat
      : "Libretas & Estudio";

  const priceSoles = Math.max(0.5, Number(raw.priceSoles ?? raw.Precio_Soles) || 0);
  const pointsCostRaw = Number(raw.pointsCost ?? raw.Puntos_Canje);
  const pointsCost =
    Number.isFinite(pointsCostRaw) && pointsCostRaw > 0
      ? Math.round(pointsCostRaw)
      : Math.round(priceSoles * 100);

  let specs: string[] = [];
  const rawSpecs = raw.specs ?? raw.Specs_JSON;
  if (Array.isArray(rawSpecs)) {
    specs = rawSpecs.map((s) => String(s).trim()).filter(Boolean);
  } else if (typeof rawSpecs === "string" && rawSpecs.trim()) {
    try {
      const parsed = JSON.parse(rawSpecs);
      if (Array.isArray(parsed)) {
        specs = parsed.map((s) => String(s).trim()).filter(Boolean);
      }
    } catch {
      specs = rawSpecs
        .split(/\r?\n|\|/)
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }

  const stockRaw = Number(raw.stock ?? raw.Stock);
  const stock = Number.isFinite(stockRaw) ? Math.max(0, Math.round(stockRaw)) : 0;

  return {
    id,
    name,
    subtitle: String(raw.subtitle ?? raw.Subtitulo ?? "").trim() || "Edición Circular UC Cusco",
    category,
    priceSoles: Number(priceSoles.toFixed(2)),
    pointsCost,
    waterSaved: String(raw.waterSaved ?? raw.Agua_Ahorrada ?? "10L de agua").trim(),
    seedType: String(raw.seedType ?? raw.Semilla ?? "Semillas nativas").trim(),
    stock,
    badge: String(raw.badge ?? raw.Badge ?? "Eco-UC").trim(),
    accentColor: String(raw.accentColor ?? raw.Accent_Color ?? "#10b981").trim() || "#10b981",
    imageUrl: String(raw.imageUrl ?? raw.Imagen_URL ?? "/images/products/libreta-kuskalla.jpg").trim(),
    description: String(raw.description ?? raw.Descripcion ?? "").trim(),
    specs: specs.length > 0 ? specs : ["Elaborado artesanalmente en UC Cusco"],
    active: true,
  };
}

function getDefaultWebConfig(): WebConfig {
  return {
    heroKicker: "UC Cusco · Economía Circular · Studio C505",
    heroAnnouncement: "",
    shippingCostSoles: SHIPPING_COST_SOLES,
    yapeNumber: "984 505 202",
    paperRecycledKg: null,
    whatsappPhone: "51972213867",
    socialTikTok: "https://www.tiktok.com/@papelconproposito.uc",
    socialInstagram: "https://www.instagram.com/papelconproposito.uc/",
    socialFacebook: "https://www.facebook.com/papelconproposito.uc",
    stations: CAMPUS_STATIONS.map((s) => ({ ...s, coords: { ...s.coords } })),
  };
}

function normalizeWebConfig(raw: unknown): WebConfig {
  const defaults = getDefaultWebConfig();
  if (!raw || typeof raw !== "object") return defaults;
  const rec = raw as Record<string, unknown>;

  const rawShipping = Number(rec.shippingCostSoles ?? rec.shipping_cost_soles);
  const shippingCostSoles =
    Number.isFinite(rawShipping) && rawShipping >= 0 && rawShipping <= 50
      ? Number(rawShipping.toFixed(2))
      : defaults.shippingCostSoles;

  let stations: CampusStation[] = defaults.stations ?? CAMPUS_STATIONS;
  const rawStations = rec.stations ?? rec.campus_stations_json;
  let parsedStations: unknown = rawStations;
  if (typeof rawStations === "string" && rawStations.trim()) {
    try {
      parsedStations = JSON.parse(rawStations);
    } catch {
      parsedStations = null;
    }
  }
  if (Array.isArray(parsedStations) && parsedStations.length > 0) {
    const overrideMap = new Map<string, Record<string, unknown>>();
    parsedStations.forEach((st) => {
      if (st && typeof st === "object") {
        const sObj = st as Record<string, unknown>;
        const sid = String(sObj.id ?? "").trim();
        if (sid) overrideMap.set(sid, sObj);
      }
    });
    stations = CAMPUS_STATIONS.map((base) => {
      const ov = overrideMap.get(base.id);
      if (!ov) return { ...base, coords: { ...base.coords } };
      const cap = Number(ov.capacityPercent);
      return {
        ...base,
        status: ov.status ? String(ov.status) : base.status,
        capacityPercent: Number.isFinite(cap) ? Math.max(0, Math.min(100, Math.round(cap))) : base.capacityPercent,
        schedule: ov.schedule ? String(ov.schedule) : base.schedule,
        bonus: ov.bonus ? String(ov.bonus) : base.bonus,
        coords: { ...base.coords },
      };
    });
  }

  const rawRecycled = rec.paperRecycledKg ?? rec.paper_recycled_kg;
  const recycledNum =
    rawRecycled !== undefined && rawRecycled !== null && String(rawRecycled).trim() !== ""
      ? Number(rawRecycled)
      : NaN;

  return {
    heroKicker: String(rec.heroKicker ?? rec.hero_kicker ?? defaults.heroKicker).trim() || defaults.heroKicker,
    heroAnnouncement: String(rec.heroAnnouncement ?? rec.hero_announcement ?? "").trim(),
    shippingCostSoles,
    yapeNumber: String(rec.yapeNumber ?? rec.yape_number ?? defaults.yapeNumber).trim() || defaults.yapeNumber,
    paperRecycledKg: Number.isFinite(recycledNum) && recycledNum >= 0 ? Number(recycledNum.toFixed(1)) : null,
    whatsappPhone: String(rec.whatsappPhone ?? rec.whatsapp_phone ?? defaults.whatsappPhone).trim() || defaults.whatsappPhone,
    socialTikTok: String(rec.socialTikTok ?? rec.social_tiktok ?? defaults.socialTikTok).trim() || defaults.socialTikTok,
    socialInstagram: String(rec.socialInstagram ?? rec.social_instagram ?? defaults.socialInstagram).trim() || defaults.socialInstagram,
    socialFacebook: String(rec.socialFacebook ?? rec.social_facebook ?? defaults.socialFacebook).trim() || defaults.socialFacebook,
    stations,
  };
}

// -----------------------------------------------------------------------------
// (a) GOOGLE APPS SCRIPT CLIENT
// -----------------------------------------------------------------------------

interface GasResponse extends Record<string, unknown> {
  ok?: boolean;
  error?: string;
}

async function callAppsScript(payload: Record<string, unknown>): Promise<GasResponse> {
  const url = process.env.APPS_SCRIPT_URL?.trim();
  if (!url) {
    return { ok: false, error: "APPS_SCRIPT_URL no configurada." };
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      redirect: "follow",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const text = await res.text();
    let parsed: GasResponse;
    try {
      parsed = JSON.parse(text) as GasResponse;
    } catch {
      return {
        ok: false,
        error: `Respuesta no válida de Google Apps Script (HTTP ${res.status}).`,
      };
    }

    if (!res.ok && parsed.ok !== true) {
      return {
        ...parsed,
        ok: false,
        error: String(parsed.error || `Error de Google Apps Script (HTTP ${res.status}).`),
      };
    }

    return parsed;
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? `Error de conexión con Apps Script: ${err.message}` : "Error de conexión con Apps Script.",
    };
  }
}

// -----------------------------------------------------------------------------
// (b) SUPABASE REST CLIENT
// Expected tables (PostgreSQL):
//   - usuarios (correo pk, pin, nombre, rol, eco_puntos, kilos, agua, facultad, created_at)
//   - entregas (id_ticket pk, codigo_validacion, fecha, estudiante, correo, estacion, hojas, kilos, puntos_acreditar, agua, confidencial, estado, created_at)
//   - pedidos  (order_id pk, buyer, email, items jsonb, subtotal, points_used, discount_soles, shipping_cost, final_paid, delivery_mode, delivery_detail, method, pickup_point, date, status, created_at)
// -----------------------------------------------------------------------------

async function supabaseRequest<T>(
  path: string,
  options: {
    method?: "GET" | "POST" | "PATCH";
    body?: unknown;
    prefer?: string;
  } = {}
): Promise<{ ok: true; data: T } | { ok: false; error: string; status: number }> {
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!baseUrl || !serviceKey) {
    return { ok: false, error: "Credenciales de Supabase no configuradas.", status: 500 };
  }

  try {
    const headers: Record<string, string> = {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
    };
    if (options.prefer) {
      headers.Prefer = options.prefer;
    }

    const res = await fetch(`${baseUrl}/rest/v1/${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
    });

    const text = await res.text();
    let parsed: unknown = null;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }
    }

    if (!res.ok) {
      const errObj = (parsed ?? {}) as Record<string, unknown>;
      const msg = String(errObj.message || errObj.error || `Error de Supabase (HTTP ${res.status}).`);
      return { ok: false, error: msg, status: res.status };
    }

    return { ok: true, data: parsed as T };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? `Error de conexión con Supabase: ${err.message}` : "Error de conexión con Supabase.",
      status: 502,
    };
  }
}

// -----------------------------------------------------------------------------
// SHARED ORDER VALIDATION & PRICING CALCULATOR
// -----------------------------------------------------------------------------

interface ValidatedOrderDraft {
  cleanEmail: string;
  buyerName: string;
  items: { id: string; name: string; priceSoles: number; qty: number }[];
  subtotal: number;
  requestedPoints: number;
  deliveryMode: OrderReceipt["deliveryMode"];
  deliveryDetail: string;
  pickupPoint: string;
  methodLabel: string;
  shippingCost: number;
  productosResumen: string;
}

function validateAndPrepareOrderDraft(
  input: CreateOrderInput,
  trustExternalPricing = false
): { ok: true; draft: ValidatedOrderDraft } | { ok: false; error: string } {
  const cleanEmail = normalizeEmail(input.correo);
  if (!isValidAllowedEmail(cleanEmail)) {
    return { ok: false, error: "El correo debe terminar en @continental.edu.pe o @gmail.com." };
  }

  const buyerName = String(input.nombre ?? "").trim();
  if (buyerName.length < 2) {
    return { ok: false, error: "El nombre del comprador es obligatorio." };
  }

  if (!Array.isArray(input.items) || input.items.length === 0) {
    return { ok: false, error: "Tu carrito está vacío." };
  }

  const catalogMap = new Map(CATALOG_PRODUCTS.map((p) => [p.id, p]));
  const normalizedItems: { id: string; name: string; priceSoles: number; qty: number }[] = [];

  for (const rawItem of input.items) {
    const id = String(rawItem?.id ?? "").trim();
    const qty = Math.round(Number(rawItem?.qty) || 0);
    if (!id || qty < 1) {
      return { ok: false, error: "Cada producto del pedido debe tener una cantidad válida." };
    }
    const catalogProduct = catalogMap.get(id);
    // When backed by live Google Sheets, Codigo.gs validates exact catalog pricing & stock atomically
    const unitPrice = trustExternalPricing
      ? Number(rawItem?.priceSoles) || (catalogProduct ? catalogProduct.priceSoles : 0)
      : catalogProduct
        ? catalogProduct.priceSoles
        : Number(rawItem?.priceSoles);

    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      return { ok: false, error: `Precio inválido para el producto ${rawItem?.name || id}.` };
    }

    normalizedItems.push({
      id,
      name: trustExternalPricing
        ? String(rawItem?.name || catalogProduct?.name || id).trim()
        : catalogProduct
          ? catalogProduct.name
          : String(rawItem?.name || id).trim(),
      priceSoles: Number(unitPrice.toFixed(2)),
      qty,
    });
  }

  const subtotal = Number(
    normalizedItems.reduce((acc, item) => acc + item.priceSoles * item.qty, 0).toFixed(2)
  );

  const requestedPointsRaw = Number(input.pointsUsed ?? 0);
  if (!Number.isFinite(requestedPointsRaw) || requestedPointsRaw < 0) {
    return { ok: false, error: "La cantidad de Eco-Puntos a usar no puede ser negativa." };
  }
  const requestedPoints = Math.floor(requestedPointsRaw);

  const modeRaw = String(input.deliveryMode ?? "recojo").trim().toLowerCase();
  const isEnvio = modeRaw === "envio" || modeRaw.includes("domicilio");
  const deliveryMode: OrderReceipt["deliveryMode"] = isEnvio
    ? "Envío a Domicilio"
    : "Recojo en Campus";

  const pickupPoint = isEnvio
    ? String(input.pickupPoint || "Despacho Ecológico a Domicilio en Cusco").trim()
    : String(input.pickupPoint || input.deliveryDetail || DEFAULT_PICKUP_POINT).trim();

  const deliveryDetail = String(
    input.deliveryDetail || input.deliveryAddress || (isEnvio ? "" : pickupPoint)
  ).trim();

  if (isEnvio && !deliveryDetail) {
    return { ok: false, error: "La dirección de envío a domicilio es obligatoria." };
  }

  const rawShipping = Number(input.shippingCost);
  const shippingCost = isEnvio
    ? trustExternalPricing && Number.isFinite(rawShipping) && rawShipping >= 0 && rawShipping <= 50
      ? Number(rawShipping.toFixed(2))
      : SHIPPING_COST_SOLES
    : 0;
  const rawPayment = String(input.paymentMethod ?? "yape").trim().toLowerCase();
  if (rawPayment !== "yape" && rawPayment !== "efectivo") {
    return { ok: false, error: "Método de pago no válido. Selecciona Yape / Plin o Pago en Campus." };
  }

  const methodLabel = formatPaymentMethodLabel(rawPayment);
  const productosResumen = normalizedItems.map((it) => `${it.qty}x ${it.name}`).join(", ");

  return {
    ok: true,
    draft: {
      cleanEmail,
      buyerName,
      items: normalizedItems,
      subtotal,
      requestedPoints,
      deliveryMode,
      deliveryDetail,
      pickupPoint,
      methodLabel,
      shippingCost,
      productosResumen,
    },
  };
}

function finalizeOrderTotals(
  draft: ValidatedOrderDraft,
  availableUserPoints: number | null
):
  | {
      ok: true;
      effectivePoints: number;
      discountSoles: number;
      finalPaid: number;
      nuevoSaldo: number | undefined;
    }
  | { ok: false; error: string } {
  if (draft.requestedPoints > 0) {
    if (availableUserPoints === null) {
      return { ok: false, error: "Usuario no registrado para canjear Eco-Puntos." };
    }
    if (draft.requestedPoints > availableUserPoints) {
      return {
        ok: false,
        error: `Saldo insuficiente de Eco-Puntos. Tu saldo actual es de ${availableUserPoints} pts.`,
      };
    }
  }

  const maxDiscountSoles = Number((draft.subtotal * MAX_DISCOUNT_RATIO).toFixed(2));
  const maxPointsForHalf = Math.floor(
    Number((maxDiscountSoles / SOLES_PER_POINT).toFixed(4))
  );
  const effectivePoints = Math.min(draft.requestedPoints, maxPointsForHalf);
  const discountSoles = computeDiscountSoles(effectivePoints, draft.subtotal);
  const finalPaid = Math.max(
    0,
    Number((draft.subtotal - discountSoles + draft.shippingCost).toFixed(2))
  );
  const nuevoSaldo =
    availableUserPoints !== null ? Math.max(0, availableUserPoints - effectivePoints) : undefined;

  return {
    ok: true,
    effectivePoints,
    discountSoles,
    finalPaid,
    nuevoSaldo,
  };
}

// -----------------------------------------------------------------------------
// PUBLIC SERVER STORE OPERATIONS
// -----------------------------------------------------------------------------

/**
 * Authenticates a user by email and PIN against the active backend.
 */
export async function loginUser(
  correo: string,
  pin: string
): Promise<{ ok: boolean; usuario?: UserProfile; error?: string; backendMode: BackendMode }> {
  const backendMode = getBackendMode();
  const cleanEmail = normalizeEmail(correo);
  const cleanPin = String(pin ?? "").trim();

  if (!isValidAllowedEmail(cleanEmail)) {
    return {
      ok: false,
      error: "Ingresa un correo válido (@continental.edu.pe o @gmail.com).",
      backendMode,
    };
  }
  if (!cleanPin) {
    return { ok: false, error: "Ingresa tu PIN de acceso.", backendMode };
  }

  if (backendMode === "google-sheets") {
    const res = await callAppsScript({ action: "login", correo: cleanEmail, pin: cleanPin });
    if (res.ok && res.usuario) {
      return {
        ok: true,
        usuario: sanitizeUser(res.usuario as Record<string, unknown>),
        backendMode,
      };
    }
    return {
      ok: false,
      error: String(res.error || "Credenciales inválidas o usuario no registrado."),
      backendMode,
    };
  }

  if (backendMode === "supabase") {
    const q = encodeURIComponent(cleanEmail);
    const res = await supabaseRequest<Record<string, unknown>[]>(
      `usuarios?correo=eq.${q}&select=*`
    );
    if (!res.ok) {
      return { ok: false, error: res.error, backendMode };
    }
    const row = res.data[0];
    if (!row) {
      return {
        ok: false,
        error: "No se encontró ninguna cuenta con este correo. Por favor regístrate.",
        backendMode,
      };
    }
    const storedPin = String(row.pin ?? "").trim();
    if (!storedPin || storedPin === cleanPin) {
      return { ok: true, usuario: sanitizeUser(row), backendMode };
    }
    return { ok: false, error: "La contraseña o PIN ingresado es incorrecto.", backendMode };
  }

  const state = getLocalState();
  const found = state.users[cleanEmail];
  if (!found) {
    return {
      ok: false,
      error: "No se encontró ninguna cuenta con este correo. Por favor regístrate.",
      backendMode,
    };
  }
  if (!found.pin || found.pin === cleanPin) {
    return { ok: true, usuario: sanitizeUser(found), backendMode };
  }
  return { ok: false, error: "La contraseña o PIN ingresado es incorrecto.", backendMode };
}

/**
 * Validates business rules and registers a new user with +50 welcome Eco-Puntos.
 */
export async function registerUser(input: {
  nombre: string;
  correo: string;
  pin: string;
}): Promise<{
  ok: boolean;
  usuario?: UserProfile;
  mensaje?: string;
  error?: string;
  backendMode: BackendMode;
}> {
  const backendMode = getBackendMode();
  const cleanEmail = normalizeEmail(input.correo);
  const cleanName = String(input.nombre ?? "").trim();
  const cleanPin = String(input.pin ?? "").trim();

  if (!cleanEmail || !isValidAllowedEmail(cleanEmail)) {
    return {
      ok: false,
      error: "El correo debe terminar en @continental.edu.pe o @gmail.com.",
      backendMode,
    };
  }
  if (!cleanName || !validateFullName(cleanName)) {
    return {
      ok: false,
      error: "El nombre solo debe contener letras y espacios (entre 2 y 60 caracteres).",
      backendMode,
    };
  }
  if (cleanPin.length < 4) {
    return {
      ok: false,
      error: "El PIN debe tener al menos 4 caracteres.",
      backendMode,
    };
  }

  if (backendMode === "google-sheets") {
    const res = await callAppsScript({
      action: "registro",
      nombre: cleanName,
      correo: cleanEmail,
      pin: cleanPin,
    });
    if (res.ok && res.usuario) {
      return {
        ok: true,
        usuario: sanitizeUser(res.usuario as Record<string, unknown>),
        mensaje: String(
          res.mensaje || "¡Cuenta creada con éxito! Se añadieron +50 Eco-Puntos de bienvenida."
        ),
        backendMode,
      };
    }
    return {
      ok: false,
      error: String(res.error || "No se pudo completar el registro."),
      backendMode,
    };
  }

  if (backendMode === "supabase") {
    const q = encodeURIComponent(cleanEmail);
    const existing = await supabaseRequest<Record<string, unknown>[]>(
      `usuarios?correo=eq.${q}&select=correo`
    );
    if (!existing.ok) {
      return { ok: false, error: existing.error, backendMode };
    }
    if (existing.data.length > 0) {
      return {
        ok: false,
        error: "Ya existe una cuenta registrada con este correo. Por favor inicia sesión.",
        backendMode,
      };
    }

    const inserted = await supabaseRequest<Record<string, unknown>[]>("usuarios", {
      method: "POST",
      prefer: "return=representation",
      body: {
        correo: cleanEmail,
        pin: cleanPin,
        nombre: cleanName,
        rol: "Usuario",
        eco_puntos: 50,
        kilos: 0,
        agua: 0,
      },
    });

    if (!inserted.ok) {
      return { ok: false, error: inserted.error, backendMode };
    }

    const created = inserted.data[0]
      ? sanitizeUser(inserted.data[0])
      : sanitizeUser({
          correo: cleanEmail,
          nombre: cleanName,
          rol: "Usuario",
          ecoPuntos: 50,
          kilos: 0,
          agua: 0,
        });

    return {
      ok: true,
      usuario: created,
      mensaje: "¡Cuenta creada con éxito! Se añadieron +50 Eco-Puntos de bienvenida.",
      backendMode,
    };
  }

  const state = getLocalState();
  if (state.users[cleanEmail]) {
    return {
      ok: false,
      error: "Ya existe una cuenta registrada con este correo. Por favor inicia sesión.",
      backendMode,
    };
  }

  const newUser: StoredUser = {
    correo: cleanEmail,
    pin: cleanPin,
    nombre: cleanName,
    rol: "Usuario",
    ecoPuntos: 50,
    ecoPoints: 50,
    kilos: 0,
    agua: 0,
  };
  state.users[cleanEmail] = newUser;

  return {
    ok: true,
    usuario: sanitizeUser(newUser),
    mensaje: "¡Cuenta creada con éxito! Se añadieron +50 Eco-Puntos de bienvenida.",
    backendMode,
  };
}

/**
 * Fetches a single user profile by email.
 */
export async function getUserByEmail(
  correo: string
): Promise<{ ok: boolean; usuario?: UserProfile; error?: string; backendMode: BackendMode }> {
  const backendMode = getBackendMode();
  const cleanEmail = normalizeEmail(correo);
  if (!cleanEmail) {
    return { ok: false, error: "El parámetro correo es obligatorio.", backendMode };
  }

  if (backendMode === "google-sheets") {
    const res = await callAppsScript({ action: "obtenerUsuario", correo: cleanEmail });
    if (res.ok && res.usuario) {
      return {
        ok: true,
        usuario: sanitizeUser(res.usuario as Record<string, unknown>),
        backendMode,
      };
    }
    return { ok: false, error: String(res.error || "Usuario no encontrado."), backendMode };
  }

  if (backendMode === "supabase") {
    const q = encodeURIComponent(cleanEmail);
    const res = await supabaseRequest<Record<string, unknown>[]>(
      `usuarios?correo=eq.${q}&select=*`
    );
    if (!res.ok) {
      return { ok: false, error: res.error, backendMode };
    }
    if (!res.data[0]) {
      return { ok: false, error: "Usuario no encontrado.", backendMode };
    }
    return { ok: true, usuario: sanitizeUser(res.data[0]), backendMode };
  }

  const state = getLocalState();
  const found = state.users[cleanEmail];
  if (!found) {
    return { ok: false, error: "Usuario no encontrado.", backendMode };
  }
  return { ok: true, usuario: sanitizeUser(found), backendMode };
}

/**
 * Returns global metrics, optional user profile, deliveries, and orders.
 */
export async function getGlobalStats(correo?: string): Promise<{
  ok: boolean;
  backendMode: BackendMode;
  usuario: UserProfile | null;
  misEntregas: DeliveryTicket[];
  misPedidos: OrderReceipt[];
  deliveries: DeliveryTicket[];
  orders: OrderReceipt[];
  metricasGlobales: GlobalMetrics;
  catalogo: Product[];
  configWeb: WebConfig;
  error?: string;
}> {
  const backendMode = getBackendMode();
  const cleanEmail = normalizeEmail(correo);

  if (backendMode === "google-sheets") {
    const res = await callAppsScript({ action: "obtenerEstadoGlobal", correo: cleanEmail });
    const rawDeliveries =
      cleanEmail && Array.isArray(res.misEntregas)
        ? (res.misEntregas as Record<string, unknown>[])
        : [];
    const rawOrders =
      cleanEmail && Array.isArray(res.misPedidos)
        ? (res.misPedidos as Record<string, unknown>[])
        : [];
    const deliveries = rawDeliveries.map(normalizeDeliveryRecord);
    const orders = rawOrders.map(normalizeOrderRecord);
    const metricsRaw = (res.metricasGlobales ?? {}) as Record<string, unknown>;
    const metricasGlobales: GlobalMetrics = {
      totalKg: Number(metricsRaw.totalKg) || 0,
      totalHojas: Number(metricsRaw.totalHojas) || 0,
      totalAgua: Number(metricsRaw.totalAgua) || 0,
      arboles: Number(metricsRaw.arboles) || 0,
      activeUsers: Number(metricsRaw.activeUsers) || 0,
    };

    const hasRemoteCatalog = Array.isArray(res.catalogo);
    const parsedCatalog = hasRemoteCatalog
      ? (res.catalogo as Record<string, unknown>[])
          .map(normalizeProductRecord)
          .filter((p): p is Product => p !== null)
      : CATALOG_PRODUCTS;

    const catalogo = hasRemoteCatalog ? parsedCatalog : CATALOG_PRODUCTS;
    const configWeb = normalizeWebConfig(res.configWeb);
    if (typeof configWeb.paperRecycledKg === "number") {
      metricasGlobales.totalKg = configWeb.paperRecycledKg;
    }

    return {
      ok: res.ok !== false,
      backendMode,
      usuario:
        cleanEmail && res.usuario ? sanitizeUser(res.usuario as Record<string, unknown>) : null,
      misEntregas: deliveries,
      misPedidos: orders,
      deliveries,
      orders,
      metricasGlobales,
      catalogo,
      configWeb,
      ...(res.error ? { error: String(res.error) } : {}),
    };
  }

  if (backendMode === "supabase") {
    const [usersRes, deliveriesRes, ordersRes] = await Promise.all([
      supabaseRequest<Record<string, unknown>[]>("usuarios?select=*"),
      supabaseRequest<Record<string, unknown>[]>("entregas?order=created_at.desc&select=*"),
      supabaseRequest<Record<string, unknown>[]>("pedidos?order=created_at.desc&select=*"),
    ]);

    const users = usersRes.ok ? usersRes.data.map(sanitizeUser) : [];
    const allDeliveries = deliveriesRes.ok
      ? deliveriesRes.data.map(normalizeDeliveryRecord)
      : [];
    const allOrders = ordersRes.ok ? ordersRes.data.map(normalizeOrderRecord) : [];

    const usuario = cleanEmail
      ? users.find((u) => u.correo === cleanEmail) ?? null
      : null;
    const deliveries = cleanEmail
      ? allDeliveries.filter((d) => d.correo === cleanEmail)
      : [];
    const orders = cleanEmail
      ? allOrders.filter((o) => o.email === cleanEmail)
      : [];

    const totalKg = Number(users.reduce((acc, u) => acc + u.kilos, 0).toFixed(1));
    const totalHojas = allDeliveries.reduce((acc, d) => acc + d.hojas, 0);
    const totalAgua = Math.round(users.reduce((acc, u) => acc + u.agua, 0));

    return {
      ok: usersRes.ok && deliveriesRes.ok && ordersRes.ok,
      backendMode,
      usuario,
      misEntregas: deliveries,
      misPedidos: orders,
      deliveries,
      orders,
      metricasGlobales: {
        totalKg,
        totalHojas,
        totalAgua,
        arboles: Math.max(0, Math.round(totalKg / 38)),
        activeUsers: users.length,
      },
      catalogo: CATALOG_PRODUCTS,
      configWeb: getDefaultWebConfig(),
      ...(!usersRes.ok ? { error: usersRes.error } : {}),
    };
  }

  const state = getLocalState();
  const usuario = cleanEmail && state.users[cleanEmail] ? sanitizeUser(state.users[cleanEmail]) : null;
  const deliveries = cleanEmail
    ? state.deliveries.filter((d) => d.correo.toLowerCase() === cleanEmail)
    : [];
  const orders = cleanEmail
    ? state.orders.filter((o) => o.email.toLowerCase() === cleanEmail)
    : [];

  return {
    ok: true,
    backendMode,
    usuario,
    misEntregas: deliveries,
    misPedidos: orders,
    deliveries,
    orders,
    metricasGlobales: computeDemoMetrics(state),
    catalogo: CATALOG_PRODUCTS,
    configWeb: getDefaultWebConfig(),
  };
}

/**
 * Lists paper delivery tickets, optionally filtered by student/user email.
 */
export async function getDeliveries(correo?: string): Promise<{
  ok: boolean;
  deliveries: DeliveryTicket[];
  misEntregas: DeliveryTicket[];
  backendMode: BackendMode;
  error?: string;
}> {
  const backendMode = getBackendMode();
  const cleanEmail = normalizeEmail(correo);

  if (backendMode === "google-sheets") {
    let res = await callAppsScript({ action: "obtenerEntregas", correo: cleanEmail });
    if (!res.ok && String(res.error || "").includes("Acción no válida")) {
      res = await callAppsScript({ action: "obtenerEstadoGlobal", correo: cleanEmail });
    }
    const list = Array.isArray(res.misEntregas)
      ? (res.misEntregas as Record<string, unknown>[]).map(normalizeDeliveryRecord)
      : [];
    return {
      ok: res.ok !== false,
      deliveries: list,
      misEntregas: list,
      backendMode,
      ...(res.error ? { error: String(res.error) } : {}),
    };
  }

  if (backendMode === "supabase") {
    const filter = cleanEmail ? `correo=eq.${encodeURIComponent(cleanEmail)}&` : "";
    const res = await supabaseRequest<Record<string, unknown>[]>(
      `entregas?${filter}order=created_at.desc&select=*`
    );
    if (!res.ok) {
      return { ok: false, deliveries: [], misEntregas: [], backendMode, error: res.error };
    }
    const list = res.data.map(normalizeDeliveryRecord);
    return { ok: true, deliveries: list, misEntregas: list, backendMode };
  }

  const state = getLocalState();
  const list = cleanEmail
    ? state.deliveries.filter((d) => d.correo.toLowerCase() === cleanEmail)
    : [...state.deliveries];
  return { ok: true, deliveries: list, misEntregas: list, backendMode };
}

/**
 * Creates a pending paper delivery pass WITHOUT crediting Eco-Puntos until validated at reception.
 */
export async function registerDeliveryPass(
  input: RegisterDeliveryInput
): Promise<{
  ok: boolean;
  ticket?: DeliveryTicket;
  error?: string;
  backendMode: BackendMode;
}> {
  const backendMode = getBackendMode();
  const cleanEmail = normalizeEmail(input.correo);

  if (!isValidAllowedEmail(cleanEmail)) {
    return {
      ok: false,
      error: "El correo debe terminar en @continental.edu.pe o @gmail.com.",
      backendMode,
    };
  }

  const nombre = String(input.nombre ?? "").trim();
  if (nombre.length < 2) {
    return { ok: false, error: "El nombre del remitente es obligatorio.", backendMode };
  }

  const hojasRaw = Number(input.hojas);
  if (!Number.isFinite(hojasRaw) || hojasRaw < 1) {
    return { ok: false, error: "Ingresa una cantidad válida de hojas (mínimo 1).", backendMode };
  }

  const hojas = Math.round(hojasRaw);
  const kilos = sheetsToKg(hojas);
  const puntosAcreditar = kgToPoints(kilos);
  const agua = kgToWaterLiters(kilos);
  const confidencial = parseBooleanFlag(input.confidencial);
  const estacion = String(input.puntoAcopio || DEFAULT_STATION).trim() || DEFAULT_STATION;
  const idTicket = generateTicketId();
  const codigoValidacion = generateValidationCode();
  const fecha = formatPeruTimestamp();

  const baseTicket: DeliveryTicket = {
    idTicket,
    codigoValidacion,
    fecha,
    estudiante: nombre,
    correo: cleanEmail,
    estacion,
    hojas,
    kilos,
    puntosAcreditar,
    agua,
    confidencial,
    estado: "Pendiente de Validación en Recepción",
  };

  if (backendMode === "google-sheets") {
    const res = await callAppsScript({
      action: "registrarPaseEntrega",
      correo: cleanEmail,
      nombre,
      puntoAcopio: estacion,
      hojas,
      confidencial,
      idTicket,
      codigoValidacion,
    });
    if (!res.ok) {
      return {
        ok: false,
        error: String(res.error || "No se pudo registrar el pase en Google Sheets."),
        backendMode,
      };
    }

    const ticket = res.ticket
      ? normalizeDeliveryRecord(res.ticket as Record<string, unknown>)
      : normalizeDeliveryRecord({ ...baseTicket, ...res });
    return { ok: true, ticket, backendMode };
  }

  if (backendMode === "supabase") {
    const inserted = await supabaseRequest<Record<string, unknown>[]>("entregas", {
      method: "POST",
      prefer: "return=representation",
      body: {
        id_ticket: idTicket,
        codigo_validacion: codigoValidacion,
        fecha,
        estudiante: nombre,
        correo: cleanEmail,
        estacion,
        hojas,
        kilos,
        puntos_acreditar: puntosAcreditar,
        agua,
        confidencial,
        estado: "Pendiente de Validación en Recepción",
      },
    });
    if (!inserted.ok) {
      return { ok: false, error: inserted.error, backendMode };
    }
    const ticket = inserted.data[0]
      ? normalizeDeliveryRecord(inserted.data[0])
      : baseTicket;
    return { ok: true, ticket, backendMode };
  }

  const state = getLocalState();
  state.deliveries.unshift(baseTicket);
  return { ok: true, ticket: baseTicket, backendMode };
}

/**
 * Validates physical reception of a delivery pass and credits Eco-Puntos, kilos, and water to the user.
 */
export async function validateDeliveryPass(input: ValidateDeliveryInput): Promise<{
  ok: boolean;
  puntosGanados?: number;
  nuevoSaldo?: number;
  usuario?: UserProfile;
  ticket?: DeliveryTicket;
  mensaje?: string;
  error?: string;
  backendMode: BackendMode;
}> {
  const backendMode = getBackendMode();
  const idTicket = String(input.idTicket ?? "").trim();
  if (!idTicket) {
    return { ok: false, error: "El idTicket es obligatorio.", backendMode };
  }

  if (input.kilosReales !== undefined) {
    const kr = Number(input.kilosReales);
    if (!Number.isFinite(kr) || kr <= 0) {
      return { ok: false, error: "Los kilos reales deben ser mayores a 0.", backendMode };
    }
  }

  if (backendMode === "google-sheets") {
    const res = await callAppsScript({
      action: "validarEntregaRecepcion",
      idTicket,
      ...(input.kilosReales !== undefined ? { kilosReales: Number(input.kilosReales) } : {}),
    });
    if (!res.ok) {
      return {
        ok: false,
        error: String(res.error || "No se pudo validar el pase en recepción."),
        backendMode,
      };
    }
    return {
      ok: true,
      puntosGanados: Number(res.puntosGanados) || 0,
      nuevoSaldo: typeof res.nuevoSaldo === "number" ? res.nuevoSaldo : undefined,
      usuario: res.usuario ? sanitizeUser(res.usuario as Record<string, unknown>) : undefined,
      ticket: res.ticket
        ? normalizeDeliveryRecord(res.ticket as Record<string, unknown>)
        : undefined,
      mensaje: String(res.mensaje || "Entrega validada exitosamente."),
      backendMode,
    };
  }

  if (backendMode === "supabase") {
    const qTicket = encodeURIComponent(idTicket);
    const existingRes = await supabaseRequest<Record<string, unknown>[]>(
      `entregas?id_ticket=eq.${qTicket}&select=*`
    );
    if (!existingRes.ok) {
      return { ok: false, error: existingRes.error, backendMode };
    }
    const existingRow = existingRes.data[0];
    if (!existingRow) {
      return { ok: false, error: "Ticket no encontrado.", backendMode };
    }
    const currentTicket = normalizeDeliveryRecord(existingRow);
    if (currentTicket.estado === "Validado") {
      return { ok: false, error: "Este pase ya fue validado anteriormente.", backendMode };
    }

    const kilosFinales =
      input.kilosReales !== undefined
        ? Number(Number(input.kilosReales).toFixed(2))
        : currentTicket.kilos;
    const puntosFinales = kgToPoints(kilosFinales);
    const aguaFinal = kgToWaterLiters(kilosFinales);

    const updatedTicketRes = await supabaseRequest<Record<string, unknown>[]>(
      `entregas?id_ticket=eq.${qTicket}&estado=neq.Validado`,
      {
        method: "PATCH",
        prefer: "return=representation",
        body: {
          kilos: kilosFinales,
          puntos_acreditar: puntosFinales,
          agua: aguaFinal,
          estado: "Validado",
        },
      }
    );
    if (!updatedTicketRes.ok) {
      return { ok: false, error: updatedTicketRes.error, backendMode };
    }
    if (updatedTicketRes.data.length === 0) {
      return { ok: false, error: "Este pase ya fue validado anteriormente.", backendMode };
    }

    const ticket = normalizeDeliveryRecord(updatedTicketRes.data[0]);
    const qUser = encodeURIComponent(ticket.correo);
    const userRes = await supabaseRequest<Record<string, unknown>[]>(
      `usuarios?correo=eq.${qUser}&select=*`
    );

    let updatedUser: UserProfile | undefined;
    let nuevoSaldo: number | undefined;

    if (userRes.ok && userRes.data[0]) {
      const current = sanitizeUser(userRes.data[0]);
      nuevoSaldo = current.ecoPuntos + puntosFinales;
      const nextKilos = Number((current.kilos + kilosFinales).toFixed(2));
      const nextAgua = Number((current.agua + aguaFinal).toFixed(1));

      const patchUser = await supabaseRequest<Record<string, unknown>[]>(
        `usuarios?correo=eq.${qUser}`,
        {
          method: "PATCH",
          prefer: "return=representation",
          body: {
            eco_puntos: nuevoSaldo,
            kilos: nextKilos,
            agua: nextAgua,
          },
        }
      );
      if (patchUser.ok && patchUser.data[0]) {
        updatedUser = sanitizeUser(patchUser.data[0]);
      }
    }

    return {
      ok: true,
      puntosGanados: puntosFinales,
      nuevoSaldo,
      usuario: updatedUser,
      ticket,
      mensaje: `¡Entrega validada exitosamente! Se acreditaron +${puntosFinales} Eco-Puntos.`,
      backendMode,
    };
  }

  const state = getLocalState();
  let ticket = state.deliveries.find((d) => d.idTicket === idTicket);
  if (!ticket && input.correo) {
    const cleanEmail = normalizeEmail(input.correo);
    const hydratedKilos = Number(input.kilosTicket ?? input.kilosReales) || 1.0;
    const hydratedHojas = Math.max(20, Math.round(hydratedKilos / 0.005));
    ticket = {
      idTicket,
      codigoValidacion: `UC-${idTicket.slice(-5)}`,
      fecha: formatPeruTimestamp(),
      estudiante: state.users[cleanEmail]?.nombre || "Estudiante UC",
      correo: cleanEmail,
      estacion: DEFAULT_STATION,
      hojas: hydratedHojas,
      kilos: hydratedKilos,
      puntosAcreditar: kgToPoints(hydratedKilos),
      agua: kgToWaterLiters(hydratedKilos),
      confidencial: false,
      estado: "Pendiente de Validación en Recepción",
    };
    state.deliveries.unshift(ticket);
  }
  if (!ticket) {
    return { ok: false, error: "Ticket no encontrado.", backendMode };
  }
  if (ticket.estado === "Validado") {
    return { ok: false, error: "Este pase ya fue validado anteriormente.", backendMode };
  }

  const kilosFinales =
    input.kilosReales !== undefined
      ? Number(Number(input.kilosReales).toFixed(2))
      : ticket.kilos;
  const puntosFinales = kgToPoints(kilosFinales);
  const aguaFinal = kgToWaterLiters(kilosFinales);

  ticket.estado = "Validado";
  ticket.kilos = kilosFinales;
  ticket.puntosAcreditar = puntosFinales;
  ticket.agua = aguaFinal;

  const owner = state.users[ticket.correo.toLowerCase()];
  let nuevoSaldo: number | undefined;
  let usuario: UserProfile | undefined;

  if (owner) {
    owner.ecoPuntos += puntosFinales;
    owner.ecoPoints = owner.ecoPuntos;
    owner.kilos = Number((owner.kilos + kilosFinales).toFixed(2));
    owner.agua = Number((owner.agua + aguaFinal).toFixed(1));
    nuevoSaldo = owner.ecoPuntos;
    usuario = sanitizeUser(owner);
  }

  return {
    ok: true,
    puntosGanados: puntosFinales,
    nuevoSaldo,
    usuario,
    ticket: { ...ticket },
    mensaje: `¡Entrega validada exitosamente! Se acreditaron +${puntosFinales} Eco-Puntos.`,
    backendMode,
  };
}

/**
 * Lists purchase/redemption orders, optionally filtered by buyer email.
 */
export async function getOrders(correo?: string): Promise<{
  ok: boolean;
  orders: OrderReceipt[];
  misPedidos: OrderReceipt[];
  backendMode: BackendMode;
  error?: string;
}> {
  const backendMode = getBackendMode();
  const cleanEmail = normalizeEmail(correo);

  if (backendMode === "google-sheets") {
    let res = await callAppsScript({ action: "obtenerPedidos", correo: cleanEmail });
    if (!res.ok && String(res.error || "").includes("Acción no válida")) {
      res = await callAppsScript({ action: "obtenerEstadoGlobal", correo: cleanEmail });
    }
    const list = Array.isArray(res.misPedidos)
      ? (res.misPedidos as Record<string, unknown>[]).map(normalizeOrderRecord)
      : [];
    return {
      ok: res.ok !== false,
      orders: list,
      misPedidos: list,
      backendMode,
      ...(res.error ? { error: String(res.error) } : {}),
    };
  }

  if (backendMode === "supabase") {
    const filter = cleanEmail ? `email=eq.${encodeURIComponent(cleanEmail)}&` : "";
    const res = await supabaseRequest<Record<string, unknown>[]>(
      `pedidos?${filter}order=created_at.desc&select=*`
    );
    if (!res.ok) {
      return { ok: false, orders: [], misPedidos: [], backendMode, error: res.error };
    }
    const list = res.data.map(normalizeOrderRecord);
    return { ok: true, orders: list, misPedidos: list, backendMode };
  }

  const state = getLocalState();
  const list = cleanEmail
    ? state.orders.filter((o) => o.email.toLowerCase() === cleanEmail)
    : [...state.orders];
  return { ok: true, orders: list, misPedidos: list, backendMode };
}

/**
 * Validates pricing, 50% point discount cap, shipping cost, and user balance, then persists an order.
 */
export async function createOrder(input: CreateOrderInput): Promise<{
  ok: boolean;
  receipt?: OrderReceipt;
  nuevoSaldo?: number;
  error?: string;
  backendMode: BackendMode;
}> {
  const backendMode = getBackendMode();
  const prepared = validateAndPrepareOrderDraft(input, backendMode === "google-sheets");
  if (!prepared.ok) {
    return { ok: false, error: prepared.error, backendMode };
  }

  const { draft } = prepared;
  const nowFormatted = formatPeruTimestamp();
  const isYapePayment = String(input.paymentMethod ?? "yape").trim().toLowerCase() === "yape";
  const payerName = String(input.payerName ?? "").trim();
  const payerPhone = String(input.payerPhone ?? "").trim();

  if (isYapePayment && (!payerName || payerPhone.length < 7)) {
    return {
      ok: false,
      error: "Para pagos con Yape ingresa tu nombre completo y tu número de teléfono.",
      backendMode,
    };
  }

  const status = isYapePayment
    ? "Pendiente de Verificación de Pago"
    : draft.deliveryMode === "Envío a Domicilio"
      ? "Pendiente de Despacho"
      : "Listo para recojo en Campus";

  const defaultTrackingMapUrl =
    draft.deliveryMode === "Envío a Domicilio"
      ? `https://www.google.com/maps/dir/?api=1&origin=-13.55621,-71.85640&destination=${encodeURIComponent(
          `${draft.deliveryDetail}, Cusco, Peru`
        )}`
      : "https://www.google.com/maps/dir/?api=1&destination=-13.55621,-71.85640";

  if (backendMode === "google-sheets") {
    let availablePoints: number | null = null;
    if (draft.requestedPoints > 0) {
      const userRes = await callAppsScript({ action: "obtenerUsuario", correo: draft.cleanEmail });
      if (!userRes.ok || !userRes.usuario) {
        return { ok: false, error: "Usuario no registrado.", backendMode };
      }
      availablePoints = sanitizeUser(userRes.usuario as Record<string, unknown>).ecoPuntos;
    }

    const totals = finalizeOrderTotals(draft, availablePoints);
    if (!totals.ok) {
      return { ok: false, error: totals.error, backendMode };
    }

    const gasRes = await callAppsScript({
      action: "crearPedido",
      correo: draft.cleanEmail,
      nombre: draft.buyerName,
      items: draft.items,
      productosResumen: draft.productosResumen,
      subtotal: draft.subtotal,
      puntosUsados: totals.effectivePoints,
      discountSoles: totals.discountSoles,
      shippingCost: draft.shippingCost,
      montoFinalSoles: totals.finalPaid,
      metodoPago: draft.methodLabel,
      paymentKey: isYapePayment ? "yape" : "efectivo",
      metodoEntrega: draft.deliveryMode,
      direccionEnvio: draft.deliveryDetail,
      puntoRecojoCampus: draft.pickupPoint,
      payerName,
      payerPhone,
      trackingMapUrl: defaultTrackingMapUrl,
    });

    if (!gasRes.ok) {
      return {
        ok: false,
        error: String(gasRes.error || "No se pudo registrar el pedido en Google Sheets."),
        backendMode,
      };
    }

    const receipt: OrderReceipt = gasRes.receipt
      ? normalizeOrderRecord(gasRes.receipt as Record<string, unknown>)
      : {
          orderId: String(gasRes.idPedido || generateOrderId()),
          buyer: draft.buyerName,
          email: draft.cleanEmail,
          items: draft.items,
          subtotal: draft.subtotal,
          pointsUsed: totals.effectivePoints,
          discountSoles: totals.discountSoles,
          shippingCost: draft.shippingCost,
          finalPaid: totals.finalPaid,
          deliveryMode: draft.deliveryMode,
          deliveryDetail: draft.deliveryDetail,
          method: draft.methodLabel,
          pickupPoint: draft.pickupPoint,
          date: nowFormatted,
          status,
        };

    const nuevoSaldo =
      typeof gasRes.nuevoSaldo === "number" ? gasRes.nuevoSaldo : totals.nuevoSaldo;

    return { ok: true, receipt, nuevoSaldo, backendMode };
  }

  if (backendMode === "supabase") {
    const qUser = encodeURIComponent(draft.cleanEmail);
    const userRes = await supabaseRequest<Record<string, unknown>[]>(
      `usuarios?correo=eq.${qUser}&select=*`
    );
    if (!userRes.ok) {
      return { ok: false, error: userRes.error, backendMode };
    }
    const existingUser = userRes.data[0] ? sanitizeUser(userRes.data[0]) : null;
    const totals = finalizeOrderTotals(
      draft,
      existingUser ? existingUser.ecoPuntos : null
    );
    if (!totals.ok) {
      return { ok: false, error: totals.error, backendMode };
    }

    if (totals.effectivePoints > 0 && totals.nuevoSaldo !== undefined) {
      const deductRes = await supabaseRequest<Record<string, unknown>[]>(
        `usuarios?correo=eq.${qUser}&eco_puntos=gte.${totals.effectivePoints}`,
        {
          method: "PATCH",
          prefer: "return=representation",
          body: { eco_puntos: totals.nuevoSaldo },
        }
      );
      if (!deductRes.ok) {
        return { ok: false, error: deductRes.error, backendMode };
      }
      if (deductRes.data.length === 0) {
        return {
          ok: false,
          error: "Saldo insuficiente de Eco-Puntos para completar el canje.",
          backendMode,
        };
      }
    }

    const orderId = generateOrderId();
    const insertRes = await supabaseRequest<Record<string, unknown>[]>("pedidos", {
      method: "POST",
      prefer: "return=representation",
      body: {
        order_id: orderId,
        buyer: draft.buyerName,
        email: draft.cleanEmail,
        items: draft.items,
        subtotal: draft.subtotal,
        points_used: totals.effectivePoints,
        discount_soles: totals.discountSoles,
        shipping_cost: draft.shippingCost,
        final_paid: totals.finalPaid,
        delivery_mode: draft.deliveryMode,
        delivery_detail: draft.deliveryDetail,
        method: draft.methodLabel,
        pickup_point: draft.pickupPoint,
        date: nowFormatted,
        status,
      },
    });

    if (!insertRes.ok) {
      // Best-effort rollback of points if order insertion failed
      if (totals.effectivePoints > 0 && existingUser) {
        await supabaseRequest<Record<string, unknown>[]>(`usuarios?correo=eq.${qUser}`, {
          method: "PATCH",
          body: { eco_puntos: existingUser.ecoPuntos },
        });
      }
      return { ok: false, error: insertRes.error, backendMode };
    }

    const receipt = insertRes.data[0]
      ? normalizeOrderRecord(insertRes.data[0])
      : {
          orderId,
          buyer: draft.buyerName,
          email: draft.cleanEmail,
          items: draft.items,
          subtotal: draft.subtotal,
          pointsUsed: totals.effectivePoints,
          discountSoles: totals.discountSoles,
          shippingCost: draft.shippingCost,
          finalPaid: totals.finalPaid,
          deliveryMode: draft.deliveryMode,
          deliveryDetail: draft.deliveryDetail,
          method: draft.methodLabel,
          pickupPoint: draft.pickupPoint,
          date: nowFormatted,
          status,
        };

    return { ok: true, receipt, nuevoSaldo: totals.nuevoSaldo, backendMode };
  }

  const state = getLocalState();
  const user = state.users[draft.cleanEmail] ?? null;
  const totals = finalizeOrderTotals(draft, user ? user.ecoPuntos : null);
  if (!totals.ok) {
    return { ok: false, error: totals.error, backendMode };
  }

  if (user && totals.effectivePoints > 0 && totals.nuevoSaldo !== undefined) {
    user.ecoPuntos = totals.nuevoSaldo;
    user.ecoPoints = totals.nuevoSaldo;
  }

  const receipt: OrderReceipt = {
    orderId: generateOrderId(),
    buyer: draft.buyerName,
    email: draft.cleanEmail,
    items: draft.items,
    subtotal: draft.subtotal,
    pointsUsed: totals.effectivePoints,
    discountSoles: totals.discountSoles,
    shippingCost: draft.shippingCost,
    finalPaid: totals.finalPaid,
    deliveryMode: draft.deliveryMode,
    deliveryDetail: draft.deliveryDetail,
    method: draft.methodLabel,
    pickupPoint: draft.pickupPoint,
    date: nowFormatted,
    status,
    payerName: payerName || undefined,
    payerPhone: payerPhone || undefined,
    trackingMapUrl: defaultTrackingMapUrl,
  };

  state.orders.unshift(receipt);
  return {
    ok: true,
    receipt,
    nuevoSaldo: totals.nuevoSaldo ?? (user ? user.ecoPuntos : undefined),
    backendMode,
  };
}

/**
 * Safely parses a JSON request body, returning `null` if the payload is malformed or not an object.
 */
export async function parseJsonBody<T extends Record<string, unknown>>(
  req: Request
): Promise<T | null> {
  try {
    const parsed: unknown = await req.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }
    return parsed as T;
  } catch {
    return null;
  }
}
