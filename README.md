# Daily Groove 🎵
App React Native (Expo) que recomienda un artista, un álbum y un fragmento de audio diferente cada día usando la API de Spotify.

---

## Requisitos previos
- [Node.js](https://nodejs.org) 18 o superior
- [Expo CLI](https://docs.expo.dev/get-started/installation/): `npm install -g expo-cli`
- App **Expo Go** en tu móvil ([iOS](https://apps.apple.com/app/expo-go/id982107779) / [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))

---

## Configurar Spotify Developer

1. Ve a [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard)
2. Haz clic en **Create App**
3. Rellena el nombre y descripción (lo que quieras)
4. En **Redirect URIs** añade: `http://localhost`
5. Guarda y copia tu **Client ID** y **Client Secret**

---

## Instalación

```bash
# 1. Entra en la carpeta del proyecto
cd daily-groove

# 2. Instala dependencias
npm install

# 3. Descarga la fuente DM Serif Display y colócala en /assets/
# Descarga desde: https://fonts.google.com/specimen/DM+Serif+Display
# Guarda el archivo como: assets/DMSerifDisplay-Regular.ttf

# 4. Arranca la app
npx expo start
```

Escanea el QR con la app **Expo Go** desde tu móvil.

---

## Estructura del proyecto

```
daily-groove/
├── App.js                        # Entrada principal, carga fuentes
├── app.json                      # Configuración Expo
├── src/
│   ├── screens/
│   │   ├── SetupScreen.js        # Pantalla de credenciales
│   │   └── HomeScreen.js         # Pantalla principal de descubrimiento
│   ├── components/
│   │   └── PlayerBar.js          # Reproductor de fragmento de audio
│   ├── hooks/
│   │   └── useSpotifyPlayer.js   # Hook para audio con expo-av
│   └── utils/
│       ├── spotify.js            # Lógica API Spotify + seed diario
│       └── theme.js              # Colores y fuentes
└── assets/
    └── DMSerifDisplay-Regular.ttf  # Fuente (descarga manual, ver arriba)
```

---

## Cómo funciona

- Usa **Client Credentials** de Spotify (sin login de usuario)
- La selección del artista es **determinista por fecha**: el mismo día siempre muestra el mismo artista
- El botón "Nuevo descubrimiento" añade un offset a la semilla para explorar más
- El fragmento de audio de 30 segundos lo sirve directamente la API de Spotify (`preview_url`)
- Si una canción no tiene preview disponible (restricción de Spotify en algunos mercados), se indica en la UI

---

## Compilar para producción

```bash
# Instala EAS CLI
npm install -g eas-cli

# Configura EAS en tu cuenta Expo
eas login
eas build:configure

# Build para Android
eas build --platform android

# Build para iOS (requiere cuenta Apple Developer)
eas build --platform ios
```

---

## Notas

- Los previews de 30 segundos están disponibles en la mayoría de países, pero Spotify puede limitar algunos mercados
- El flujo Client Credentials no requiere que el usuario tenga cuenta Spotify
- Para publicar en las tiendas necesitas cambiar el `bundleIdentifier` (iOS) y `package` (Android) en `app.json`
