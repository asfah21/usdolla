import "dotenv/config";

import bcrypt from "bcryptjs";

import { db } from "../prisma/db";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function bootstrap() {
  const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";

  if (!EMAIL_PATTERN.test(email)) {
    throw new Error("Set ADMIN_EMAIL to a valid email address.");
  }

  if (password.length < 8) {
    throw new Error("Set ADMIN_PASSWORD to at least 8 characters.");
  }

  if (password.length < 12) {
    console.warn(
      "Warning: ADMIN_PASSWORD is shorter than 12 characters; use a longer password on a public deployment.",
    );
  }

  const existing = await db.orm.public.User.where({ email }).first();
  const name =
    (process.env.ADMIN_NAME ?? "").trim() ||
    existing?.name ||
    "USDolla Admin";

  const passwordHash = await bcrypt.hash(password, 12);

  if (existing) {
    await db.orm.public.User.where({ id: existing.id }).update({
      name,
      passwordHash,
      isAdmin: true,
    });

    console.log("Admin credentials updated:");
    console.log(`  ${email} / ${name}`);
    return;
  }

  const admin = await db.orm.public.User.create({
    email,
    name,
    passwordHash,
    isAdmin: true,
    inviteCode: "ADMIN_BOOTSTRAP",
  });

  console.log("Production admin created:");
  console.log(`  ${admin.email} / ${admin.name}`);
  console.log("Sign in and create the first invite code at /admin/invites.");
}

bootstrap()
  .catch((error) => {
    console.error(
      "Admin bootstrap failed:",
      error instanceof Error ? error.message : error,
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
