import { useCallback, useEffect, useRef, useState } from "react";
import { clamp, mix, smooth } from "./story-world";

type Sound = "power" | "unlock" | "open" | "wifi" | "connect";
type SoundState = {
  playing: boolean;
  waiting?: boolean;
  target?: "on" | "off";
};
type AudioGraph = {
  context: AudioContext;
  effects: GainNode;
  music?: GainNode;
};

function chime(graph: AudioGraph, sound: Sound, delay = 0, duration = 0) {
  const { context, effects } = graph;
  if (context.state !== "running" || document.hidden) return;
  const time = context.currentTime + delay;
  function tone(
    from: number,
    to: number,
    level: number,
    length: number,
    offset = 0,
  ) {
    const start = time + offset,
      osc = context.createOscillator(),
      gain = context.createGain();
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(to, start + length);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(level, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain).connect(effects);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
    osc.start(start);
    osc.stop(start + length + 0.025);
  }
  if (sound === "wifi") {
    const length = Math.max(0.5, duration);
    const data = context.createBuffer(
      1,
      Math.ceil(context.sampleRate * length),
      context.sampleRate,
    );
    const samples = data.getChannelData(0);
    let value = 0;
    for (let i = 0; i < samples.length; i++) {
      value = 0.997 * value + 0.035 * (Math.random() * 2 - 1);
      samples[i] = clamp(value, -1, 1) * 0.24;
    }
    const noise = context.createBufferSource(),
      band = context.createBiquadFilter(),
      gain = context.createGain();
    noise.buffer = data;
    band.type = "bandpass";
    band.frequency.setValueAtTime(950, time);
    band.frequency.linearRampToValueAtTime(1700, time + length * 0.55);
    band.frequency.linearRampToValueAtTime(1050, time + length);
    band.Q.value = 0.75;
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.055, time + 0.25);
    gain.gain.setValueAtTime(0.055, time + length * 0.68);
    gain.gain.linearRampToValueAtTime(0, time + length);
    noise.connect(band).connect(gain).connect(effects);
    noise.onended = () => {
      noise.disconnect();
      band.disconnect();
      gain.disconnect();
    };
    noise.start(time);
    noise.stop(time + length);
    for (let i = 0; i < 3; i++)
      tone(
        630 + i * 75,
        810 + i * 100,
        0.022,
        0.23,
        length * (0.15 + i * 0.23),
      );
  } else if (sound === "connect") {
    tone(740, 880, 0.042, 0.2);
    tone(1040, 1175, 0.04, 0.28, 0.12);
  } else if (sound === "open") tone(540, 880, 0.034, 0.24);
  else if (sound === "unlock") tone(440, 650, 0.028, 0.16);
  else tone(1047, 990, 0.054, 0.3);
}

function createPlayer(
  audio: HTMLAudioElement,
  notify: (state: SoundState) => void,
) {
  let graph: AudioGraph | undefined;
  let wanted = true,
    playing = false,
    busy = false,
    disposed = false;
  let request = 0,
    fadeFrame = 0,
    volume = 1;
  function setLevel(level: number) {
    volume = level;
    if (graph?.music) graph.music.gain.value = level;
    else audio.volume = level;
  }
  function setEffects(enabled: boolean) {
    if (!graph) return;
    const now = graph.context.currentTime;
    graph.effects.gain.cancelScheduledValues(now);
    graph.effects.gain.setTargetAtTime(enabled ? 1 : 0, now, 0.018);
  }
  // Some browsers only permit a running audio context inside a user gesture.
  function prepare() {
    try {
      if (!graph) {
        const context = new AudioContext();
        const effects = context.createGain();
        effects.gain.value = playing ? 1 : 0;
        effects.connect(context.destination);
        graph = { context, effects };
      }
      const current = graph;
      if (current.music && current.context.state === "running") return;
      void current.context
        .resume()
        .then(() => {
          if (disposed || current.music || current.context.state !== "running")
            return;
          const gain = current.context.createGain();
          gain.gain.value = volume;
          current.context
            .createMediaElementSource(audio)
            .connect(gain)
            .connect(current.context.destination);
          current.music = gain;
          audio.volume = 1;
        })
        .catch(() => {
          /* HTML audio works independently of Web Audio. */
        });
    } catch {
      /* Keep the media element as the fallback. */
    }
  }
  function finish(on: boolean, waiting = false) {
    busy = false;
    playing = on;
    setEffects(on);
    notify({ playing, waiting });
  }
  function fade(target: number, done: () => void) {
    cancelAnimationFrame(fadeFrame);
    const from = volume,
      start = performance.now();
    const tick = (now: number) => {
      const progress = clamp((now - start) / 1000);
      setLevel(mix(from, target, smooth(progress)));
      if (progress < 1) fadeFrame = requestAnimationFrame(tick);
      else done();
    };
    fadeFrame = requestAnimationFrame(tick);
  }
  function play(gesture = false, fadeIn = false) {
    if (disposed || document.hidden || !wanted) return;
    if (gesture) prepare();
    if (playing && !audio.paused) return;
    const revision = ++request;
    void audio
      .play()
      .then(() => {
        if (disposed || revision !== request) return;
        if (!gesture) prepare();
        if (fadeIn) {
          playing = true;
          setEffects(true);
          notify({ playing, target: "on" });
          fade(1, () => finish(true));
        } else finish(true);
      })
      .catch(() => {
        if (disposed || revision !== request) return;
        setLevel(1);
        finish(false, true);
      });
  }
  function toggle() {
    if (busy) return;
    busy = true;
    wanted = !playing;
    notify({ playing, target: wanted ? "on" : "off" });
    if (wanted) {
      setLevel(0);
      play(true, true);
    } else {
      request++;
      setEffects(false);
      fade(0, () => {
        audio.pause();
        finish(false);
      });
    }
  }
  function visibility() {
    if (!document.hidden) {
      if (wanted) play();
      return;
    }
    request++;
    cancelAnimationFrame(fadeFrame);
    audio.pause();
    setLevel(1);
    finish(false);
  }
  document.addEventListener("visibilitychange", visibility);
  play();
  return {
    toggle,
    resume() {
      if (wanted && !busy) play(true);
    },
    sound(name: Sound, delay?: number, length?: number) {
      if (graph && playing && wanted) chime(graph, name, delay, length);
    },
    destroy() {
      disposed = true;
      document.removeEventListener("visibilitychange", visibility);
      cancelAnimationFrame(fadeFrame);
      const context = graph?.context;
      const gain = graph?.music?.gain;
      const release = () => {
        audio.pause();
        void context?.close().catch(() => {});
      };
      if (
        !audio.paused &&
        !document.hidden &&
        gain &&
        context?.state === "running"
      ) {
        setEffects(false);
        const now = context.currentTime;
        gain.cancelScheduledValues(now);
        gain.setValueAtTime(volume, now);
        gain.linearRampToValueAtTime(0, now + 0.24);
        // A scheduled, silent source closes the graph once its exit fade finishes.
        const end = context.createConstantSource();
        end.offset.value = 0;
        end.onended = release;
        end.start(now);
        end.stop(now + 0.255);
      } else release();
    },
  };
}

export function useStoryAudio() {
  const element = useRef<HTMLAudioElement>(null);
  const player = useRef<ReturnType<typeof createPlayer> | null>(null);
  const [state, setState] = useState<SoundState>({ playing: false });
  useEffect(() => {
    if (!element.current) return;
    const instance = createPlayer(element.current, setState);
    player.current = instance;
    return () => {
      player.current = null;
      instance.destroy();
    };
  }, []);
  const sound = useCallback(
    (name: Sound, delay?: number, duration?: number) =>
      player.current?.sound(name, delay, duration),
    [],
  );
  const resume = useCallback(() => player.current?.resume(), []);
  const toggle = useCallback(() => player.current?.toggle(), []);
  return { element, state, toggle, resume, sound };
}
