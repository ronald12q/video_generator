import React from "react";
import { Composition } from "remotion";
import { Video } from "./Video.jsx";

const defaultScript = {
  title: "Generated Video",
  fps: 30,
  width: 1920,
  height: 1080,
  sections: [
    {
      id: "default",
      type: "hero",
      start: 0,
      duration: 8,
      title: "Generated Video",
      subtitle: "Add a video-script.json to customize this composition",
      keywords: ["Remotion", "Azure TTS", "React"],
    },
  ],
};

export function RemotionRoot() {
  return (
    <Composition
      id="Video"
      component={Video}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{
        audioSrc: null,
        script: defaultScript,
        durationSeconds: 8,
      }}
      calculateMetadata={({ props }) => {
        const fps = props.script?.fps || 30;
        const width = props.script?.width || 1920;
        const height = props.script?.height || 1080;
        const durationSeconds = props.durationSeconds || 8;

        return {
          fps,
          width,
          height,
          durationInFrames: Math.max(1, Math.ceil(durationSeconds * fps)),
        };
      }}
    />
  );
}
