/**
 * The buffet, day by day. Source: the restaurant's own buffet posters
 * (December 2026), one per sitting.
 *
 * Mon – Fri run two sittings. Lunch (10:30 – 15:00) is the `dishes` list. The
 * evening sitting (15:00 – 20:00) is the same table plus the grill and cheese
 * naan, which is exactly how the evening posters read: GRILL + "Plus" list.
 * Sat and Sun are one all-day sitting with the grill throughout.
 *
 * Prices and times live in SITE.buffet (src/data/site.ts); this file is only
 * what is on the table.
 */
export type BuffetDish = { name: string; nameFi?: string; veg?: boolean };

export type BuffetDay = {
  day: { en: string; fi: string };
  /** Which SITE.buffet tier(s) apply: weekday = lunch + evening, weekend = one all-day sitting. */
  kind: "weekday" | "weekend";
  /** Opening time of the sitting, weekend days only (weekday times come from the tiers). */
  time?: string;
  /** The lunch table on weekdays; the whole menu at weekends. In poster order. */
  dishes: BuffetDish[];
  /** Added in the evening on weekdays, served all day at weekends. */
  grill: BuffetDish[];
};

const D = (name: string, nameFi?: string, veg?: boolean): BuffetDish => ({ name, nameFi, veg });

/* Dishes that appear on several days, so a spelling fix lands everywhere. */
const BUTTER_CHICKEN = D("Butter Chicken", "Voi-Kana");
const PALAK_PANEER = D("Palak Paneer", "Palak Paneer", true);
const CTM = D("Chicken Tikka Masala", "Kana Tikka Masala");
const MULTANI = D("Multani Chicken", "Multani Kana");
const BEEF_NAHARI = D("Beef Nahari", "Naudan Nahari");
const VEG_BIRYANI = D("Veg Biryani", "Kasvis Biryani", true);
const WHITE_RICE = D("White Rice", "Valkoinen Riisi", true);
const ONION_PAKORA = D("Onion Pakora", "Sipuli Pakora", true);
const POTATO_PAKORA = D("Potato Pakora", "Peruna Pakora", true);
const ONION_RINGS = D("Onion Rings", "Sipulirenkaat", true);
const DAAL_TARKA = D("Daal Tarka", "Linssi Daal Tarka", true);
const MUNNA_KOISO = D("Munna Koiso", "Munna Koiso", true);
const VEG_MUNNA_KOISO = D("Vegetable Munna Koiso", "Kasvis Munna Koiso", true);
const FRIES = D("French Fries", "Ranskalaiset", true);
const PIZZA = D("6 Different Pizzas", "6 Erilaista Pizzaa");
const GARLIC_NAAN = D("Garlic Naan", "Valkosipuli Naan", true);
const BUTTER_NAAN = D("Butter Naan", "Voi Naan", true);
const CHEESE_NAAN = D("Cheese Naan", "Juusto Naan", true);

/** The grill, identical on every poster. */
export const GRILL: BuffetDish[] = [
  D("Chicken BBQ", "Kana BBQ"),
  D("Prawns BBQ", "Katkarapu BBQ"),
  D("Tandoori Chicken", "Tandoori Kana"),
  D("Cheese Grill", "Juusto Grilli", true),
  D("Mushroom Grill", "Sieni Grilli", true),
  D("Lamb Grill", "Lammas Grilli"),
  D("Beef Kebab", "Naudan Kebab"),
];

/** Weekday evenings and Saturday: the grill plus cheese naan. */
const GRILL_PLUS: BuffetDish[] = [...GRILL, CHEESE_NAAN];

/** On every poster, every sitting. */
export const INCLUDED = {
  dessert: [D("Different cakes", "Eri kakkuja")],
  drinks: [
    D("Mango Lassi", "Mango Lassi"),
    D("Soft drinks", "Virvoitusjuomat"),
    D("Tea", "Tee"),
    D("Indian tea", "Intialainen tee"),
    D("Coffee", "Kahvi"),
    D("Green tea", "Vihreä tee"),
  ],
  kids: [
    D("Chicken nuggets", "Kananugetit"),
    D("Beef, chicken & vegetarian sausages", "Naudan-, kanan- ja kasvismakkarat"),
  ],
};

export const WEEK: BuffetDay[] = [
  {
    day: { en: "Monday", fi: "Maanantai" },
    kind: "weekday",
    dishes: [
      BUTTER_CHICKEN, PALAK_PANEER, D("Beef Kofta", "Naudan Kofta"), MULTANI, VEG_BIRYANI, WHITE_RICE,
      ONION_PAKORA, POTATO_PAKORA, D("Mushroom Curry", "Sieni Curry", true), FRIES, PIZZA, GARLIC_NAAN, BUTTER_NAAN,
    ],
    grill: GRILL_PLUS,
  },
  {
    day: { en: "Tuesday", fi: "Tiistai" },
    kind: "weekday",
    dishes: [
      BUTTER_CHICKEN, PALAK_PANEER, D("Beef Korma", "Naudan Korma"), D("Garlic Chicken", "Valkosipuli Kana"),
      VEG_BIRYANI, WHITE_RICE, ONION_PAKORA, POTATO_PAKORA, DAAL_TARKA, FRIES, PIZZA, GARLIC_NAAN, BUTTER_NAAN,
    ],
    grill: GRILL_PLUS,
  },
  {
    day: { en: "Wednesday", fi: "Keskiviikko" },
    kind: "weekday",
    dishes: [
      BUTTER_CHICKEN, PALAK_PANEER, D("Onion Beef Karahi", "Sipuli Naudan Karahi"), D("Egg Kofta (Anda)", "Muna Kofta"),
      CTM, VEG_BIRYANI, WHITE_RICE, ONION_RINGS, POTATO_PAKORA, MUNNA_KOISO, FRIES, PIZZA, GARLIC_NAAN, BUTTER_NAAN,
    ],
    grill: GRILL_PLUS,
  },
  {
    day: { en: "Thursday", fi: "Torstai" },
    kind: "weekday",
    dishes: [
      BUTTER_CHICKEN, PALAK_PANEER, D("Saag Chicken", "Saag Kana"), D("Meat Kofta Masala", "Liha Kofta Masala"),
      VEG_BIRYANI, WHITE_RICE, ONION_PAKORA, POTATO_PAKORA, MUNNA_KOISO, FRIES, PIZZA, GARLIC_NAAN, BUTTER_NAAN,
    ],
    grill: GRILL_PLUS,
  },
  {
    day: { en: "Friday", fi: "Perjantai" },
    kind: "weekday",
    dishes: [
      BUTTER_CHICKEN, PALAK_PANEER, MULTANI, CTM, BEEF_NAHARI, VEG_BIRYANI, WHITE_RICE, ONION_RINGS, POTATO_PAKORA,
      D("Achari Mixed Vegetable", "Achari Sekavihannekset", true), D("Chana Masala", "Kikherne Masala", true),
      FRIES, PIZZA, GARLIC_NAAN, BUTTER_NAAN,
    ],
    grill: GRILL_PLUS,
  },
  {
    day: { en: "Saturday", fi: "Lauantai" },
    kind: "weekend",
    time: "10:30 – 20:00",
    dishes: [
      BUTTER_CHICKEN, PALAK_PANEER, MULTANI, D("Lime Lamb Masala", "Lime Lammas Masala"),
      D("Chicken Vindaloo", "Kana Vindaloo"), BEEF_NAHARI, D("Chicken Biryani", "Kana Biryani"), WHITE_RICE,
      D("Chilli Cheese Bites", "Chili Juusto Palat", true), POTATO_PAKORA, VEG_MUNNA_KOISO, DAAL_TARKA,
      FRIES, PIZZA, GARLIC_NAAN, BUTTER_NAAN,
    ],
    grill: GRILL_PLUS,
  },
  {
    day: { en: "Sunday", fi: "Sunnuntai" },
    kind: "weekend",
    time: "12:00 – 20:00",
    dishes: [
      CHEESE_NAAN, GARLIC_NAAN, BUTTER_NAAN, BUTTER_CHICKEN, PALAK_PANEER, D("Chicken Qorma", "Kana Qorma"),
      D("Beef Handi", "Naudan Handi"), CTM, D("Chana Rice", "Kikherneriisi", true), WHITE_RICE, ONION_RINGS,
      POTATO_PAKORA, VEG_MUNNA_KOISO, DAAL_TARKA, FRIES, PIZZA,
    ],
    grill: GRILL,
  },
];
