import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "./index.js";
import { profiles } from "./schema.js";

// Bootstrap the very first admin. The admin user-creation API requires an
// authenticated admin (RBAC), so on a fresh database there is no way to create
// the first account through the API — this script fills that gap.
//
// Usage: pnpm db:seed
// Env:   SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD, SEED_ADMIN_NAME
//        SEED_CENTER_NAME, SEED_CENTER_ADDRESS, SEED_CENTER_CITY,
//        SEED_CENTER_STATE, SEED_CENTER_PHONE (optional center)

const email = process.env.SEED_ADMIN_EMAIL ?? "admin@example.com";
const password = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe123!";
const fullName = process.env.SEED_ADMIN_NAME ?? "Platform Admin";

async function seed() {
  const passwordHash = await bcrypt.hash(password, 12);

  const [existing] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.email, email))
    .limit(1);

  if (existing) {
    await db
      .update(profiles)
      .set({ passwordHash, fullName, role: "admin", status: "active" })
      .where(eq(profiles.id, existing.id));
    console.log(`Updated existing admin: ${email}`);
  } else {
    await db.insert(profiles).values({
      email,
      passwordHash,
      fullName,
      role: "admin",
      status: "active",
    });
    console.log(`Created admin: ${email}`);
  }

  console.log("---------------------------------------------");
  console.log("Admin login credentials:");
  console.log(`  Email:    ${email}`);
  console.log(`  Password: ${password}`);
  console.log("---------------------------------------------");
  console.log("Change this password before going to production.");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
