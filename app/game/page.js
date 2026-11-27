"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Maximize, Trophy } from "lucide-react";
import AdBanner from "../../components/AdBanner";
import AdBetweenLevels from "../../components/AdBetweenLevels";
import GameCanvas from "../../components/GameCanvas";
import GameHeader from "../../components/GameHeader";
import GameOverModal from "../../components/GameOverModal";
import LevelCompleteModal from "../../components/LevelCompleteModal";
import { readSave, writeSave, useGameSave, useGameSetting, saveSetting } from "../../game/storage";

function GameContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const savedProgress = useGameSave();
  const sound = useGameSetting("sound", true);
  const requestedMode = searchParams.get("mode");
  const mode = ["classic", "time-attack", "challenge", "endless"].includes(requestedMode) ? requestedMode : "classic";
  const requestedLevel = Number(searchParams.get("level")) || savedProgress.unlockedLevel || 1;
  const level = Math.min(100, Math.max(1, requestedLevel));
  const [paused, setPaused] = useState(false);
  const [status, setStatus] = useState({ score: 0, target: 900, shots: 0 });
  const [result, setResult] = useState(null);
  const [restartToken, setRestartToken] = useState(0);

  useEffect(() => {
    writeSave({ currentLevel: level });
  }, [level]);

  const handleStatus = useCallback((data) => setStatus(data), []);
  const handleResult = useCallback((outcome) => {
    setResult(outcome);
    setPaused(false);
    const saved = readSave();
    const entry = { level, mode, score: outcome.score, date: new Date().toISOString() };
    const scores = [entry, ...(saved.scores || [])].sort((a, b) => b.score - a.score).slice(0, 25);
    const updates = { scores, highScore: Math.max(saved.highScore || 0, outcome.score) };
    if (outcome.type === "complete" && mode === "classic") {
      updates.completedLevels = [...new Set([...(saved.completedLevels || []), level])];
      updates.unlockedLevel = Math.max(saved.unlockedLevel || 1, Math.min(100, level + 1));
    }
    if (mode === "challenge" && outcome.type === "complete") {
      updates.dailyChallengeDate = new Date().toISOString().slice(0, 10);
      updates.dailyChallengeScore = Math.max(saved.dailyChallengeScore || 0, outcome.score);
    }
    writeSave(updates);
  }, [level, mode]);

  const restart = () => {
    setResult(null);
    setPaused(false);
    setRestartToken((token) => token + 1);
  };
  const nextLevel = () => {
    const next = Math.min(100, level + 1);
    setResult(null);
    router.replace(`/game?mode=${mode}&level=${next}`);
  };
  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    } catch (error) {
      console.error("Fullscreen is unavailable in this browser.", error);
    }
  };
  const toggleSound = () => {
    saveSetting("sound", !sound);
  };

  return (
    <main className="game-page">
      <div className="game-shell">
        <GameHeader level={level} mode={mode} score={status.score} paused={paused} onPause={() => setPaused((value) => !value)}
          onRestart={restart} sound={sound} onSound={toggleSound} />
        <div className="game-intro-row"><div><h1>Find your <span>flow.</span></h1><p>Aim with your finger or pointer. Release to send a bubble soaring.</p></div>
          <div className="game-intro-actions"><Link href="/levels" className="text-link">Level map <Trophy size={15} /></Link><button className="icon-button fullscreen-button" onClick={toggleFullscreen} aria-label="Toggle fullscreen"><Maximize size={17} /></button></div>
        </div>
        <GameCanvas key={`${mode}-${level}-${restartToken}`} level={level} mode={mode} paused={paused} onPause={() => setPaused(false)}
          onStatus={handleStatus} onResult={handleResult} restartToken={restartToken} sound={sound} />
        <AdBanner slot={process.env.NEXT_PUBLIC_ADSENSE_GAME_SLOT} />
        {result?.type === "complete" && <AdBetweenLevels />}
      </div>
      {result?.type === "over" && <GameOverModal score={result.score} onRestart={restart} />}
      {result?.type === "complete" && <LevelCompleteModal level={level} score={result.score} bonus={result.bonus}
        onNext={nextLevel} onRestart={restart} />}
    </main>
  );
}

export default function GamePage() {
  return <Suspense fallback={<main className="game-page"><div className="game-shell">Loading your game…</div></main>}><GameContent /></Suspense>;
}
