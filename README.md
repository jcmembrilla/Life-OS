# Life OS — Tablero de Ruta

MVP de una aplicación web personal para organizar un cambio de vida (mudanza / viaje a largo plazo), conectando la situación actual con metas futuras.

La app funciona como un tablero visual (dark mode, mobile-first) para tener claridad sobre **qué hacer ahora**, cómo van las finanzas y qué rumbo tomar.

## Funcionalidades

### 1. Norte (Dashboard)
- Banner de **visión/motivación** editable (propósito, frases clave, dilema).
- Bloque destacado con **imagen de destino aleatoria + frase motivadora aleatoria**.
- KPIs rápidos: avance de la casa, trámites completados, ahorro vs. meta, próxima fecha clave.
- **Próximos pasos**: vista resumida con acciones prioritarias de cada módulo.

### 2. La Base (Casa y alquiler)
- Lista de arreglos/tareas para dejar la casa lista para alquilar.
- Estado por tarea (`Pendiente`, `En progreso`, `Terminado`), presupuesto estimado, gasto real y notas.
- Resumen de presupuesto vs. gasto real y fecha objetivo de entrega.
- Campo de **sueldo mensual (referencia)** (por ahora separado de Finanzas).

### 3. Finanzas y Runway
- **Meta de ahorro** (ahorro actual vs. meta) con barra de progreso.
- **Progreso de dinero estable** (nueva barra):
  - Objetivo mensual estable editable.
  - Fuentes estables editables (ej. alquiler, trabajo/dev, otra actividad mensual).
  - Estado automático: te faltan / objetivo logrado / estás por encima.
- **Costo de vida mensual (gastos)** con desglose editable (alquiler, alimentos, transporte, etc.).
- Comparación: ingreso estable generado vs. costo de vida.
- **Ingresos extra** (registro):
  - Alta, edición y eliminación.
  - Origen, monto, fecha y nota.
  - Botón para **aplicar al ahorro actual** (mantiene registro y evita duplicados).
- Bloque reflexivo editable sobre el significado del dinero.

### 4. Trámites y Fechas
- Gestor de trámites/documentación.
- Estado, fecha límite/turno, costo estimado y requisitos/links.
- Indicadores de vencimiento/próximos.

### 5. Radar Laboral y Habilidades
- **Mis herramientas de trabajo** (habilidades) con modalidad y nivel.
- **Capacitaciones** (por hacer / en curso / completada).
- **Oportunidades e investigación** (plataformas, ideas, contactos, postulaciones).

### 6. Destinos y Lugares
- Tarjetas visuales de destinos (imagen por URL o color de portada).
- Tipo (viajar / posible base), mejor época, presupuesto estimado y notas.
- **Frases motivadoras** (lista editable + rotación visual) que también se muestran en el Dashboard.

### Extras de UX
- **Captura rápida (+)** para agregar ítems desde cualquier sección.
- Persistencia local en `localStorage` (sin backend).
- Datos iniciales de ejemplo (mock data) para arrancar con la app usable.

## Stack

- [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [lucide-react](https://lucide.dev/) (iconos)
- [pnpm](https://pnpm.io/) (gestor de paquetes)

## Estructura del proyecto

```text
src/
  components/
    career/        # Radar laboral, herramientas y capacitaciones
    dashboard/     # Norte (visión, KPIs, próximos pasos)
    destinations/  # Destinos, fotos y frases motivadoras
    finances/      # Finanzas, ahorro, ingreso estable y costos
    house/         # Proyecto casa/alquiler
    layout/        # Sidebar, bottom nav, layout y captura rápida
    procedures/    # Trámites y fechas
    ui/            # Componentes UI reutilizables
  data/            # Mock data y navegación
  hooks/           # Hooks (localStorage)
  types/           # Tipos TypeScript
  utils/           # Utilidades (IDs, formato)
```

## Requisitos

- Node.js 18+ (recomendado 20+)
- pnpm

## Instalación y ejecución

```bash
pnpm install
pnpm dev
```

## Build

```bash
pnpm build
pnpm preview
```

## Persistencia de datos

- Los datos se guardan en `localStorage` del navegador.
- Clave principal: `life-os-tablero-v1`.
- La app incluye una capa de merge para compatibilidad con estados guardados anteriores cuando se agregan campos nuevos.

## Estado del proyecto

Este repositorio es un **MVP personal** en evolución. La prioridad actual es claridad visual, utilidad práctica y rapidez para registrar/actualizar información del plan de vida.
