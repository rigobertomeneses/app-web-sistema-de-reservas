# Diseño · Turnia

Bocetos aprobados antes de implementar (2026-12-13). Las pantallas finales están en [`../screenshots/`](../screenshots/).

| Boceto | Pantallas |
|---|---|
| [sketch-1](sketch-1-sign-in-home-book.png) | Ingreso · Inicio · Reserva |
| [sketch-2](sketch-2-confirm-bookings-cancel-profile.png) | Confirmación · Mis reservas · Cancelación · Perfil |
| [sketch-3](sketch-3-splash-header-calendar.png) | Splash · Inicio con cabecera de fondo · Calendario «Más fechas» |
| [brand-icon-splash](brand-icon-splash.png) | Logo · ícono adaptable · splash nativo · splash animado |
| [sketch-4](sketch-4-tabs-dark-notifications.png) | Cinco tabs con «Reservar» al centro · Avisos · Notificaciones · modo oscuro |

## Identidad

| | |
|---|---|
| Color principal | Verde petróleo `#0F5C4D` |
| Fondo | Arena `#F6F3EE` |
| Acento | Damasco `#F2A65A` |
| Texto | `#1C2421` |
| Tipografía | Plus Jakarta Sans (400 a 800) |
| Íconos | Feather (`@expo/vector-icons`) |
| Forma | Tarjetas blancas con radio 18, botones de 54 de alto, chips de fecha y horario |
| Modo oscuro | Fondo `#0E1513`, superficies `#17201D`, principal `#5CC9A7`; mismas claves que la paleta clara |
| Botón central | Círculo de 70 con degradado y aro damasco, elevado sobre la barra de tabs |

![Logo, ícono y splash](brand-icon-splash.png)

## Logo, ícono y splash

Una sola marca: un calendario con un check damasco sobre una baldosa blanca. La usan el ícono, los dos splash y la
pantalla de ingreso, así que el paso de una pantalla a otra no cambia de imagen.

| Pieza | Archivo | Dónde se configura |
|---|---|---|
| Logo (baldosa con sombra) | `assets/logo.png` | Splash animado e ingreso (`AuthShell`) |
| Splash nativo | `assets/splash-icon.png` sobre `#0F5C4D` | Plugin `expo-splash-screen` en `app.json` (`imageWidth` 140) |
| Ícono | `assets/icon.png` | `app.json` › `icon` |
| Ícono adaptable de Android | `android-icon-{foreground,background,monochrome}.png` | `app.json` › `android.adaptiveIcon` (el monocromo es el de los íconos temáticos de Android 13) |
| Favicon web | `assets/favicon.png` | `app.json` › `web.favicon` |

Los genera [`brand.py`](brand.py) (`python docs/design/brand.py`, con Pillow): cambiar un color o una proporción ahí y
volver a correrlo actualiza todas las piezas y esta lámina.

**Dos splash, una secuencia.** El nativo lo dibuja el sistema antes de que cargue JavaScript (Android 12+ usa la
SplashScreen API: fondo y logo centrado). `SplashScreen.preventAutoHideAsync()` lo mantiene hasta que el layout raíz se
monta; ahí lo reemplaza `AnimatedSplash`, que pone el logo en el mismo lugar y del mismo tamaño (140 pt), suma el
degradado, el nombre y el lema, espera a que la sesión se restaure y las fuentes carguen, y se desvanece. En Expo Go se
ve el splash de Expo Go en lugar del nativo: el nativo aparece en un development build (`npx expo run:android`).

Es distinta a la del panel del negocio ([saas-multitenant-starter](https://github.com/rigobertomeneses/saas-multitenant-starter),
«Turnia Negocios»: tinta y cobalto, Manrope).

## Referencias del rubro

Se tomó el patrón, no la marca:

- [Booksy](https://booksy.com/): elegir profesional con avatares y una opción «cualquiera».
- [Fresha](https://www.fresha.com/): fecha en chips por día y horario en grilla, con resumen y precio fijos abajo.
- [Treatwell](https://www.treatwell.com/): pantalla de confirmación que repite lo elegido y la política de cancelación.
- [Material Design 3, bottom sheets](https://m3.material.io/components/bottom-sheets/overview): confirmar una acción
  destructiva en una hoja inferior.
- [Material Design 3, navigation bar](https://m3.material.io/components/navigation-bar/overview) y
  [dark theme](https://m3.material.io/styles/color/dark-theme): cinco destinos como máximo, insignia de no leídos, y
  superficies oscuras con el color principal aclarado en lugar de negro puro.
- [Apple, Managing notifications](https://developer.apple.com/design/human-interface-guidelines/managing-notifications):
  pedir el permiso de push en contexto, cuando el usuario lo activa, y dejar elegir qué avisos recibir.

## Cómo se generan

Cada boceto es un HTML local (`*.html`) capturado a PNG con Chrome sin ventana. Se mantienen en el repositorio para
poder cambiarlos y volver a capturarlos.
