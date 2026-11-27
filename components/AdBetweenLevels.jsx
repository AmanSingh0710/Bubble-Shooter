import AdBanner from "./AdBanner";

export default function AdBetweenLevels() {
  return (
    <section className="between-level-ad" aria-label="Advertisement between levels">
      <p>Taking a breather? Your next round is ready when you are.</p>
      <AdBanner slot={process.env.NEXT_PUBLIC_ADSENSE_BETWEEN_LEVELS_SLOT} />
    </section>
  );
}
