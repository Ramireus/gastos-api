# Manual de Usuario — Control de Gastos App
## Sprint 4 — Versión 4.0

---

## ¿Qué es esta app?

Control de Gastos es una aplicación Android que te permite registrar, categorizar y controlar tus gastos personales. Funciona **sin internet** guardando datos en tu dispositivo, y se sincroniza automáticamente con la nube cuando tienes conexión.

---

## Requisitos mínimos

- Android 8.0 (API 26) o superior
- 50 MB de almacenamiento libre
- Conexión a internet (opcional — funciona offline)

---

## Instalación del APK

1. Descarga el archivo `ControlGastosApp-v4.apk` desde el repositorio
2. En tu Android, ve a **Ajustes → Seguridad → Instalar apps desconocidas**
3. Activa el permiso para tu explorador de archivos
4. Abre el APK descargado y toca **Instalar**
5. Toca **Abrir** al finalizar

---

## Pantallas de la app

### 1. Inicio (Dashboard)

Al abrir la app verás:

- **Tarjeta de resumen** — muestra el total gastado del mes y una barra de progreso que cambia de color:
  - 🟢 Verde — menos del 60% del presupuesto
  - 🟡 Amarillo — entre 60% y 79%
  - 🔴 Rojo — 80% o más

- **Tarjetas por categoría** — Comida, Transporte y Ocio con su barra individual

- **Lista de transacciones** — todos tus gastos del más reciente al más antiguo

- **Botón "Nuevo gasto"** — para agregar un gasto

### 2. Cómo agregar un gasto

1. Toca el botón morado **"+ Nuevo gasto"** en la parte inferior
2. Escribe la **descripción** del gasto (ej: Almuerzo)
3. Escribe el **valor en pesos COP** (ej: 15000)
4. Selecciona la **categoría** del menú desplegable:
   - 🍔 Comida
   - 🚌 Transporte
   - 🎮 Ocio
   - 🏥 Salud
   - 📦 Otros
5. Toca **Agregar**

El gasto aparece inmediatamente en la lista aunque no haya internet.

### 3. Gráficas

Muestra todas las categorías con:
- Monto gastado vs presupuesto
- Barra de progreso con color según nivel
- Porcentaje del presupuesto usado

### 4. Alertas

Historial de todas las notificaciones de exceso de presupuesto que has recibido. Cada alerta muestra qué categoría superó el umbral y cuándo.

### 5. Configuración

- **Umbral de alerta** — desliza para cambiar cuándo recibirás notificaciones (50% a 95%). Por defecto es 80%.
- **Notificaciones por categoría** — activa o desactiva alertas para Comida, Transporte u Ocio.

---

## Notificaciones push

Cuando un gasto hace que superes el umbral configurado (por defecto 80%) en una categoría, recibirás:

1. Una notificación push en tu dispositivo (aparece en la barra de notificaciones)
2. La alerta queda guardada en la pestaña **Alertas**

Toca la notificación para abrir la app directamente.

---

## Funcionamiento sin internet

La app guarda todos tus gastos localmente en tu dispositivo. Cuando vuelvas a tener conexión, los datos se sincronizan automáticamente con:

- La base de datos en la nube (MongoDB)
- Firebase (respaldo adicional)

No perderás ningún dato aunque estés sin internet.

---

## Preguntas frecuentes

**¿Puedo cambiar el presupuesto por categoría?**
Los presupuestos predefinidos son: Comida $500.000, Transporte $200.000, Ocio $300.000, Salud $150.000, Otros $250.000. En futuras versiones podrás editarlos desde la app.

**¿Mis datos son seguros?**
Sí. Los datos se guardan localmente en tu dispositivo con SQLite y se respaldan en Firebase con cifrado en tránsito.

**¿La app consume muchos datos?**
No. Solo sincroniza cuando agregas o eliminas un gasto. El consumo es mínimo.

**¿Puedo usar la app en varios dispositivos?**
Los datos en Firebase están disponibles desde cualquier dispositivo donde instales la app con la misma configuración.
