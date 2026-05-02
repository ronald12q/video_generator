# 🎬 Video Generator Bot

> Un bot para crear videos automatizados con texto a voz y animaciones profesionales ✨

## 📋 Descripción

Este proyecto genera videos automáticamente usando:
- **Azure Speech Services** 🗣️ para convertir texto a voz de alta calidad
- **Remotion** 🎥 para renderizar videos con animaciones en React

## 🗂️ Estructura del Proyecto

```
crear_videos/
├── tts-azure1/              # 🎙️ Generador de texto a voz
│   ├── tts.js               # Script principal de TTS
│   ├── .env.example         # Plantilla de variables de entorno
│   ├── audios/              # 📁 Audios generados
│   └── script.txt           # Texto de ejemplo para convertir
│
├── video-remotion/          # 🎞️ Generador de videos con Remotion
│   ├── src/
│   │   └── index.jsx        # Componente principal del video
│   └── public/
│       └── generated/       # Archivos multimedia generados
│
└── outputs/                 # 📦 Videos finales exportados
```

## 🚀 Inicio Rápido

### 1️⃣ Configuración del TTS (Azure Speech)

```bash
cd tts-azure1
cp .env.example .env
# Edita .env y agrega tu clave de Azure Speech
```

**Variables necesarias en `.env`:**
```env
AZURE_SPEECH_REGION=westus3
AZURE_SPEECH_KEY=tu-clave-aqui
AZURE_SPEECH_VOICE=en-GB-OllieMultilingualNeural  # Opcional
```

### 2️⃣ Generar Audio

```bash
cd tts-azure1
node tts.js                          # Usa script.txt por defecto
node tts.js "Hola mundo"             # Convierte texto directo
node tts.js ruta/a/archivo.txt       # Convierte archivo .txt
```

### 3️⃣ Generar Video

```bash
cd video-remotion
npm install
npm run render                       # Renderiza el video
npm run preview                      # Preview en el navegador
```

## 🎯 Características

| Característica | Descripción |
|----------------|-------------|
| 🎙️ **Text-to-Speech** | Convierte texto a audio con voces neurales de Azure |
| 🎥 **Renderizado de Video** | Videos con animaciones profesionales |
| 🌍 **Voces Multilingües** | Soporte para múltiples idiomas y acentos |
| ⚡ **Automatización** | Genera videos desde scripts de texto |

## 🛠️ Tecnologías

- **Azure Cognitive Services** - Speech to Text API 🗣️
- **Remotion** - Videos generados con React 🎬
- **Node.js** - Backend y scripts ⚙️

## ⚠️ Notas Importantes

- 🔒 **Nunca subas tu `.env`** - Contiene claves privadas
- 📁 Los archivos en `audios/` y `outputs/` están ignorados por git
- ⏱️ La generación de audio puede tomar unos segundos dependiendo del texto

## 📝 Ejemplo de Uso

```bash
# 1. Escribe tu guion
echo "Hello world, this is a test." > tts-azure1/script.txt

# 2. Genera el audio
cd tts-azure1 && node tts.js

# 3. Renderiza el video
cd ../video-remotion && npm run render
```

## 🤝 Contribuir

1. Haz un fork del proyecto
2. Crea una rama (`git checkout -b feature/nueva-funcion`)
3. Commit tus cambios (`git commit -m 'Agrega nueva funcion'`)
4. Push a la rama (`git push origin feature/nueva-funcion`)
5. Abre un Pull Request

## 📜 Licencia

MIT License - Libre para usar y modificar 🎉

---

Hecho con ❤️ y muchas ☕ de café