"use client";

import { useCallback, useRef, useState, type CSSProperties } from "react";
import { Icon } from "../components/Icon";

function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

export function AudioPlayer({ track }: {
  track: { name: string; artist: string; file: string; mimeType: string };
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [native, setNative] = useState(false);

  // Metadata may arrive before hydration. Keep native controls until seeking is available.
  const attach = useCallback((element: HTMLAudioElement | null) => {
    audio.current = element;
    if (element && Number.isFinite(element.duration)) {
      setDuration(element.duration);
      setElapsed(element.currentTime);
      setPlaying(!element.paused);
    }
  }, []);

  function toggle() {
    const element = audio.current;
    if (!element) return;
    if (element.paused) element.play().catch(() => setNative(true));
    else element.pause();
  }

  return (
    <div className="audio-player">
      <audio ref={attach} controls preload="metadata" hidden={duration > 0 && !native}
        aria-label={`${track.artist} – ${track.name}`}
        onDurationChange={({ currentTarget }) => setDuration(Number.isFinite(currentTarget.duration) ? currentTarget.duration : 0)}
        onTimeUpdate={({ currentTarget }) => setElapsed(currentTarget.currentTime)}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onError={() => setNative(true)}>
        <source src={track.file} type={track.mimeType} />
        Your browser does not support this audio format.
      </audio>
      {duration > 0 && !native && (
        <div className="player">
          <button type="button" className="play" onClick={toggle}
            aria-label={`${playing ? "Pause" : "Play"} ${track.name}`}>
            <Icon name={playing ? "pause" : "play"} />
          </button>
          <div className="wave" style={{ "--pos": `${elapsed / duration * 100}%` } as CSSProperties}>
            <input type="range" min={0} max={duration} step={0.1} value={elapsed}
              aria-label={`Seek through ${track.name}`} aria-valuetext={clock(elapsed)}
              onChange={(event) => {
                const time = event.currentTarget.valueAsNumber;
                if (audio.current) audio.current.currentTime = time;
                setElapsed(time);
              }} />
          </div>
        </div>
      )}
      {duration > 0 && (
        <div className="timing">
          <span>{clock(elapsed)}</span>
          <button type="button" onClick={() => setNative(!native)}>
            {native ? "Use waveform" : "Use browser controls"}
          </button>
          <span>{clock(duration)}</span>
        </div>
      )}
    </div>
  );
}
