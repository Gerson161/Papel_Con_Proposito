# Papel con Propósito — Plataforma Circular 3D (UC Cusco)

Versión final modular construida con **Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS + Three.js (`@react-three/fiber`, `@react-three/drei`) + GSAP (`ScrollTrigger`) + Framer Motion**, integrando patrones de **Animaster Lib**, **Skiper UI**, **Vengeance UI** y **React Bits**.

## Características principales

1. **Animación de inicio editorial (`IntroAnimation`)**: cortina desplegable de papel botánico con contador `00% → 100%` en GSAP y revelación tipográfica.
2. **Fondo WebGL/Three.js reactivo al scroll (`ScrollReactiveBackground`)**: shaders GLSL (Aurora/Prisma), hojas 3D translúcidas y esporas botánicas que responden al desplazamiento vertical (`scrollY`), velocidad del scroll, movimiento del cursor y modo atmosférico (`Solar` / `Prisma 3D`).
3. **3 Apartados principales**:
   - **Inicio**: Hero 3D con artefacto prismático-botánico interactivo (`Hero3DArtifact`), anillo orbital (`CircularText`), Bento de métricas globales + Laboratorio interactivo de germinación (`Muña Andina`, `Manzanilla del Valle`, `Huacatay Cusqueño`), y **Carrusel Cilíndrico 3D** (`Carousel3DCylinder`) con reflejo especular y control cápsula frosted-glass.
   - **Productos (con Confirmación de Pago integrada)**: catálogo con filtros, tarjetas 3D (`TiltedCard` + Spotlight), detalles de especificaciones y panel completo `#checkout-panel` (carrito, recojo en campus o envío a domicilio `+S/ 3.00`, deslizador de Eco-Puntos a `100 Pts = S/ 0.50` con tope del `50%`, método de pago y comprobante `PED-XXXXX`).
   - **Entrega de Papel**: calculadora (`200 hojas = 1 kg = 100 Eco-Puntos`, `12 L agua/kg`), mapa dual (**Google Maps Satelital UC Cusco** + **Croquis Interactivo de 4 Eco-Estaciones**), generación de **Pase Digital con código QR SVG** (`TICKET-XXXXXX` / `UC-XXXXX`) e historial con validador de recepción.
4. **Backend Node.js (`/api/*`) + Puente Google Sheets**:
   - Funciona de inmediato con cuentas de demostración (`@continental.edu.pe` / `@gmail.com`, PIN `1234`) y registro de nuevos usuarios (`+50 Eco-Puntos` de bienvenida).
   - Al configurar `APPS_SCRIPT_URL` en Vercel, todas las operaciones se sincronizan automáticamente vía servidor con tu Google Sheets (`google-apps-script/Codigo.gs`) sin errores CORS.

## Despliegue gratuito en GitHub + Vercel

1. Sube esta carpeta a un repositorio en tu cuenta de **GitHub**.
2. En **Vercel**, haz clic en **Add New → Project**, selecciona tu repositorio de GitHub y pulsa **Deploy**.
3. *(Opcional para conectar con Google Sheets real)*: en **Settings → Environment Variables** de tu proyecto en Vercel, agrega:
   - `APPS_SCRIPT_URL` = URL `/exec` de tu implementación web de `google-apps-script/Codigo.gs`.
4. Haz **Redeploy** y listo.
