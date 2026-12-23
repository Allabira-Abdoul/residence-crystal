import 'dotenv/config';
import { prisma } from '../src/config/database.js';
import { normalizeEmail } from '../src/shared/utils/crypto.js';
import { hashPassword } from '../src/shared/utils/password.js';

async function main() {
  const rawEmail = process.env.INITIAL_ADMIN_EMAIL;
  const password = process.env.INITIAL_ADMIN_PASSWORD;
  const firstName = process.env.INITIAL_ADMIN_FIRST_NAME ?? 'Platform';
  const lastName = process.env.INITIAL_ADMIN_LAST_NAME ?? 'Admin';

  if (!rawEmail || !password) {
    throw new Error(
      'INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD must be set in environment variables to seed the initial administrator.',
    );
  }

  const email = normalizeEmail(rawEmail);
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Initial administrator already exists: ${email}`);
    return;
  }

  const passwordHash = await hashPassword(password);
  const admin = await prisma.user.create({
    data: {
      firstName,
      lastName,
      email,
      passwordHash,
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });

  console.log(`Seeded initial administrator: ${admin.email} (id: ${admin.id})`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
