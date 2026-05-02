import dotenv from "dotenv";
import https from "https";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.join(__dirname, ".env") });

const REGION = process.env.AZURE_SPEECH_REGION;
const KEY = process.env.AZURE_SPEECH_KEY;
const VOICE = process.env.AZURE_SPEECH_VOICE || "en-GB-OllieMultilingualNeural";
const OUTPUT_DIR = process.env.TTS_OUTPUT_DIR || path.join(__dirname, "audios");
const OUTPUT_FORMAT = process.env.AZURE_SPEECH_OUTPUT_FORMAT || "audio-48khz-192kbitrate-mono-mp3";

function assertConfig() {
  if (!REGION) throw new Error("Falta AZURE_SPEECH_REGION en el entorno.");
  if (!KEY) throw new Error("Falta AZURE_SPEECH_KEY en el entorno.");
}

function ensureOutputDir() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

function getNombre() {
  const now = new Date();
  return `ollie_${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}_${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}.mp3`;
}

function escapeXml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function readInput(input) {
  if (fs.existsSync(input) && fs.statSync(input).isFile()) {
    return fs.readFileSync(input, "utf8");
  }

  if (input.toLowerCase().endsWith(".txt")) {
    throw new Error(`No se encontró el archivo: ${input}`);
  }

  return input;
}

function buildSsml(text) {
  const escaped = escapeXml(text.trim());
  return `<?xml version="1.0" encoding="utf-8"?>
<speak version="1.0" xml:lang="en-GB" xmlns="http://www.w3.org/2001/10/synthesis">
  <voice name="${VOICE}">${escaped}</voice>
</speak>`;
}

function generarAudio(textoOArchivo) {
  assertConfig();
  ensureOutputDir();

  if (!textoOArchivo || typeof textoOArchivo !== "string") {
    throw new Error("Debes pasar texto o la ruta a un archivo .txt.");
  }

  const texto = readInput(textoOArchivo);
  if (!texto.trim()) {
    throw new Error("El texto de entrada está vacío.");
  }

  const nombre = getNombre();
  const output = path.join(OUTPUT_DIR, nombre);
  const ssml = buildSsml(texto);

  const options = {
    hostname: `${REGION}.tts.speech.microsoft.com`,
    path: "/cognitiveservices/v1",
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": KEY,
      "Content-Type": "application/ssml+xml",
      "X-Microsoft-OutputFormat": OUTPUT_FORMAT,
      "User-Agent": "tts-azure-script",
    },
  };

  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      const chunks = [];

      res.on("data", (chunk) => chunks.push(chunk));
      res.on("end", () => {
        const body = Buffer.concat(chunks);

        if (res.statusCode !== 200) {
          return reject(new Error(`Azure TTS respondió ${res.statusCode}: ${body.toString("utf8")}`));
        }

        fs.writeFile(output, body, (err) => {
          if (err) return reject(err);
          resolve({ nombre, output });
        });
      });
    });

    req.setTimeout(30000, () => {
      req.destroy(new Error("Tiempo de espera agotado al generar el audio."));
    });

    req.on("error", reject);
    req.write(ssml);
    req.end();
  });
}

async function main() {
  const input = process.argv[2] || path.join(__dirname, "script.txt");

  try {
    const result = await generarAudio(input);
    console.log(`Audio guardado: ${result.output}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  }
}

const isMainModule = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];

if (isMainModule) {
  main();
}

export { generarAudio, buildSsml, escapeXml };
