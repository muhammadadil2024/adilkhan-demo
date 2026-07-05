import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const IMG = (seed: string, w = 800, h = 800) => `https://picsum.photos/seed/${seed}/${w}/${h}`;

async function main() {
  console.log("Seeding database...");

  const passwordHash = await bcrypt.hash("Password123!", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: { email: "admin@example.com", name: "Admin", passwordHash, role: "ADMIN", emailVerified: true },
  });

  const vendorUser = await prisma.user.upsert({
    where: { email: "vendor@example.com" },
    update: {},
    create: { email: "vendor@example.com", name: "Vendor One", passwordHash, role: "VENDOR", emailVerified: true },
  });

  await prisma.user.upsert({
    where: { email: "customer@example.com" },
    update: {},
    create: { email: "customer@example.com", name: "Jane Customer", passwordHash, role: "CUSTOMER", emailVerified: true },
  });

  const vendor = await prisma.vendor.upsert({
    where: { userId: vendorUser.id },
    update: { status: "APPROVED" },
    create: { userId: vendorUser.id, storeName: "Acme Store", slug: "acme-store", status: "APPROVED", description: "Quality goods from Acme" },
  });

  const categoryDefs = [
    { name: "Electronics", slug: "electronics" },
    { name: "Fashion", slug: "fashion" },
    { name: "Home & Kitchen", slug: "home-kitchen" },
    { name: "Sports & Outdoors", slug: "sports-outdoors" },
    { name: "Beauty", slug: "beauty" },
    { name: "Books", slug: "books" },
  ];
  const categories: Record<string, string> = {};
  for (const c of categoryDefs) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: { ...c, imageUrl: IMG(`cat-${c.slug}`, 400, 300) },
    });
    categories[c.slug] = cat.id;
  }

  const brandDefs = ["Nova", "Zenith", "Aura", "Vertex", "Lumo"];
  const brands: Record<string, string> = {};
  for (const name of brandDefs) {
    const slug = name.toLowerCase();
    const brand = await prisma.brand.upsert({ where: { slug }, update: {}, create: { name, slug } });
    brands[slug] = brand.id;
  }

  type ProductSeed = {
    name: string;
    category: string;
    brand: string;
    price: number;
    compareAt?: number;
    featured?: boolean;
    flash?: boolean;
    variants?: { name: string; color?: string; size?: string; priceDelta?: number }[];
  };

  const productDefs: ProductSeed[] = [
    { name: "Wireless Noise-Cancelling Headphones", category: "electronics", brand: "nova", price: 199.99, compareAt: 279.99, featured: true },
    { name: "4K Ultra HD Smart TV 55\"", category: "electronics", brand: "zenith", price: 549.0, featured: true },
    { name: "Smartphone Pro Max 256GB", category: "electronics", brand: "vertex", price: 999.0, compareAt: 1099.0, featured: true },
    { name: "Bluetooth Portable Speaker", category: "electronics", brand: "nova", price: 59.99, flash: true, compareAt: 89.99 },
    { name: "Mechanical Gaming Keyboard", category: "electronics", brand: "vertex", price: 129.99 },
    { name: "Smart Watch Series X", category: "electronics", brand: "aura", price: 299.0, featured: true, variants: [
      { name: "Black / 40mm", color: "Black", size: "40mm" },
      { name: "Silver / 44mm", color: "Silver", size: "44mm", priceDelta: 30 },
    ]},
    { name: "Classic Denim Jacket", category: "fashion", brand: "aura", price: 79.99, variants: [
      { name: "Blue / S", color: "Blue", size: "S" },
      { name: "Blue / M", color: "Blue", size: "M" },
      { name: "Blue / L", color: "Blue", size: "L" },
    ]},
    { name: "Cotton Crewneck T-Shirt", category: "fashion", brand: "lumo", price: 19.99, flash: true, compareAt: 29.99, variants: [
      { name: "White / M", color: "White", size: "M" },
      { name: "Black / M", color: "Black", size: "M" },
    ]},
    { name: "Running Sneakers Ultralight", category: "fashion", brand: "zenith", price: 119.0, featured: true },
    { name: "Leather Crossbody Bag", category: "fashion", brand: "aura", price: 149.0 },
    { name: "Stainless Steel Cookware Set", category: "home-kitchen", brand: "lumo", price: 229.0, compareAt: 299.0 },
    { name: "Espresso Coffee Machine", category: "home-kitchen", brand: "zenith", price: 349.0, featured: true },
    { name: "Robot Vacuum Cleaner", category: "home-kitchen", brand: "nova", price: 399.0, flash: true, compareAt: 499.0 },
    { name: "Memory Foam Pillow (2-Pack)", category: "home-kitchen", brand: "lumo", price: 49.99 },
    { name: "Yoga Mat Pro Non-Slip", category: "sports-outdoors", brand: "aura", price: 39.99 },
    { name: "Adjustable Dumbbell Set 40lb", category: "sports-outdoors", brand: "vertex", price: 179.0 },
    { name: "Camping Tent 4-Person", category: "sports-outdoors", brand: "zenith", price: 199.0, compareAt: 259.0 },
    { name: "Vitamin C Facial Serum", category: "beauty", brand: "lumo", price: 24.99, flash: true, compareAt: 34.99 },
    { name: "Hydrating Face Moisturizer", category: "beauty", brand: "aura", price: 29.99 },
    { name: "The Art of Software Design", category: "books", brand: "nova", price: 44.99 },
  ];

  for (let i = 0; i < productDefs.length; i++) {
    const p = productDefs[i];
    const slug = p.name.toLowerCase().replace(/["']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const sku = `SKU-${1000 + i}`;
    const product = await prisma.product.upsert({
      where: { slug },
      update: {},
      create: {
        name: p.name,
        slug,
        sku,
        description: `${p.name} — premium quality from ${p.brand.toUpperCase()}. Designed for everyday use with durable materials, modern styling, and excellent performance. Backed by a 1-year warranty and 30-day returns.`,
        specifications: { Brand: p.brand.toUpperCase(), Warranty: "1 year", Returns: "30 days" },
        price: p.price,
        compareAtPrice: p.compareAt,
        stock: 25 + ((i * 7) % 100),
        isFeatured: p.featured ?? false,
        isFlashSale: p.flash ?? false,
        flashSaleEndsAt: p.flash ? new Date(Date.now() + 7 * 24 * 3600_000) : null,
        metaTitle: p.name,
        metaDescription: `Buy ${p.name} at the best price.`,
        categoryId: categories[p.category],
        brandId: brands[p.brand],
        vendorId: i % 3 === 0 ? vendor.id : null,
        ratingAvg: 3.5 + ((i * 13) % 15) / 10,
        ratingCount: 5 + ((i * 11) % 200),
        soldCount: (i * 37) % 500,
        images: {
          create: [0, 1, 2].map((n) => ({ url: IMG(`${slug}-${n}`), alt: p.name, position: n })),
        },
        variants: p.variants
          ? {
              create: p.variants.map((v, vi) => ({
                sku: `${sku}-V${vi}`,
                name: v.name,
                color: v.color,
                size: v.size,
                price: p.price + (v.priceDelta ?? 0),
                stock: 10 + vi * 5,
              })),
            }
          : undefined,
      },
    });
    void product;
  }

  await prisma.coupon.upsert({
    where: { code: "WELCOME10" },
    update: {},
    create: { code: "WELCOME10", description: "10% off your first order", discountType: "PERCENTAGE", discountValue: 10 },
  });
  await prisma.coupon.upsert({
    where: { code: "SAVE20" },
    update: {},
    create: { code: "SAVE20", description: "$20 off orders over $100", discountType: "FIXED", discountValue: 20, minSubtotal: 100 },
  });

  const banners = [
    { title: "Summer Mega Sale", subtitle: "Up to 50% off electronics", imageUrl: IMG("banner-1", 1600, 500), linkUrl: "/products?flashSale=true", position: 0 },
    { title: "New Season Fashion", subtitle: "Fresh styles for every day", imageUrl: IMG("banner-2", 1600, 500), linkUrl: "/products?category=fashion", position: 1 },
  ];
  for (const b of banners) {
    const existing = await prisma.banner.findFirst({ where: { title: b.title } });
    if (!existing) await prisma.banner.create({ data: b });
  }

  console.log("Seed complete.");
  console.log("Logins (password: Password123!): admin@example.com, vendor@example.com, customer@example.com");
  void admin;
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
