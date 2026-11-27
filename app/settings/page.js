"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, CircleHelp, Maximize, RotateCcw, Volume2 } from "lucide-react";
import Brand from "../../components/Brand";
import { saveSetting, useGameSetting } from "../../game/storage";

export default function SettingsPage() {
  const router = useRouter();
  const sound = useGameSetting("sound", true);
  const playerName = useGameSetting("playerName", "Guest player");
  const [saved, setSaved] = useState(false);
  const save = () => {
    saveSetting("sound", sound);
    saveSetting("playerName", playerName.trim() || "Guest player");
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };
  const fullscreen = async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    } catch (error) {
      console.error("Fullscreen is unavailable in this browser.", error);
    }
  };
  const replayTutorial = () => {
    saveSetting("tutorialSeen", false);
    router.push("/");
  };
  return (
    <main className="subpage">
      <header className="subpage-nav shell"><Brand /><Link href="/" className="text-link"><ArrowLeft size={15} /> Home</Link></header>
      <section className="subpage-hero shell"><div className="eyebrow">MAKE IT YOURS</div><h1>Your game, <span>your way.</span></h1><p>A couple of little details, exactly how you like them.</p></section>
      <section className="settings-card shell">
        <div className="setting-item"><div className="setting-icon"><Volume2 size={18} /></div><div className="setting-description"><strong>Sound & music</strong><span>Bubble pops, shots, and the little melody.</span></div><button className={`toggle ${sound ? "on" : ""}`} onClick={() => saveSetting("sound", !sound)} role="switch" aria-checked={sound} aria-label="Toggle sound"><i /></button></div>
        <label className="setting-item"><div className="setting-icon"><span>🙂</span></div><div className="setting-description"><strong>Guest name</strong><span>Stored only on this device.</span></div><input className="setting-input" value={playerName} onChange={(event) => saveSetting("playerName", event.target.value)} maxLength={24} /></label>
        <button className="setting-item setting-action" onClick={fullscreen}><div className="setting-icon"><Maximize size={17} /></div><div className="setting-description"><strong>Fullscreen</strong><span>Make a little more room for the bubbles.</span></div><span className="setting-action-label">Toggle <Maximize size={15} /></span></button>
        <button className="setting-item setting-action" onClick={replayTutorial}><div className="setting-icon"><CircleHelp size={18} /></div><div className="setting-description"><strong>How to play</strong><span>See the quick tutorial again next time you visit home.</span></div><span className="setting-action-label">Show tutorial <RotateCcw size={15} /></span></button>
        <div className="settings-save"><span>Guest mode · progress lives in your browser</span><button className="button button-primary" onClick={save}>{saved ? <><Check size={16} /> Saved</> : "Save settings"}</button></div>
      </section>
      <footer className="site-footer shell"><Brand /><Link href="/privacy" className="text-link">Privacy policy</Link></footer>
    </main>
  );
}
