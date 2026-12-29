# Audiophile

A complete online shop for headphones, speakers, turntables and what goes with them, in English and Arabic, down to the back office. It lets you hear the difference between two products before you buy one.

**Challenge:** [Audiophile e-commerce website on Frontend Mentor](https://www.frontendmentor.io/challenges/audiophile-ecommerce-website-C8cuSd_wx) · **Live URL:** https://audiophile-eight-blush.vercel.app

A demo: nothing is charged or shipped.

## What it does

**Hear it first.** Pick any two products and play the same music through both, in the browser. Changing over is instant, at the same place and the same loudness, above a live picture of what is sounding.

**Find it.**

- 27 products in six categories: the design's six, and 21 of the shop's own, each modelled and rendered for it in up to three colours. Nine turn all the way round under your finger
- Search that forgives typing slips and reads Arabic whichever way its letters are written (press `/`)
- Filters that show how many products each choice would leave, kept in the address
- A finder: four questions, three products, and the reasons for each
- Compare up to four side by side, with how each one plays drawn on one graph
- A system builder that knows which turntable needs a phono input and which amplifier is too weak for which speakers, and offers the fix

**Buy it.**

- Colours with their own stock. When someone else buys one, the number goes down on your screen
- Coupons, points, gift wrap, three ways of delivery, saved addresses, and sets bought in one go
- Orders to follow, cancel, send back, order again or print, with or without an account
- The cart and the saved list follow you between devices. What you gathered before signing in joins them
- Reviews (a buyer's shows at once, anyone else's is read first), questions, and a word in your account when something is back

**Run it.** Behind the counter: figures against the period before, orders moved along one by one or together, stock with how many days it will last and how much to order, prices, returns, reviews, questions and coupons. Visitors get a practice shop that stays in their browser; staff get the real one on the same screens.

Animated throughout, and still for people who ask for less motion. Arabic is right to left, with mirrored layout and movement.

## Tech stack

| Layer            | Technology                                                                      |
| ---------------- | ------------------------------------------------------------------------------- |
| Framework        | React 19, TypeScript, Vite, the [RSK kit](https://github.com/mohammadsafia/rsk) |
| Styling          | Tailwind 4, Radix                                                               |
| Data and sign-in | Supabase: Postgres with row level security, Auth, Realtime                      |
| Sound            | Web Audio: the music is written as notes and played into a buffer               |
| Product pictures | Modelled and rendered in Blender, from Python                                   |

## Run it

```bash
pnpm install
cp .env.example .env   # your Supabase URL and publishable key
pnpm dev
```

Browsing and the cart need no Supabase project. For orders, run the SQL in `supabase/migrations` and expose the `audiophile` schema in the project's API settings.

## Decisions

**Built from the Figma file's own numbers.** Sizes, colours and text styles come from the design file. Every page was laid over a picture of its design at 1440, 768 and 375 pixels, and on desktop each page is the same height as its design to the pixel.

**The database sets the price.** The browser sends which products, how many, and the total it showed. `checkout` works the total out again from its own prices, coupons and points. If the two differ, nothing is bought and the buyer sees the new total. Stock goes down in the same transaction, so the last one can't be sold twice.

**An order can't be placed twice.** Its id is made when the checkout opens. Sending it again, after a lost answer for example, returns the order already stored.

**e-Money details go nowhere.** They are checked in the page and never sent.

**Supabase's library loads only when needed.** Lists and prices are read with plain requests. The library arrives with a product page, for the live stock, or with an account.

**Sound from numbers.** Each product has a response curve, measured at eleven points. The player turns it into a row of filters, and evens out the loudness, because people prefer the louder of two sounds whatever it is.

**The open channel is not believed.** The stock channel is open to everyone, so a message on it means only "look again"; the numbers always come from the database.

**One back office, two shops.** The screens take data and send actions. For staff the actions are database functions that check who is asking; for a visitor, a function that does the same to a made-up shop, replayed from their browser.

**Samples say so.** The first reviews and questions were written for this demonstration and are marked "Sample".

## Known limitations

- No confirmation email is sent yet, though the design's message mentions one.
- Some of the design's colours, such as white on orange, are below the 4.5:1 contrast that WCAG AA asks for. They are kept as designed.
- Names, descriptions and pictures of products are part of the site's code. Prices and stock are not.
- To make someone staff, add their id to `audiophile.staff` from the Supabase dashboard.
- For the demonstration, the shelves fill up again each day.
- The header and footer have more in them than the design's: search, the saved list, the account and links to the new pages.

## Tests

```bash
pnpm test run
npx vp check
pnpm build
```

Built as a [Frontend Mentor](https://www.frontendmentor.io) challenge.
