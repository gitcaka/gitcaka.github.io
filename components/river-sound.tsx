'use client';

import { useEffect, useRef, useState } from 'react';
import { useSite } from './site-context';

// A quiet loop of filtered water noise with an original, slowly changing melody.
function makeSound(ctx: AudioContext) {
  const master = ctx.createGain();
  master.gain.setValueAtTime(0, ctx.currentTime);
  master.gain.linearRampToValueAtTime(0.34, ctx.currentTime + 1.1);
  master.connect(ctx.destination);
  const water = ctx.createBufferSource();
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 8, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  water.buffer = buffer;
  water.loop = true;
  const wind = ctx.createBiquadFilter();
  wind.type = 'lowpass';
  wind.frequency.value = 490;
  wind.Q.value = -5;
  const volume = ctx.createGain();
  volume.gain.value = 0.32;
  const tide = ctx.createOscillator();
  tide.frequency.value = 0.11;
  const depth = ctx.createGain();
  depth.gain.value = 0.085;
  tide.connect(depth).connect(volume.gain);
  water.connect(wind).connect(volume).connect(master);
  water.start();
  tide.start();
  const chords = [
    [146.83, 220, 329.63, 440, 554.37],
    [123.47, 185, 293.66, 369.99, 493.88],
    [98, 146.83, 246.94, 329.63, 440],
    [110, 164.81, 277.18, 329.63, 493.88],
  ];
  let index = 0;
  function phrase() {
    const chord = chords[index++ % chords.length];
    chord.forEach((freq, i) => {
      const start = ctx.currentTime + [0, 0.2, 0.95, 2.1, 3.4][i];
      const gain = ctx.createGain();
      const tone = ctx.createOscillator();
      tone.frequency.value = freq;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(
        i < 2 ? 0.11 : 0.065,
        start + (i < 2 ? 1.2 : 0.08),
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 7);
      tone.connect(gain).connect(master);
      tone.start(start);
      tone.stop(start + 7.1);
    });
  }
  phrase();
  const loop = window.setInterval(phrase, 6000);
  return () => {
    window.clearInterval(loop);
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
    window.setTimeout(() => {
      void ctx.close();
    }, 350);
  };
}

export function useRiverSound() {
  const { language } = useSite();
  const zh = language === 'zh';
  const stop = useRef<null | (() => void)>(null);
  const [state, setState] = useState<'quiet' | 'playing' | 'error'>('quiet');
  const playing = state === 'playing';
  useEffect(() => {
    function pause() {
      stop.current?.();
      stop.current = null;
      setState('quiet');
    }
    window.addEventListener('pagehide', pause);
    return () => {
      window.removeEventListener('pagehide', pause);
      stop.current?.();
    };
  }, []);
  const toggle = () => {
    if (stop.current) {
      stop.current();
      stop.current = null;
      setState('quiet');
      return;
    }
    try {
      const ctx = new AudioContext();
      const cleanup = makeSound(ctx);
      stop.current = cleanup;
      setState('playing');
      void ctx.resume().catch(() => {
        if (stop.current === cleanup) {
          cleanup();
          stop.current = null;
          setState('error');
        }
      });
    } catch {
      setState('error');
    }
  };
  return (
    <button
      className="river-sound"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={zh ? '环境音乐' : 'Ambient music'}
    >
      <span aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
      {state === 'error'
        ? zh
          ? '重试播放'
          : 'Retry'
        : zh
          ? playing
            ? '音乐开'
            : '音乐关'
          : playing
            ? 'Sound on'
            : 'Sound off'}
    </button>
  );
}
