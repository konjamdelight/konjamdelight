/* =====================================================================
   Konjam Delight - business settings
   Edit this file to change brand details, contact info and website text.
   Product information lives in products.js.
   ===================================================================== */
const CONFIG = {
  brandName: "Konjam Delight",
  tagline: "Sweetness in Every Bite",
  shortDescription:
    "Handcrafted homemade chocolates, made in small batches with love and perfect for gifting.",

  /* ----- Images (paths are relative to index.html) ----- */
  imageFolder: "images/products/",          // product images are read from this folder
  logo: "images/logo.png",                  // header, footer and hero
  logoSmall: "images/logo-small.png",       // header (loads faster)
  favicon: "images/favicon.png",
  appleTouchIcon: "images/apple-touch-icon.png",
  // Product images shown in the hero collage (file names inside imageFolder)
  heroImages: [
    "kd-008-heart-chocolates-gifting.webp",
    "kd-007-star-chocolates.webp",
    "kd-001-santa-tree.webp"
  ],

  /* ----- Contact ----- */
  whatsapp: "918610601717",                 // country code + number, no + or spaces
  phoneDisplay: "+91 86106 01717",
  email: "konjamdelight@gmail.com",
  location: "Tamil Nadu",
  instagram: "https://www.instagram.com/konjam_delight/",

  /* ----- Business details ----- */
  // Add your FSSAI licence / registration number here. It shows in the footer
  // only when it is filled in. Example: "12345678901234"
  fssai: "",

  /* ----- Shop behaviour ----- */
  currency: "₹",
  maxQtyPerItem: 50,
  featuredTitle: "Featured Treats",         // change to "Best Sellers" once you know what sells most
  newArrivalTag: "New Arrival",             // products with this tag appear under "New Arrivals"

  // Categories shown as tiles and filters, in this order.
  // A category with no products yet shows as "Coming soon".
  // "New Arrivals" is special: it lists every product tagged with newArrivalTag above.
  categories: [
    "Dry Fruit Chocolates",
    "Homemade Chocolates",
    "Cookies",
    "Healthy Treats",
    "New Arrivals"
  ],

  /* ----- Opening animation (intro.js) -----
     Optional. How often it plays is set by DAYS in the small script at the top of index.html. */
  intro: {
    tagline: "A little bite of joy"
  },

  /* ----- Customer reviews -----
     Add real reviews only. The section stays hidden while this list is empty.
     Example: { name: "Customer name", text: "Review text" } */
  testimonials: [],

  /* ----- Frequently asked questions -----
     Edit the answers to match how you really work. */
  faq: [
    {
      q: "What ingredients do you use?",
      a: "Our chocolates are homemade. Ingredient details are added to each product page when available. Many chocolates contain milk, and some contain nuts. Please tell us about any allergy before you order."
    },
    {
      q: "How fresh are the products?",
      a: "Everything is prepared in small batches and packed for your order. Message us on WhatsApp if you need to know the preparation date or shelf life of a product."
    },
    {
      q: "How should I store the chocolates?",
      a: "Keep them in a cool, dry place away from sunlight and heat. In warm weather, store them in an airtight box in the refrigerator and bring them to room temperature before eating."
    },
    {
      q: "How does delivery work?",
      a: "We confirm delivery areas, charges and timing with you on WhatsApp once we receive your order."
    },
    {
      q: "How do I pay?",
      a: "We share the payment details with you on WhatsApp when we confirm your order."
    },
    {
      q: "Do you take custom or bulk orders?",
      a: "Yes, you can ask. For gifting, parties or bulk orders, message us on WhatsApp with what you need and your date, and we will tell you what is possible."
    }
  ]
};
