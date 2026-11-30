import type {
  DeliveryMode,
  DeliveryTicket,
  GlobalMetrics,
  OrderReceipt,
  PaymentMethod,
  Product,
  UserProfile,
  WebConfig,
} from "@/types";
import { LOCAL_DB_STORAGE_KEY } from "@/lib/utils";

export interface BackendStateSnapshot {
  backendMode: "google-sheets" | "supabase" | "local-demo";
  usuario: UserProfile | null;
  deliveries: DeliveryTicket[];
  orders: OrderReceipt[];
  metricasGlobales: GlobalMetrics;
  catalogo?: Product[];
  configWeb?: WebConfig;
}

interface LocalMirrorDB {
  users: Record<string, UserProfile & { pin: string }>;
  deliveries: DeliveryTicket[];
  orders: OrderReceipt[];
}

const DEFAULT_DEMO_USERS: Record<string, UserProfile & { pin: string }> = {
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

const DEFAULT_DEMO_DELIVERIES: DeliveryTicket[] = [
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

function readLocalMirror(): LocalMirrorDB {
  if (typeof window === "undefined") {
    return { users: { ...DEFAULT_DEMO_USERS }, deliveries: [...DEFAULT_DEMO_DELIVERIES], orders: [] };
  }
  try {
    const raw = localStorage.getItem(LOCAL_DB_STORAGE_KEY);
    if (!raw) {
      const seed: LocalMirrorDB = {
        users: { ...DEFAULT_DEMO_USERS },
        deliveries: [...DEFAULT_DEMO_DELIVERIES],
        orders: [],
      };
      localStorage.setItem(LOCAL_DB_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as LocalMirrorDB;
    return {
      users: { ...DEFAULT_DEMO_USERS, ...(parsed.users || {}) },
      deliveries: parsed.deliveries || [...DEFAULT_DEMO_DELIVERIES],
      orders: parsed.orders || [],
    };
  } catch {
    return { users: { ...DEFAULT_DEMO_USERS }, deliveries: [...DEFAULT_DEMO_DELIVERIES], orders: [] };
  }
}

function writeLocalMirror(db: LocalMirrorDB): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_DB_STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota issues
  }
}

export function saveUserToMirror(user: UserProfile, pin?: string): void {
  const db = readLocalMirror();
  const key = user.correo.trim().toLowerCase();
  const prev = db.users[key];
  db.users[key] = {
    ...prev,
    ...user,
    correo: key,
    pin: pin || prev?.pin || "1234",
  };
  writeLocalMirror(db);
}

export function getMirrorSnapshot(email?: string): BackendStateSnapshot {
  const db = readLocalMirror();
  const clean = email?.trim().toLowerCase();
  const usuario = clean && db.users[clean] ? sanitizeUser(db.users[clean]) : null;
  const userDeliveries = clean
    ? db.deliveries.filter((d) => d.correo.toLowerCase() === clean)
    : db.deliveries;
  const userOrders = clean
    ? db.orders.filter((o) => o.email.toLowerCase() === clean)
    : db.orders;

  const allUsers = Object.values(db.users);
  const totalKg = Number(
    allUsers.reduce((acc, u) => acc + (Number(u.kilos) || 0), 152.0).toFixed(1)
  );
  const totalHojas = db.deliveries.reduce((acc, d) => acc + (Number(d.hojas) || 0), 30400);
  const totalAgua = Math.round(
    allUsers.reduce((acc, u) => acc + (Number(u.agua) || 0), 1824)
  );

  return {
    backendMode: "local-demo",
    usuario,
    deliveries: userDeliveries,
    orders: userOrders,
    metricasGlobales: {
      totalKg,
      totalHojas,
      totalAgua,
      arboles: Math.max(4, Math.round(totalKg / 38)),
      activeUsers: allUsers.length + 96,
    },
  };
}

function sanitizeUser(u: UserProfile & { pin?: string }): UserProfile {
  const pts = Number(u.ecoPuntos ?? u.ecoPoints) || 0;
  return {
    correo: u.correo,
    nombre: u.nombre,
    rol: u.rol || "Usuario",
    ecoPuntos: pts,
    ecoPoints: pts,
    kilos: Number(u.kilos) || 0,
    agua: Number(u.agua) || 0,
    facultad: u.facultad,
  };
}

export async function apiLogin(
  correo: string,
  pin: string
): Promise<{ ok: boolean; usuario?: UserProfile; error?: string; backendMode?: string }> {
  const clean = correo.trim().toLowerCase();
  try {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ correo: clean, pin }),
    });
    const data = await res.json();
    if (data.ok && data.usuario) {
      saveUserToMirror(data.usuario, pin);
      return data;
    }
    // If server runs in stateless local-demo and didn't have browser-created user, check local mirror
    if (data.backendMode === "local-demo") {
      const db = readLocalMirror();
      const localUser = db.users[clean];
      if (localUser && localUser.pin === pin) {
        return { ok: true, usuario: sanitizeUser(localUser), backendMode: "local-demo" };
      }
    }
    return data;
  } catch {
    const db = readLocalMirror();
    const localUser = db.users[clean];
    if (localUser && localUser.pin === pin) {
      return { ok: true, usuario: sanitizeUser(localUser), backendMode: "local-demo" };
    }
    return { ok: false, error: "Credenciales inválidas o usuario no registrado." };
  }
}

export async function apiRegister(payload: {
  nombre: string;
  correo: string;
  pin: string;
}): Promise<{ ok: boolean; usuario?: UserProfile; error?: string; mensaje?: string }> {
  const clean = payload.correo.trim().toLowerCase();
  try {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, correo: clean }),
    });
    const data = await res.json();
    if (data.ok && data.usuario) {
      saveUserToMirror(data.usuario, payload.pin);
    }
    return data;
  } catch {
    const db = readLocalMirror();
    if (db.users[clean]) {
      return { ok: false, error: "Ya existe una cuenta registrada con este correo." };
    }
    const newUser: UserProfile = {
      correo: clean,
      nombre: payload.nombre.trim(),
      rol: "Usuario",
      ecoPuntos: 50,
      ecoPoints: 50,
      kilos: 0,
      agua: 0,
    };
    saveUserToMirror(newUser, payload.pin);
    return {
      ok: true,
      usuario: newUser,
      mensaje: "¡Cuenta creada con éxito! Se añadieron +50 Eco-Puntos de bienvenida.",
    };
  }
}

export async function apiFetchStats(email?: string): Promise<BackendStateSnapshot> {
  const mirror = getMirrorSnapshot(email);
  try {
    const q = email ? `?correo=${encodeURIComponent(email)}` : "";
    const res = await fetch(`/api/stats${q}`, { cache: "no-store" });
    if (!res.ok) return mirror;
    const data = await res.json();
    if (data.backendMode !== "local-demo") {
      if (data.usuario) saveUserToMirror(data.usuario);
      return {
        backendMode: data.backendMode,
        usuario: data.usuario ?? null,
        deliveries: Array.isArray(data.misEntregas) ? data.misEntregas : [],
        orders: Array.isArray(data.misPedidos) ? data.misPedidos : [],
        metricasGlobales: data.metricasGlobales ?? mirror.metricasGlobales,
        catalogo: Array.isArray(data.catalogo) ? data.catalogo : undefined,
        configWeb: data.configWeb,
      };
    }
    return mirror;
  } catch {
    return mirror;
  }
}

export async function apiRegisterDelivery(payload: {
  correo: string;
  nombre: string;
  puntoAcopio: string;
  hojas: number;
  confidencial: boolean;
}): Promise<{ ok: boolean; ticket?: DeliveryTicket; error?: string }> {
  try {
    const res = await fetch("/api/deliveries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok && data.ticket) {
      const db = readLocalMirror();
      db.deliveries = [data.ticket, ...db.deliveries.filter((d) => d.idTicket !== data.ticket.idTicket)];
      writeLocalMirror(db);
      return { ok: true, ticket: data.ticket };
    }
    return { ok: false, error: data.error || "No se pudo generar el pase." };
  } catch {
    return { ok: false, error: "Error de conexión al registrar entrega." };
  }
}

export async function apiValidateDelivery(payload: {
  idTicket: string;
  kilosReales?: number;
}): Promise<{ ok: boolean; puntosGanados?: number; nuevoSaldo?: number; usuario?: UserProfile; error?: string }> {
  try {
    const dbPre = readLocalMirror();
    const localTicket = dbPre.deliveries.find((d) => d.idTicket === payload.idTicket);
    const res = await fetch("/api/deliveries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        correo: localTicket?.correo,
        kilosTicket: localTicket?.kilos,
      }),
    });
    const data = await res.json();
    const db = readLocalMirror();
    const ticket = db.deliveries.find((d) => d.idTicket === payload.idTicket);
    if (ticket && ticket.estado !== "Validado") {
      const kilosFinales = Number(payload.kilosReales) || ticket.kilos;
      const puntosFinales = Math.max(10, Math.round(kilosFinales * 100));
      const aguaFinal = Number((kilosFinales * 12).toFixed(1));
      ticket.estado = "Validado";
      ticket.kilos = kilosFinales;
      ticket.puntosAcreditar = puntosFinales;
      const uKey = ticket.correo.toLowerCase();
      if (db.users[uKey]) {
        db.users[uKey].ecoPuntos += puntosFinales;
        db.users[uKey].ecoPoints = db.users[uKey].ecoPuntos;
        db.users[uKey].kilos = Number((db.users[uKey].kilos + kilosFinales).toFixed(2));
        db.users[uKey].agua = Number((db.users[uKey].agua + aguaFinal).toFixed(1));
        writeLocalMirror(db);
        if (!data.ok) {
          return {
            ok: true,
            puntosGanados: puntosFinales,
            nuevoSaldo: db.users[uKey].ecoPuntos,
            usuario: sanitizeUser(db.users[uKey]),
          };
        }
      }
      writeLocalMirror(db);
    }
    if (data.usuario) saveUserToMirror(data.usuario);
    return data;
  } catch {
    return { ok: false, error: "No se pudo validar el pase." };
  }
}

export async function apiCreateOrder(payload: {
  correo: string;
  nombre: string;
  items: { id: string; name: string; priceSoles: number; qty: number }[];
  subtotal: number;
  pointsUsed: number;
  discountSoles: number;
  shippingCost: number;
  finalPaid: number;
  deliveryMode: DeliveryMode;
  deliveryDetail: string;
  pickupPoint: string;
  paymentMethod: PaymentMethod;
  payerName?: string;
  payerPhone?: string;
}): Promise<{ ok: boolean; receipt?: OrderReceipt; nuevoSaldo?: number; error?: string }> {
  try {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok && data.receipt) {
      const db = readLocalMirror();
      const key = payload.correo.trim().toLowerCase();
      if (db.users[key]) {
        const nextPts =
          typeof data.nuevoSaldo === "number"
            ? data.nuevoSaldo
            : Math.max(0, db.users[key].ecoPuntos - payload.pointsUsed);
        db.users[key].ecoPuntos = nextPts;
        db.users[key].ecoPoints = nextPts;
      }
      db.orders = [data.receipt, ...db.orders];
      writeLocalMirror(db);
      return data;
    }
    return data;
  } catch {
    return { ok: false, error: "Error de conexión al procesar pedido." };
  }
}
