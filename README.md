# 🎬 Video Generator Bot

> A bot to create automated videos with text-to-speech and professional animations ✨

## 📋 Description

This project generates videos automatically using:
- **Azure Speech Services** 🗣️ to convert text to high-quality voice
- **Remotion** 🎥 to render videos with React animations

## 🗂️ Project Structure

```
crear_videos/
├── tts-azure1/              # 🎙️ Text-to-Speech generator
│   ├── tts.js               # Main TTS script
│   ├── .env.example         # Environment variables template
│   ├── audios/              # 📁 Generated audio files
│   └── script.txt           # Sample text to convert
│
├── video-remotion/          # 🎞️ Remotion video generator
│   ├── src/
│   │   └── index.jsx        # Main video component
│   └── public/
│       └── generated/       # Generated media files
│
└── outputs/                 # 📦 Exported final videos
```

## 🚀 Quick Start

### 1️⃣ TTS Configuration (Azure Speech)

```bash
cd tts-azure1
cp .env.example .env
# Edit .env and add your Azure Speech key
```

**Required variables in `.env`:**
```env
AZURE_SPEECH_REGION=westus3
AZURE_SPEECH_KEY=your-key-here
AZURE_SPEECH_VOICE=en-GB-OllieMultilingualNeural  # Optional
```

### 2️⃣ Generate Audio

```bash
cd tts-azure1
node tts.js                          # Uses script.txt by default
node tts.js "Hello world"            # Convert text directly
node tts.js path/to/file.txt         # Convert .txt file
```

### 3️⃣ Generate Video

```bash
cd video-remotion
npm install
npm run render                       # Render the video
npm run preview                      # Preview in browser
```

## 🎯 Features

| Feature | Description |
|---------|-------------|
| 🎙️ **Text-to-Speech** | Convert text to audio with Azure neural voices |
| 🎥 **Video Rendering** | Videos with professional animations |
| 🌍 **Multilingual Voices** | Support for multiple languages and accents |
| ⚡ **Automation** | Generate videos from text scripts |

## 🛠️ Technologies

- **Azure Cognitive Services** - Speech to Text API 🗣️
- **Remotion** - Videos generated with React 🎬
- **Node.js** - Backend and scripts ⚙️

## ⚠️ Important Notes

- 🔒 **Never upload your `.env`** - It contains private keys
- 📁 Files in `audios/` and `outputs/` are gitignored
- ⏱️ Audio generation may take a few seconds depending on text length

## 📝 Usage Example

```bash
# 1. Write your script
echo "Hello world, this is a test." > tts-azure1/script.txt

# 2. Generate audio
cd tts-azure1 && node tts.js

# 3. Render the video
cd ../video-remotion && npm run render
```

## 🤝 Contributing

1. Fork the project
2. Create a branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -m 'Add new feature'`)
4. Push to the branch (`git push origin feature/new-feature`)
5. Open a Pull Request

## 📜 License

MIT License - Free to use and modify 🎉

---

Made with ❤️ and lots of ☕ coffee