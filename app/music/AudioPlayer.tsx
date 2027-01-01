"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState,
  type CSSProperties, type ReactNode,
} from "react";
import music from "../../data/music.json";
import { Icon } from "../components/Icon";

type Track = (typeof music.tracks)[number];
const preview = music.tracks[0];

function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

// Keep the media element alive independently of the currently displayed page.
function usePlayback(track: Track, preload: boolean) {
  const media = useRef<HTMLAudioElement | null>(null);
  const getAudio = useCallback(() => media.current ??= new Audio(), []);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const audio = getAudio();
    function sync() {
      setPlaying(!audio.paused);
      setElapsed(audio.ended ? 0 : audio.currentTime);
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    }
    const fail = () => setFailed(true);
    const events = ["timeupdate", "play", "pause", "durationchange", "loadedmetadata", "ended"];
    events.forEach(event => audio.addEventListener(event, sync));
    audio.addEventListener("error", fail);
    audio.controls = true;
    audio.setAttribute("aria-label", `${track.artist} – ${track.name}`);
    audio.textContent = "Your browser does not support this audio format.";
    audio.preload = "none";
    audio.src = track.file;
    return () => {
      events.forEach(event => audio.removeEventListener(event, sync));
      audio.removeEventListener("error", fail);
      audio.pause();
    };
  }, [getAudio, track]);

  useEffect(() => {
    if (preload) getAudio().preload = "metadata";
  }, [preload, getAudio]);

  function toggle() {
    const audio = getAudio();
    if (audio.paused) {
      audio.play().catch(error => {
        // A quick second tap can cancel an in-flight play request.
        if (error.name !== "AbortError") setFailed(true);
      });
    } else audio.pause();
  }

  function seek(seconds: number) {
    getAudio().currentTime = seconds;
    setElapsed(seconds);
  }

  return { getAudio, track, playing, elapsed, duration, failed, toggle, seek };
}

type Playback = ReturnType<typeof usePlayback>;
const PlaybackContext = createContext<Playback | null>(null);

export function PlaybackProvider({ children }: { children: ReactNode }) {
  const path = usePathname();
  const inline = path === "/" || path === "/music";
  const player = usePlayback(preview, inline);
  const { getAudio } = player;
  const attach = useCallback((host: HTMLDivElement | null) => {
    if (host) host.append(getAudio());
  }, [getAudio]);
  const [outside, setOutside] = useState(false);
  useEffect(() => {
    if (!inline || !("IntersectionObserver" in window)) return;
    const target = document.querySelector(".hero .transport, .track .audio-player");
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => setOutside(!entry.isIntersecting));
    observer.observe(target);
    return () => observer.disconnect();
  }, [inline, path]);
  const docked = (!inline || outside) && (player.playing || player.elapsed > 0);
  return (
    <PlaybackContext.Provider value={player}>
      <div hidden ref={attach} />
      {children}
      {docked && (
        <aside className="dock" aria-label="Now playing">
          {music.artwork && <img className="dock-art" src={music.artwork} alt="" width="44" height="44" />}
          <CompactPlayer />
          <button type="button" className="stop" aria-label="Stop and close player"
            onClick={() => { player.getAudio().pause(); player.seek(0); }}>
            <Icon name="x" />
          </button>
        </aside>
      )}
    </PlaybackContext.Provider>
  );
}

function Transport({ player, compact = false }: { player: Playback; compact?: boolean }) {
  const { track, playing, elapsed, duration, seek, toggle } = player;
  const [previewPosition, setPreviewPosition] = useState<number | null>(null);
  return (
    <div className="transport">
      <button type="button" className="play" onClick={toggle}
        aria-label={`${playing ? "Pause" : "Play"} ${track.name}`}>
        <Icon key={playing ? "pause" : "play"} name={playing ? "pause" : "play"} />
      </button>
      {compact && <Link className="record-link" aria-label={`Hear the ${track.name}`} href="/music">{track.name}</Link>}
      <div className="wave" style={{ "--pos": `${duration ? elapsed / duration * 100 : 0}%` } as CSSProperties}>
        {/* Keep the waveform visible, but only mount the slider once audio metadata is available. */}
        {duration > 0 && (
          <input type="range" min={0} max={duration} step={0.1} value={elapsed}
            aria-label={`Seek through ${track.name}`} aria-valuetext={clock(elapsed)}
            onPointerMove={event => {
              if (event.pointerType === "touch") return;
              const bounds = event.currentTarget.getBoundingClientRect();
              setPreviewPosition(Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)));
            }}
            onPointerLeave={() => setPreviewPosition(null)}
            onChange={event => seek(event.currentTarget.valueAsNumber)} />
        )}
        {previewPosition !== null && (
          <span className="seek-time" aria-hidden="true" style={{ left: `${previewPosition * 100}%` }}>
            {clock(previewPosition * duration)}
          </span>
        )}
      </div>
      {compact && <span className="clock">{duration ? clock(elapsed || duration) : "–:––"}</span>}
    </div>
  );
}

export function CompactPlayer() {
  const player = useContext(PlaybackContext)!;
  return player.failed
    ? <div className="transport"><Link className="action" href="/music">Listen or download <Icon name="arrow-right" /></Link></div>
    : <Transport player={player} compact />;
}

function TrackPlayer({ player }: { player: Playback }) {
  const { track, getAudio, duration, elapsed, failed } = player;
  const [native, setNative] = useState(false);
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const waveform = duration > 0 && !native && !failed;

  // Before hydration the exported HTML provides a working native player. Once
  // mounted, both control modes operate on the same element and playback time.
  useLayoutEffect(() => {
    if (!host) return;
    const audio = getAudio();
    const persistentHost = audio.parentElement;
    host.append(audio);
    // Disconnecting a playing element from the document pauses it. Return it to
    // the root layout before React removes the outgoing Music page.
    return () => {
      if (persistentHost) persistentHost.append(audio);
      else audio.remove();
    };
  }, [host, getAudio]);

  return (
    <div className="audio-player">
      {!host && (
        <audio controls preload="none" aria-label={`${track.artist} – ${track.name}`}>
          <source src={track.file} type={track.mimeType} />
          Your browser does not support this audio format.
        </audio>
      )}
      <div ref={setHost} hidden={waveform} />
      {waveform && <Transport player={player} />}
      {duration > 0 && !failed && (
        <div className="timing">
          <span>{clock(elapsed)}</span>
          <button type="button" onClick={() => setNative(!native)}>
            <Icon name="sliders" /> {native ? "Use waveform" : "Browser controls"}
          </button>
          <span>{clock(duration)}</span>
        </div>
      )}
    </div>
  );
}

function AdditionalTrack({ track }: { track: Track }) {
  const player = usePlayback(track, true);
  return <TrackPlayer player={player} />;
}

export function AudioPlayer({ track }: { track: Track }) {
  const player = useContext(PlaybackContext)!;
  return track.file === preview.file ? <TrackPlayer player={player} /> : <AdditionalTrack track={track} />;
}
