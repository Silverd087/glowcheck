export interface Tip {
  title: string;
  body: string;
}

const TIPS: Tip[] = [
  {
    title: "sunscreen is the whole game",
    body: "80% of visible aging is UV. SPF every morning beats any serum you'll ever buy.",
  },
  {
    title: "don't trust your bathroom light",
    body: "warm bulbs hide redness. always judge your skin (and scan) in daylight.",
  },
  {
    title: "damp skin drinks better",
    body: "apply hyaluronic acid on damp skin, then seal with moisturizer within a minute.",
  },
  {
    title: "the 60-second cleanse",
    body: "massage cleanser for a full minute. most people quit at 15 seconds.",
  },
  {
    title: "new product? patch test",
    body: "inner forearm, 3 days. a tiny patch of regret beats a full-face flare.",
  },
  {
    title: "your pillowcase counts",
    body: "swap it weekly (or go silk). it's pressed against your face 8 hours a night.",
  },
  {
    title: "boring is beautiful",
    body: "skin barriers love repetition. the glow-up comes from weeks, not hauls.",
  },
  {
    title: "one new active at a time",
    body: "add one product per 2-3 weeks. if something flares, you'll know the culprit.",
  },
  {
    title: "retinol and patience",
    body: "results at week 8-12, not day 3. purging early is normal — flag it if it lasts.",
  },
  {
    title: "hands off the face",
    body: "picking spreads inflammation and leaves marks that outlast the breakout 10x.",
  },
];

export function tipForToday(): Tip {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86400000);
  return TIPS[dayOfYear % TIPS.length];
}
