import bcrypt from "bcrypt";
import {
  PrismaClient,
  Prisma,
  UserRole,
  StaffRole,
  RestaurantStatus,
  AddressLabel,
} from "@prisma/client";

import { DEMO_RESTAURANTS } from "./data/demo-restaurants";

const prisma = new PrismaClient();

/** Same password for all demo accounts — document in README. */
const DEMO_PASSWORD = "DemoPass123!";

async function clearDatabase() {
  await prisma.review.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.driverAssignment.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.menuItemOption.deleteMany();
  await prisma.menuItemOptionGroup.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.category.deleteMany();
  await prisma.restaurantStaff.deleteMany();
  await prisma.address.deleteMany();
  await prisma.customerProfile.deleteMany();
  await prisma.driverProfile.deleteMany();
  await prisma.restaurant.deleteMany();
  await prisma.user.deleteMany();
}

async function main() {
  await clearDatabase();

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  const owners = [];
  for (const r of DEMO_RESTAURANTS) {
    const u = await prisma.user.create({
      data: {
        email: r.ownerEmail,
        name: r.ownerName,
        role: UserRole.RESTAURANT_STAFF,
        passwordHash,
      },
    });
    owners.push(u);
  }
  const ownerByEmail = new Map(owners.map((u) => [u.email, u]));

  const alice = await prisma.user.create({
    data: {
      email: "alice@demo.feastfleet.app",
      name: "Alice Chen",
      role: UserRole.CUSTOMER,
      passwordHash,
    },
  });

  const bob = await prisma.user.create({
    data: {
      email: "bob@demo.feastfleet.app",
      name: "Bob Martinez",
      role: UserRole.CUSTOMER,
      passwordHash,
    },
  });

  await prisma.user.create({
    data: {
      email: "admin@demo.feastfleet.app",
      name: "Demo Admin",
      role: UserRole.ADMIN,
      passwordHash,
    },
  });

  const driverUser = await prisma.user.create({
    data: {
      email: "driver@demo.feastfleet.app",
      name: "Demo Driver",
      role: UserRole.DRIVER,
      passwordHash,
    },
  });

  await prisma.driverProfile.create({
    data: {
      userId: driverUser.id,
      isAvailable: false,
    },
  });

  await prisma.customerProfile.createMany({
    data: [
      { userId: alice.id, notes: "Demo customer" },
      { userId: bob.id, notes: "Demo customer" },
    ],
  });

  await prisma.address.createMany({
    data: [
      {
        userId: alice.id,
        label: AddressLabel.HOME,
        recipientName: "Alice Chen",
        addressLine1: "45 N San Pedro St",
        city: "San Jose",
        state: "CA",
        postalCode: "95110",
        country: "US",
        latitude: new Prisma.Decimal("37.3529"),
        longitude: new Prisma.Decimal("-121.9023"),
        isDefault: true,
      },
      {
        userId: bob.id,
        label: AddressLabel.WORK,
        recipientName: "Bob Martinez",
        addressLine1: "122 W Weddell Dr",
        city: "Sunnyvale",
        state: "CA",
        postalCode: "94089",
        country: "US",
        latitude: new Prisma.Decimal("37.4003"),
        longitude: new Prisma.Decimal("-122.0262"),
        isDefault: true,
      },
    ],
  });

  let menuItemCount = 0;
  let optionGroupCount = 0;

  for (const r of DEMO_RESTAURANTS) {
    const owner = ownerByEmail.get(r.ownerEmail);
    if (!owner) throw new Error(`Missing owner for ${r.ownerEmail}`);

    const restaurant = await prisma.restaurant.create({
      data: {
        slug: r.slug,
        name: r.name,
        description: r.description,
        cuisine: r.cuisine,
        cuisineTags: r.cuisineTags,
        rating: new Prisma.Decimal(r.rating),
        reviewCount: r.reviewCount,
        deliveryTimeMin: r.deliveryTimeMin,
        deliveryTimeMax: r.deliveryTimeMax,
        deliveryFee: new Prisma.Decimal(r.deliveryFee),
        minimumOrder: r.minimumOrder ? new Prisma.Decimal(r.minimumOrder) : null,
        bannerImageUrl: r.bannerImageUrl,
        logoImageUrl: r.logoImageUrl,
        imageFallbackUrl: r.imageFallbackUrl,
        addressText: r.addressText,
        city: r.city,
        state: r.state,
        postalCode: r.postalCode,
        country: r.country,
        latitude: new Prisma.Decimal(r.latitude),
        longitude: new Prisma.Decimal(r.longitude),
        openingHoursSummary: r.openingHoursSummary,
        status: RestaurantStatus.ACTIVE,
        isActive: true,
        featured: r.featured ?? false,
        freeDelivery: r.freeDelivery ?? false,
        promoLabel: r.promoLabel ?? null,
        promoHeadline: r.promoHeadline ?? null,
      },
    });

    await prisma.restaurantStaff.create({
      data: {
        restaurantId: restaurant.id,
        userId: owner.id,
        role: StaffRole.OWNER,
      },
    });

    for (let ci = 0; ci < r.categories.length; ci++) {
      const cat = r.categories[ci];
      const category = await prisma.category.create({
        data: {
          restaurantId: restaurant.id,
          name: cat.name,
          slug: cat.slug,
          sortOrder: ci,
        },
      });

      for (let mi = 0; mi < cat.items.length; mi++) {
        const item = cat.items[mi];
        const menuItem = await prisma.menuItem.create({
          data: {
            restaurantId: restaurant.id,
            categoryId: category.id,
            name: item.name,
            slug: item.slug,
            description: item.description,
            price: new Prisma.Decimal(item.price),
            imageUrl: item.imageUrl,
            imageFallbackUrl: item.imageFallbackUrl ?? r.imageFallbackUrl,
            isVegetarian: item.isVegetarian ?? false,
            isBestseller: item.isBestseller ?? false,
            isNew: item.isNew ?? false,
            isAvailable: item.isAvailable ?? true,
            spiceLevel: item.spiceLevel ?? null,
            sortOrder: mi,
          },
        });
        menuItemCount += 1;

        if (item.optionGroups?.length) {
          for (let gi = 0; gi < item.optionGroups.length; gi++) {
            const g = item.optionGroups[gi];
            const group = await prisma.menuItemOptionGroup.create({
              data: {
                menuItemId: menuItem.id,
                name: g.name,
                key: g.key,
                isRequired: g.isRequired,
                minChoices: g.minChoices,
                maxChoices: g.maxChoices,
                sortOrder: gi,
              },
            });
            optionGroupCount += 1;

            for (let oi = 0; oi < g.options.length; oi++) {
              const opt = g.options[oi];
              await prisma.menuItemOption.create({
                data: {
                  groupId: group.id,
                  name: opt.name,
                  priceModifier: new Prisma.Decimal(opt.modifier),
                  isDefault: opt.isDefault ?? false,
                  sortOrder: oi,
                },
              });
            }
          }
        }
      }
    }
  }

  const [restaurantCount, categoryCount, userCount] = await Promise.all([
    prisma.restaurant.count(),
    prisma.category.count(),
    prisma.user.count(),
  ]);

  console.log(
    JSON.stringify(
      {
        restaurants: restaurantCount,
        categories: categoryCount,
        menuItems: menuItemCount,
        optionGroups: optionGroupCount,
        users: userCount,
        demoPassword: DEMO_PASSWORD,
        demoCustomers: ["alice@demo.feastfleet.app", "bob@demo.feastfleet.app"],
        demoAdmin: "admin@demo.feastfleet.app",
        demoDriver: "driver@demo.feastfleet.app",
      },
      null,
      2
    )
  );
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
