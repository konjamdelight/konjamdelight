/* =====================================================================
   Konjam Delight - products
   Add, edit or remove products here. You never need to touch script.js.

   Each product can have:
     id            unique code, no spaces (used in WhatsApp orders and links)
     name          product name
     category      must match a name in CONFIG.categories (config.js)
     shortDesc     one line shown on the product card
     fullDesc      longer text shown in the product popup
     images        list of file names inside CONFIG.imageFolder (first one is the main photo)
     price         price in rupees (used when the product has no variants)
     originalPrice optional, old price. Shows a "% off" badge when higher than the price
     priceUnit     optional text shown after the price when there are no variants, e.g. "for 2 pieces"
     variants      optional sizes or options: [{ label: "100 g", price: 125 }, ...]
                   (a variant may also have its own originalPrice)
     packNote      optional extra line shown under the price (for example other pack sizes)
     details       optional: { weight, ingredients, shelfLife, storage } - only filled-in fields are shown
     inStock       true or false. false shows "Out of stock" and blocks ordering
     tags          list of labels. The first tag appears on the card.
                   Add the tag from CONFIG.newArrivalTag to list the product under "New Arrivals".
     bestSeller    true to show the product in the featured section on the home page
   ===================================================================== */
const PRODUCTS = [
  {
    id: "KD-001",
    name: "Santa + Christmas Tree Chocolate",
    category: "Homemade Chocolates",
    shortDesc: "A festive Santa and Christmas tree chocolate set.",
    fullDesc: "A festive set of one Santa and one Christmas tree chocolate, made for the Christmas season and perfect for sharing or gifting.",
    images: ["kd-001-santa-tree.webp"],
    price: 30,
    priceUnit: "for 2 pieces",
    details: { weight: "", ingredients: "", shelfLife: "", storage: "" },
    inStock: true,
    tags: ["New Arrival", "Christmas Special"],
    bestSeller: true
  },
  {
    id: "KD-002",
    name: "Heart Pinata Chocolate",
    category: "Homemade Chocolates",
    shortDesc: "A chocolate heart that cracks open to reveal colourful treats.",
    fullDesc: "A heart-shaped chocolate shell that you crack open to find colourful treats inside. A fun surprise for birthdays, parties and gifting.",
    images: ["kd-002-heart-pinata.webp"],
    price: 20,
    priceUnit: "per piece",
    packNote: "Also available in 100 g, 200 g and 500 g packs. Message us on WhatsApp for pack prices.",
    details: { weight: "", ingredients: "", shelfLife: "", storage: "" },
    inStock: true,
    tags: ["Gift Idea"],
    bestSeller: true
  },
  {
    id: "KD-003",
    name: "Chocolate Sticks",
    category: "Homemade Chocolates",
    shortDesc: "Chocolate sticks with a creamy drizzle.",
    fullDesc: "Handmade chocolate sticks finished with a creamy drizzle. A pack has 5 sticks.",
    images: ["kd-003-chocolate-sticks.webp"],
    price: 30,
    priceUnit: "for 5 sticks",
    packNote: "Also available in 100 g, 200 g and 500 g packs. Message us on WhatsApp for pack prices.",
    details: { weight: "", ingredients: "", shelfLife: "", storage: "" },
    inStock: true,
    tags: [],
    bestSeller: false
  },
  {
    id: "KD-004",
    name: "Chocolate Bar",
    category: "Homemade Chocolates",
    shortDesc: "Handcrafted chocolate bar in two sizes.",
    fullDesc: "A handcrafted chocolate bar, available in 40 g and 80 g sizes.",
    images: ["kd-004-chocolate-bar.webp"],
    price: 50,
    variants: [
      { label: "40 g", price: 50 },
      { label: "80 g", price: 119 }
    ],
    details: { weight: "", ingredients: "", shelfLife: "", storage: "" },
    inStock: true,
    tags: [],
    bestSeller: false
  },
  {
    id: "KD-005",
    name: "Mixed Round & Flower Chocolates",
    category: "Homemade Chocolates",
    shortDesc: "A blend of round swirl and flower-shaped chocolates.",
    fullDesc: "A perfect blend of shapes and taste: round swirl chocolates and flower-shaped chocolates, handcrafted with love.",
    images: ["kd-005-mixed-round-flower.webp"],
    price: 8,
    variants: [
      { label: "1 piece", price: 8 },
      { label: "100 g", price: 125 },
      { label: "200 g", price: 250 },
      { label: "500 g", price: 615 }
    ],
    details: { weight: "", ingredients: "", shelfLife: "", storage: "" },
    inStock: true,
    tags: [],
    bestSeller: true
  },
  {
    id: "KD-006",
    name: "Heart Chocolates",
    category: "Homemade Chocolates",
    shortDesc: "Handcrafted heart-shaped chocolates. A little love in every bite.",
    fullDesc: "Handcrafted heart-shaped chocolates made with love. A little love in every bite.",
    images: ["kd-006-heart-chocolates.webp"],
    price: 8,
    variants: [
      { label: "1 piece", price: 8 },
      { label: "100 g", price: 125 },
      { label: "200 g", price: 250 },
      { label: "500 g", price: 615 }
    ],
    details: { weight: "", ingredients: "", shelfLife: "", storage: "" },
    inStock: true,
    tags: [],
    bestSeller: false
  },
  {
    id: "KD-007",
    name: "Star Chocolates",
    category: "Homemade Chocolates",
    shortDesc: "Handcrafted star-shaped chocolates in two colours.",
    fullDesc: "Handcrafted star-shaped chocolates in dark and light shades. Little stars, big happiness.",
    images: ["kd-007-star-chocolates.webp"],
    price: 8,
    variants: [
      { label: "1 piece", price: 8 },
      { label: "100 g", price: 125 },
      { label: "200 g", price: 250 },
      { label: "500 g", price: 615 }
    ],
    details: { weight: "", ingredients: "", shelfLife: "", storage: "" },
    inStock: true,
    tags: [],
    bestSeller: false
  },
  {
    id: "KD-008",
    name: "Heart Chocolates (Gifting)",
    category: "Homemade Chocolates",
    shortDesc: "Heart chocolates in gifting pack sizes. A little love in every bite.",
    fullDesc: "Heart-shaped chocolates in gifting pack sizes. Perfect for gifting and made with love.",
    images: ["kd-008-heart-chocolates-gifting.webp"],
    price: 10,
    variants: [
      { label: "1 piece", price: 10 },
      { label: "100 g", price: 169 },
      { label: "200 g", price: 329 },
      { label: "500 g", price: 749 }
    ],
    details: { weight: "", ingredients: "", shelfLife: "", storage: "" },
    inStock: true,
    tags: ["Gift Idea"],
    bestSeller: true
  }
];
