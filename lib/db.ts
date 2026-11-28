import "server-only";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import Database from "better-sqlite3";
import { seedCategories, seedProducts } from "@/db/seed/products";

type DatabaseInstance = InstanceType<typeof Database>;

const globalForDb = globalThis as typeof globalThis & { softkartDb?: DatabaseInstance };

function initialize(): DatabaseInstance {
  const file = path.resolve(/* turbopackIgnore: true */ process.env.DATABASE_PATH ?? "./data/softkart.sqlite");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  const migration = fs.readFileSync(path.join(process.cwd(), "db", "migrations", "001_init.sql"), "utf8");
  db.exec(migration);

  const insertCategory = db.prepare("INSERT OR IGNORE INTO categories (id, name, slug, description) VALUES (@id, @name, @slug, @description)");
  const insertProduct = db.prepare(`
    INSERT OR IGNORE INTO products (id, slug, name, subtitle, description, features_json, category_id, price_paise, compare_at_paise, cover_key, license, download_path, is_demo, is_featured)
    VALUES (@id, @slug, @name, @subtitle, @description, @features, @category, @price, @compareAt, @cover, @license, @downloadPath, 1, @featured)
  `);
  const seed = db.transaction(() => {
    for (const category of seedCategories) insertCategory.run(category);
    for (const product of seedProducts) {
      insertProduct.run({
        ...product,
        features: JSON.stringify(product.features),
        category: product.category,
        price: product.price,
        compareAt: product.compareAt,
        cover: product.cover,
        license: product.license,
        downloadPath: "",
        featured: product.featured ? 1 : 0
      });
    }

    if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
      const exists = db.prepare("SELECT id FROM users WHERE email = ? COLLATE NOCASE").get(process.env.ADMIN_EMAIL);
      if (!exists) {
        db.prepare("INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, 'admin')").run(
          randomUUID(),
          "SoftKart Admin",
          process.env.ADMIN_EMAIL,
          bcrypt.hashSync(process.env.ADMIN_PASSWORD, 12)
        );
      }
    }
  });
  seed();
  return db;
}

export function getDb(): DatabaseInstance {
  if (!globalForDb.softkartDb) globalForDb.softkartDb = initialize();
  return globalForDb.softkartDb;
}

export type Product = {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  features_json: string;
  category_id: string;
  category_name: string;
  price_paise: number;
  compare_at_paise: number | null;
  cover_key: string;
  license: string;
  image_path: string;
  download_path: string;
  is_demo: number;
  is_featured: number;
};

const productQuery = `
  SELECT p.*, c.name AS category_name FROM products p
  JOIN categories c ON c.id = p.category_id
  WHERE p.is_active = 1
`;

export function getProducts(): Product[] {
  return getDb().prepare(`${productQuery} ORDER BY p.is_featured DESC, p.created_at DESC`).all() as Product[];
}

export function getProductBySlug(slug: string): Product | undefined {
  return getDb().prepare(`${productQuery} AND p.slug = ?`).get(slug) as Product | undefined;
}

export function getFeaturedProducts(): Product[] {
  return getDb().prepare(`${productQuery} AND p.is_featured = 1 ORDER BY p.created_at DESC LIMIT 6`).all() as Product[];
}
