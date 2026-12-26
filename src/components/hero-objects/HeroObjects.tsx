import { PROJECTS } from "@/lib/projects";
import HeroObjectsClient, { type HeroItem } from "./HeroObjectsClient";

/**
 * Order of the chain, top left to bottom right, and the case study each piece
 * opens. Names and categories come from projects.ts, so the hover label never
 * disagrees with the case study. A piece whose project is missing or marked
 * `draft` is left out of the chain entirely (Spike's K9 Fund is held back, so
 * its sticker isn't shown).
 */
const CHAIN: [key: string, slug: string][] = [
  ["laptop", "creative-operations-marketing-bench"],
  ["keys", "friends-rehab"],
  ["pfc", "premier-friends-club"],
  ["spikes", "spikes-k9-fund"],
  ["carelon", "beacon-carelon-transformation"],
  ["cqap", "cqap"],
  ["sos", "stamp-out-stigma"],
  ["sft", "special-forces-trust"],
  ["teeth", "pathway-dental"],
  ["fd", "field-day"],
  ["colony", "colony-coffee"],
];

export default function HeroObjects() {
  const items: HeroItem[] = CHAIN.flatMap(([key, slug]) => {
    const p = PROJECTS.find((x) => x.slug === slug && !x.draft);
    return p
      ? [{ key, name: p.title, meta: p.category, href: `/work/${slug}` }]
      : [];
  });
  return <HeroObjectsClient items={items} />;
}
