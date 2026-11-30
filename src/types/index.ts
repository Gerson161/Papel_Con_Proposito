export type SectionId = "inicio" | "productos" | "entrega";

export type ThemeAtmosphere = "solar" | "prisma";

export type DeliveryMode = "recojo" | "envio";

export type PaymentMethod = "yape" | "efectivo";

export interface UserProfile {
  correo: string;
  nombre: string;
  rol: string;
  ecoPuntos: number;
  ecoPoints?: number;
  kilos: number;
  agua: number;
  facultad?: string;
}

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  category: "Papel que Florece" | "Libretas & Estudio" | "Organización";
  priceSoles: number;
  pointsCost: number;
  waterSaved: string;
  seedType: string;
  stock: number;
  badge: string;
  accentColor: string;
  imageUrl: string;
  description: string;
  specs: string[];
  active?: boolean;
}

export interface WebConfig {
  heroKicker: string;
  heroAnnouncement: string;
  shippingCostSoles: number;
  yapeNumber?: string;
  paperRecycledKg?: number | null;
  whatsappPhone?: string;
  socialTikTok?: string;
  socialInstagram?: string;
  socialFacebook?: string;
  stations?: CampusStation[];
}

export interface CartItem extends Product {
  qty: number;
}

export interface CampusStation {
  id: string;
  code: string;
  name: string;
  shortName: string;
  location: string;
  status: string;
  capacityPercent: number;
  schedule: string;
  type: string;
  bonus: string;
  coords: { x: number; y: number };
}

export interface SeedSpecies {
  id: "muna" | "manzanilla" | "huacatay";
  name: string;
  scientificName: string;
  origin: string;
  daysToSprout: string;
  minDays: number;
  maxDays: number;
  waterNeed: string;
  aroma: string;
  color: string;
  accentHex: string;
  benefits: string;
}

export interface DeliveryTicket {
  idTicket: string;
  codigoValidacion: string;
  fecha: string;
  estudiante: string;
  correo: string;
  estacion: string;
  hojas: number;
  kilos: number;
  puntosAcreditar: number;
  agua: number;
  confidencial: boolean;
  estado: "Pendiente de Validación en Recepción" | "Validado";
}

export interface OrderReceipt {
  orderId: string;
  buyer: string;
  email: string;
  items: { id: string; name: string; priceSoles: number; qty: number }[];
  subtotal: number;
  pointsUsed: number;
  discountSoles: number;
  shippingCost: number;
  finalPaid: number;
  deliveryMode: "Recojo en Campus" | "Envío a Domicilio";
  deliveryDetail: string;
  method: string;
  pickupPoint: string;
  date: string;
  status: string;
  payerName?: string;
  payerPhone?: string;
  trackingMapUrl?: string;
}

export interface GlobalMetrics {
  totalKg: number;
  totalHojas: number;
  totalAgua: number;
  arboles: number;
  activeUsers: number;
}
