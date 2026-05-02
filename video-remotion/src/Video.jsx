import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const defaultPalette = {
  bg: "#050804",
  bg2: "#0b1008",
  panel: "rgba(18, 27, 13, 0.82)",
  panelSolid: "#11190d",
  cream: "#efe6c8",
  muted: "#b9ae8e",
  line: "rgba(239, 230, 200, 0.16)",
  olive: "#717a45",
  moss: "#9aaa62",
  glow: "rgba(154, 170, 98, 0.32)",
  black: "#020402",
};

function getActiveSection(sections, time) {
  const index = sections.findIndex((section) => time >= section.start && time < section.start + section.duration);
  const safeIndex = index === -1 ? Math.max(0, sections.length - 1) : index;
  return { section: sections[safeIndex], index: safeIndex };
}

function getBody(section) {
  if (Array.isArray(section.body)) return section.body;
  if (section.body) return [section.body];
  if (section.description) return [section.description];
  if (section.subtitle) return [section.subtitle];
  return [];
}

function getKeywords(section) {
  if (Array.isArray(section.keywords)) return section.keywords;
  if (Array.isArray(section.tags)) return section.tags;
  return [];
}

function getPalette(script) {
  const theme = script.theme || script.globalStyle || {};
  return {
    ...defaultPalette,
    bg: theme.backgroundColor || theme.background || defaultPalette.bg,
    cream: theme.textColor || theme.cream || defaultPalette.cream,
    moss: theme.accentColor || theme.accent || defaultPalette.moss,
  };
}

function LayoutBackground({ frame, palette }) {
  const drift = interpolate(frame, [0, 240], [0, 48], { extrapolateRight: "extend" });
  const scan = interpolate(frame % 180, [0, 179], [-160, 1160]);

  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${palette.black} 0%, ${palette.bg} 45%, ${palette.bg2} 100%)` }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 16% 16%, rgba(154, 170, 98, 0.22), transparent 28%), radial-gradient(circle at 82% 26%, rgba(113, 122, 69, 0.18), transparent 34%), radial-gradient(circle at 72% 86%, rgba(239, 230, 200, 0.08), transparent 30%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: -80,
          opacity: 0.26,
          transform: `translateY(${drift}px)`,
          backgroundImage:
            "linear-gradient(rgba(239,230,200,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(239,230,200,0.07) 1px, transparent 1px)",
          backgroundSize: "74px 74px",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: scan,
          height: 2,
          opacity: 0.34,
          background: `linear-gradient(90deg, transparent, ${palette.moss}, transparent)`,
        }}
      />
      <div style={{ position: "absolute", inset: 42, border: `1px solid ${palette.line}` }} />
      <div style={{ position: "absolute", inset: 72, border: `1px solid rgba(154, 170, 98, 0.14)` }} />
    </AbsoluteFill>
  );
}

function Header({ title, section, index, total, palette }) {
  return (
    <div style={{ position: "absolute", left: 86, right: 86, top: 58, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ color: palette.muted, fontSize: 22, letterSpacing: 4, textTransform: "uppercase", fontWeight: 800 }}>
        {title}
      </div>
      <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
        <div style={{ color: palette.cream, fontSize: 20, opacity: 0.74, letterSpacing: 2 }}>
          {String(index + 1).padStart(2, "0")}/{String(total).padStart(2, "0")}
        </div>
        <div style={{ color: palette.black, background: palette.cream, borderRadius: 999, padding: "9px 16px", fontSize: 17, fontWeight: 900, letterSpacing: 2, textTransform: "uppercase" }}>
          {section.type || "scene"}
        </div>
      </div>
    </div>
  );
}

function CornerLabel({ section, palette }) {
  return (
    <div style={{ color: palette.moss, fontSize: 24, fontWeight: 900, letterSpacing: 4, textTransform: "uppercase", marginBottom: 22 }}>
      {section.eyebrow || section.visual || section.id || "module"}
    </div>
  );
}

function BodyText({ lines, palette, localFrame }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 26 }}>
      {lines.map((line, index) => {
        const opacity = interpolate(localFrame, [10 + index * 8, 28 + index * 8], [0, 1], { extrapolateRight: "clamp" });
        const y = interpolate(localFrame, [10 + index * 8, 28 + index * 8], [22, 0], { extrapolateRight: "clamp" });
        return (
          <p
            key={line}
            style={{
              margin: 0,
              opacity,
              transform: `translateY(${y}px)`,
              color: palette.muted,
              fontSize: 34,
              lineHeight: 1.34,
              maxWidth: 900,
              letterSpacing: -0.4,
            }}
          >
            {line}
          </p>
        );
      })}
    </div>
  );
}

function KeywordRow({ keywords, palette, localFrame }) {
  return (
    <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 34 }}>
      {keywords.map((keyword, index) => {
        const opacity = interpolate(localFrame, [18 + index * 6, 32 + index * 6], [0, 1], { extrapolateRight: "clamp" });
        return (
          <div
            key={keyword}
            style={{
              opacity,
              color: palette.cream,
              background: "rgba(154, 170, 98, 0.12)",
              border: `1px solid rgba(154, 170, 98, 0.42)`,
              borderRadius: 999,
              padding: "12px 20px",
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: 1.5,
              textTransform: "uppercase",
            }}
          >
            {keyword}
          </div>
        );
      })}
    </div>
  );
}

function TerminalPanel({ lines = [], localFrame, palette }) {
  const shownLines = lines.length > 0 ? lines : ["$ whoami", "linux learner", "$ pwd", "/home/student"];

  return (
    <div
      style={{
        background: "linear-gradient(180deg, rgba(10, 15, 8, 0.96), rgba(17, 25, 13, 0.9))",
        border: `1px solid ${palette.line}`,
        borderRadius: 28,
        boxShadow: `0 28px 100px rgba(0,0,0,0.42), 0 0 80px ${palette.glow}`,
        overflow: "hidden",
      }}
    >
      <div style={{ height: 54, display: "flex", alignItems: "center", gap: 10, padding: "0 24px", borderBottom: `1px solid ${palette.line}` }}>
        {["#717a45", "#9aaa62", "#efe6c8"].map((color) => (
          <div key={color} style={{ width: 13, height: 13, borderRadius: "50%", background: color, opacity: 0.9 }} />
        ))}
        <div style={{ marginLeft: 14, color: palette.muted, fontSize: 18, letterSpacing: 2 }}>terminal.session</div>
      </div>
      <div style={{ padding: "34px 34px 40px", minHeight: 360 }}>
        {shownLines.map((line, index) => {
          const opacity = interpolate(localFrame, [12 + index * 12, 24 + index * 12], [0, 1], { extrapolateRight: "clamp" });
          return (
            <div key={`${line}-${index}`} style={{ opacity, color: line.trim().startsWith("$") ? palette.cream : palette.moss, fontSize: 34, lineHeight: 1.52, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>
              {line}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function VisualSystem({ section, palette, localFrame }) {
  const pulse = interpolate(localFrame % 90, [0, 45, 89], [0.72, 1, 0.72]);

  return (
    <div
      style={{
        position: "relative",
        height: "100%",
        minHeight: 560,
        border: `1px solid ${palette.line}`,
        background: palette.panel,
        boxShadow: `0 30px 120px rgba(0,0,0,0.34), inset 0 0 90px rgba(154,170,98,0.08)`,
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", inset: 28, border: `1px solid rgba(239,230,200,0.08)` }} />
      <div style={{ position: "absolute", left: 54, top: 48, color: palette.muted, fontSize: 18, letterSpacing: 3, textTransform: "uppercase" }}>
        visual module
      </div>
      <div style={{ position: "absolute", right: 54, top: 48, color: palette.moss, fontSize: 18, letterSpacing: 3, textTransform: "uppercase" }}>
        {section.visual || "system"}
      </div>
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 380, height: 380, marginLeft: -190, marginTop: -190, borderRadius: "50%", border: `1px solid rgba(239,230,200,0.18)`, transform: `scale(${pulse})` }} />
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 240, height: 240, marginLeft: -120, marginTop: -120, borderRadius: "50%", border: `2px solid rgba(154,170,98,0.62)` }} />
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 90, height: 90, marginLeft: -45, marginTop: -45, background: palette.cream, boxShadow: `0 0 60px ${palette.glow}` }} />
      <div style={{ position: "absolute", left: 90, right: 90, bottom: 74, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        {["input", "process", "output"].map((label, index) => (
          <div key={label} style={{ borderTop: `1px solid ${palette.line}`, paddingTop: 16, color: index === 1 ? palette.cream : palette.muted, fontSize: 20, letterSpacing: 2, textTransform: "uppercase" }}>
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}

function BulletList({ bullets = [], localFrame, palette }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 32 }}>
      {bullets.map((bullet, index) => {
        const opacity = interpolate(localFrame, [14 + index * 10, 30 + index * 10], [0, 1], { extrapolateRight: "clamp" });
        return (
          <div
            key={bullet}
            style={{
              opacity,
              display: "grid",
              gridTemplateColumns: "62px 1fr",
              alignItems: "center",
              gap: 18,
              padding: "22px 26px",
              background: "rgba(239,230,200,0.045)",
              border: `1px solid ${palette.line}`,
            }}
          >
            <div style={{ color: palette.black, background: palette.moss, width: 52, height: 52, display: "grid", placeItems: "center", fontSize: 22, fontWeight: 900 }}>
              {String(index + 1).padStart(2, "0")}
            </div>
            <div style={{ color: palette.cream, fontSize: 30, lineHeight: 1.2 }}>{bullet}</div>
          </div>
        );
      })}
    </div>
  );
}

function CoverScene({ section, localFrame, palette }) {
  const opacity = interpolate(localFrame, [0, 18], [0, 1], { extrapolateRight: "clamp" });
  const y = interpolate(localFrame, [0, 24], [32, 0], { extrapolateRight: "clamp" });
  const keywords = getKeywords(section);

  return (
    <div style={{ position: "absolute", inset: "140px 106px 116px", display: "grid", gridTemplateColumns: "1.06fr 0.94fr", gap: 58, opacity, transform: `translateY(${y}px)` }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <CornerLabel section={section} palette={palette} />
        <h1 style={{ margin: 0, color: palette.cream, fontSize: 118, lineHeight: 0.94, letterSpacing: -4, textTransform: "uppercase", maxWidth: 980 }}>
          {section.title}
        </h1>
        <BodyText lines={getBody(section)} palette={palette} localFrame={localFrame} />
        <KeywordRow keywords={keywords} palette={palette} localFrame={localFrame} />
      </div>
      <TerminalPanel lines={section.code_lines} localFrame={localFrame} palette={palette} />
    </div>
  );
}

function ExplainScene({ section, localFrame, palette }) {
  return (
    <div style={{ position: "absolute", inset: "142px 106px 116px", display: "grid", gridTemplateColumns: "0.94fr 1.06fr", gap: 54 }}>
      <div>
        <CornerLabel section={section} palette={palette} />
        <h1 style={{ color: palette.cream, fontSize: 84, lineHeight: 1, letterSpacing: -2.4, margin: 0, textTransform: "uppercase" }}>{section.title}</h1>
        <BodyText lines={getBody(section)} palette={palette} localFrame={localFrame} />
        <KeywordRow keywords={getKeywords(section)} palette={palette} localFrame={localFrame} />
      </div>
      {section.code_lines ? <TerminalPanel lines={section.code_lines} localFrame={localFrame} palette={palette} /> : <VisualSystem section={section} localFrame={localFrame} palette={palette} />}
    </div>
  );
}

function BulletsScene({ section, localFrame, palette }) {
  return (
    <div style={{ position: "absolute", inset: "142px 106px 116px", display: "grid", gridTemplateColumns: "0.82fr 1.18fr", gap: 56 }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <CornerLabel section={section} palette={palette} />
        <h1 style={{ color: palette.cream, fontSize: 80, lineHeight: 1, letterSpacing: -2, margin: 0, textTransform: "uppercase" }}>{section.title}</h1>
        <BodyText lines={getBody(section)} palette={palette} localFrame={localFrame} />
      </div>
      <BulletList bullets={section.bullets || []} localFrame={localFrame} palette={palette} />
    </div>
  );
}

function ProgressBar({ durationSeconds, palette }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = Math.min(1, frame / Math.max(1, durationSeconds * fps));

  return (
    <div style={{ position: "absolute", left: 86, right: 86, bottom: 56, height: 7, background: "rgba(239,230,200,0.1)", overflow: "hidden" }}>
      <div style={{ width: `${progress * 100}%`, height: "100%", background: `linear-gradient(90deg, ${palette.olive}, ${palette.cream})` }} />
    </div>
  );
}

export function Video({ audioSrc, script, durationSeconds }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;
  const sections = script.sections || [];
  const { section, index } = getActiveSection(sections, time);
  const localFrame = Math.max(0, Math.round((time - section.start) * fps));
  const palette = getPalette(script);
  const type = section.type || "hero";

  return (
    <AbsoluteFill style={{ fontFamily: "Inter, ui-sans-serif, system-ui, Arial", overflow: "hidden" }}>
      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}
      <LayoutBackground frame={frame} palette={palette} />
      <Header title={script.title} section={section} index={index} total={sections.length} palette={palette} />
      {type === "hero" || type === "outro" ? (
        <CoverScene section={section} localFrame={localFrame} palette={palette} />
      ) : type === "bullets" || type === "presentation" ? (
        <BulletsScene section={section} localFrame={localFrame} palette={palette} />
      ) : (
        <ExplainScene section={section} localFrame={localFrame} palette={palette} />
      )}
      <ProgressBar durationSeconds={durationSeconds} palette={palette} />
    </AbsoluteFill>
  );
}
