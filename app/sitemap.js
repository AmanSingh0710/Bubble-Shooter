export default function sitemap() {
  const baseUrl = "https://bubble-shooter-game.vercel.app";
  return ["", "/game", "/levels", "/daily", "/leaderboard", "/settings", "/privacy", "/about"].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.6,
  }));
}
