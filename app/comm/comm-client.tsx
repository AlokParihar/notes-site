"use client";

import { useEffect, useRef, useState } from "react";
import { FIXES, SPEAK, SPEAK_CHECKS } from "@/lib/comm/content";

const btn = "sticker rounded-xl font-bold text-sm px-5 py-2.5";
const card = "mt-6 rounded-[20px] border-2 border-[var(--rule-bright)] bg-[var(--bg-raised)] p-6";

export default function CommClient() {
  const [tab, setTab] = useState<"speak" | "fix">("speak");
  const tabCls = (on: boolean) =>
    `rounded-xl border-2 px-4 py-1.5 text-sm font-bold ${on ? "bg-[var(--ochre)] text-[var(--on-color)] border-[var(--ochre)]" : "border-[var(--rule-bright)] text-[var(--ink)]"}`;
  return (
    <div className="mt-8">
      <div className="flex gap-2">
        <button className={tabCls(tab === "speak")} aria-pressed={tab === "speak"} onClick={() => setTab("speak")}>Speak it</button>
        <button className={tabCls(tab === "fix")} aria-pressed={tab === "fix"} onClick={() => setTab("fix")}>Fix it</button>
      </div>
      {tab === "speak" ? <Speak /> : <Fix />}
    </div>
  );
}

function Speak() {
  const [i, setI] = useState(0);
  const [left, setLeft] = useState<number | null>(null); // seconds left, null = not started
  const [checks, setChecks] = useState<boolean[]>(() => SPEAK_CHECKS.map(() => false));
  const [audio, setAudio] = useState("");
  const [micNote, setMicNote] = useState("");
  const rec = useRef<MediaRecorder | null>(null);
  const p = SPEAK[i];

  useEffect(() => {
    if (left === null || left <= 0) return;
    const id = window.setTimeout(() => setLeft((v) => (v === null ? v : v - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [left]);

  useEffect(() => () => { if (audio) URL.revokeObjectURL(audio); }, [audio]);

  function stopRec() {
    if (rec.current && rec.current.state !== "inactive") rec.current.stop();
  }

  async function start() {
    setAudio("");
    setMicNote("");
    setChecks(SPEAK_CHECKS.map(() => false));
    setLeft(p.secs);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      mr.ondataavailable = (e) => chunks.push(e.data);
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        setAudio(URL.createObjectURL(new Blob(chunks, { type: mr.mimeType })));
      };
      mr.start();
      rec.current = mr;
    } catch {
      setMicNote("No microphone access, so this round is not recorded. You can still practise with the timer.");
    }
  }

  function finish() {
    stopRec();
    setLeft(0);
  }

  function next() {
    stopRec();
    setLeft(null);
    setAudio("");
    setMicNote("");
    setI((v) => (v + 1 + Math.floor(Math.random() * (SPEAK.length - 1))) % SPEAK.length);
  }

  // Stop the timer's recording automatically when time runs out.
  useEffect(() => {
    if (left === 0) stopRec();
  }, [left]);

  const done = left === 0;
  return (
    <div className={card}>
      <p className="text-xs font-bold tracking-widest text-[var(--label)]">{p.kind.toUpperCase()} · {p.secs} S</p>
      <p className="mt-2 text-2xl font-bold text-[var(--ink)]">{p.text}</p>
      <p className="mt-2 text-sm text-[var(--ink-dim)]">Tip: {p.tip}</p>

      {left === null && (
        <div className="mt-5 flex flex-wrap gap-3">
          <button onClick={start} className={`${btn} bg-[var(--ochre)] text-[var(--on-color)]`}>Start (asks to use the mic)</button>
          <button onClick={next} className={`${btn} bg-[var(--bg-inset)] text-[var(--ink)] !border-[var(--rule-bright)]`}>Another prompt</button>
        </div>
      )}
      {left !== null && !done && (
        <div className="mt-5">
          <p className="text-4xl font-bold text-[var(--ink)]" role="timer">{left} s</p>
          <button onClick={finish} className={`${btn} mt-3 bg-[var(--bg-inset)] text-[var(--ink)] !border-[var(--rule-bright)]`}>I am done</button>
        </div>
      )}
      {micNote && <p className="mt-3 text-sm text-[var(--terra)]">{micNote}</p>}
      {done && (
        <div className="mt-5">
          {audio && (
            <>
              <p className="text-sm font-bold text-[var(--ink)]">Listen to yourself:</p>
              <audio controls src={audio} className="mt-2 w-full" />
            </>
          )}
          <p className="mt-4 text-sm font-bold text-[var(--ink)]">Honest self-check:</p>
          <ul className="mt-2 space-y-2">
            {SPEAK_CHECKS.map((c, k) => (
              <li key={c}>
                <label className="flex items-start gap-2 text-sm text-[var(--ink-dim)]">
                  <input type="checkbox" checked={checks[k]} onChange={() => setChecks((a) => a.map((v, j) => (j === k ? !v : v)))} className="mt-1" />
                  {c}
                </label>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-[var(--ink)]">{checks.filter(Boolean).length} / {SPEAK_CHECKS.length} ticked. Anything unticked is your focus for the next try.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button onClick={start} className={`${btn} bg-[var(--ochre)] text-[var(--on-color)]`}>Try this prompt again</button>
            <button onClick={next} className={`${btn} bg-[var(--bg-inset)] text-[var(--ink)] !border-[var(--rule-bright)]`}>Next prompt</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Fix() {
  const [i, setI] = useState(0);
  const [mine, setMine] = useState("");
  const [shown, setShown] = useState(false);
  const f = FIXES[i];
  function go(d: number) {
    setI((v) => (v + d + FIXES.length) % FIXES.length);
    setMine("");
    setShown(false);
  }
  return (
    <div className={card}>
      <p className="text-xs font-bold tracking-widest text-[var(--label)]">REWRITE · {i + 1} / {FIXES.length} · {f.title.toUpperCase()}</p>
      <p className="mt-3 text-sm text-[var(--ink-dim)]">This is a weak version. Rewrite it better in the box, then compare.</p>
      <p className="mt-2 whitespace-pre-line rounded-lg border-2 border-[var(--terra)] px-3 py-2 text-[var(--ink)]">{f.bad}</p>
      <textarea
        value={mine}
        onChange={(e) => setMine(e.target.value)}
        rows={6}
        aria-label="Your rewrite"
        placeholder="Write your version here (not saved or sent anywhere)"
        className="mt-4 w-full rounded-xl border-2 border-[var(--rule-bright)] bg-[var(--bg-inset)] px-3 py-2 text-[var(--ink)] placeholder:text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
      />
      {!shown ? (
        <button onClick={() => setShown(true)} className={`${btn} mt-3 bg-[var(--ochre)] text-[var(--on-color)]`}>Show a better version</button>
      ) : (
        <div className="mt-4">
          <p className="whitespace-pre-line rounded-lg border-2 border-[var(--sage)] px-3 py-2 text-[var(--ink)]">{f.better}</p>
          <p className="mt-3 text-sm font-bold text-[var(--ink)]">Why it works:</p>
          <ul className="mt-1 list-disc pl-5 text-sm text-[var(--ink-dim)]">
            {f.why.map((w) => (<li key={w}>{w}</li>))}
          </ul>
        </div>
      )}
      <div className="mt-5 flex gap-3">
        <button onClick={() => go(-1)} className={`${btn} bg-[var(--bg-inset)] text-[var(--ink)] !border-[var(--rule-bright)]`}>← Previous</button>
        <button onClick={() => go(1)} className={`${btn} bg-[var(--bg-inset)] text-[var(--ink)] !border-[var(--rule-bright)]`}>Next →</button>
      </div>
    </div>
  );
}
