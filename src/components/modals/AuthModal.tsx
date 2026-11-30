"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ChevronDown,
  Eye,
  EyeOff,
  KeyRound,
  Leaf,
  Loader2,
  LogIn,
  Mail,
  Sparkles,
  User,
  UserPlus,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { cn, validateCampusEmail, validateFullName } from "@/lib/utils";

interface DemoAccount {
  email: string;
  name: string;
  role: string;
  points: number;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    email: "heydi@continental.edu.pe",
    name: "Heydi Ferrel",
    role: "Estudiante",
    points: 180,
  },
  {
    email: "cquille@continental.edu.pe",
    name: "Ing. Cyntia Quille",
    role: "Docente",
    points: 450,
  },
  {
    email: "yherrera@continental.edu.pe",
    name: "Yasir Herrera",
    role: "Estudiante",
    points: 90,
  },
  {
    email: "gcurasi@continental.edu.pe",
    name: "Gerson Curasi",
    role: "Admin",
    points: 870,
  },
];

export function AuthModal() {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    authTab,
    setAuthTab,
    login,
    register,
    atmosphere,
  } = useApp();

  const isPrisma = atmosphere === "prisma";

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [demoLoadingEmail, setDemoLoadingEmail] = useState<string | null>(null);
  const [isDemoOpen, setIsDemoOpen] = useState(true);

  useEffect(() => {
    if (!isAuthModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsAuthModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAuthModalOpen, setIsAuthModalOpen]);

  const switchTab = (next: "login" | "registro") => {
    setAuthTab(next);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim().toLowerCase();
    const cleanPin = pin.trim();
    const cleanNombre = nombre.trim();

    if (authTab === "registro" && !validateFullName(cleanNombre)) {
      setError(
        "El nombre completo debe tener entre 2 y 60 caracteres usando solo letras y espacios."
      );
      return;
    }

    const emailStructureOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);
    if (!emailStructureOk || !validateCampusEmail(cleanEmail)) {
      setError(
        "Ingresa un correo válido terminado en @continental.edu.pe o @gmail.com."
      );
      return;
    }

    if (cleanPin.length < 4) {
      setError("La contraseña o PIN debe tener al menos 4 caracteres.");
      return;
    }

    setSubmitting(true);
    try {
      const res =
        authTab === "login"
          ? await login(cleanEmail, cleanPin)
          : await register(cleanNombre, cleanEmail, cleanPin);

      if (!res.ok) {
        setError(
          res.error ||
            (authTab === "login"
              ? "Correo o PIN incorrecto."
              : "No se pudo completar el registro.")
        );
      } else {
        setNombre("");
        setEmail("");
        setPin("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemo = async (account: DemoAccount) => {
    setError(null);
    setAuthTab("login");
    setEmail(account.email);
    setPin("1234");
    setDemoLoadingEmail(account.email);
    try {
      const res = await login(account.email, "1234");
      if (!res.ok) {
        setError(res.error || "No se pudo iniciar la sesión demo.");
      }
    } finally {
      setDemoLoadingEmail(null);
    }
  };

  return (
    <AnimatePresence>
      {isAuthModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsAuthModalOpen(false)}
            className={cn(
              "fixed inset-0 backdrop-blur-md",
              isPrisma ? "bg-black/75" : "bg-[#0f2419]/45"
            )}
          />

          {/* Modal Surface (Apple Liquid Glass) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className={cn(
              "apple-liquid-glass relative z-10 max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[32px] p-5 sm:p-6",
              isPrisma
                ? "!bg-[#091410]/84 text-emerald-50"
                : "!bg-white/82 text-[#0f2419]"
            )}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border",
                    isPrisma
                      ? "border-emerald-400/30 bg-emerald-400/15 text-emerald-300"
                      : "border-emerald-700/15 bg-emerald-500/12 text-emerald-700"
                  )}
                >
                  <Leaf className="h-5 w-5" />
                </div>
                <div>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                      isPrisma
                        ? "bg-emerald-400/15 text-emerald-300"
                        : "bg-emerald-500/12 text-emerald-800"
                    )}
                  >
                    <Sparkles className="h-3 w-3" />
                    Cuenta Circular UC Cusco
                  </span>
                  <h2
                    id="auth-modal-title"
                    className="mt-1 text-lg font-extrabold tracking-tight"
                  >
                    {authTab === "login"
                      ? "Bienvenido de vuelta"
                      : "Únete y recibe +50 Eco-Puntos"}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsAuthModalOpen(false)}
                aria-label="Cerrar ventana de acceso"
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer",
                  isPrisma
                    ? "border-emerald-400/20 bg-white/5 text-emerald-200 hover:bg-white/10"
                    : "border-emerald-950/10 bg-emerald-950/5 text-[#456051] hover:bg-emerald-950/10 hover:text-[#0f2419]"
                )}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tabs */}
            <div
              className={cn(
                "mt-5 grid grid-cols-2 gap-1 rounded-2xl border p-1",
                isPrisma
                  ? "border-emerald-400/20 bg-black/35"
                  : "border-emerald-950/10 bg-emerald-950/5"
              )}
            >
              {(
                [
                  { id: "login", label: "Iniciar Sesión", icon: LogIn },
                  { id: "registro", label: "Registrarse (+50 Pts)", icon: UserPlus },
                ] as const
              ).map((tab) => {
                const active = authTab === tab.id;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => switchTab(tab.id)}
                    className={cn(
                      "relative flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors cursor-pointer",
                      active
                        ? isPrisma
                          ? "text-[#04140d]"
                          : "text-white"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="authTabPill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className={cn(
                          "absolute inset-0 rounded-xl shadow",
                          isPrisma
                            ? "bg-gradient-to-r from-emerald-400 to-teal-300"
                            : "bg-gradient-to-r from-[#0f2419] to-[#0f5132]"
                        )}
                      />
                    )}
                    <Icon className="relative z-10 h-3.5 w-3.5" />
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5" noValidate>
              <AnimatePresence initial={false}>
                {authTab === "registro" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <label className="mb-1.5 block text-xs font-semibold text-[var(--text-muted)]">
                      Nombre completo (solo letras)
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                      <input
                        type="text"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        placeholder="Ej. Valeria Quispe Mendoza"
                        autoComplete="name"
                        className={cn(
                          "w-full rounded-2xl border py-2.5 pl-10 pr-3.5 text-sm outline-none transition-all",
                          isPrisma
                            ? "border-emerald-400/20 bg-black/40 text-emerald-50 placeholder:text-emerald-200/35 focus:border-emerald-400"
                            : "border-emerald-950/15 bg-white text-[#0f2419] placeholder:text-[#456051]/55 focus:border-emerald-600"
                        )}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-muted)]">
                  Correo institucional o personal
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="codigo@continental.edu.pe o @gmail.com"
                    autoComplete="email"
                    className={cn(
                      "w-full rounded-2xl border py-2.5 pl-10 pr-3.5 text-sm outline-none transition-all",
                      isPrisma
                        ? "border-emerald-400/20 bg-black/40 text-emerald-50 placeholder:text-emerald-200/35 focus:border-emerald-400"
                        : "border-emerald-950/15 bg-white text-[#0f2419] placeholder:text-[#456051]/55 focus:border-emerald-600"
                    )}
                  />
                </div>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  Permitidos: <span className="font-semibold">@continental.edu.pe</span> o{" "}
                  <span className="font-semibold">@gmail.com</span>
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-muted)]">
                  PIN o contraseña (mín. 4 caracteres)
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    type={showPin ? "text" : "password"}
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="••••"
                    autoComplete={
                      authTab === "login" ? "current-password" : "new-password"
                    }
                    className={cn(
                      "w-full rounded-2xl border py-2.5 pl-10 pr-10 text-sm outline-none transition-all",
                      isPrisma
                        ? "border-emerald-400/20 bg-black/40 text-emerald-50 placeholder:text-emerald-200/35 focus:border-emerald-400"
                        : "border-emerald-950/15 bg-white text-[#0f2419] placeholder:text-[#456051]/55 focus:border-emerald-600"
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin((v) => !v)}
                    aria-label={showPin ? "Ocultar PIN" : "Mostrar PIN"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    {showPin ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className={cn(
                    "flex items-start gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-medium",
                    isPrisma
                      ? "border-rose-400/30 bg-rose-500/15 text-rose-200"
                      : "border-rose-500/30 bg-rose-50 text-rose-800"
                  )}
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className={cn(
                  "flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold transition-all disabled:opacity-60 cursor-pointer",
                  isPrisma
                    ? "bg-gradient-to-r from-emerald-400 via-emerald-300 to-teal-300 text-[#04140d] shadow-lg shadow-emerald-500/20 hover:brightness-105"
                    : "bg-gradient-to-r from-[#0f2419] via-[#123d28] to-[#0f5132] text-white shadow-lg shadow-emerald-950/20 hover:brightness-110"
                )}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Validando cuenta...</span>
                  </>
                ) : authTab === "login" ? (
                  <>
                    <LogIn className="h-4 w-4" />
                    <span>Ingresar a mi cuenta</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" />
                    <span>Crear cuenta y ganar +50 Pts</span>
                  </>
                )}
              </button>
            </form>

            {/* Quick Demo Access (Sustentación) */}
            <div
              className={cn(
                "mt-5 rounded-2xl border p-3",
                isPrisma
                  ? "border-emerald-400/20 bg-emerald-400/5"
                  : "border-emerald-950/10 bg-emerald-500/5"
              )}
            >
              <button
                type="button"
                onClick={() => setIsDemoOpen((v) => !v)}
                className="flex w-full items-center justify-between text-left cursor-pointer"
              >
                <div>
                  <p className="text-xs font-bold text-[var(--text-primary)]">
                    Acceso Rápido Demo (Sustentación)
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    1 clic para probar perfiles UC Cusco · PIN:{" "}
                    <span className="font-mono font-bold">1234</span>
                  </p>
                </div>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 text-[var(--text-muted)] transition-transform duration-200",
                    isDemoOpen && "rotate-180"
                  )}
                />
              </button>

              <AnimatePresence initial={false}>
                {isDemoOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {DEMO_ACCOUNTS.map((acc) => {
                        const loading = demoLoadingEmail === acc.email;
                        return (
                          <button
                            key={acc.email}
                            type="button"
                            disabled={Boolean(demoLoadingEmail)}
                            onClick={() => handleQuickDemo(acc)}
                            className={cn(
                              "flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-left transition-all cursor-pointer disabled:opacity-60",
                              isPrisma
                                ? "border-emerald-400/20 bg-black/35 hover:border-emerald-400/50 hover:bg-emerald-400/10"
                                : "border-emerald-950/10 bg-white/85 hover:border-emerald-600/40 hover:bg-white"
                            )}
                          >
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-[var(--text-primary)]">
                                {acc.name}
                              </p>
                              <p className="truncate text-[10px] text-[var(--text-muted)]">
                                {acc.role} · {acc.points} Pts
                              </p>
                            </div>
                            {loading ? (
                              <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-emerald-500" />
                            ) : (
                              <span
                                className={cn(
                                  "shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold",
                                  isPrisma
                                    ? "bg-emerald-400/15 text-emerald-300"
                                    : "bg-emerald-500/15 text-emerald-800"
                                )}
                              >
                                Entrar
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
