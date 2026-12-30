// Demo data. Safe to run again: an account that exists is left alone.
import bcrypt from "bcryptjs";
import pg from "pg";

const DEMO = [
  { name: "Ayesha Khan", email: "ayesha@bazaardesk.example", password: "Demo-pass-1", role: "SELLER", shop: "Ayesha Textiles" },
  { name: "Bilal Ahmed", email: "bilal@bazaardesk.example", password: "Demo-pass-1", role: "SELLER", shop: "Bilal Mobiles" },
  { name: "Sana Admin", email: "admin@bazaardesk.example", password: "Demo-pass-1", role: "ADMIN", shop: null },
];
const extra = JSON.parse(process.env.VERIQ_ACCOUNTS || "[]").map((a, i) => ({
  name: `Test user ${i + 1}`, email: a.email, password: a.password, role: a.role === "ADMIN" ? "ADMIN" : "SELLER", shop: a.role === "ADMIN" ? null : `Test shop ${i + 1}`,
}));

const GOODS = [["Lawn suit", 4500], ["Cotton shawl", 2200], ["Phone cover", 650], ["Fast charger", 1800], ["Earbuds", 3900], ["Bed sheet", 3200],
  ["Kurta", 2800], ["Power bank", 5200], ["Screen guard", 400], ["Cushion set", 2600], ["Table cloth", 1500], ["Data cable", 550]];
const PEOPLE = ["Hamza Tariq", "Maryam Iqbal", "Usman Ali", "Fatima Noor", "Zain Raza", "Hira Saleem"];
const STATUS = ["PAID", "PENDING", "SHIPPED", "CANCELLED"];

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const one = async (sql, params) => (await db.query(sql, params)).rows[0];
try {
  for (const a of [...DEMO, ...extra]) {
    if (await one("select id from users where lower(email) = lower($1)", [a.email])) continue;
    const shop = a.shop ? await one("insert into shops (name) values ($1) returning id", [a.shop]) : null;
    await db.query("insert into users (shop_id, name, email, password_hash, role) values ($1, $2, $3, $4, $5)",
      [shop?.id ?? null, a.name, a.email, await bcrypt.hash(a.password, 10), a.role]);
    if (!shop) continue;

    const products = [], customers = [];
    for (const [i, [name, price]] of GOODS.entries()) {
      products.push(await one("insert into products (shop_id, name, sku, description, price, stock) values ($1, $2, $3, $4, $5, $6) returning id, price",
        [shop.id, name, `SKU-${100 + i}`, `<p>${name}, best quality.</p>`, price, 40]));
    }
    for (const [i, name] of PEOPLE.entries()) {
      customers.push(await one("insert into customers (shop_id, name, phone, email, city) values ($1, $2, $3, $4, 'Lahore') returning id",
        [shop.id, name, `0300-55501${10 + i}`, `${name.split(" ")[0].toLowerCase()}${shop.id}@mail.example`]));
    }
    await db.query("insert into coupons (shop_id, code, percent, expires_on, active) values ($1, 'WELCOME10', 10, null, true), ($1, 'EID20', 20, current_date + 60, true), ($1, 'OLD15', 15, current_date - 30, true)", [shop.id]);
    for (let i = 0; i < 24; i++) {
      const p = products[i % products.length], quantity = 1 + (i % 3), total = p.price * quantity;
      const order = await one("insert into orders (shop_id, customer_id, status, subtotal, total, created_at) values ($1, $2, $3, $4, $4, now() - make_interval(hours => $5)) returning id",
        [shop.id, customers[i % customers.length].id, STATUS[i % 4], total, i * 9]);
      await db.query("insert into order_items (order_id, product_id, quantity, unit_price) values ($1, $2, $3, $4)", [order.id, p.id, quantity, p.price]);
    }
  }
  console.log("seeded");
} finally {
  await db.end();
}
