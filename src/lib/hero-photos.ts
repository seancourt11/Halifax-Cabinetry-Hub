/** Full-bleed hero masters. Files live in public/images/heroes with human names. */
export type HeroVariant = { width: number; height: number };

export type PublicHero = {
  src: string;
  width: number;
  height: number;
  variants: readonly HeroVariant[];
};

function hero(
  name: string,
  variants: readonly HeroVariant[],
): PublicHero {
  const full = variants[variants.length - 1];
  return {
    src: `/images/heroes/${name}-${full.width}.webp`,
    width: full.width,
    height: full.height,
    variants,
  };
}

export const glenHavenOakIslandHero = hero("glen-haven-oak-island-kitchen", [
  { width: 480, height: 539 },
  { width: 800, height: 898 },
  { width: 1280, height: 1436 },
]);

export const whiteCabinetsBrassHoodHero = hero("white-cabinets-brass-hood", [
  { width: 480, height: 599 },
  { width: 800, height: 998 },
  { width: 1280, height: 1597 },
]);

export const monctonFireplaceHero = hero("moncton-fireplace-built-ins", [
  { width: 480, height: 360 },
  { width: 800, height: 600 },
  { width: 1600, height: 1200 },
]);

export const modernMarbleKitchenHero = hero("modern-marble-kitchen", [
  { width: 480, height: 320 },
  { width: 800, height: 533 },
  { width: 1500, height: 1000 },
]);

export const publicHeroes = [
  glenHavenOakIslandHero,
  whiteCabinetsBrassHoodHero,
  monctonFireplaceHero,
  modernMarbleKitchenHero,
] as const;
