# Audiophile

A full-stack online shop for headphones, speakers and earphones, in English and Arabic.

**Challenge:** [Audiophile e-commerce website on Frontend Mentor](https://www.frontendmentor.io/challenges/audiophile-ecommerce-website-C8cuSd_wx) · **Live URL:** https://audiophile-eight-blush.vercel.app

A demo: nothing is charged or shipped.

## What it does

- Home, three category pages, six products, cart and checkout, on phone, tablet and desktop
- The cart stays in the browser between visits, and in step between tabs
- Guests can order. Signed-in buyers also see their past orders
- Animated throughout: the hero's entrance, sections as you reach them, products that lift on hover, the cart and menu dropping from the header, and a tick that draws itself. All of it stands still for people who ask for less motion
- Arabic, right to left, with mirrored layout and movement

## Tech stack

| Layer              | Technology                                                                      |
| ------------------ | ------------------------------------------------------------------------------- |
| Framework          | React 19, TypeScript, Vite, the [RSK kit](https://github.com/mohammadsafia/rsk) |
| Styling            | Tailwind 4, Radix                                                               |
| Orders and sign-in | Supabase: Postgres with row level security, Auth                                |

## Run it

```bash
pnpm install
cp .env.example .env   # your Supabase URL and publishable key
pnpm dev
```

Browsing and the cart need no Supabase project. For orders, run the SQL in `supabase/migrations` and expose the `audiophile` schema in the project's API settings.

## Decisions

**Built from the Figma file's own numbers.** Sizes, colours and text styles come from the design file. Every page was laid over a picture of its design at 1440, 768 and 375 pixels, and on desktop each page is the same height as its design to the pixel.

**The database sets the price.** The browser sends only which products and how many. `place_order` looks up the prices, adds shipping and VAT, and answers with what it charged. It is the only way to store an order.

**An order can't be placed twice.** Its id is made when the checkout opens. Sending it again, after a lost answer for example, returns the order already stored.

**e-Money details go nowhere.** They are checked in the page and never sent.

**Supabase loads only when needed.** Browsing the shop never downloads it.

## Known limitations

- No confirmation email is sent yet, though the design's message mentions one.
- Some of the design's colours, such as white on orange, are below the 4.5:1 contrast that WCAG AA asks for. They are kept as designed.
- The product list is part of the site's code. A new product needs a deploy and a database row.
- The footer has two links the design doesn't: "My orders" and the language. On a phone they add one row.

## Tests

```bash
pnpm test run
npx vp check
pnpm build
```

Built as a [Frontend Mentor](https://www.frontendmentor.io) challenge.
