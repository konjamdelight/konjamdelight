# Konjam Delight website

A static online shop for Konjam Delight. Customers browse, fill a cart and send their order to your WhatsApp. No backend, no paid services. It runs on GitHub Pages.

## Files

| File | What it is for |
|---|---|
| `index.html` | Page structure |
| `style.css` | Look and feel (colours are at the top of the file) |
| `config.js` | Brand name, WhatsApp, Instagram, email, FAQ, reviews, categories |
| `products.js` | All products, sizes and prices |
| `script.js` | Shop logic. You normally never edit this |
| `images/` | Logo, icons and `products/` photos |
| `.github/workflows/static.yml` | Publishes the site to GitHub Pages |

## 1. Create the GitHub repository

1. Sign in at github.com. Use a separate account or organisation if you do not want the web address to contain another brand's name.
2. Click **New repository**. Name it, for example, `konjam-delight`. Choose **Public**. Create it.
3. Your site address will be `https://<your-username>.github.io/konjam-delight/`. If you name the repository `<your-username>.github.io`, the address is `https://<your-username>.github.io/` instead.

## 2. Upload the files

1. Unzip `komjam-delight.zip` on your computer.
2. In the repository click **Add file > Upload files**.
3. Drag in **everything inside the unzipped folder**: `index.html`, `style.css`, `config.js`, `products.js`, `script.js`, `README.md`, the `images` folder and the `.github` folder.
   - Uploading a folder by drag and drop keeps its structure. If your browser hides the `.github` folder (names starting with a dot can be hidden), see step 3 option B.
4. Click **Commit changes**.

## 3. Turn on GitHub Pages

Option A (recommended, uses the included workflow):
1. Open the repository's **Settings > Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Open the **Actions** tab. Wait for "Deploy static content to Pages" to show a green tick (about a minute).
4. Your site address appears on the Pages settings screen.

Option B (if the `.github` folder did not upload):
1. **Settings > Pages**, set **Source** to **Deploy from a branch**.
2. Choose branch `main` and folder `/ (root)`, then **Save**.

## 4. Update products (`products.js`)

Open `products.js` on GitHub and click the pencil icon. Each product is one block between `{ }`.

- **Add a product:** copy a whole block, paste it after the previous block (keep the comma between blocks), then change `id`, `name`, prices and image file name.
- **Edit price:** change `price`, or the `price` inside each size in `variants`.
- **Remove a product:** delete its whole block.
- **Out of stock:** set `inStock: false`.
- **New Arrivals tab:** add the tag `"New Arrival"` to `tags`.
- **Home page featured list:** set `bestSeller: true`.
- **Ingredients, shelf life, weight, storage:** fill the `details` fields. They appear in the product popup only when filled in.
- **Photos:** put the image in `images/products/` and write its exact file name (capital letters matter) in `images`. Use a square image, about 900 x 900 pixels, saved as `.webp` or `.jpg`, so pages load fast. Several file names give a photo gallery in the popup.

Commit the change. The site updates in about a minute.

## 5. Update WhatsApp, Instagram and other details (`config.js`)

- `whatsapp`: country code plus number, no `+` or spaces (for example `918610601717`).
- `phoneDisplay`, `email`, `location`, `instagram`: shown in the footer.
- `fssai`: add your FSSAI number so it shows in the footer.
- `testimonials`: add real reviews only. The reviews section stays hidden while the list is empty.
- `faq`: edit the answers to match how you really work.
- `featuredTitle`: change to "Best Sellers" when you know what sells most.

## Before you go live

- Add your FSSAI number and check your food-labelling obligations.
- Check the claims on your product photos and in the FAQ (for example "Pure Chocolate") are accurate for your ingredients.
- Fill in ingredients and shelf life for every product.
- Place a test order from your phone and check the WhatsApp message.

## Notes

- The cart is stored in the customer's browser. It stays after they open WhatsApp, until they choose "Clear my cart".
- The site shows prices and sends orders. It does not take payment. You confirm payment and delivery on WhatsApp.
- The logo and product pictures are your own files. Prices printed inside the poster images will not change when you edit `products.js`, so replace the image if a price changes.

## Opening intro video

When a customer first opens the site, your own intro video (`assets/videos/intro.mp4`) plays full screen, then fades into the home page. It has a **Skip intro** button (also the Esc key) and a **Sound on** button, because browsers only autoplay muted videos.

- **How often:** once, then not again for 7 days. Change `DAYS` in the small script near the top of `index.html` (`0` = every visit).
- **Replay it:** add `?intro=1` to the website address, or use the "Replay intro" link at the bottom of the page. Add `?intro=0` to skip it.
- **Replace the video:** put the new file in `assets/videos/`, then change the file name in `intro.js` (`VIDEO_SRC`) and in the small script under `<div id="intro">` in `index.html`. Replace `poster.jpg` with a first-frame picture of the new video.
- **Screen fit:** the video fills the whole screen with `object-fit: cover` (never stretched). On tall phone screens the far left and right edges are cropped. To show the whole frame on phones instead (with dark bars above and below), see the comment in `intro.css`.
- **Safety nets:** if the video cannot play or loads too slowly, it is skipped automatically. Visitors who have "reduce motion" turned on, or who open a shared product link, do not see it.
- **Remove it completely:** delete `intro.css`, `intro.js`, `assets/videos/`, the guard `<script>` in the head, the `<div id="intro">` block with the script below it, and the `<script src="intro.js">` line in `index.html`.

Files for the intro: `intro.css`, `intro.js`, `assets/videos/`, and small additions to `index.html`.
