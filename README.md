# Games · v1.0

Arcade de minijuegos para móvil en vertical, más **El Impostor** (juego de reunión para pasar un solo móvil). Web estática (HTML + JS + CSS, sin backend ni dependencias), instalable como app (PWA) y con funcionamiento sin conexión.

## Juegos

| Juego | Cómo se juega |
|---|---|
| 🕵️ **El Impostor** | Uno de los jugadores no conoce la palabra secreta. Se pasa el móvil, cada uno ve su carta en secreto, se dan pistas por turnos y se vota. Varios impostores, categorías, +4.500 palabras sin repetir, palabras propias. |
| 🚀 **Nave** | Shooter vertical con disparo automático, power-ups, bombas (doble toque), 7 zonas con jefe y partida guardada con «Continuar». |
| 🏹 **Tiro con arco** | Estilo Hyper Sports: fija el viento, mantén pulsado para el ángulo y suelta con la mira bien de lado. |
| 🔫 **Tiro al blanco** | Dispara por un hueco que se estrecha hasta 8 tamaños. |
| 🎯 **Diana** | Dos toques (horizontal y vertical) sobre una diana que se hace pequeña. |
| 🏗️ **Torre** | Apila bloques con precisión. |
| 🐍 Snake · 🔢 2048 · 🃏 Memory · 🧱 Tetris · 💣 Buscaminas | Los clásicos, controlados con el dedo. |

Los récords y los ajustes se guardan en el navegador (`localStorage`).

## Ejecutar

```
docker compose up -d
```

Sirve `site/` con nginx en `http://127.0.0.1:8115`. También vale cualquier servidor de ficheros estáticos sobre `site/`.

## Estructura

```
site/            la web (index.html, style.css, common.js, g/<juego>.html + .js)
site/sw.js       service worker (red primero, caché como respaldo)
site/manifest.webmanifest, site/icons/   instalación como app
default.conf     configuración de nginx del contenedor
```

Versión **1.0**.
