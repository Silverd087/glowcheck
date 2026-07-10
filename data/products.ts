export type RoutineStep =
  | "cleanser"
  | "serum"
  | "moisturizer"
  | "sunscreen"
  | "treatment";

export type Concern = "hydration" | "redness" | "texture" | "glow";

export interface Product {
  id: string;
  brand: string;
  name: string;
  step: RoutineStep;
  heroIngredient: string;
  concerns: Concern[];
  priceUsd: number;
  url: string;
  blurb: string;
}

export const PRODUCTS: Product[] = [
  {
    id: "cerave-hydrating-cleanser",
    brand: "CeraVe",
    name: "Hydrating Facial Cleanser",
    step: "cleanser",
    heroIngredient: "ceramides + hyaluronic acid",
    concerns: ["hydration", "redness"],
    priceUsd: 16,
    url: "https://www.cerave.com/skincare/cleansers/hydrating-facial-cleanser",
    blurb: "The boring-in-a-good-way cleanser. Won't strip your barrier.",
  },
  {
    id: "vanicream-gentle-cleanser",
    brand: "Vanicream",
    name: "Gentle Facial Cleanser",
    step: "cleanser",
    heroIngredient: "glycerin, fragrance-free",
    concerns: ["redness"],
    priceUsd: 12,
    url: "https://www.vanicream.com/product/gentle-facial-cleanser",
    blurb: "Zero drama for reactive skin. Dermatologist comfort pick.",
  },
  {
    id: "ordinary-niacinamide",
    brand: "The Ordinary",
    name: "Niacinamide 10% + Zinc 1%",
    step: "serum",
    heroIngredient: "niacinamide",
    concerns: ["redness", "texture"],
    priceUsd: 6,
    url: "https://theordinary.com/en-us/niacinamide-10-zinc-1-serum-100436.html",
    blurb: "The internet's favorite redness-calmer. Costs less than lunch.",
  },
  {
    id: "ordinary-hyaluronic",
    brand: "The Ordinary",
    name: "Hyaluronic Acid 2% + B5",
    step: "serum",
    heroIngredient: "hyaluronic acid",
    concerns: ["hydration", "glow"],
    priceUsd: 9,
    url: "https://theordinary.com/en-us/hyaluronic-acid-2-b5-serum-100418.html",
    blurb: "Moisture magnet. Apply on damp skin, seal it in after.",
  },
  {
    id: "goodmolecules-discoloration",
    brand: "Good Molecules",
    name: "Discoloration Correcting Serum",
    step: "serum",
    heroIngredient: "tranexamic acid",
    concerns: ["texture", "glow"],
    priceUsd: 12,
    url: "https://www.goodmolecules.com/products/discoloration-correcting-serum",
    blurb: "For post-breakout marks that overstay their welcome.",
  },
  {
    id: "larocheposay-cicaplast",
    brand: "La Roche-Posay",
    name: "Cicaplast Baume B5+",
    step: "treatment",
    heroIngredient: "panthenol + madecassoside",
    concerns: ["redness", "hydration"],
    priceUsd: 15,
    url: "https://www.laroche-posay.us/cicaplast-balm-b5.html",
    blurb: "Barrier-repair icon. Slug with it on angry-skin nights.",
  },
  {
    id: "cerave-pm",
    brand: "CeraVe",
    name: "PM Facial Moisturizing Lotion",
    step: "moisturizer",
    heroIngredient: "niacinamide + ceramides",
    concerns: ["hydration", "redness"],
    priceUsd: 17,
    url: "https://www.cerave.com/skincare/moisturizers/pm-facial-moisturizing-lotion",
    blurb: "Lightweight night moisturizer that quietly does everything.",
  },
  {
    id: "neutrogena-hydroboost",
    brand: "Neutrogena",
    name: "Hydro Boost Water Gel",
    step: "moisturizer",
    heroIngredient: "hyaluronic acid",
    concerns: ["hydration", "glow"],
    priceUsd: 20,
    url: "https://www.neutrogena.com/products/skincare/neutrogena-hydro-boost-water-gel",
    blurb: "Gel texture, zero grease. Dewy without the shine.",
  },
  {
    id: "beautyofjoseon-relief-sun",
    brand: "Beauty of Joseon",
    name: "Relief Sun: Rice + Probiotics SPF50+",
    step: "sunscreen",
    heroIngredient: "rice extract, no white cast",
    concerns: ["glow", "texture"],
    priceUsd: 18,
    url: "https://beautyofjoseon.com/products/relief-sun-rice-probiotics",
    blurb: "The sunscreen TikTok made famous. Feels like a serum.",
  },
  {
    id: "eltamd-uv-clear",
    brand: "EltaMD",
    name: "UV Clear SPF 46",
    step: "sunscreen",
    heroIngredient: "zinc oxide + niacinamide",
    concerns: ["redness"],
    priceUsd: 43,
    url: "https://eltamd.com/products/uv-clear-broad-spectrum-spf-46",
    blurb: "The derm-office classic for sensitive, breakout-prone skin.",
  },
];
