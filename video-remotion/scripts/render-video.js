import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { generarAudio } from "../../tts-azure1/tts.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.resolve(__dirname, "..");
const rootDir = path.resolve(projectDir, "..");

function parseArgs(argv) {
  const args = {
    textInput: path.join(rootDir, "tts-azure1", "script.txt"),
    videoScript: path.join(rootDir, "video-script.json"),
    audio: null,
    output: null,
  };

  const positional = [];
  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];
    if (value === "--audio") {
      args.audio = argv[index + 1];
      index += 1;
    } else if (value === "--output") {
      args.output = argv[index + 1];
      index += 1;
    } else {
      positional.push(value);
    }
  }

  if (positional[0]) args.textInput = positional[0];
  if (positional[1]) args.videoScript = positional[1];

  return args;
}

function getDurationSeconds(audioPath) {
  const stdout = execFileSync("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "format=duration",
    "-of",
    "default=noprint_wrappers=1:nokey=1",
    audioPath,
  ], { encoding: "utf8" });

  const duration = Number.parseFloat(stdout.trim());
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error(`No se pudo leer la duración del audio: ${audioPath}`);
  }
  return duration;
}

function buildTimeline(script, audioDuration) {
  const sourceSections = script.sections || [];
  if (sourceSections.length === 0) {
    throw new Error("video-script.json debe tener al menos una sección.");
  }

  const declaredDuration = sourceSections.reduce((total, section) => total + Number(section.duration || 0), 0);
  if (declaredDuration <= 0) {
    throw new Error("Las secciones de video-script.json deben tener duration mayor que 0.");
  }

  const scale = script.fitToAudio === false ? 1 : audioDuration / declaredDuration;
  let cursor = 0;

  const sections = sourceSections.map((section) => {
    const duration = Number(section.duration) * scale;
    const next = {
      ...section,
      start: cursor,
      duration,
    };
    cursor += duration;
    return next;
  });

  return {
    ...script,
    sections,
  };
}

async function prepareAudio(args) {
  if (args.audio) {
    return path.resolve(args.audio);
  }

  const result = await generarAudio(path.resolve(args.textInput));
  return result.output;
}

function copyAudioToPublic(audioPath) {
  const publicAudioDir = path.join(projectDir, "public", "generated");
  fs.mkdirSync(publicAudioDir, { recursive: true });

  const safeName = path.basename(audioPath).replace(/[^a-zA-Z0-9_.-]/g, "_");
  const target = path.join(publicAudioDir, safeName);
  fs.copyFileSync(audioPath, target);

  return `generated/${safeName}`;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const videoScriptPath = path.resolve(args.videoScript);
  const audioPath = await prepareAudio(args);
  const audioDuration = getDurationSeconds(audioPath);
  const rawScript = JSON.parse(fs.readFileSync(videoScriptPath, "utf8"));
  const script = buildTimeline(rawScript, audioDuration);
  const audioSrc = copyAudioToPublic(audioPath);
  const outputLocation = path.resolve(args.output || path.join(rootDir, "outputs", `${Date.now()}-${rawScript.title || "video"}.mp4`).replace(/\s+/g, "-"));

  fs.mkdirSync(path.dirname(outputLocation), { recursive: true });

  const serveUrl = await bundle({
    entryPoint: path.join(projectDir, "src", "index.jsx"),
    webpackOverride: (config) => config,
  });

  const inputProps = {
    audioSrc,
    script,
    durationSeconds: audioDuration,
  };

  const composition = await selectComposition({
    serveUrl,
    id: "Video",
    inputProps,
  });

  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    outputLocation,
    inputProps,
  });

  console.log(`Video guardado: ${outputLocation}`);
}

main().catch((error) => {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
});
