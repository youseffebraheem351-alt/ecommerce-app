# FreshCart

An Angular 17 storefront for the Route e-commerce API. Visitors browse the catalogue, and an account is needed to open a product, save a wishlist, use the cart and check out.

## What it does

- **Catalogue** — products with server-side filtering by category, subcategory, brand, price range, sorting and pagination, plus a keyword search over the loaded catalogue.
- **Categories and subcategories** — category pages list their subcategories and products; subcategories can be browsed on their own.
- **Brands** — brand pages list the brand's products.
- **Accounts** — sign up, sign in, forgotten-password reset in three steps (email, code, new password), profile updates, password change.
- **Cart** — add, change quantity, remove, clear, apply a coupon, running item count in the header.
- **Wishlist** — add and remove products, hearts on every product card.
- **Addresses** — saved addresses on the account page, reusable at checkout.
- **Checkout** — card through the API's hosted checkout session. Review the full total on the payment page before paying.
- **Orders** — order history with items, totals and delivery state.
- **Reviews** — read reviews on a product, post one, edit or delete your own.
- **Dark and light theme** — remembered between visits.

## Stack

Angular 17 standalone components, TypeScript, RxJS, Tailwind CSS, ngx-owl-carousel-o, ngx-toastr, ngx-spinner.

## API

Base URL `https://ecommerce.routemisr.com`, endpoints under `/api/v1` and `/api/v2`. The token is sent in a `token` header by an HTTP interceptor, and an expired stored token is dropped quietly so a returning visitor is treated as a guest.

## Running it

```bash
npm install
npm start        # http://localhost:4200
npm run build    # production build into dist/
```

The app is server-rendered, so anything that touches `localStorage` is guarded to stay off the server build.
