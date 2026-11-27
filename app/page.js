"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowDownRight, ArrowRight, Award, ChevronRight, Gamepad2, Gift, Heart, Settings2, Sparkles, Target, Timer, Trophy, Volume2 } from "lucide-react";
import AdBanner from "../components/AdBanner";
import Brand from "../components/Brand";
import Modal from "../components/Modal";
import { useGameSave, useGameSetting, useTodayKey, saveSetting, writeSave } from "../game/storage";

const modes = [
  { id: "classic", name: "Classic", caption: "The original pop sensation.", Icon: Gamepad2, color: "lavender", href: "/game?mode=classic" },
  { id: "time-attack", name: "Time attack", caption: "Ninety seconds. Go go go.", Icon: Timer, color: "peach", href: "/game?mode=time-attack" },
  { id: "challenge", name: "Daily challenge", caption: "A fresh puzzle every day.", Icon: Target, color: "mint", href: "/daily" },
  { id: "endless", name: "Endless", caption: "How long can you hold on?", Icon: Sparkles, color: "blue", href: "/game?mode=endless" },
];

export default function HomePage() {
  const save = useGameSave();
  const sound = useGameSetting("sound", true);
  const tutorialSeen = useGameSetting("tutorialSeen", false);
  const [tutorialDismissed, setTutorialDismissed] = useState(false);
  const today = useTodayKey();
  const rewardClaimed = save.dailyReward === today;
  const unlockedLevel = save.unlockedLevel || 1;

  const claimReward = () => {
    writeSave({ dailyReward: today, rewardPoints: (save.rewardPoints || 0) + 250 });
  };

  return (
    <main className="home-page">
      <nav className="site-nav shell">
        <Brand />
        <div className="nav-links"><Link href="/levels">Levels</Link><Link href="/leaderboard">Leaderboard</Link><Link href="/about">About</Link></div>
        <div className="nav-actions">
          <button className="sound-chip" onClick={() => saveSetting("sound", !sound)} aria-label={sound ? "Mute" : "Unmute"}><Volume2 size={16} /><span>{sound ? "Sound on" : "Sound off"}</span></button>
          <Link className="avatar-link" href="/settings" aria-label="Settings"><Settings2 size={17} /></Link>
          <Link className="button button-primary nav-play" href="/game?mode=classic">Play now <ArrowRight size={16} /></Link>
        </div>
      </nav>

      <section className="hero shell">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> YOUR HAPPY PLACE</div>
          <h1>A little pop<br />of <span>joy.</span></h1>
          <p>Take aim, match three, and let the good bubbles roll. Your next five minutes just got a whole lot brighter.</p>
          <div className="hero-buttons">
            <Link href="/game?mode=classic" className="button button-primary button-large">Let&apos;s play <ArrowRight size={19} /></Link>
            <Link href="/levels" className="button button-quiet button-large">Pick a level <ChevronRight size={17} /></Link>
          </div>
          <div className="hero-proof"><div className="proof-avatars"><i>😊</i><i>🧋</i><i>🌈</i><b>+</b></div><span><strong>100 levels</strong> of feel-good fun</span></div>
        </div>
        <div className="hero-art" aria-label="A playful arrangement of colorful bubbles">
          <div className="art-glow" />
          <div className="art-sun">✦</div>
          <div className="art-bubble art-bubble-a">✦</div><div className="art-bubble art-bubble-b" /><div className="art-bubble art-bubble-c">✧</div>
          <div className="art-bubble art-bubble-d" /><div className="art-bubble art-bubble-e">✦</div><div className="art-bubble art-bubble-f" />
          <div className="art-bubble art-bubble-g" /><div className="art-bubble art-bubble-h">✧</div><div className="art-bubble art-bubble-i" />
          <div className="aim-doodle"><ArrowDownRight size={44} /></div>
          <div className="float-note"><Sparkles size={14} /> satisfying, right?</div>
        </div>
        <div className="hero-scroll"><span>SCROLL FOR MORE</span><div /></div>
      </section>

      <div className="home-stats shell">
        <div><span className="stat-icon stat-violet"><Trophy size={18} /></span><strong>100</strong><small>little adventures</small></div>
        <div><span className="stat-icon stat-peach"><Heart size={18} /></span><strong>Free</strong><small>and always will be</small></div>
        <div><span className="stat-icon stat-mint"><Gamepad2 size={18} /></span><strong>Any device</strong><small>pick up & play</small></div>
        <div><span className="stat-icon stat-blue"><Award size={18} /></span><strong>{(save.highScore || 0).toLocaleString()}</strong><small>your best score</small></div>
      </div>

      <section className="modes-section shell" id="modes">
        <div className="section-heading"><div><div className="eyebrow">PICK YOUR KIND OF FUN</div><h2>One game. <span>Four moods.</span></h2></div><Link href="/levels" className="text-link">All 100 levels <ArrowRight size={15} /></Link></div>
        <div className="mode-grid">
          {modes.map(({ id, name, caption, Icon, color, href }, index) => (
            <Link href={href} key={id} className={`mode-card mode-${color}`}>
              <span className="mode-number">0{index + 1}</span><span className="mode-icon"><Icon size={20} /></span>
              <strong>{name}</strong><p>{caption}</p><span className="mode-arrow"><ArrowRight size={16} /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="continue-banner shell">
        <div className="continue-art"><span>✦</span><i /><b /></div>
        <div><div className="eyebrow">YOUR LITTLE JOURNEY</div><h2>Right where you left off.</h2><p>Level {unlockedLevel} is waiting. Your progress is saved automatically.</p></div>
        <Link className="button button-light" href={`/game?level=${unlockedLevel}`}>Continue <ArrowRight size={16} /></Link>
      </section>

      <section className="reward-strip shell">
        <span className="reward-icon"><Gift size={20} /></span><div><strong>{rewardClaimed ? "Your daily joy is claimed!" : "A little something, just for showing up."}</strong><p>{rewardClaimed ? "Come back tomorrow for another daily reward." : "Check in today and add 250 sparkle points to your collection."}</p></div>
        <button className="button button-secondary" disabled={rewardClaimed} onClick={claimReward}>{rewardClaimed ? "Claimed ✓" : "Claim reward"}</button>
      </section>

      <section className="home-ad shell"><AdBanner /></section>

      <footer className="site-footer shell">
        <Brand />
        <span>Made for little breaks and big smiles. © 2026</span>
        <div><Link href="/privacy">Privacy</Link><Link href="/about">About</Link><Link href="/settings">Settings</Link></div>
      </footer>
      {!tutorialSeen && !tutorialDismissed && <Modal title="Ready, aim, pop!" onClose={() => { setTutorialDismissed(true); saveSetting("tutorialSeen", true); }}>
        <p className="modal-body">Move your pointer or finger to aim. Tap or release to shoot. Match three or more bubbles of the same color to pop them — and clear every bubble to win.</p>
        <div className="tutorial-steps"><span>01 <b>Aim</b></span><span>02 <b>Match 3</b></span><span>03 <b>Celebrate</b></span></div>
        <Link className="button button-primary full-button" href="/game?mode=classic" onClick={() => saveSetting("tutorialSeen", true)}>Got it, let&apos;s pop! <ArrowRight size={16} /></Link>
      </Modal>}
    </main>
  );
}
