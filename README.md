# BazaarDesk

Orders, stock and customers for small shops. Every shop signs up, adds its products and
customers, and takes orders; it sees only its own data. The platform's admins see all shops.

Next.js 15 (App Router), TypeScript, PostgreSQL.

## Run it

```bash
npm install
cp .env.example .env      # set DATABASE_URL and AUTH_SECRET
npm run migrate           # creates the tables
npm run seed              # demo shops, products, customers and orders
npm run dev               # http://localhost:3000
```

## Demo accounts

| Account | Role |
|---|---|
| `ayesha@bazaardesk.example` | Seller, shop "Ayesha Textiles" |
| `bilal@bazaardesk.example` | Seller, shop "Bilal Mobiles" |
| `admin@bazaardesk.example` | Platform admin |

The password of all three is `Demo-pass-1`. When `VERIQ_ACCOUNTS` is set (JSON list of
`email`, `password`, `role`), the seed creates those accounts too, each with a shop and data.

## Rules of the shop

- A seller sees and changes only what belongs to the seller's own shop.
- Only an admin opens the admin pages and their API.
- A coupon takes its percentage off the subtotal. An expired or switched-off coupon is refused.
- An order takes its quantities out of stock; stock never goes below zero.
- Cancelled orders don't count as sales. Cancelling doesn't put the goods back; the seller corrects the stock by hand.
- Lists show 10 records per page, newest first.
- Emails are unique, whatever their letter case.
