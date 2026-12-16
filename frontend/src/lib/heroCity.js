const DEFAULT_HERO = {
  id: "cdmx",
  src: `${process.env.PUBLIC_URL || ""}/hero/cdmx.webp`,
};

// The visitor's city is resolved in public/index.html (timezone only, no network)
// so the matching image can start downloading before the JS bundle runs.
export function getHeroCity() {
  const hero = typeof window !== "undefined" ? window.__HERO__ : null;
  return hero && hero.id && hero.src ? hero : DEFAULT_HERO;
}
