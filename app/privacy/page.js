import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Brand from "../../components/Brand";

export const metadata = { title: "Privacy policy", description: "How Bubble Shooter handles your data and preferences." };

export default function PrivacyPage() {
  return (
    <main className="subpage">
      <header className="subpage-nav shell"><Brand /><Link href="/" className="text-link"><ArrowLeft size={15} /> Home</Link></header>
      <article className="prose-page shell"><div className="eyebrow">THE SHORT, FRIENDLY VERSION</div><h1>Your bubbles are <span>your business.</span></h1><p className="lead">Last updated: November 27, 2026</p>
        <h2>What this game stores</h2><p>Bubble Shooter saves your level progress, scores, daily reward status, guest name, and preferences in local storage on your device. This information is not sent to our game servers.</p>
        <h2>Advertising</h2><p>This project may display Google AdSense advertisements when the publisher configures valid ad identifiers. Google and its partners may use cookies or similar technologies to personalize ads, measure performance, and limit repeated ads, subject to your settings and applicable law. Ads are placed outside the active game canvas and are never presented as game controls.</p>
        <h2>Your choices</h2><p>You can clear this game&apos;s local data through your browser&apos;s site settings. You can also mute game sounds in Settings. If advertising is enabled, use your browser or Google ad settings to manage personalization and consent choices.</p>
        <h2>Children and contact</h2><p>This is a general-audience casual game and does not ask for account details. For questions about privacy, contact the site operator responsible for your deployment.</p>
        <p className="privacy-note">This sample policy is provided for this game project and is not legal advice. Update it to reflect your deployment, ad configuration, and jurisdiction before publishing.</p>
        <Link className="button button-primary" href="/">Back to the game</Link>
      </article>
      <footer className="site-footer shell"><Brand /><span>Privacy matters.</span></footer>
    </main>
  );
}
