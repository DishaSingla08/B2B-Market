import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const [inquiries, reviews, listings, businesses, categories, currencies, users] =
    await Promise.all([
      prisma.inquiry.deleteMany({ where: { isTestData: true } }),
      prisma.review.deleteMany({ where: { isTestData: true } }),
      prisma.listing.deleteMany({ where: { isTestData: true } }),
      prisma.business.deleteMany({ where: { isTestData: true } }),
      prisma.category.deleteMany({ where: { isTestData: true } }),
      prisma.currency.deleteMany({ where: { isTestData: true } }),
      prisma.user.deleteMany({ where: { isTestData: true } }),
    ]);

  console.log("Removed test data records:", {
    inquiries: inquiries.count,
    reviews: reviews.count,
    listings: listings.count,
    businesses: businesses.count,
    categories: categories.count,
    currencies: currencies.count,
    users: users.count,
  });
}

main()
  .catch((err) => {
    console.error("Clear test data failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

