import "dotenv/config";

import bcrypt from "bcryptjs";

import { db } from "./db";

const DEMO_PASSWORD = "password123";

const DEMO_USERS = [
  {
    id: "01937a00-0000-7000-8000-000000000001",
    email: "admin@usdolla.test",
    name: "Alex Admin",
    balance: "1000.00",
    isAdmin: true,
  },
  {
    id: "01937a00-0000-7000-8000-000000000002",
    email: "alex@usdolla.test",
    name: "Alex Rivera",
    balance: "250.00",
    isAdmin: false,
  },
  {
    id: "01937a00-0000-7000-8000-000000000003",
    email: "sarah@usdolla.test",
    name: "Sarah Chen",
    balance: "100.00",
    isAdmin: false,
  },
] as const;

const DAY_MS = 24 * 60 * 60 * 1000;

function daysAgo(days: number, hours: number): Date {
  return new Date(Date.now() - days * DAY_MS - hours * 60 * 60 * 1000);
}

async function seed() {
  if (
    process.env.NODE_ENV === "production" &&
    process.env.ALLOW_DEMO_SEED !== "true"
  ) {
    console.error(
      "Refusing to seed demo accounts in production. Use `npm run bootstrap:admin` instead.",
    );
    process.exitCode = 1;
    return;
  }

  const existing = await db.orm.public.User.where({
    email: "admin@usdolla.test",
  }).first();

  if (existing) {
    console.log("Seed skipped: demo accounts already exist.");
    return;
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const inviteCode = process.env.INVITE_CODE ?? "VIP2026";

  const [admin, alex, sarah] = DEMO_USERS;

  await db.transaction(async (tx) => {
    for (const user of DEMO_USERS) {
      await tx.orm.public.User.create({
        id: user.id,
        email: user.email,
        name: user.name,
        balance: user.balance,
        isAdmin: user.isAdmin,
        passwordHash,
        inviteCode,
        createdAt: daysAgo(7, 0),
      });
    }

    await tx.orm.public.Transaction.create({
      receiverId: alex.id,
      type: "TOPUP",
      amount: "300.00",
      note: "Initial sandbox top-up",
      createdAt: daysAgo(3, 2),
    });

    await tx.orm.public.Transaction.create({
      senderId: alex.id,
      receiverId: sarah.id,
      type: "TRANSFER",
      amount: "50.00",
      note: "Coffee run",
      createdAt: daysAgo(2, 5),
    });

    await tx.orm.public.Transaction.create({
      receiverId: sarah.id,
      type: "TOPUP",
      amount: "50.00",
      note: "Top-up before the demo",
      createdAt: daysAgo(1, 3),
    });

    console.log(`Admin account: ${admin.email} (${admin.balance})`);
  });

  console.log("Seed complete:");
  console.log(`  admin@usdolla.test / ${DEMO_PASSWORD} — $1,000.00`);
  console.log(`  alex@usdolla.test / ${DEMO_PASSWORD} — $250.00`);
  console.log(`  sarah@usdolla.test / ${DEMO_PASSWORD} — $100.00`);
  console.log("  3 demo transactions");
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
