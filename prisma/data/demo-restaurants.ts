/**
 * Demo marketplace — South Bay / Peninsula / nearby East Bay.
 * Unsplash URLs (license: unsplash.com/license). Dish images chosen to match menu items.
 */

export type DemoMenuOption = { name: string; modifier: string; isDefault?: boolean };

export type DemoOptionGroup = {
  name: string;
  key: string;
  isRequired: boolean;
  minChoices: number;
  maxChoices: number;
  options: DemoMenuOption[];
};

export type DemoMenuItem = {
  slug: string;
  name: string;
  description: string;
  price: string;
  imageUrl: string;
  imageFallbackUrl?: string;
  isVegetarian?: boolean;
  isBestseller?: boolean;
  isNew?: boolean;
  isAvailable?: boolean;
  spiceLevel?: number;
  optionGroups?: DemoOptionGroup[];
};

export type DemoCategory = { slug: string; name: string; items: DemoMenuItem[] };

export type DemoRestaurant = {
  slug: string;
  name: string;
  cuisine: string;
  cuisineTags: string[];
  description: string;
  rating: string;
  reviewCount: number;
  deliveryTimeMin: number;
  deliveryTimeMax: number;
  deliveryFee: string;
  minimumOrder: string | null;
  bannerImageUrl: string;
  logoImageUrl: string;
  imageFallbackUrl: string;
  addressText: string;
  city: string;
  state: string | null;
  postalCode: string;
  country: string;
  latitude: string;
  longitude: string;
  openingHoursSummary: string;
  featured?: boolean;
  freeDelivery?: boolean;
  promoLabel?: string;
  promoHeadline?: string;
  ownerEmail: string;
  ownerName: string;
  categories: DemoCategory[];
};

const FB =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80";

/** Curated Unsplash — match cuisine / dish type */
const IMG = {
  indianCurry:
    "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=1200&q=80",
  biryani:
    "https://images.unsplash.com/photo-1589302168068-964664d93dd0?auto=format&fit=crop&w=1200&q=80",
  naan:
    "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1200&q=80",
  paneerSpinach:
    "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=1200&q=80",
  dumplings:
    "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=1200&q=80",
  noodlesStir:
    "https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?auto=format&fit=crop&w=1200&q=80",
  mapo:
    "https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=1200&q=80",
  pasta:
    "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=1200&q=80",
  pizza:
    "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1200&q=80",
  tacos:
    "https://images.unsplash.com/photo-1551509289-86ae4478cc28?auto=format&fit=crop&w=1200&q=80",
  burrito:
    "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=1200&q=80",
  burger:
    "https://images.unsplash.com/photo-1568901346375-53c35166c0a6?auto=format&fit=crop&w=1200&q=80",
  fries:
    "https://images.unsplash.com/photo-1573080496219-bb080dd4d529?auto=format&fit=crop&w=1200&q=80",
  thaiCurry:
    "https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?auto=format&fit=crop&w=1200&q=80",
  padThai:
    "https://images.unsplash.com/photo-1559314809-0d15509aa9ae?auto=format&fit=crop&w=1200&q=80",
  falafel:
    "https://images.unsplash.com/photo-1593001879317-23167d68d093?auto=format&fit=crop&w=1200&q=80",
  greekSalad:
    "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&q=80",
  sushi:
    "https://images.unsplash.com/photo-1579588420786-56f50beab932?auto=format&fit=crop&w=1200&q=80",
  ramen:
    "https://images.unsplash.com/photo-1569718212165-79a8b84c4b72?auto=format&fit=crop&w=1200&q=80",
  karaage:
    "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=1200&q=80",
  saladBowl:
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=80",
  smoothieBowl:
    "https://images.unsplash.com/photo-1490474504059-bf625f396752?auto=format&fit=crop&w=1200&q=80",
  croissant:
    "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=1200&q=80",
  cake:
    "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=80",
  coffee:
    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80",
  dosa:
    "https://images.unsplash.com/photo-1630383249896-09f7e5bd0210?auto=format&fit=crop&w=1200&q=80",
  idli:
    "https://images.unsplash.com/photo-1626074353765-517a6e45013e?auto=format&fit=crop&w=1200&q=80",
  shishKebab:
    "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=1200&q=80",
  edamame:
    "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=1200&q=80",
  brisket:
    "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80",
  ribs:
    "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=1200&q=80",
  icedTea:
    "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=1200&q=80",
  greenJuice:
    "https://images.unsplash.com/photo-1622597467836-fcc5d010d097?auto=format&fit=crop&w=1200&q=80",
  mangoLassi:
    "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=1200&q=80",
  churros:
    "https://images.unsplash.com/photo-1626082896472-b2b5d729966d?auto=format&fit=crop&w=1200&q=80",
  guac:
    "https://images.unsplash.com/photo-1588168333986-5078d3ae3976?auto=format&fit=crop&w=1200&q=80",
  eggRoll:
    "https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=1200&q=80",
  papayaSalad:
    "https://images.unsplash.com/photo-1546069901-d5bdb0c87668?auto=format&fit=crop&w=1200&q=80",
  jackfruitBowl:
    "https://images.unsplash.com/photo-1540420773420-3362872f4999?auto=format&fit=crop&w=1200&q=80",
  milkshake:
    "https://images.unsplash.com/photo-1553787499-695c638d9ede?auto=format&fit=crop&w=1200&q=80",
  cauliflowerWings:
    "https://images.unsplash.com/photo-1527477396000-64ace3a095f8?auto=format&fit=crop&w=1200&q=80",
};

export const DEMO_RESTAURANTS: DemoRestaurant[] = [
  {
    slug: "charcoal-turmeric",
    name: "Charcoal & Turmeric",
    cuisine: "Indian",
    cuisineTags: ["Indian", "Curry", "Halal friendly"],
    description: "Tandoor-fired kebabs, slow-simmered curries, and fresh naan from downtown San Jose.",
    rating: "4.8",
    reviewCount: 612,
    deliveryTimeMin: 22,
    deliveryTimeMax: 38,
    deliveryFee: "2.99",
    minimumOrder: "18.00",
    bannerImageUrl:
      "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1600&q=80",
    logoImageUrl: IMG.indianCurry,
    imageFallbackUrl: FB,
    addressText: "98 E San Fernando St",
    city: "San Jose",
    state: "CA",
    postalCode: "95113",
    country: "US",
    latitude: "37.3352",
    longitude: "-121.8863",
    openingHoursSummary: "Mon–Sun 11:30am – 10:00pm",
    featured: true,
    promoLabel: "10% off first order",
    promoHeadline: "Save on your first FeastFleet order from Charcoal & Turmeric.",
    ownerEmail: "owner.charcoal-turmeric@demo.feastfleet.app",
    ownerName: "Anita Kapoor",
    categories: [
      {
        slug: "curries",
        name: "Curries & Clay Oven",
        items: [
          {
            slug: "butter-chicken",
            name: "Butter Chicken",
            description: "Tomato-cream sauce, kasoori methi, pulled chicken thigh.",
            price: "17.50",
            imageUrl: IMG.indianCurry,
            isBestseller: true,
            optionGroups: [
              {
                name: "Heat",
                key: "spice",
                isRequired: true,
                minChoices: 1,
                maxChoices: 1,
                options: [
                  { name: "Mild", modifier: "0", isDefault: true },
                  { name: "Medium", modifier: "0" },
                  { name: "Hot", modifier: "0" },
                ],
              },
            ],
          },
          {
            slug: "lamb-vindaloo",
            name: "Lamb Vindaloo",
            description: "Tangy chili-vinegar gravy with potatoes — Goan-style.",
            price: "19.25",
            imageUrl: IMG.indianCurry,
            spiceLevel: 3,
          },
          {
            slug: "chicken-biryani",
            name: "Hyderabadi Chicken Biryani",
            description: "Saffron basmati layered with marinated chicken and fried onions.",
            price: "18.99",
            imageUrl: IMG.biryani,
            isNew: true,
          },
          {
            slug: "palak-paneer",
            name: "Palak Paneer",
            description: "Cottage cheese in garlic spinach purée.",
            price: "15.50",
            imageUrl: IMG.paneerSpinach,
            isVegetarian: true,
          },
        ],
      },
      {
        slug: "breads-sides",
        name: "Breads & Sides",
        items: [
          {
            slug: "garlic-naan",
            name: "Garlic Naan",
            description: "Charred in the tandoor, brushed with garlic butter.",
            price: "4.75",
            imageUrl: IMG.naan,
            isVegetarian: true,
          },
          {
            slug: "mango-lassi",
            name: "Mango Lassi",
            description: "Sweet yogurt mango shake.",
            price: "4.25",
            imageUrl: IMG.mangoLassi,
            isVegetarian: true,
          },
        ],
      },
    ],
  },
  {
    slug: "mings-dumplings",
    name: "Ming's Dumpling House",
    cuisine: "Chinese",
    cuisineTags: ["Chinese", "Dim sum", "Noodles"],
    description: "Hand-folded dumplings, wok-fired noodles, and homestyle Sichuan plates in Milpitas.",
    rating: "4.7",
    reviewCount: 534,
    deliveryTimeMin: 20,
    deliveryTimeMax: 35,
    deliveryFee: "1.99",
    minimumOrder: "15.00",
    bannerImageUrl:
      "https://images.unsplash.com/photo-1563245372-f38424e034ec?auto=format&fit=crop&w=1600&q=80",
    logoImageUrl: IMG.dumplings,
    imageFallbackUrl: FB,
    addressText: "1776 Landess Ave",
    city: "Milpitas",
    state: "CA",
    postalCode: "95035",
    country: "US",
    latitude: "37.4508",
    longitude: "-121.8974",
    openingHoursSummary: "Tue–Sun 11:00am – 9:30pm",
    promoLabel: "Lunch combo $14",
    promoHeadline: "Soup dumplings + side — weekdays until 3pm.",
    ownerEmail: "owner.mings-dumplings@demo.feastfleet.app",
    ownerName: "Wei Ming",
    categories: [
      {
        slug: "dim-sum",
        name: "Dumplings & Small Plates",
        items: [
          {
            slug: "pork-soup-dumplings",
            name: "Pork Soup Dumplings (6)",
            description: "Ginger-scented broth inside delicate wrappers.",
            price: "11.99",
            imageUrl: IMG.dumplings,
            isBestseller: true,
          },
          {
            slug: "vegetable-gyoza",
            name: "Crispy Vegetable Gyoza",
            description: "Cabbage, mushroom, glass noodle — pan-fried.",
            price: "9.50",
            imageUrl: IMG.dumplings,
            isVegetarian: true,
          },
          {
            slug: "spring-rolls",
            name: "Crispy Spring Rolls",
            description: "Carrot, cabbage, wood ear — sweet chili dip.",
            price: "7.99",
            imageUrl: IMG.eggRoll,
          },
        ],
      },
      {
        slug: "wok",
        name: "Wok & Rice",
        items: [
          {
            slug: "chow-mein",
            name: "House Chow Mein",
            description: "Fresh egg noodles, soy sprout, seasonal veg.",
            price: "13.99",
            imageUrl: IMG.noodlesStir,
          },
          {
            slug: "mapo-tofu",
            name: "Mapo Tofu",
            description: "Silken tofu, Sichuan pepper, fermented broad bean paste.",
            price: "14.50",
            imageUrl: IMG.mapo,
            isVegetarian: true,
            spiceLevel: 2,
          },
        ],
      },
    ],
  },
  {
    slug: "trattoria-luce",
    name: "Trattoria Luce",
    cuisine: "Italian",
    cuisineTags: ["Italian", "Pasta", "Wine friendly"],
    description: "Neighborhood Italian on the Peninsula — handmade pasta and wood-fired pies.",
    rating: "4.6",
    reviewCount: 489,
    deliveryTimeMin: 28,
    deliveryTimeMax: 42,
    deliveryFee: "3.49",
    minimumOrder: "20.00",
    bannerImageUrl:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1600&q=80",
    logoImageUrl: IMG.pasta,
    imageFallbackUrl: FB,
    addressText: "530 Bryant St",
    city: "Palo Alto",
    state: "CA",
    postalCode: "94301",
    country: "US",
    latitude: "37.4452",
    longitude: "-122.1630",
    openingHoursSummary: "Mon–Thu 5:00pm – 9:30pm · Fri–Sun 12:00pm – 10:00pm",
    featured: true,
    promoLabel: "Free dessert $40+",
    promoHeadline: "Add tiramisu on us when your subtotal hits $40.",
    ownerEmail: "owner.trattoria-luce@demo.feastfleet.app",
    ownerName: "Marco Bellini",
    categories: [
      {
        slug: "pasta",
        name: "Pasta",
        items: [
          {
            slug: "cacio-pepe",
            name: "Cacio e Pepe",
            description: "Pecorino Romano, cracked black pepper, tonnarelli.",
            price: "19.00",
            imageUrl: IMG.pasta,
            isBestseller: true,
          },
          {
            slug: "tagliatelle-bolognese",
            name: "Tagliatelle al Ragù",
            description: "Slow pork & beef ragù, Parmigiano.",
            price: "21.50",
            imageUrl: IMG.pasta,
          },
        ],
      },
      {
        slug: "forno",
        name: "From the Oven",
        items: [
          {
            slug: "margherita",
            name: "Margherita D.O.P.",
            description: "San Marzano tomato, fior di latte, basil.",
            price: "18.00",
            imageUrl: IMG.pizza,
            isVegetarian: true,
          },
          {
            slug: "burrata",
            name: "Burrata & Roasted Peppers",
            description: "Pugliese burrata, arugula, aged balsamic.",
            price: "16.50",
            imageUrl: IMG.greekSalad,
            isVegetarian: true,
          },
        ],
      },
    ],
  },
  {
    slug: "verde-taqueria",
    name: "Verde Taqueria",
    cuisine: "Mexican",
    cuisineTags: ["Mexican", "Tacos", "Burritos"],
    description: "Mission-style tacos and burritos with salsas made daily on Castro Street.",
    rating: "4.7",
    reviewCount: 701,
    deliveryTimeMin: 18,
    deliveryTimeMax: 32,
    deliveryFee: "1.99",
    minimumOrder: "12.00",
    bannerImageUrl:
      "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=1600&q=80",
    logoImageUrl: IMG.tacos,
    imageFallbackUrl: FB,
    addressText: "650 Castro St",
    city: "Mountain View",
    state: "CA",
    postalCode: "94041",
    country: "US",
    latitude: "37.3875",
    longitude: "-122.0823",
    openingHoursSummary: "Daily 10:30am – 10:00pm",
    promoLabel: "Taco Tuesday",
    promoHeadline: "Street tacos 2 for $7 every Tuesday.",
    ownerEmail: "owner.verde-taqueria@demo.feastfleet.app",
    ownerName: "Rosa Delgado",
    categories: [
      {
        slug: "tacos",
        name: "Tacos",
        items: [
          {
            slug: "al-pastor",
            name: "Al Pastor Tacos (2)",
            description: "Marinated pork, pineapple, cilantro, onion.",
            price: "8.50",
            imageUrl: IMG.tacos,
            isBestseller: true,
          },
          {
            slug: "carne-asada",
            name: "Carne Asada Taco",
            description: "Grilled skirt steak, salsa verde.",
            price: "9.25",
            imageUrl: IMG.tacos,
          },
          {
            slug: "baja-fish",
            name: "Baja Fish Taco",
            description: "Crispy cod, cabbage slaw, chipotle crema.",
            price: "9.75",
            imageUrl: IMG.tacos,
          },
        ],
      },
      {
        slug: "mains",
        name: "Burritos & More",
        items: [
          {
            slug: "burrito-bowl",
            name: "Burrito Bowl",
            description: "Black beans, rice, pico, cheese, choice of protein.",
            price: "13.99",
            imageUrl: IMG.burrito,
            optionGroups: [
              {
                name: "Protein",
                key: "protein",
                isRequired: true,
                minChoices: 1,
                maxChoices: 1,
                options: [
                  { name: "Chicken", modifier: "0", isDefault: true },
                  { name: "Steak", modifier: "1.50" },
                  { name: "Veggie", modifier: "0" },
                ],
              },
            ],
          },
          {
            slug: "chips-guac",
            name: "Chips & Guacamole",
            description: "Fresh avocado, lime, jalapeño, cilantro.",
            price: "8.00",
            imageUrl: IMG.guac,
            isVegetarian: true,
          },
          {
            slug: "churros",
            name: "Churros con Chocolate",
            description: "Cinnamon sugar, dark chocolate dip.",
            price: "6.50",
            imageUrl: IMG.churros,
            isVegetarian: true,
          },
        ],
      },
    ],
  },
  {
    slug: "big-basin-burger",
    name: "Big Basin Burger Co.",
    cuisine: "American",
    cuisineTags: ["Burgers", "American", "Comfort food"],
    description: "Smashed patties, local buns, and hand-cut fries near Saratoga Village.",
    rating: "4.5",
    reviewCount: 388,
    deliveryTimeMin: 25,
    deliveryTimeMax: 40,
    deliveryFee: "2.49",
    minimumOrder: "15.00",
    bannerImageUrl:
      "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1600&q=80",
    logoImageUrl: IMG.burger,
    imageFallbackUrl: FB,
    addressText: "14572 Big Basin Way",
    city: "Saratoga",
    state: "CA",
    postalCode: "95070",
    country: "US",
    latitude: "37.2567",
    longitude: "-122.0356",
    openingHoursSummary: "Mon–Sun 11:00am – 9:00pm",
    ownerEmail: "owner.big-basin-burger@demo.feastfleet.app",
    ownerName: "Chris Nolan",
    categories: [
      {
        slug: "burgers",
        name: "Burgers",
        items: [
          {
            slug: "double-smash",
            name: "Double Smash",
            description: "Two patties, American cheese, pickles, special sauce.",
            price: "14.99",
            imageUrl: IMG.burger,
            isBestseller: true,
          },
          {
            slug: "bbq-bacon",
            name: "BBQ Bacon Burger",
            description: "Smoked bacon, cheddar, crispy onions.",
            price: "15.99",
            imageUrl: IMG.burger,
          },
          {
            slug: "veggie-mushroom",
            name: "Roasted Mushroom Veggie",
            description: "Portobello, Swiss, truffle aioli.",
            price: "13.50",
            imageUrl: IMG.burger,
            isVegetarian: true,
          },
        ],
      },
      {
        slug: "sides",
        name: "Sides",
        items: [
          {
            slug: "hand-cut-fries",
            name: "Hand-Cut Fries",
            description: "Russet potatoes, sea salt.",
            price: "4.99",
            imageUrl: IMG.fries,
            isVegetarian: true,
          },
          {
            slug: "cookieshake",
            name: "Cookies & Cream Shake",
            description: "Vanilla ice cream, chocolate cookie crumble.",
            price: "6.99",
            imageUrl: IMG.milkshake,
          },
        ],
      },
    ],
  },
  {
    slug: "basil-bird",
    name: "Basil & Bird",
    cuisine: "Thai",
    cuisineTags: ["Thai", "Spicy", "Curry"],
    description: "Bangkok-style curries and wok noodles from Sunnyvale’s Murphy Avenue.",
    rating: "4.8",
    reviewCount: 556,
    deliveryTimeMin: 22,
    deliveryTimeMax: 36,
    deliveryFee: "2.49",
    minimumOrder: "16.00",
    bannerImageUrl:
      "https://images.unsplash.com/photo-1559314809-0d15509aa9ae?auto=format&fit=crop&w=1600&q=80",
    logoImageUrl: IMG.padThai,
    imageFallbackUrl: FB,
    addressText: "200 S Murphy Ave",
    city: "Sunnyvale",
    state: "CA",
    postalCode: "94086",
    country: "US",
    latitude: "37.3783",
    longitude: "-122.0302",
    openingHoursSummary: "Mon–Sat 11:30am – 9:30pm · Sun closed",
    ownerEmail: "owner.basil-bird@demo.feastfleet.app",
    ownerName: "Niran Srisai",
    categories: [
      {
        slug: "curries-noodles",
        name: "Curries & Noodles",
        items: [
          {
            slug: "green-curry",
            name: "Green Curry",
            description: "Thai eggplant, bamboo, basil, coconut milk.",
            price: "16.99",
            imageUrl: IMG.thaiCurry,
            spiceLevel: 2,
            optionGroups: [
              {
                name: "Protein",
                key: "protein",
                isRequired: true,
                minChoices: 1,
                maxChoices: 1,
                options: [
                  { name: "Chicken", modifier: "0", isDefault: true },
                  { name: "Tofu", modifier: "0" },
                  { name: "Shrimp", modifier: "3.00" },
                ],
              },
            ],
          },
          {
            slug: "pad-thai",
            name: "Pad Thai",
            description: "Tamarind, egg, peanut, lime — classic Bangkok style.",
            price: "15.50",
            imageUrl: IMG.padThai,
            isBestseller: true,
          },
          {
            slug: "drunken-noodles",
            name: "Drunken Noodles",
            description: "Wide rice noodles, basil, chili, soy.",
            price: "15.99",
            imageUrl: IMG.noodlesStir,
            spiceLevel: 2,
          },
        ],
      },
      {
        slug: "salads",
        name: "Salads & Starters",
        items: [
          {
            slug: "papaya-salad",
            name: "Green Papaya Salad",
            description: "Som tam with peanuts and dried shrimp.",
            price: "12.99",
            imageUrl: IMG.papayaSalad,
            spiceLevel: 2,
          },
          {
            slug: "mango-sticky-rice",
            name: "Mango Sticky Rice",
            description: "Sweet coconut rice, ripe mango.",
            price: "8.99",
            imageUrl: IMG.smoothieBowl,
            isVegetarian: true,
          },
        ],
      },
    ],
  },
  {
    slug: "meze-table",
    name: "Meze Table",
    cuisine: "Mediterranean",
    cuisineTags: ["Mediterranean", "Greek", "Healthy"],
    description: "Eastern Mediterranean small plates and charcoal-grilled kebabs in Fremont.",
    rating: "4.6",
    reviewCount: 412,
    deliveryTimeMin: 24,
    deliveryTimeMax: 38,
    deliveryFee: "2.99",
    minimumOrder: "18.00",
    bannerImageUrl:
      "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1600&q=80",
    logoImageUrl: IMG.falafel,
    imageFallbackUrl: FB,
    addressText: "39100 Fremont Blvd",
    city: "Fremont",
    state: "CA",
    postalCode: "94538",
    country: "US",
    latitude: "37.5525",
    longitude: "-121.9880",
    openingHoursSummary: "Daily 11:00am – 9:00pm",
    ownerEmail: "owner.meze-table@demo.feastfleet.app",
    ownerName: "Elena Kostas",
    categories: [
      {
        slug: "mezze",
        name: "Mezze",
        items: [
          {
            slug: "mezze-platter",
            name: "Mezze Platter (for 2)",
            description: "Hummus, baba, dolma, olives, warm pita.",
            price: "22.00",
            imageUrl: IMG.falafel,
            isVegetarian: true,
          },
          {
            slug: "falafel-bowl",
            name: "Falafel Grain Bowl",
            description: "Chickpea fritters, tahini, pickled veg, quinoa.",
            price: "14.50",
            imageUrl: IMG.falafel,
            isVegetarian: true,
            isBestseller: true,
          },
          {
            slug: "greek-salad",
            name: "Horiatiki Salad",
            description: "Cucumber, tomato, feta, Kalamata olives.",
            price: "13.99",
            imageUrl: IMG.greekSalad,
            isVegetarian: true,
          },
        ],
      },
      {
        slug: "grill",
        name: "From the Grill",
        items: [
          {
            slug: "chicken-shish",
            name: "Chicken Shish Kebab",
            description: "Marinated breast, sumac onion, rice pilaf.",
            price: "18.99",
            imageUrl: IMG.shishKebab,
          },
          {
            slug: "baklava",
            name: "Walnut Baklava",
            description: "Phyllo, honey syrup, pistachio.",
            price: "5.50",
            imageUrl: IMG.cake,
            isVegetarian: true,
          },
        ],
      },
    ],
  },
  {
    slug: "ichizen",
    name: "Ichizen",
    cuisine: "Japanese",
    cuisineTags: ["Japanese", "Sushi", "Sashimi"],
    description: "Edomae-style nigiri and rolls near Cupertino’s De Anza corridor.",
    rating: "4.9",
    reviewCount: 823,
    deliveryTimeMin: 30,
    deliveryTimeMax: 45,
    deliveryFee: "3.99",
    minimumOrder: "25.00",
    bannerImageUrl:
      "https://images.unsplash.com/photo-1579588420786-56f50beab932?auto=format&fit=crop&w=1600&q=80",
    logoImageUrl: IMG.sushi,
    imageFallbackUrl: FB,
    addressText: "10630 S De Anza Blvd",
    city: "Cupertino",
    state: "CA",
    postalCode: "95014",
    country: "US",
    latitude: "37.3225",
    longitude: "-122.0325",
    openingHoursSummary: "Mon–Sun 11:30am – 9:30pm",
    featured: true,
    promoLabel: "Sushi happy hour",
    promoHeadline: "Select rolls $2 off 3–5pm weekdays.",
    ownerEmail: "owner.ichizen@demo.feastfleet.app",
    ownerName: "Kenji Morita",
    categories: [
      {
        slug: "rolls",
        name: "Rolls & Nigiri",
        items: [
          {
            slug: "chef-nigiri",
            name: "Chef's Nigiri (8 pc)",
            description: "Daily selection — tuna, salmon, snapper.",
            price: "28.00",
            imageUrl: IMG.sushi,
            isBestseller: true,
          },
          {
            slug: "spicy-tuna-roll",
            name: "Spicy Tuna Roll",
            description: "Chopped tuna, chili mayo, scallion.",
            price: "14.50",
            imageUrl: IMG.sushi,
          },
          {
            slug: "veggie-roll",
            name: "Garden Dragon Roll",
            description: "Avocado, cucumber, asparagus, sesame.",
            price: "12.99",
            imageUrl: IMG.sushi,
            isVegetarian: true,
          },
        ],
      },
      {
        slug: "hot",
        name: "Hot Kitchen",
        items: [
          {
            slug: "karaage",
            name: "Chicken Karaage",
            description: "Soy-garlic marinade, Kewpie mayo.",
            price: "13.99",
            imageUrl: IMG.karaage,
          },
          {
            slug: "miso-soup",
            name: "Miso Soup",
            description: "Dashi, tofu, wakame.",
            price: "3.50",
            imageUrl:
              "https://images.unsplash.com/photo-1617093727343-374054b6b374?auto=format&fit=crop&w=1200&q=80",
            isVegetarian: true,
          },
        ],
      },
    ],
  },
  {
    slug: "rooted-kitchen",
    name: "Rooted Kitchen",
    cuisine: "Vegan",
    cuisineTags: ["Vegan", "Healthy", "Bowls"],
    description: "100% plant-based bowls and comfort food on El Camino in Santa Clara.",
    rating: "4.7",
    reviewCount: 367,
    deliveryTimeMin: 20,
    deliveryTimeMax: 34,
    deliveryFee: "1.99",
    minimumOrder: "14.00",
    bannerImageUrl:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1600&q=80",
    logoImageUrl: IMG.saladBowl,
    imageFallbackUrl: FB,
    addressText: "2005 El Camino Real",
    city: "Santa Clara",
    state: "CA",
    postalCode: "95050",
    country: "US",
    latitude: "37.3525",
    longitude: "-121.9583",
    openingHoursSummary: "Mon–Fri 10:00am – 8:00pm · Sat–Sun 9:00am – 8:00pm",
    freeDelivery: true,
    promoLabel: "Free delivery",
    promoHeadline: "Plant-based bowls with no delivery fee in our zone.",
    ownerEmail: "owner.rooted-kitchen@demo.feastfleet.app",
    ownerName: "Jordan Lee",
    categories: [
      {
        slug: "bowls",
        name: "Bowls",
        items: [
          {
            slug: "buddha-bowl",
            name: "Golden Buddha Bowl",
            description: "Roasted chickpeas, tahini, kale, brown rice.",
            price: "14.99",
            imageUrl: IMG.saladBowl,
            isVegetarian: true,
            isBestseller: true,
          },
          {
            slug: "bbq-jackfruit",
            name: "BBQ Jackfruit Bowl",
            description: "Smoky jackfruit, slaw, pickled onion.",
            price: "15.50",
            imageUrl: IMG.jackfruitBowl,
            isVegetarian: true,
          },
          {
            slug: "acai-bowl",
            name: "Açaí Bowl",
            description: "Granola, seasonal berries, coconut.",
            price: "12.99",
            imageUrl: IMG.smoothieBowl,
            isVegetarian: true,
          },
        ],
      },
      {
        slug: "comfort",
        name: "Comfort",
        items: [
          {
            slug: "cauliflower-wings",
            name: "Cauliflower Wings",
            description: "Buffalo sauce, ranch (vegan).",
            price: "11.99",
            imageUrl: IMG.cauliflowerWings,
            isVegetarian: true,
          },
          {
            slug: "green-juice",
            name: "Cold-Pressed Green Juice",
            description: "Kale, apple, cucumber, lemon.",
            price: "6.50",
            imageUrl: IMG.greenJuice,
            isVegetarian: true,
          },
        ],
      },
    ],
  },
  {
    slug: "proof-bread-pour",
    name: "Proof Bread & Pour",
    cuisine: "Bakery",
    cuisineTags: ["Bakery", "Coffee", "Breakfast"],
    description: "Laminated pastries, sourdough loaves, and specialty coffee in Campbell.",
    rating: "4.8",
    reviewCount: 298,
    deliveryTimeMin: 18,
    deliveryTimeMax: 30,
    deliveryFee: "1.99",
    minimumOrder: "10.00",
    bannerImageUrl:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1600&q=80",
    logoImageUrl: IMG.croissant,
    imageFallbackUrl: FB,
    addressText: "1875 S Bascom Ave",
    city: "Campbell",
    state: "CA",
    postalCode: "95008",
    country: "US",
    latitude: "37.2886",
    longitude: "-121.9328",
    openingHoursSummary: "Daily 7:00am – 4:00pm",
    promoLabel: "Pastry + coffee $9",
    promoHeadline: "Any croissant with a 12oz latte before 11am.",
    ownerEmail: "owner.proof-bread-pour@demo.feastfleet.app",
    ownerName: "Amelia Frost",
    categories: [
      {
        slug: "pastries",
        name: "Pastries",
        items: [
          {
            slug: "almond-croissant",
            name: "Almond Croissant",
            description: "Frangipane, toasted almonds.",
            price: "5.75",
            imageUrl: IMG.croissant,
            isVegetarian: true,
            isBestseller: true,
          },
          {
            slug: "cinnamon-roll",
            name: "Brown Butter Cinnamon Roll",
            description: "Cream cheese glaze.",
            price: "5.25",
            imageUrl: IMG.croissant,
            isVegetarian: true,
          },
          {
            slug: "fruit-tart",
            name: "Seasonal Fruit Tart",
            description: "Vanilla pastry cream, local berries.",
            price: "6.50",
            imageUrl:
              "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=1200&q=80",
            isVegetarian: true,
          },
        ],
      },
      {
        slug: "drinks",
        name: "Coffee & Drinks",
        items: [
          {
            slug: "oat-latte",
            name: "Oat Milk Latte",
            description: "Double espresso, oat milk.",
            price: "5.50",
            imageUrl: IMG.coffee,
            isVegetarian: true,
          },
          {
            slug: "cold-brew",
            name: "Nitro Cold Brew",
            description: "16 oz, slow-steeped.",
            price: "4.75",
            imageUrl: IMG.coffee,
            isVegetarian: true,
          },
        ],
      },
    ],
  },
  {
    slug: "dosa-point",
    name: "Dosa Point",
    cuisine: "South Indian",
    cuisineTags: ["South Indian", "Vegetarian friendly", "Dosa"],
    description: "Crispy dosas, uttapam, and filter coffee in North Santa Clara.",
    rating: "4.7",
    reviewCount: 445,
    deliveryTimeMin: 22,
    deliveryTimeMax: 36,
    deliveryFee: "2.49",
    minimumOrder: "15.00",
    bannerImageUrl:
      "https://images.unsplash.com/photo-1630383249896-09f7e5bd0210?auto=format&fit=crop&w=1600&q=80",
    logoImageUrl: IMG.dosa,
    imageFallbackUrl: FB,
    addressText: "2628 Homestead Rd",
    city: "Santa Clara",
    state: "CA",
    postalCode: "95051",
    country: "US",
    latitude: "37.3380",
    longitude: "-122.0321",
    openingHoursSummary: "Wed–Mon 9:00am – 9:30pm · Tue closed",
    ownerEmail: "owner.dosa-point@demo.feastfleet.app",
    ownerName: "Lakshmi Iyer",
    categories: [
      {
        slug: "dosas",
        name: "Dosas & Uttapam",
        items: [
          {
            slug: "masala-dosa",
            name: "Masala Dosa",
            description: "Potato masala, coconut chutney, sambar.",
            price: "13.99",
            imageUrl: IMG.dosa,
            isVegetarian: true,
            isBestseller: true,
          },
          {
            slug: "paneer-dosa",
            name: "Paneer Bhurji Dosa",
            description: "Spiced crumbled paneer filling.",
            price: "14.99",
            imageUrl: IMG.dosa,
            isVegetarian: true,
          },
          {
            slug: "idli-sambar",
            name: "Idli Sambar (3)",
            description: "Steamed rice cakes, sambar, chutneys.",
            price: "9.99",
            imageUrl: IMG.idli,
            isVegetarian: true,
          },
        ],
      },
      {
        slug: "meals",
        name: "Meals & Drinks",
        items: [
          {
            slug: "meals-thali",
            name: "Mini South Thali",
            description: "Rice, dal, veg curry, pickle, papad.",
            price: "16.50",
            imageUrl: IMG.indianCurry,
            isVegetarian: true,
          },
          {
            slug: "filter-coffee",
            name: "Filter Coffee",
            description: "Traditional decoction, frothy milk.",
            price: "3.75",
            imageUrl: IMG.coffee,
            isVegetarian: true,
          },
        ],
      },
    ],
  },
  {
    slug: "peninsula-smoke",
    name: "Peninsula Smoke Works",
    cuisine: "Barbecue",
    cuisineTags: ["BBQ", "American", "Comfort food"],
    description: "Low-and-slow brisket and ribs smoked daily on El Camino, Palo Alto.",
    rating: "4.6",
    reviewCount: 512,
    deliveryTimeMin: 28,
    deliveryTimeMax: 42,
    deliveryFee: "3.49",
    minimumOrder: "22.00",
    bannerImageUrl:
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1600&q=80",
    logoImageUrl: IMG.brisket,
    imageFallbackUrl: FB,
    addressText: "855 El Camino Real",
    city: "Palo Alto",
    state: "CA",
    postalCode: "94301",
    country: "US",
    latitude: "37.4389",
    longitude: "-122.1612",
    openingHoursSummary: "Thu–Sun 11:30am – 8:00pm",
    ownerEmail: "owner.peninsula-smoke@demo.feastfleet.app",
    ownerName: "Tyrell Banks",
    categories: [
      {
        slug: "smoke",
        name: "From the Pit",
        items: [
          {
            slug: "brisket-half",
            name: "Sliced Brisket (½ lb)",
            description: "Oak-smoked 14 hours, pickles, white bread.",
            price: "19.99",
            imageUrl: IMG.brisket,
            isBestseller: true,
            optionGroups: [
              {
                name: "Sauce",
                key: "sauce",
                isRequired: false,
                minChoices: 0,
                maxChoices: 2,
                options: [
                  { name: "Original", modifier: "0", isDefault: true },
                  { name: "Spicy", modifier: "0" },
                ],
              },
            ],
          },
          {
            slug: "st-louis-ribs",
            name: "St. Louis Ribs (half rack)",
            description: "Dry rub, apple glaze.",
            price: "18.50",
            imageUrl: IMG.ribs,
          },
          {
            slug: "pulled-pork",
            name: "Pulled Pork Sandwich",
            description: "Brioche bun, slaw, vinegar sauce.",
            price: "14.99",
            imageUrl:
              "https://images.unsplash.com/photo-1550317138-10000687a72b?auto=format&fit=crop&w=1200&q=80",
          },
        ],
      },
      {
        slug: "sides-bbq",
        name: "Sides",
        items: [
          {
            slug: "mac-cheese",
            name: "Smoked Mac & Cheese",
            description: "Cheddar mornay, breadcrumb.",
            price: "6.99",
            imageUrl: IMG.pasta,
          },
          {
            slug: "potato-salad",
            name: "Mustard Potato Salad",
            description: "Classic deli-style.",
            price: "4.99",
            imageUrl:
              "https://images.unsplash.com/photo-1592417817038-d13d7ce8e510?auto=format&fit=crop&w=1200&q=80",
          },
        ],
      },
    ],
  },
  {
    slug: "ramen-hachi",
    name: "Ramen Hachi",
    cuisine: "Japanese",
    cuisineTags: ["Ramen", "Japanese", "Noodles"],
    description: "Tonkotsu and shoyu ramen with noodles rolled daily in Mountain View.",
    rating: "4.7",
    reviewCount: 678,
    deliveryTimeMin: 22,
    deliveryTimeMax: 38,
    deliveryFee: "2.99",
    minimumOrder: "16.00",
    bannerImageUrl:
      "https://images.unsplash.com/photo-1569718212165-79a8b84c4b72?auto=format&fit=crop&w=1600&q=80",
    logoImageUrl: IMG.ramen,
    imageFallbackUrl: FB,
    addressText: "246 Castro St",
    city: "Mountain View",
    state: "CA",
    postalCode: "94041",
    country: "US",
    latitude: "37.3909",
    longitude: "-122.0793",
    openingHoursSummary: "Mon–Sun 11:00am – 9:00pm",
    promoLabel: "Extra noodle free",
    promoHeadline: "Kaedama on us with any ramen until 2pm.",
    ownerEmail: "owner.ramen-hachi@demo.feastfleet.app",
    ownerName: "Hiro Tanaka",
    categories: [
      {
        slug: "ramen",
        name: "Ramen",
        items: [
          {
            slug: "tonkotsu",
            name: "Tonkotsu Ramen",
            description: "Pork bone broth, chashu, ajitama, nori.",
            price: "16.99",
            imageUrl: IMG.ramen,
            isBestseller: true,
            optionGroups: [
              {
                name: "Noodle firmness",
                key: "noodles",
                isRequired: true,
                minChoices: 1,
                maxChoices: 1,
                options: [
                  { name: "Standard", modifier: "0", isDefault: true },
                  { name: "Firm", modifier: "0" },
                  { name: "Soft", modifier: "0" },
                ],
              },
            ],
          },
          {
            slug: "shoyu-ramen",
            name: "Shoyu Ramen",
            description: "Chicken-soy dashi, scallop oil, menma.",
            price: "15.50",
            imageUrl: IMG.ramen,
          },
          {
            slug: "miso-ramen",
            name: "Spicy Miso Ramen",
            description: "Blended miso, corn, butter, ground pork.",
            price: "16.50",
            imageUrl: IMG.ramen,
            spiceLevel: 2,
          },
        ],
      },
      {
        slug: "extras-ramen",
        name: "Sides",
        items: [
          {
            slug: "gyoza-side",
            name: "Pork Gyoza (5)",
            description: "Pan-fried dumplings.",
            price: "6.99",
            imageUrl: IMG.dumplings,
          },
          {
            slug: "edamame",
            name: "Edamame",
            description: "Sea salt.",
            price: "4.50",
            imageUrl: IMG.edamame,
            isVegetarian: true,
          },
        ],
      },
    ],
  },
  {
    slug: "saffron-grand",
    name: "Saffron Grand",
    cuisine: "Indian",
    cuisineTags: ["Indian", "Biryani", "Tandoor"],
    description: "Celebration-style biryanis and kebabs — Fremont’s Little Kabul corridor.",
    rating: "4.7",
    reviewCount: 591,
    deliveryTimeMin: 26,
    deliveryTimeMax: 40,
    deliveryFee: "2.99",
    minimumOrder: "18.00",
    bannerImageUrl:
      "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=1600&q=80",
    logoImageUrl: IMG.biryani,
    imageFallbackUrl: FB,
    addressText: "39488 Fremont Blvd",
    city: "Fremont",
    state: "CA",
    postalCode: "94538",
    country: "US",
    latitude: "37.5500",
    longitude: "-121.9850",
    openingHoursSummary: "Daily 11:00am – 10:30pm",
    ownerEmail: "owner.saffron-grand@demo.feastfleet.app",
    ownerName: "Farah Malik",
    categories: [
      {
        slug: "biryanis",
        name: "Biryanis",
        items: [
          {
            slug: "goat-biryani",
            name: "Hyderabadi Goat Biryani",
            description: "Aged basmati, sealed pot, raita on the side.",
            price: "21.99",
            imageUrl: IMG.biryani,
            isBestseller: true,
          },
          {
            slug: "veg-biryani",
            name: "Vegetable Biryani",
            description: "Seasonal vegetables, mint, fried onion.",
            price: "16.99",
            imageUrl: IMG.biryani,
            isVegetarian: true,
          },
        ],
      },
      {
        slug: "tandoor-mains",
        name: "Tandoor & Curries",
        items: [
          {
            slug: "chicken-tikka",
            name: "Chicken Tikka",
            description: "Yogurt-marinated breast, charred in tandoor.",
            price: "17.50",
            imageUrl: IMG.shishKebab,
          },
          {
            slug: "dal-makhani",
            name: "Dal Makhani",
            description: "Black lentils, cream, overnight simmer.",
            price: "14.99",
            imageUrl: IMG.indianCurry,
            isVegetarian: true,
          },
          {
            slug: "garlic-naan-saffron",
            name: "Garlic Naan",
            description: "Tandoor bread, cilantro.",
            price: "4.99",
            imageUrl: IMG.naan,
            isVegetarian: true,
          },
        ],
      },
    ],
  },
];
