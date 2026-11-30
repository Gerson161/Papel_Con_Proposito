"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type {
  CampusStation,
  CartItem,
  DeliveryMode,
  DeliveryTicket,
  GlobalMetrics,
  OrderReceipt,
  PaymentMethod,
  Product,
  SectionId,
  ThemeAtmosphere,
  UserProfile,
  WebConfig,
} from "@/types";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import { CAMPUS_STATIONS } from "@/data/stations";
import {
  computeDiscountSoles,
  getEcoPuntos,
  SESSION_STORAGE_KEY,
  SHIPPING_COST_SOLES,
} from "@/lib/utils";
import {
  apiCreateOrder,
  apiFetchStats,
  apiLogin,
  apiRegister,
  apiRegisterDelivery,
  apiValidateDelivery,
  saveUserToMirror,
} from "@/lib/api-client";

export interface ToastItem {
  id: string;
  title: string;
  subtitle?: string;
  variant?: "success" | "info" | "warning";
}

interface AppContextValue {
  currentUser: UserProfile | null;
  activeSection: SectionId;
  setActiveSection: (section: SectionId, scrollToId?: string) => void;
  atmosphere: ThemeAtmosphere;
  setAtmosphere: (mode: ThemeAtmosphere) => void;
  toggleAtmosphere: () => void;
  cart: CartItem[];
  addToCart: (product: Product, qty?: number) => void;
  updateCartQty: (productId: string, delta: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  authTab: "login" | "registro";
  setAuthTab: (tab: "login" | "registro") => void;
  isProfileModalOpen: boolean;
  setIsProfileModalOpen: (open: boolean) => void;
  activeDeliveryVoucher: DeliveryTicket | null;
  setActiveDeliveryVoucher: (ticket: DeliveryTicket | null) => void;
  lastOrderReceipt: OrderReceipt | null;
  setLastOrderReceipt: (receipt: OrderReceipt | null) => void;
  deliveries: DeliveryTicket[];
  orders: OrderReceipt[];
  products: Product[];
  stations: CampusStation[];
  webConfig: WebConfig;
  globalMetrics: GlobalMetrics;
  backendMode: "google-sheets" | "supabase" | "local-demo";
  toasts: ToastItem[];
  showToast: (title: string, subtitle?: string, variant?: "success" | "info" | "warning") => void;
  dismissToast: (id: string) => void;
  login: (email: string, pin: string) => Promise<{ ok: boolean; error?: string }>;
  register: (nombre: string, email: string, pin: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  registerPaperDelivery: (payload: {
    hojas: number;
    puntoAcopio: string;
    confidencial: boolean;
  }) => Promise<{ ok: boolean; ticket?: DeliveryTicket; error?: string }>;
  validateDeliveryTicket: (
    idTicket: string,
    kilosReales?: number
  ) => Promise<{ ok: boolean; puntosGanados?: number; error?: string }>;
  submitOrder: (payload: {
    pointsUsed: number;
    deliveryMode: DeliveryMode;
    deliveryAddress?: string;
    deliveryReference?: string;
    deliveryPhone?: string;
    selectedPickupCampus?: string;
    paymentMethod: PaymentMethod;
    payerName?: string;
    payerPhone?: string;
  }) => Promise<{ ok: boolean; receipt?: OrderReceipt; error?: string }>;
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [activeSection, setActiveSectionState] = useState<SectionId>("inicio");
  const [atmosphere, setAtmosphereState] = useState<ThemeAtmosphere>("solar");

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<"login" | "registro">("login");
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  const [activeDeliveryVoucher, setActiveDeliveryVoucher] = useState<DeliveryTicket | null>(null);
  const [lastOrderReceipt, setLastOrderReceipt] = useState<OrderReceipt | null>(null);

  const [deliveries, setDeliveries] = useState<DeliveryTicket[]>([]);
  const [orders, setOrders] = useState<OrderReceipt[]>([]);
  const [products, setProducts] = useState<Product[]>(CATALOG_PRODUCTS);
  const [stations, setStations] = useState<CampusStation[]>(CAMPUS_STATIONS);
  const [webConfig, setWebConfig] = useState<WebConfig>({
    heroKicker: "UC Cusco · Economía Circular · Studio C505",
    heroAnnouncement: "",
    shippingCostSoles: SHIPPING_COST_SOLES,
    yapeNumber: "984 505 202",
    paperRecycledKg: null,
    whatsappPhone: "51972213867",
    socialTikTok: "https://www.tiktok.com/@papelconproposito.uc",
    socialInstagram: "https://www.instagram.com/papelconproposito.uc/",
    socialFacebook: "https://www.facebook.com/papelconproposito.uc",
  });
  const [backendMode, setBackendMode] = useState<"google-sheets" | "supabase" | "local-demo">("local-demo");
  const [globalMetrics, setGlobalMetrics] = useState<GlobalMetrics>({
    totalKg: 181.2,
    totalHojas: 31200,
    totalAgua: 2174,
    arboles: 5,
    activeUsers: 104,
  });

  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (title: string, subtitle?: string, variant: "success" | "info" | "warning" = "success") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, subtitle, variant }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  const setAtmosphere = useCallback((mode: ThemeAtmosphere) => {
    setAtmosphereState(mode);
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-atmosphere", mode);
    }
  }, []);

  const toggleAtmosphere = useCallback(() => {
    setAtmosphere(atmosphere === "solar" ? "prisma" : "solar");
  }, [atmosphere, setAtmosphere]);

  const setActiveSection = useCallback((section: SectionId, scrollToId?: string) => {
    setActiveSectionState(section);
    if (typeof window !== "undefined") {
      if (scrollToId) {
        setTimeout(() => {
          const el = document.getElementById(scrollToId);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
          } else {
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        }, 120);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  }, []);

  const refreshData = useCallback(async (emailOverride?: string) => {
    const email = emailOverride ?? currentUser?.correo;
    const snap = await apiFetchStats(email);
    setBackendMode(snap.backendMode);
    setDeliveries(snap.deliveries);
    setOrders(snap.orders);
    setGlobalMetrics(snap.metricasGlobales);
    if (Array.isArray(snap.catalogo)) {
      setProducts(snap.catalogo);
    }
    if (snap.configWeb) {
      setWebConfig(snap.configWeb);
      if (Array.isArray(snap.configWeb.stations) && snap.configWeb.stations.length > 0) {
        setStations(snap.configWeb.stations);
      }
    }
    if (snap.usuario) {
      setCurrentUser(snap.usuario);
      try {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(snap.usuario));
      } catch {
        // Ignore storage error
      }
    }
  }, [currentUser?.correo]);

  useEffect(() => {
    document.documentElement.setAttribute("data-atmosphere", atmosphere);
  }, [atmosphere]);

  useEffect(() => {
    let savedUser: UserProfile | null = null;
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (raw) {
        savedUser = JSON.parse(raw) as UserProfile;
        setCurrentUser(savedUser);
        saveUserToMirror(savedUser);
      }
    } catch {
      // Ignore parse error
    }
    void refreshData(savedUser?.correo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(
    async (email: string, pin: string) => {
      const res = await apiLogin(email, pin);
      if (res.ok && res.usuario) {
        const pts = getEcoPuntos(res.usuario);
        const normalized: UserProfile = { ...res.usuario, ecoPuntos: pts, ecoPoints: pts };
        setCurrentUser(normalized);
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(normalized));
        setIsAuthModalOpen(false);
        showToast(`¡Bienvenido(a), ${normalized.nombre}!`, `Saldo sincronizado: ${pts} Eco-Puntos.`);
        await refreshData(normalized.correo);
        return { ok: true };
      }
      return { ok: false, error: res.error || "Credenciales incorrectas." };
    },
    [refreshData, showToast]
  );

  const register = useCallback(
    async (nombre: string, email: string, pin: string) => {
      const res = await apiRegister({ nombre, correo: email, pin });
      if (res.ok && res.usuario) {
        const pts = getEcoPuntos(res.usuario) || 50;
        const normalized: UserProfile = { ...res.usuario, ecoPuntos: pts, ecoPoints: pts };
        setCurrentUser(normalized);
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(normalized));
        setIsAuthModalOpen(false);
        showToast("¡Cuenta Activada!", "Recibiste +50 Eco-Puntos de bienvenida en tu saldo.");
        await refreshData(normalized.correo);
        return { ok: true };
      }
      return { ok: false, error: res.error || "No se pudo completar el registro." };
    },
    [refreshData, showToast]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    setCurrentUser(null);
    setDeliveries([]);
    setOrders([]);
    setLastOrderReceipt(null);
    setActiveDeliveryVoucher(null);
    setIsProfileModalOpen(false);
    showToast("Sesión cerrada", "Vuelve cuando quieras seguir reciclando.", "info");
  }, [showToast]);

  const addToCart = useCallback(
    (product: Product, qty = 1) => {
      if (product.stock <= 0) {
        showToast("Producto agotado", `${product.name} no tiene stock disponible por ahora.`, "warning");
        return;
      }
      setCart((prev) => {
        const existing = prev.find((it) => it.id === product.id);
        if (existing) {
          const nextQty = Math.min(product.stock, existing.qty + qty);
          return prev.map((it) =>
            it.id === product.id ? { ...it, ...product, qty: nextQty } : it
          );
        }
        return [...prev, { ...product, qty: Math.min(product.stock, qty) }];
      });
      setLastOrderReceipt(null);
      showToast(`${product.name} añadido`, "Abre tu carrito o ve a Confirmación de Pago en Productos.");
    },
    [showToast]
  );

  const updateCartQty = useCallback((productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((it) =>
          it.id === productId
            ? { ...it, qty: Math.min(Math.max(1, it.stock || 99), Math.max(0, it.qty + delta)) }
            : it
        )
        .filter((it) => it.qty > 0)
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((it) => it.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const registerPaperDelivery = useCallback(
    async (payload: { hojas: number; puntoAcopio: string; confidencial: boolean }) => {
      if (!currentUser) {
        setAuthTab("login");
        setIsAuthModalOpen(true);
        showToast("Inicia sesión primero", "Ingresa a tu cuenta para generar tu pase QR.", "warning");
        return { ok: false, error: "Autenticación requerida" };
      }
      const res = await apiRegisterDelivery({
        correo: currentUser.correo,
        nombre: currentUser.nombre,
        puntoAcopio: payload.puntoAcopio,
        hojas: payload.hojas,
        confidencial: payload.confidencial,
      });
      if (res.ok && res.ticket) {
        setActiveDeliveryVoucher(res.ticket);
        showToast(
          "¡Pase Digital Generado!",
          `Muestra el código ${res.ticket.codigoValidacion} en recepción para validar tu entrega.`
        );
        await refreshData(currentUser.correo);
        return { ok: true, ticket: res.ticket };
      }
      return { ok: false, error: res.error };
    },
    [currentUser, refreshData, showToast]
  );

  const validateDeliveryTicket = useCallback(
    async (idTicket: string, kilosReales?: number) => {
      const res = await apiValidateDelivery({ idTicket, kilosReales });
      if (res.ok) {
        showToast(
          "¡Entrega Validada!",
          `Se acreditaron +${res.puntosGanados ?? 0} Eco-Puntos a la cuenta.`
        );
        await refreshData(currentUser?.correo);
        return { ok: true, puntosGanados: res.puntosGanados };
      }
      return { ok: false, error: res.error };
    },
    [currentUser?.correo, refreshData, showToast]
  );

  const submitOrder = useCallback(
    async (payload: {
      pointsUsed: number;
      deliveryMode: DeliveryMode;
      deliveryAddress?: string;
      deliveryReference?: string;
      deliveryPhone?: string;
      selectedPickupCampus?: string;
      paymentMethod: PaymentMethod;
      payerName?: string;
      payerPhone?: string;
    }) => {
      if (!currentUser) {
        setAuthTab("login");
        setIsAuthModalOpen(true);
        showToast("Inicia sesión primero", "Accede a tu cuenta para confirmar tu pedido.", "warning");
        return { ok: false, error: "Autenticación requerida" };
      }
      if (cart.length === 0) {
        return { ok: false, error: "Tu carrito está vacío." };
      }
      if (payload.deliveryMode === "envio" && !payload.deliveryAddress?.trim()) {
        showToast("Dirección requerida", "Ingresa tu dirección en Cusco para el envío ecológico.", "warning");
        return { ok: false, error: "Dirección de envío requerida." };
      }

      const subtotal = Number(
        cart.reduce((acc, item) => acc + item.priceSoles * item.qty, 0).toFixed(2)
      );
      const userPts = getEcoPuntos(currentUser);
      if (payload.pointsUsed > userPts) {
        return { ok: false, error: `Solo cuentas con ${userPts} Eco-Puntos disponibles.` };
      }

      const discountSoles = computeDiscountSoles(payload.pointsUsed, subtotal);
      const shippingCost = payload.deliveryMode === "envio" ? webConfig.shippingCostSoles : 0;
      const finalPaid = Math.max(0, Number((subtotal - discountSoles + shippingCost).toFixed(2)));

      const deliveryDetail =
        payload.deliveryMode === "envio"
          ? `${payload.deliveryAddress?.trim()}${payload.deliveryReference ? ` (Ref: ${payload.deliveryReference.trim()})` : ""}${payload.deliveryPhone ? ` · Cel: ${payload.deliveryPhone.trim()}` : ""}`
          : payload.selectedPickupCampus || "Eco-Estación 01 · Biblioteca Central (Pabellón A)";

      const pickupPoint =
        payload.deliveryMode === "envio"
          ? "Despacho Ecológico a Domicilio en Cusco"
          : payload.selectedPickupCampus || "Eco-Estación 01 · Biblioteca Central (Pabellón A)";

      const res = await apiCreateOrder({
        correo: currentUser.correo,
        nombre: currentUser.nombre,
        items: cart.map((it) => ({
          id: it.id,
          name: it.name,
          priceSoles: it.priceSoles,
          qty: it.qty,
        })),
        subtotal,
        pointsUsed: payload.pointsUsed,
        discountSoles,
        shippingCost,
        finalPaid,
        deliveryMode: payload.deliveryMode,
        deliveryDetail,
        pickupPoint,
        paymentMethod: payload.paymentMethod,
        payerName: payload.payerName,
        payerPhone: payload.payerPhone,
      });

      if (res.ok && res.receipt) {
        const remaining =
          typeof res.nuevoSaldo === "number"
            ? res.nuevoSaldo
            : Math.max(0, userPts - payload.pointsUsed);
        const updatedUser: UserProfile = {
          ...currentUser,
          ecoPuntos: remaining,
          ecoPoints: remaining,
        };
        setCurrentUser(updatedUser);
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updatedUser));
        saveUserToMirror(updatedUser);

        setLastOrderReceipt(res.receipt);
        setCart([]);
        setIsCartDrawerOpen(false);
        showToast(
          payload.paymentMethod === "yape"
            ? "¡Pago enviado a verificación!"
            : "¡Pedido reservado para Recojo en Campus!",
          payload.paymentMethod === "yape"
            ? `Orden ${res.receipt.orderId} en espera de verificación Yape · Saldo: ${remaining} Pts.`
            : `Orden ${res.receipt.orderId} confirmada · Saldo: ${remaining} Pts.`
        );
        await refreshData(currentUser.correo);
        return { ok: true, receipt: res.receipt };
      }

      showToast("No se pudo confirmar", res.error || "Intenta nuevamente.", "warning");
      return { ok: false, error: res.error };
    },
    [cart, currentUser, refreshData, showToast, webConfig.shippingCostSoles]
  );

  return (
    <AppContext.Provider
      value={{
        currentUser,
        activeSection,
        setActiveSection,
        atmosphere,
        setAtmosphere,
        toggleAtmosphere,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authTab,
        setAuthTab,
        isProfileModalOpen,
        setIsProfileModalOpen,
        activeDeliveryVoucher,
        setActiveDeliveryVoucher,
        lastOrderReceipt,
        setLastOrderReceipt,
        deliveries,
        orders,
        products,
        stations,
        webConfig,
        globalMetrics,
        backendMode,
        toasts,
        showToast,
        dismissToast,
        login,
        register,
        logout,
        registerPaperDelivery,
        validateDeliveryTicket,
        submitOrder,
        refreshData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside <AppProvider>");
  }
  return ctx;
}
