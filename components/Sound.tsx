'use client';

import { useEffect, useSyncExternalStore } from 'react';
import Icon from '@/components/Icon';

// Two tiny recordings from kenney.nl (free for any use). To change a sound, replace its file in public/sounds:
//   tap.wav     a soft "tock" for a tap or click
//   scroll.wav  one small tick, like turning the wheel of a watch
// Browsers keep every website silent until the visitor's first tap, click or key press.
const LOUDNESS = { tap: 0.35, scroll: 0.1 };
const SCROLL_STEP = 110; // px between two ticks

type Name = keyof typeof LOUDNESS;
const recordings: { [name in Name]?: AudioBuffer } = {};
let audio: (AudioContext & { setSinkId?: (id: string) => Promise<void> }) | undefined;
let speaker: Promise<void> | undefined;
let rest: ReturnType<typeof setTimeout> | undefined;

async function load(name: Name) {
  try {
    const file = await fetch(`/sounds/${name}.wav`);
    recordings[name] = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(await file.arrayBuffer());
  } catch {} // no recording: the shop works the same without sounds
}

/** Plays one sound, if the visitor wants sounds and the browser allows them yet. */
async function play(name: Name) {
  if (!isOn() || !recordings[name] || !navigator.userActivation?.hasBeenActive) return;
  try {
    if (!audio) {
      // Looking for the speaker freezes Chrome for up to 0.2 s, so it starts without one and connects it in the background.
      audio = new AudioContext({ sinkId: { type: 'none' } } as AudioContextOptions);
      speaker = audio.setSinkId?.('');
    }
    if (audio.state !== 'running') audio.resume().catch(() => {});
    clearTimeout(rest);
    rest = setTimeout(() => audio?.suspend().catch(() => {}), 3000); // let the phone's audio chip sleep
    await speaker;
    const sound = audio.createBufferSource();
    const volume = audio.createGain();
    sound.buffer = recordings[name];
    sound.playbackRate.value = 0.97 + Math.random() * 0.06; // never exactly the same twice, easier on the ear
    volume.gain.value = LOUDNESS[name];
    sound.connect(volume).connect(audio.destination);
    sound.start();
  } catch {} // no speaker
}

// The visitor's choice, remembered in their browser.
let muted: boolean | undefined;
const isOn = () => {
  try {
    muted ??= localStorage.getItem('sound') === 'off';
  } catch {} // storage blocked: the button still works until the page is closed
  return !muted;
};
const onChange = (update: () => void) => {
  addEventListener('soundchange', update);
  return () => removeEventListener('soundchange', update);
};

export default function Sound() {
  useEffect(() => {
    load('tap');
    load('scroll');
    let place = scrollY;
    let time = 0;
    const tap = () => void play('tap');
    const scroll = () => {
      if (Math.abs(scrollY - place) < SCROLL_STEP) return;
      place = scrollY;
      const now = performance.now();
      if (now - time < 50) return;
      time = now;
      play('scroll');
    };
    addEventListener('click', tap);
    addEventListener('scroll', scroll, { passive: true });
    return () => {
      removeEventListener('click', tap);
      removeEventListener('scroll', scroll);
    };
  }, []);
  return null;
}

export function SoundButton() {
  const on = useSyncExternalStore(onChange, isOn, () => true);
  return (
    <button
      type="button"
      aria-label="Sound"
      aria-pressed={on}
      title={on ? 'Turn sound off' : 'Turn sound on'}
      onClick={() => {
        muted = on;
        dispatchEvent(new Event('soundchange'));
        try {
          localStorage.setItem('sound', on ? 'off' : 'on');
        } catch {}
      }}
      className="flex size-10 items-center justify-center rounded-full transition-colors hover:text-gold"
    >
      <Icon name={on ? 'sound' : 'mute'} />
    </button>
  );
}
