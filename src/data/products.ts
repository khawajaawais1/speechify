import { DISHES, GEN, PHOTOS } from "./site";

export type Tag = "veg" | "vegan" | "spicy" | "mild" | "chef" | "new" | "gf";
export type CategoryId =
  | "platters" | "deals" | "indian-mains" | "biryani" | "indian-starters"
  | "pizza" | "vegan-pizza" | "kebab" | "voner" | "falafel" | "salads" | "drinks";

export type Bi = { en: string; fi: string };
export type PlatterBox = { title: Bi; items: Bi[] };

export type Product = {
  id: string;
  cat: CategoryId;
  name: string;
  nameFi?: string;
  desc: string;
  descFi?: string;
  price: number;          // list price €
  offer?: number;         // promo price € (10% house discount / campaign)
  tags?: Tag[];
  /** Omit when there is no real photo — <DishTile /> renders a branded tile. */
  img?: string;
  /**
   * `img` is a product packshot (a can or bottle cut out on white), not a plated
   * dish. Cropping one to fill a 4:3 frame slices the top and bottom off the can,
   * so these are letterboxed inside the frame instead: contained, padded, and on
   * a white ground that meets the studio background seamlessly. Colour grading is
   * also skipped — a warm tint on a Pepsi can just makes the brand blue look off.
   */
  packshot?: boolean;
  /**
   * `img` is a campaign poster (the Christmas platter flyers), not a dish photo.
   * The poster's own text carries the offer, so it is shown whole: contained on
   * a dark ground in a taller frame, never cropped and never colour-graded.
   */
  poster?: boolean;
  /**
   * Take-away only: no delivery. A basket holding any of these is switched to
   * pickup in the cart, and the checkout route refuses a delivery order for it.
   */
  pickupOnly?: boolean;
  /**
   * Show the whole photo, never cropped to fill the card's 4:3 frame. Used for
   * the platters, where cropping cuts boxes off. The frame's spare space is
   * filled with a blurred copy of the same photo rather than empty bars.
   */
  whole?: boolean;
  /**
   * What is in the box(es), item by item, for platters and packs. Rendered as
   * a "What's inside" list on the card so a customer can see every item
   * before ordering. `desc` stays as the one-line summary (search, Stripe).
   */
  contents?: PlatterBox[];
  hero?: boolean;         // featured on home page
};

/**
 * Christmas season switch for the platter offers.
 *
 * true  → shown as "Christmas Offers / Joulutarjoukset" with a festive badge.
 * false → the same products, prices and pickup-only rule, shown as
 *         "Platter Offers / Platteritarjoukset" with no Christmas branding.
 *
 * The offers run on after Christmas, so this is the only thing to change when
 * the season ends. (The original posters in public/christmas/ say "Jouluplatter";
 * so do the copies in public/offers/ — swap those when new flyers are made.)
 */
export const CHRISTMAS = true;

export const CATEGORIES: {
  id: CategoryId;
  label: { en: string; fi: string };
  blurb: { en: string; fi: string };
  img: string;
}[] = [
  {
    id: "platters",
    label: CHRISTMAS ? { en: "Christmas Offers", fi: "Joulutarjoukset" } : { en: "Platter Offers", fi: "Platteritarjoukset" },
    blurb: CHRISTMAS ? { en: "Christmas platters · pickup only", fi: "Jouluplatterit · vain nouto" } : { en: "Platters · pickup only", fi: "Platterit · vain nouto" },
    img: "/offers/p10-chicken-biryani.jpg" },
  { id: "deals", label: { en: "Deals", fi: "Tarjoukset" }, blurb: { en: "Limited campaign prices", fi: "Rajoitetut kampanjahinnat" }, img: PHOTOS.food1 },
  { id: "indian-mains", label: { en: "Indian Mains", fi: "Intialaiset pääruoat" }, blurb: { en: "Served with rice & naan", fi: "Riisin ja naanin kera" }, img: PHOTOS.food2 },
  { id: "biryani", label: { en: "Biryani", fi: "Biryani" }, blurb: { en: "Dum-cooked, saffron & raita", fi: "Dum-kypsennetty, sahrami ja raita" }, img: "/menu/murgh-biryani.jpg" },
  { id: "indian-starters", label: { en: "Starters", fi: "Alkupalat" }, blurb: { en: "Crisp, hot, made to order", fi: "Rapeaa ja kuumaa" }, img: "/menu/onion-pakoda.jpg" },
  { id: "pizza", label: { en: "Pizza", fi: "Pizzat" }, blurb: { en: "Stone-baked classics", fi: "Kiviuunipizzat" }, img: "/menu/pizza_2.jpg" },
  { id: "vegan-pizza", label: { en: "Vegan Pizza", fi: "Vegaanipizzat" }, blurb: { en: "100% plant based", fi: "100% kasvipohjainen" }, img: GEN.pizzaVegan },
  { id: "kebab", label: { en: "Kebab", fi: "Kebabit" }, blurb: { en: "From the vertical grill", fi: "Pystygrillistä" }, img: "/menu/kebab.jpg" },
  { id: "voner", label: { en: "Vöner", fi: "Vöner" }, blurb: { en: "Vegan döner", fi: "Vegaaninen döner" }, img: "/menu/voner-plate.jpg" },
  { id: "falafel", label: { en: "Falafel", fi: "Falafelit" }, blurb: { en: "House-made chickpea", fi: "Talon oma kikherne" }, img: "/menu/falafel-iskender.jpg" },
  { id: "salads", label: { en: "Salads", fi: "Salaatit" }, blurb: { en: "Fresh & generous", fi: "Tuoreita ja runsaita" }, img: "/menu/salad-greek.jpg" },
  // A square lineup on a warm ground rather than the white one used on the menu
  // page: this tile carries white text over a dark scrim, and a white image
  // would glare next to ten food photographs. The drinks sit in the upper two
  // thirds so the scrim has clear space to land on.
  { id: "drinks", label: { en: "Drinks", fi: "Juomat" }, blurb: { en: "Cold from the fridge", fi: "Kylmää kaapista" }, img: "/menu/drinks-tile.jpg" },
];

const P = (p: Product) => p;

/* Platter contents: [English, Finnish] pairs, Finnish as on the posters. */
type Pair = [string, string];
const box = (en: string, fi: string, items: Pair[]): PlatterBox => ({
  title: { en, fi },
  items: items.map(([e, f]) => ({ en: e, fi: f })),
});
const SINGLE: Pair = ["Single serving", "Yhden hengen annos"];
const BOX = (n: number): Pair => [`Box ${n}`, `Laatikko ${n}`];
const EXTRA: Pair = ["Also included", "Lisäksi"];
const BUTTER_CHICKEN: Pair = ["Butter Chicken", "Voikana"];
const LAMB_TIKKA: Pair = ["Lamb Tikka Masala", "Lammas Tikka Masala"];
const PALAK_PANEER: Pair = ["Palak Paneer", "Palak Paneer"];
const DAAL_TARKA: Pair = ["Daal Tarka", "Daal Tarka"];
const TARKA_DAAL: Pair = ["Tarka Daal", "Tarka Daal"];
const CHICKEN_BIRYANI: Pair = ["Chicken Biryani", "Kana Biryani"];
const LAMB_BIRYANI: Pair = ["Lamb Biryani", "Lammas Biryani"];
const VEG_BIRYANI: Pair = ["Vegetable Biryani", "Kasvis Biryani"];
const RICE: Pair = ["Rice", "Riisi"];
const RAITA: Pair = ["Raita", "Raita"];
const PAKORA: Pair = ["Pakora", "Pakora"];
const NAAN: Pair = ["Naan", "Naan"];
const NAANS = (n: number): Pair => [`${n} naan`, `${n} naan`];
const SOFT_DRINK: Pair = ["1.5 L soft drink", "1,5 l virvoitusjuoma"];
const PIZZAS_3: Pair = ["3 pizzas of your choice (write them in the note to the kitchen)", "3 pizzaa oman valinnan mukaan (kirjoita ne viestiin keittiölle)"];
const FAMILY_4_BOXES: PlatterBox[] = [
  box(...BOX(1), [LAMB_TIKKA, DAAL_TARKA, ["French fries", "Ranskalaiset"], NAANS(8)]),
  box(...BOX(2), [BUTTER_CHICKEN, RICE, PALAK_PANEER]),
  box(...BOX(3), [CHICKEN_BIRYANI, PAKORA, RAITA]),
  box(...BOX(4), [LAMB_BIRYANI, ["4 samosas", "4 samosaa"], RAITA]),
];

export const PRODUCTS: Product[] = [
  /* ---------------- PLATTER OFFERS ----------------
   * From the restaurant's posters (originals in public/christmas/). The copies
   * in public/offers/ are the same posters with the printed price and item
   * text taken out: the site shows the price, and "What's inside" lists items.
   * Pickup only. The poster numbering (P1, P2 …) is kept so staff and
   * customers mean the same box. These continue after Christmas: only the
   * festive labelling is seasonal — see CHRISTMAS above.
   */
  P({ id: "xmas-naan-10", cat: "platters", name: "10 Naan Pack", nameFi: "10 Naan / Leipä Paketti", desc: "Ten freshly baked naan breads.", descFi: "Kymmenen tuoretta naan-leipää.", price: 5.99, tags: ["veg"], img: "/offers/naan-10-pack.jpg", pickupOnly: true, whole: true,
    contents: [box("Pack", "Paketti", [["10 naan breads", "10 naan-leipää"]])] }),
  P({ id: "xmas-p1", cat: "platters", name: "P1 – Tarka Daal Platter", nameFi: "P1 – Tarka Daal -annos", desc: "Single serving: Tarka Daal, rice, raita, naan.", descFi: "Yhden hengen annos: Tarka Daal, riisi, raita, naan.", price: 6.99, tags: ["veg"], img: "/offers/p1-tarka-daal.jpg", pickupOnly: true, whole: true,
    contents: [box(...SINGLE, [TARKA_DAAL, RICE, RAITA, NAAN])] }),
  P({ id: "xmas-p2", cat: "platters", name: "P2 – Butter Chicken Platter", nameFi: "P2 – Voikana-annos", desc: "Single serving: Butter Chicken, rice.", descFi: "Yhden hengen annos: Voikana, riisi.", price: 8.99, img: "/offers/p2-butter-chicken.jpg", pickupOnly: true, whole: true,
    contents: [box(...SINGLE, [BUTTER_CHICKEN, RICE])] }),
  P({ id: "xmas-p3", cat: "platters", name: "P3 – Palak Paneer Platter", nameFi: "P3 – Palak Paneer -annos", desc: "Single serving: Palak Paneer, rice.", descFi: "Yhden hengen annos: Palak Paneer, riisi.", price: 7.99, tags: ["veg"], img: "/offers/p3-palak-paneer.jpg", pickupOnly: true, whole: true,
    contents: [box(...SINGLE, [PALAK_PANEER, RICE])] }),
  P({ id: "xmas-p4", cat: "platters", name: "P4 – Butter Chicken & Palak Paneer", nameFi: "P4 – Voikana & Palak Paneer", desc: "Single serving: Butter Chicken, Palak Paneer, rice.", descFi: "Yhden hengen annos: Voikana, Palak Paneer, riisi.", price: 11.99, img: "/offers/p4-butter-chicken-palak.jpg", pickupOnly: true, whole: true,
    contents: [box(...SINGLE, [BUTTER_CHICKEN, PALAK_PANEER, RICE])] }),
  P({ id: "xmas-p5", cat: "platters", name: "P5 – Butter Chicken & Daal Tarka", nameFi: "P5 – Voikana & Daal Tarka", desc: "Single serving: Butter Chicken, Daal Tarka, rice.", descFi: "Yhden hengen annos: Voikana, Daal Tarka, riisi.", price: 11.99, img: "/offers/p5-butter-chicken-daal.jpg", pickupOnly: true, whole: true,
    contents: [box(...SINGLE, [BUTTER_CHICKEN, DAAL_TARKA, RICE])] }),
  P({ id: "xmas-two-box", cat: "platters", name: "Platter – 2 Boxes", nameFi: "Platter – 2 laatikkoa", desc: "Box 1: Butter Chicken, Daal Tarka, rice, 4 naan. Box 2: Palak Paneer, pakora, raita.", descFi: "Laatikko 1: Voikana, Daal Tarka, riisi, 4 naan. Laatikko 2: Palak Paneer, pakora, raita.", price: 15.99, img: "/offers/two-box-platter.jpg", pickupOnly: true, whole: true,
    contents: [
      box(...BOX(1), [BUTTER_CHICKEN, DAAL_TARKA, RICE, NAANS(4)]),
      box(...BOX(2), [PALAK_PANEER, PAKORA, RAITA]),
    ] }),
  P({ id: "xmas-p8", cat: "platters", name: "P8 – 2 Boxes", nameFi: "P8 – 2 laatikkoa", desc: "Box 1: Lamb Tikka Masala, Daal Tarka, rice. Box 2: Butter Chicken, Palak Paneer, pakora, raita.", descFi: "Laatikko 1: Lammas Tikka Masala, Daal Tarka, riisi. Laatikko 2: Voikana, Palak Paneer, pakora, raita.", price: 22.99, img: "/offers/p8-two-boxes.jpg", pickupOnly: true, whole: true,
    contents: [
      box(...BOX(1), [LAMB_TIKKA, DAAL_TARKA, RICE]),
      box(...BOX(2), [BUTTER_CHICKEN, PALAK_PANEER, PAKORA, RAITA]),
    ] }),
  P({ id: "xmas-p10", cat: "platters", name: "P10 – Chicken Biryani & Raita", nameFi: "P10 – Kana Biryani & Raita", desc: "Chicken Biryani with raita.", descFi: "Kana Biryani ja raita.", price: 9.99, img: "/offers/p10-chicken-biryani.jpg", pickupOnly: true, whole: true,
    contents: [box("Box", "Laatikko", [CHICKEN_BIRYANI, RAITA])] }),
  P({ id: "xmas-p11", cat: "platters", name: "P11 – Lamb Biryani & Raita", nameFi: "P11 – Lammas Biryani & Raita", desc: "Lamb Biryani with raita.", descFi: "Lammas Biryani ja raita.", price: 11.99, img: "/offers/p11-lamb-biryani.jpg", pickupOnly: true, whole: true,
    contents: [box("Box", "Laatikko", [LAMB_BIRYANI, RAITA])] }),
  P({ id: "xmas-p12", cat: "platters", name: "P12 – Vegetable Biryani & Raita", nameFi: "P12 – Kasvis Biryani & Raita", desc: "Vegetable Biryani with raita.", descFi: "Kasvis Biryani ja raita.", price: 8.99, tags: ["veg"], img: "/offers/p12-veg-biryani.jpg", pickupOnly: true, whole: true,
    contents: [box("Box", "Laatikko", [VEG_BIRYANI, RAITA])] }),
  P({ id: "xmas-family-1", cat: "platters", name: "Family Pack 1", nameFi: "Perhepakkaus 1", desc: "3 boxes: Lamb Tikka Masala, Butter Chicken, Chicken Biryani and sides, 6 naan, + 1.5 L soft drink.", descFi: "3 laatikkoa: Lammas Tikka Masala, Voikana, Kana Biryani ja lisukkeet, 6 naan, + 1,5 l virvoitusjuoma.", price: 29.99, img: "/offers/family-pack-1.jpg", pickupOnly: true, whole: true,
    contents: [
      box(...BOX(1), [LAMB_TIKKA, DAAL_TARKA, RAITA, NAANS(6)]),
      box(...BOX(2), [BUTTER_CHICKEN, RICE, PALAK_PANEER]),
      box(...BOX(3), [CHICKEN_BIRYANI, PAKORA, RAITA]),
      box(...EXTRA, [SOFT_DRINK]),
    ] }),
  P({ id: "xmas-family-2", cat: "platters", name: "Family Pack 2", nameFi: "Perhepakkaus 2", desc: "4 boxes: Lamb Tikka Masala, Butter Chicken, Chicken Biryani, Lamb Biryani and sides, 8 naan, + 1.5 L soft drink.", descFi: "4 laatikkoa: Lammas Tikka Masala, Voikana, Kana Biryani, Lammas Biryani ja lisukkeet, 8 naan, + 1,5 l virvoitusjuoma.", price: 39.99, img: "/offers/family-pack-2.jpg", pickupOnly: true, whole: true,
    contents: [...FAMILY_4_BOXES, box(...EXTRA, [SOFT_DRINK])] }),
  P({ id: "xmas-family-5", cat: "platters", name: "Family Pack 5", nameFi: "Perhepakkaus 5", desc: "4 boxes: Lamb Tikka Masala, Butter Chicken, Chicken Biryani, Lamb Biryani and sides, 8 naan, + chicken pizza + 1.5 L soft drink.", descFi: "4 laatikkoa: Lammas Tikka Masala, Voikana, Kana Biryani, Lammas Biryani ja lisukkeet, 8 naan, + kanapizza + 1,5 l virvoitusjuoma.", price: 55.99, img: "/offers/family-pack-5.jpg", pickupOnly: true, whole: true,
    contents: [...FAMILY_4_BOXES, box(...EXTRA, [["1 chicken pizza", "1 kanapizza"], SOFT_DRINK])] }),
  P({ id: "xmas-family-veg", cat: "platters", name: "Family Vegetable Pack", nameFi: "Perhe Kasvispakkaus", desc: "3 vegetarian boxes: Butter Paneer, Palak Paneer, Vegetable Biryani and sides, 6 naan, + 1.5 L soft drink.", descFi: "3 kasvislaatikkoa: Voi Paneer, Palak Paneer, Kasvis Biryani ja lisukkeet, 6 naan, + 1,5 l virvoitusjuoma.", price: 29.99, tags: ["veg"], img: "/offers/family-veg-pack.jpg", pickupOnly: true, whole: true,
    contents: [
      box(...BOX(1), [["Butter Paneer", "Voi Paneer"], DAAL_TARKA, ["Green chutney", "Vihreä chutney"], NAANS(6)]),
      box(...BOX(2), [PALAK_PANEER, RICE, PAKORA]),
      box(...BOX(3), [VEG_BIRYANI, ["Samosa", "Samosa"], RAITA]),
      box(...EXTRA, [SOFT_DRINK]),
    ] }),
  P({ id: "xmas-pizza-1", cat: "platters", name: "Family Pizza Pack 1", nameFi: "Perhe Pizza 1 -pakkaus", desc: "3 pizzas of your choice, 1 portion of French fries, 1.5 L cola. Write your 3 pizzas in the note to the kitchen.", descFi: "3 pizzaa oman valinnan mukaan, 1 annos ranskalaisia, 1,5 l cola. Kirjoita valitsemasi 3 pizzaa viestiin keittiölle.", price: 29.99, img: "/offers/family-pizza-pack-1.jpg", pickupOnly: true, whole: true,
    contents: [
      box("Pizzas", "Pizzat", [PIZZAS_3]),
      box(...EXTRA, [["1 portion of French fries", "1 annos ranskalaisia"], ["1.5 L cola", "1,5 l cola"]]),
    ] }),
  P({ id: "xmas-pizza-2", cat: "platters", name: "Family Pizza Pack 2", nameFi: "Perhe Pizza 2 -pakkaus", desc: "3 pizzas of your choice, 2 kebab rolls, 2 portions of French fries, 0.5 L and 1.5 L cola. Write your 3 pizzas in the note to the kitchen.", descFi: "3 pizzaa oman valinnan mukaan, 2 kebabrullaa, 2 annosta ranskalaisia, 0,5 l ja 1,5 l cola. Kirjoita valitsemasi 3 pizzaa viestiin keittiölle.", price: 59.99, img: "/offers/family-pizza-pack-2.jpg", pickupOnly: true, whole: true,
    contents: [
      box("Pizzas", "Pizzat", [PIZZAS_3]),
      box(...EXTRA, [["2 kebab rolls", "2 kebabrullaa"], ["2 portions of French fries", "2 annosta ranskalaisia"], ["0.5 L cola", "0,5 l cola"], ["1.5 L cola", "1,5 l cola"]]),
    ] }),

  /* ---------------- DEALS ---------------- */
  P({ id: "deal-mix-lamb", cat: "deals", name: "Lamb Tikka Masala — Mix Deal", nameFi: "Lamb Tikka Masala — Mix-tarjous", desc: "Clay-oven roasted lamb cooked with grainy onion masala.", descFi: "Saviuunissa paahdettua lammasta karkeassa sipulimasalassa.", price: 26.99, offer: 17.99, tags: ["chef"], img: DISHES.lambTikkaMasala, hero: true }),
  P({ id: "deal-mix-beef", cat: "deals", name: "Beef Vindaloo — Mix Deal", nameFi: "Beef Vindaloo — Mix-tarjous", desc: "Tender beef in a spicy, tangy vindaloo sauce of mixed Indian spices.", descFi: "Mureaa naudanlihaa tulisessa ja kirpeässä vindaloo-kastikkeessa.", price: 25.99, offer: 16.99, tags: ["spicy"], img: DISHES.beefVindaloo, hero: true }),
  P({ id: "deal-mix-makhni", cat: "deals", name: "Murgh Makhni — Mix Deal", nameFi: "Murgh Makhni — Mix-tarjous", desc: "Clay-oven roasted chicken in a creamy, tangy tomato gravy.", descFi: "Saviuunikanaa kermaisessa tomaattikastikkeessa.", price: 21.99, offer: 14.99, tags: ["mild", "chef"], img: DISHES.murghMakhni, hero: true }),
  P({ id: "deal-pizza-999", cat: "deals", name: "Any Classic Pizza — €9.99", nameFi: "Mikä tahansa klassikkopizza — 9,99 €", desc: "Campaign price on the full classic pizza range. Choose your favourite.", descFi: "Kampanjahinta koko klassikkopizzavalikoimaan. Valitse suosikkisi.", price: 12.99, offer: 9.99, tags: ["new"], img: "/menu/pizza_1.jpg" }),
  P({ id: "deal-vegan-999", cat: "deals", name: "Any Vegan Pizza — €9.99", nameFi: "Mikä tahansa vegaanipizza — 9,99 €", desc: "Campaign price across the vegan pizza range.", descFi: "Kampanjahinta koko vegaanipizzavalikoimaan.", price: 14.99, offer: 9.99, tags: ["vegan", "new"], img: GEN.pizzaVegan }),

  /* ---------------- INDIAN MAINS ---------------- */
  P({ id: "gosht-tar-kalia", cat: "indian-mains", name: "Gosht Tar Kalia", desc: "Rich lamb shank preparation with onion, tomato and Indian spices.", descFi: "Runsas karitsanpotka sipulin, tomaatin ja intialaisten mausteiden kera.", price: 26.99, offer: 24.99, tags: ["chef"], img: "/menu/gosht-tar-kalia.jpg" }),
  P({ id: "lamb-tikka-masala", cat: "indian-mains", name: "Lamb Tikka Masala", desc: "Clay-oven roasted lamb cooked with grainy onion masala.", descFi: "Saviuunissa paahdettua lammasta karkeassa sipulimasalassa.", price: 26.99, offer: 24.99, tags: ["chef"], img: DISHES.lambTikkaMasala, hero: true }),
  P({ id: "laal-maas", cat: "indian-mains", name: "Laal Maas (Beef)", desc: "Beef with spices and curd, smoked over cloves.", descFi: "Naudanlihaa mausteissa ja jogurtissa, savustettuna neilikalla.", price: 25.99, offer: 23.99, tags: ["spicy"], img: GEN.laalMaas }),
  P({ id: "beef-vindaloo", cat: "indian-mains", name: "Beef Vindaloo", desc: "Tender beef in spicy tangy vindaloo sauce made with mixed Indian spices.", descFi: "Mureaa naudanlihaa tulisessa vindaloo-kastikkeessa.", price: 25.99, offer: 23.99, tags: ["spicy"], img: DISHES.beefVindaloo }),
  P({ id: "beef-sali-boti", cat: "indian-mains", name: "Beef Sali Boti", desc: "Minced beef and beef boti cooked with onion, tomato and spices.", descFi: "Jauhettua naudanlihaa ja botia sipulin, tomaatin ja mausteiden kera.", price: 25.99, offer: 23.99, img: "/menu/beef-sali-boti.jpg" }),
  P({ id: "murgh-makhni", cat: "indian-mains", name: "Murgh Makhni", desc: "Clay-oven roasted chicken cooked in creamy tangy gravy.", descFi: "Saviuunikanaa kermaisessa, kirpeässä kastikkeessa.", price: 21.99, offer: 19.99, tags: ["mild", "chef"], img: DISHES.murghMakhni, hero: true }),
  P({ id: "kozhi-vartha", cat: "indian-mains", name: "Kozhi Vartha Curry", desc: "South Indian style spicy chicken curry.", descFi: "Etelä-intialainen tulinen kanacurry.", price: 21.99, offer: 19.99, tags: ["spicy"], img: DISHES.kozhiVartha }),
  P({ id: "goan-fish-curry", cat: "indian-mains", name: "Goan Fish Curry", desc: "Goan sea bass curry with chilli paste, kokum and coconut.", descFi: "Goalainen meribassicurry chilitahnalla, kokumilla ja kookoksella.", price: 26, offer: 23.4, tags: ["spicy", "chef"], img: "/menu/goan-fish-curry.jpg", hero: true }),
  P({ id: "kadhai-jheenga", cat: "indian-mains", name: "Kadhai Jheenga", desc: "Prawns cooked with fresh onions, tomatoes, Indian spices and capsicum.", descFi: "Katkarapuja tuoreen sipulin, tomaatin, mausteiden ja paprikan kera.", price: 26.99, offer: 24.99, img: "/menu/kadhai-jheenga.jpg" }),
  P({ id: "palak-paneer", cat: "indian-mains", name: "Palak Paneer", desc: "Tempered spinach purée cooked with Indian cottage cheese.", descFi: "Pinaattipyree intialaisen paneer-juuston kera.", price: 21.99, offer: 19.99, tags: ["veg", "mild"], img: DISHES.palakPaneer, hero: true }),
  P({ id: "subz-korma", cat: "indian-mains", name: "Subz Korma", desc: "Seasonal vegetables cooked with onion, cashew and yoghurt.", descFi: "Kauden vihanneksia sipulin, cashewin ja jogurtin kera.", price: 16, offer: 14, tags: ["veg", "mild"], img: "/menu/subz-korma.jpg" }),
  P({ id: "goan-broccoli", cat: "indian-mains", name: "Goan Broccoli", desc: "Vegetables simmered in coconut and poppy-seed gravy with ground spices.", descFi: "Vihanneksia kookos- ja unikonsiemenkastikkeessa.", price: 17, offer: 15, tags: ["vegan", "veg"], img: "/menu/goan-broccoli.jpg" }),
  P({ id: "dal-tadka", cat: "indian-mains", name: "Dal Tadka", desc: "Yellow lentils tempered with garlic, cumin and dried red chilli.", descFi: "Keltaisia linssejä valkosipulilla, juustokuminalla ja chilillä.", price: 15, offer: 13, tags: ["vegan", "veg"], img: DISHES.dalTadka }),

  /* ---------------- BIRYANI ---------------- */
  P({ id: "subz-dum-biryani", cat: "biryani", name: "Subz Dum Biryani", desc: "Seasonal vegetables and basmati cooked in dum with saffron and aromatic spices, served with raita.", descFi: "Kauden vihanneksia ja basmatiriisiä dum-kypsennettynä sahramilla, raitan kera.", price: 18.99, offer: 16.99, tags: ["veg"], img: "/menu/subz-dum-biryani.jpg" }),
  P({ id: "murgh-biryani", cat: "biryani", name: "Murgh Biryani", desc: "Succulent chicken cooked dum-style with basmati, saffron and aromatic spices, served with raita.", descFi: "Mehevää kanaa dum-tyyliin basmatiriisin ja sahramin kanssa, raitan kera.", price: 21.99, offer: 19.99, tags: ["chef"], img: "/menu/murgh-biryani.jpg", hero: true }),
  P({ id: "awadhi-ghost-biryani", cat: "biryani", name: "Awadhi Ghost Biryani", desc: "Signature Awadh-style dum cooked lamb with basmati, saffron and spices, served with raita.", descFi: "Awadh-tyylinen dum-lammas basmatiriisin ja sahramin kera, raitan kanssa.", price: 26.99, offer: 24.99, tags: ["chef"], img: "/menu/awadhi-ghost-biryani.jpg" }),
  P({ id: "jhinga-biryani", cat: "biryani", name: "Jhinga Biryani", desc: "Slow-cooked flavoured basmati rice with prawns.", descFi: "Hitaasti kypsennettyä maustettua basmatiriisiä katkarapujen kera.", price: 26.99, offer: 24.99, img: "/menu/jhinga-biryani.jpg" }),

  /* ---------------- STARTERS ---------------- */
  P({ id: "onion-pakoda", cat: "indian-starters", name: "Onion Pakoda", desc: "Deep-fried onion rings in spiced gram flour batter.", descFi: "Uppopaistettuja sipulirenkaita maustetussa kikhernetaikinassa.", price: 9.99, offer: 7.99, tags: ["vegan", "veg"], img: "/menu/onion-pakoda.jpg" }),
  P({ id: "paneer-pakoda", cat: "indian-starters", name: "Paneer Pakoda", desc: "Deep-fried paneer in roasted gram flour batter.", descFi: "Uppopaistettua paneeria kikhernetaikinassa.", price: 12.99, offer: 10.99, tags: ["veg"], img: "/menu/paneer-pakoda.jpg" }),
  P({ id: "chicken-pakoda", cat: "indian-starters", name: "Chicken Pakoda", desc: "Deep-fried chicken in roasted gram flour batter.", descFi: "Uppopaistettua kanaa kikhernetaikinassa.", price: 13.99, offer: 11.99, img: "/menu/chicken-pakoda.jpg" }),

  /* ---------------- PIZZA ---------------- */
  P({ id: "pizza-texas", cat: "pizza", name: "Texas", desc: "Pepperoni, roasted chicken, jalapeño, mozzarella, taco sauce.", descFi: "Pepperonimakkara, paahdettu broileri, jalapeno, mozzarella, tacokastike.", price: 12.99, offer: 10.99, tags: ["spicy"], img: "/menu/pizza_1.jpg", hero: true }),
  P({ id: "pizza-chilli-pap", cat: "pizza", name: "Chilli Pap", desc: "Jalapeño, roasted chicken, bell pepper, corn, Texas sauce.", descFi: "Jalapeno, paahdettu broileri, paprika, maissi, texas-kastike.", price: 12.99, offer: 10.99, tags: ["spicy"], img: "/menu/pizza_2.jpg" }),
  P({ id: "pizza-sam", cat: "pizza", name: "Sam Pizza", desc: "Crumbled salami, kebab meat, minced beef, bacon, blue cheese, mayo sauce.", descFi: "Salamirouhe, kebabliha, jauheliha, pekoni, aurajuusto, majoneesikastike.", price: 12.99, offer: 10.99, img: GEN.pizzaClassic }),
  P({ id: "pizza-atish", cat: "pizza", name: "Atish Pizza", desc: "Kebab meat, bacon, egg, blue cheese, garlic, Texas sauce, mayo sauce.", descFi: "Kebabliha, pekoni, kananmuna, aurajuusto, valkosipuli, texas-kastike, majoneesikastike.", price: 12.99, offer: 10.99, img: "/menu/pizza_1.jpg" }),
  P({ id: "pizza-kamu", cat: "pizza", name: "Kamupizza", desc: "Kebab meat, prawns, onion, blue cheese, mayo sauce.", descFi: "Kebabliha, katkarapu, sipuli, aurajuusto, majoneesikastike.", price: 12.99, offer: 10.99, img: "/menu/pizza_2.jpg" }),
  P({ id: "pizza-pinaatti", cat: "pizza", name: "Pinaatti", desc: "Spinach, onion, garlic, mozzarella.", descFi: "Pinaatti, sipuli, valkosipuli, mozzarella.", price: 11.99, offer: 9.99, tags: ["veg"], img: GEN.pizzaClassic }),
  P({ id: "pizza-vege1", cat: "pizza", name: "Vege 1", desc: "Bell pepper, red onion, pineapple, mushroom.", descFi: "Paprika, punasipuli, ananas, herkkusieni.", price: 11.99, offer: 9.99, tags: ["veg"], img: "/menu/pizza_1.jpg" }),
  P({ id: "pizza-lasten", cat: "pizza", name: "Kids' Pizza", nameFi: "Lasten pizza", desc: "Three toppings of your choice, with fries.", descFi: "Kolme täytettä oman valinnan mukaan, ranskalaiset.", price: 11.99, offer: 9.99, img: "/menu/pizza_2.jpg" }),
  P({ id: "pizza-margarita", cat: "pizza", name: "Margarita", desc: "Tomato, mozzarella, pesto.", descFi: "Tomaatti, mozzarella, pesto.", price: 11.99, offer: 9.99, tags: ["veg"], img: GEN.pizzaClassic }),
  P({ id: "pizza-pepperoni", cat: "pizza", name: "Pepperoni", desc: "Pepperoni sausage.", descFi: "Pepperonimakkara.", price: 11.99, offer: 9.99, img: "/menu/pizza_1.jpg" }),
  P({ id: "pizza-opera", cat: "pizza", name: "Opera", desc: "Ham, tuna.", descFi: "Kinkku, tonnikala.", price: 11.99, offer: 9.99, img: "/menu/pizza_2.jpg" }),
  P({ id: "pizza-tropicana", cat: "pizza", name: "Tropicana", desc: "Ham, pineapple.", descFi: "Kinkku, ananas.", price: 11.99, offer: 9.99, img: GEN.pizzaClassic }),
  P({ id: "pizza-hawaiji", cat: "pizza", name: "Hawaiji", desc: "Ham, pineapple, blue cheese, mozzarella.", descFi: "Kinkku, ananas, aurajuusto, mozzarella.", price: 11.99, offer: 9.99, img: "/menu/pizza_1.jpg" }),
  P({ id: "pizza-opera-special", cat: "pizza", name: "Opera Special", desc: "Ham, tuna, salami.", descFi: "Kinkku, tonnikala, salami.", price: 11.99, offer: 9.99, img: "/menu/pizza_2.jpg" }),
  P({ id: "pizza-bolognese", cat: "pizza", name: "Bolognese", desc: "Minced beef.", descFi: "Jauheliha.", price: 11.99, offer: 9.99, img: GEN.pizzaClassic }),
  P({ id: "pizza-frutti", cat: "pizza", name: "Frutti Di Mare", desc: "Tuna, prawns, mussels.", descFi: "Tonnikala, katkarapu, simpukka.", price: 11.99, offer: 9.99, img: "/menu/pizza_1.jpg" }),
  P({ id: "pizza-quatro", cat: "pizza", name: "Quatro Stagioni", desc: "Ham, mushroom, tuna, prawns.", descFi: "Kinkku, herkkusieni, tonnikala, katkarapu.", price: 11.99, offer: 9.99, img: "/menu/pizza_2.jpg" }),
  P({ id: "pizza-mexicana", cat: "pizza", name: "Mexicana", desc: "Pepperoni, jalapeño, mozzarella, red onion.", descFi: "Pepperonimakkara, jalapeno, mozzarella, punasipuli.", price: 11.99, offer: 9.99, tags: ["spicy"], img: GEN.pizzaClassic }),
  P({ id: "pizza-kebab", cat: "pizza", name: "Kebab Pizza", desc: "Kebab meat, feta, red onion, tomato.", descFi: "Kebab, feta, punasipuli, tomaatti.", price: 11.99, offer: 9.99, img: "/menu/pizza_1.jpg" }),
  P({ id: "pizza-chicken-hawaiji", cat: "pizza", name: "Chicken Hawaiji", desc: "Roasted chicken, pineapple, blue cheese.", descFi: "Paahdettu broileri, ananas, aurajuusto.", price: 11.99, offer: 9.99, img: "/menu/pizza_2.jpg" }),
  P({ id: "pizza-rome", cat: "pizza", name: "Rome", desc: "Ham, minced beef, crumbled salami, blue cheese.", descFi: "Kinkku, jauheliha, salamirouhe, aurajuusto.", price: 11.99, offer: 9.99, img: GEN.pizzaClassic }),
  P({ id: "pizza-pollo", cat: "pizza", name: "Pollo", desc: "Roasted chicken, bacon, peach, blue cheese.", descFi: "Paahdettu broileri, pekoni, persikka, aurajuusto.", price: 11.99, offer: 9.99, img: "/menu/pizza_1.jpg" }),
  P({ id: "pizza-vagabonda", cat: "pizza", name: "Vagabonda", desc: "Ham, bacon, crumbled salami, egg.", descFi: "Kinkku, pekoni, salamirouhe, kananmuna.", price: 11.99, offer: 9.99, img: "/menu/pizza_2.jpg" }),
  P({ id: "pizza-alcapone", cat: "pizza", name: "Alcapone", desc: "Kebab meat, crumbled salami, bell pepper, red onion.", descFi: "Kebabliha, salamirouhe, paprika, punasipuli.", price: 11.99, offer: 9.99, img: GEN.pizzaClassic }),
  P({ id: "pizza-aurinko", cat: "pizza", name: "Aurinkopizza", desc: "Sun-dried tomato, chicken, feta, mozzarella.", descFi: "Aurinkokuivattu tomaatti, kana, fetajuusto, mozzarella.", price: 11.99, offer: 9.99, img: "/menu/pizza_1.jpg" }),
  P({ id: "pizza-pasargad-special", cat: "pizza", name: "Pasargad Special", desc: "Roasted chicken, roast beef, red onion, mozzarella, mayo.", descFi: "Paahdettu broileri, naudan paahtopaisti, punasipuli, mozzarella, majoneesi.", price: 12.99, offer: 10.99, tags: ["chef"], img: "/menu/pizza_2.jpg", hero: true }),
  P({ id: "pizza-spicy-hot", cat: "pizza", name: "Spicy Hot", desc: "Pepperoni, roasted chicken, jalapeño, red onion, BBQ sauce.", descFi: "Pepperonimakkara, paahdettu broileri, jalapeno, punasipuli, bbq-kastike.", price: 12.99, offer: 10.99, tags: ["spicy"], img: GEN.pizzaClassic }),

  /* ---------------- VEGAN PIZZA ---------------- */
  P({ id: "vpizza-voner", cat: "vegan-pizza", name: "Vöner Pizza", desc: "Vöner, red onion, garlic, pesto, tomato, vegan cheese.", descFi: "Vöner, punasipuli, valkosipuli, pesto, tomaatti, vegaanijuusto.", price: 14.99, offer: 12.99, tags: ["vegan", "veg"], img: GEN.pizzaVegan }),
  P({ id: "vpizza-greenday", cat: "vegan-pizza", name: "Green Day", desc: "Vöner, sun-dried tomato, red onion, pineapple, jalapeño, vegan cheese.", descFi: "Vöner, aurinkokuivattu tomaatti, punasipuli, ananas, jalapeno, vegaanijuusto.", price: 14.99, offer: 12.99, tags: ["vegan", "veg", "spicy"], img: GEN.pizzaVegan }),
  P({ id: "vpizza-vege", cat: "vegan-pizza", name: "Vegepizza", desc: "Pineapple, vöner, vegan feta, red onion, vegan cheese.", descFi: "Ananas, vöner, vegaanifetajuusto, punasipuli, vegaanijuusto.", price: 14.99, offer: 12.99, tags: ["vegan", "veg"], img: GEN.pizzaVegan }),
  P({ id: "vpizza-vegaani", cat: "vegan-pizza", name: "Vegaani Pizza", desc: "Olive, vöner, bell pepper, red onion, vegan blue cheese, vegan cheese.", descFi: "Oliivi, vöner, paprika, punasipuli, vegaanisinihomejuusto, vegaanijuusto.", price: 14.99, offer: 12.99, tags: ["vegan", "veg"], img: GEN.pizzaVegan }),
  P({ id: "vpizza-choice", cat: "vegan-pizza", name: "Vegan Choice", desc: "Four toppings of your choice.", descFi: "Neljä valinnaista täytettä.", price: 14.99, offer: 12.99, tags: ["vegan", "veg"], img: GEN.pizzaVegan }),

  /* ---------------- KEBAB ---------------- */
  P({ id: "kebab-rulla", cat: "kebab", name: "Kebab Wrap", nameFi: "Kebabrulla", desc: "Kebab meat, salad, tomato, sauce of your choice.", descFi: "Kebabliha, salaatti, tomaatti, valitsemasi kastike.", price: 11.99, offer: 9.99, img: "/menu/kebab.jpg" }),
  P({ id: "kebab-pita", cat: "kebab", name: "Kebab Pita", desc: "Kebab meat, salad, tomato, sauce of your choice.", descFi: "Kebabliha, salaatti, tomaatti, valitsemasi kastike.", price: 11.99, offer: 9.99, img: "/menu/kebab-pita.jpg" }),
  P({ id: "kebab-annos", cat: "kebab", name: "Kebab Plate", nameFi: "Kebab annos", desc: "Kebab meat, salad, tomato, side of your choice.", descFi: "Kebabliha, salaatti, tomaatti, valitsemasi lisuke.", price: 11.99, offer: 9.99, img: "/menu/kebab-annos.jpg", hero: true }),
  P({ id: "kebab-iskender", cat: "kebab", name: "Iskender Kebab", desc: "Kebab meat, salad, bread cubes, yoghurt sauce, tomato sauce.", descFi: "Kebabliha, salaatti, leipäkuutio, jogurttikastike, tomaattikastike.", price: 11.99, offer: 9.99, img: "/menu/kebab-iskender.jpg" }),
  P({ id: "kebab-kasvisrulla", cat: "kebab", name: "Veggie Wrap", nameFi: "Kasvisrulla", desc: "Aubergine, goat cheese / feta, pesto, onion rings, mozzarella sticks, garlic mayo, salad.", descFi: "Munakoiso, vuohenjuusto / feta, pesto, sipulirenkaat, mozzarellatikkuja, valkosipulimajoneesi, salaattia.", price: 11.99, offer: 9.99, tags: ["veg"], img: "/menu/kebab-kasvisrulla.jpg" }),
  P({ id: "kebab-doner-kana", cat: "kebab", name: "Real Chicken Döner Kebab", nameFi: "Aito döner kanakebab", desc: "Kebab meat, salad, fries / house wedges or rice.", descFi: "Kebabliha, salaatti, ranskalaiset / talon lohkoperunat tai riisi.", price: 11.99, offer: 9.99, img: "/menu/kebab.jpg" }),
  P({ id: "kebab-super", cat: "kebab", name: "Superkebab", desc: "Kebab, chicken döner, rice and fries.", descFi: "Kebab, döner-kana, riisi, ranskalaiset.", price: 17.99, offer: 15.99, tags: ["chef"], img: "/menu/kebab-super.jpg" }),

  /* ---------------- VÖNER ---------------- */
  P({ id: "voner-plate", cat: "voner", name: "Vöner with Potato or Rice", nameFi: "Vöner & perunaa tai riisiä", desc: "Vöner, salad, fries / house wedges or rice.", descFi: "Vöner, salaatti, ranskalaiset / talon lohkoperunat tai riisi.", price: 13.99, offer: 11.99, tags: ["vegan", "veg"], img: "/menu/voner-plate.jpg" }),

  /* ---------------- FALAFEL ---------------- */
  P({ id: "falafel-iskender", cat: "falafel", name: "Falafel Iskender", desc: "House falafel, bread cubes, yoghurt and tomato sauce.", descFi: "Talon falafel, leipäkuutiot, jogurtti- ja tomaattikastike.", price: 11.99, offer: 9.99, tags: ["veg"], img: "/menu/falafel-iskender.jpg" }),
  P({ id: "falafel-rulla", cat: "falafel", name: "Falafel Wrap", nameFi: "Falafel rulla", desc: "House falafel, salad and sauce in a wrap.", descFi: "Talon falafel, salaatti ja kastike rullassa.", price: 11.99, offer: 9.99, tags: ["vegan", "veg"], img: "/menu/falafel-rulla.jpg" }),
  P({ id: "falafel-annos", cat: "falafel", name: "Falafel Plate", nameFi: "Falafel annos", desc: "House falafel with the side of your choice.", descFi: "Talon falafel valitsemallasi lisukkeella.", price: 11.99, offer: 9.99, tags: ["vegan", "veg"], img: "/menu/falafel-iskender.jpg" }),

  /* ---------------- SALADS ---------------- */
  P({ id: "salad-greek", cat: "salads", name: "Greek Salad", nameFi: "Kreikkalainen salaatti", desc: "Iceberg, cucumber, olive, tomato, red onion, pineapple, feta, dressing and fresh bread.", descFi: "Jäävuorisalaatti, kurkku, oliivi, tomaatti, punasipuli, ananas, fetajuusto, kastike ja tuoreleipä.", price: 11.99, offer: 9.99, tags: ["veg"], img: "/menu/salad-greek.jpg" }),
  P({ id: "salad-falafel", cat: "salads", name: "Falafel Salad", nameFi: "Falafelsalaatti", desc: "House falafel, iceberg, tomato, red onion, cucumber, mayo dressing, fries.", descFi: "Talon falafel, jäävuorisalaatti, tomaatti, punasipuli, kurkku, majoneesikastike, ranskalaiset.", price: 10.99, offer: 8.99, tags: ["veg"], img: "/menu/salad-falafel.jpg" }),
  P({ id: "salad-chicken", cat: "salads", name: "Chicken Salad", nameFi: "Kanasalaatti", desc: "Chicken fillet, semi-dried tomato, melon, tomato, courgette, lemon vinaigrette.", descFi: "Kanafilee, puolikuivattu tomaatti, meloni, tomaatti, kesäkurpitsa, sitruunavinegrette.", price: 13.0, offer: 11, img: "/menu/salad-chicken.jpg" }),
  P({ id: "salad-doner", cat: "salads", name: "Döner Salad", nameFi: "Dönersalaatti", desc: "Chicken, döner sauce, iceberg, cucumber, pineapple, tomato, plum tomato, sun-dried tomato.", descFi: "Kana, dönerkastike, jäävuorisalaatti, kurkku, ananas, tomaatti, luumutomaatti, aurinkokuivattu tomaatti.", price: 11.99, offer: 9.99, img: "/menu/salad-doner.jpg" }),
  P({ id: "salad-kebab", cat: "salads", name: "Kebab Salad", nameFi: "Kebabsalaatti", desc: "Kebab, iceberg, cucumber, tomato, plum tomato, sun-dried tomato, pineapple.", descFi: "Kebab, jäävuorisalaatti, kurkku, tomaatti, luumutomaatti, aurinkokuivattu tomaatti, ananas.", price: 11.99, offer: 9.99, img: "/menu/salad-kebab.jpg" }),

  /* ---------------- DRINKS ---------------- */
  P({ id: "drink-pepsi-max", cat: "drinks", name: "Pepsi Max 0.5 l", desc: "Chilled.", descFi: "Kylmänä.", price: 3.5, img: "/menu/drink-pepsi-max.jpg", packshot: true }),
  P({ id: "drink-7up", cat: "drinks", name: "7Up 0.5 l", desc: "Chilled.", descFi: "Kylmänä.", price: 3.5, img: "/menu/drink-7up.jpg", packshot: true }),
  P({ id: "drink-jaffa", cat: "drinks", name: "Hartwall Jaffa Orange 0.5 l", nameFi: "Hartwall Jaffa Appelsiini 0,5 l", desc: "Chilled.", descFi: "Kylmänä.", price: 3.5, img: "/menu/drink-jaffa.jpg", packshot: true }),
  P({ id: "drink-crodo", cat: "drinks", name: "Fonti di Crodo Limonata 0.33 l", desc: "Italian lemonade.", descFi: "Italialainen limonadi.", price: 3.5, img: "/menu/drink-crodo.jpg", packshot: true }),
  P({ id: "drink-rockstar", cat: "drinks", name: "Rockstar Original 0.33 l", desc: "Energy drink.", descFi: "Energiajuoma.", price: 3.0, img: "/menu/drink-rockstar.jpg", packshot: true }),
  P({ id: "drink-moretti", cat: "drinks", name: "Birra Moretti Zero 0% 0.33 l", desc: "Alcohol-free beer.", descFi: "Alkoholiton olut.", price: 4.5, img: "/menu/drink-moretti.jpg", packshot: true }),
];

export const byId = (id: string) => PRODUCTS.find((p) => p.id === id);
export const byCat = (cat: CategoryId) => PRODUCTS.filter((p) => p.cat === cat);
export const heroes = () => PRODUCTS.filter((p) => p.hero);
export const effectivePrice = (p: Product) => p.offer ?? p.price;
