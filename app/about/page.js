import Link from "next/link";
import { ArrowLeft, Heart, Sparkles } from "lucide-react";
import Brand from "../../components/Brand";

export const metadata = { title: "About", description: "A little about Bubble Shooter and the people behind the pops." };

export default function AboutPage() {
  return (
    <main className="subpage">
      <header className="subpage-nav shell"><Brand /><Link href="/" className="text-link"><ArrowLeft size={15} /> Home</Link></header>
      <article className="prose-page shell"><div className="eyebrow"><Sparkles size={14} /> THE STORY BEHIND THE POP</div><h1>Small game. <span>Big exhale.</span></h1><p className="lead">Bubble Shooter is a tiny pocket of color for the in-between moments — made to be picked up quickly and put down with a smile.</p>
        <div className="about-illustration"><span>🔴</span><span>🟡</span><span>🟢</span><span>🔵</span><span>🟣</span></div>
        <h2>Made for everyone</h2><p>No account to create, no download to wait for, no pressure to keep up. Your progress stays on your device, and a new daily challenge is waiting whenever you are.</p>
        <h2>Made with <Heart size={20} className="inline-heart" fill="currentColor" /></h2><p>Thoughtful little touches, friendly colors, and classic match-three gameplay. Have fun out there.</p>
        <Link className="button button-primary" href="/game?mode=classic">Go pop some bubbles</Link>
      </article>
      <footer className="site-footer shell"><Brand /><Link href="/privacy" className="text-link">Privacy policy</Link></footer>
    </main>
  );
}
