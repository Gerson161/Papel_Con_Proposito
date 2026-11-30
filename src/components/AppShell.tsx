"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/context/AppContext";
import { IntroAnimation } from "@/components/motion/IntroAnimation";
import { ClickSpark } from "@/components/motion/ClickSpark";
import { ScrollReactiveBackground } from "@/components/three/ScrollReactiveBackground";
import { FloatingNavbar } from "@/components/layout/FloatingNavbar";
import { InicioSection } from "@/components/sections/InicioSection";
import { ProductosSection } from "@/components/sections/ProductosSection";
import { EntregaSection } from "@/components/sections/EntregaSection";
import { CartDrawer } from "@/components/modals/CartDrawer";
import { AuthModal } from "@/components/modals/AuthModal";
import { ProfileModal } from "@/components/modals/ProfileModal";
import { DeliveryVoucherModal } from "@/components/modals/DeliveryVoucherModal";
import { ToastBanner } from "@/components/ui/ToastBanner";

export function AppShell() {
  const { activeSection, atmosphere } = useApp();
  const [showIntro, setShowIntro] = useState(true);

  return (
    <ClickSpark>
      {showIntro && <IntroAnimation onComplete={() => setShowIntro(false)} />}

      {/* Fondo 3D Three.js + GLSL Aurora/Prisma reactivo al scroll */}
      <ScrollReactiveBackground atmosphere={atmosphere} />

      <div className="relative z-10 min-h-screen flex flex-col">
        <FloatingNavbar />

        <main className="flex-1 w-full pb-28 md:pb-16">
          <AnimatePresence mode="wait">
            {activeSection === "inicio" && (
              <motion.div
                key="section-inicio"
                initial={{ y: 12 }}
                animate={{ y: 0 }}
                exit={{ y: -8 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <InicioSection />
              </motion.div>
            )}

            {activeSection === "productos" && (
              <motion.div
                key="section-productos"
                initial={{ y: 12 }}
                animate={{ y: 0 }}
                exit={{ y: -8 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProductosSection />
              </motion.div>
            )}

            {activeSection === "entrega" && (
              <motion.div
                key="section-entrega"
                initial={{ y: 12 }}
                animate={{ y: 0 }}
                exit={{ y: -8 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <EntregaSection />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Modales, Carrito y Notificaciones Dynamic Island */}
        <CartDrawer />
        <AuthModal />
        <ProfileModal />
        <DeliveryVoucherModal />
        <ToastBanner />
      </div>
    </ClickSpark>
  );
}
