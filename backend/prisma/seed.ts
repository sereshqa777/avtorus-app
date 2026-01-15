import { PrismaClient, BodyType, StaffRole } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Clear
  await prisma.auditLog.deleteMany();
  await prisma.staffUser.deleteMany();
  await prisma.optionIncompatibility.deleteMany();
  await prisma.option.deleteMany();
  await prisma.trim.deleteMany();
  await prisma.carModel.deleteMany();

  // Seed staff user (admin)
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@example.com";
  const adminPass = process.env.SEED_ADMIN_PASSWORD ?? "Admin123!";
  const passwordHash = await bcrypt.hash(adminPass, 10);
  await prisma.staffUser.create({
    data: { email: adminEmail, passwordHash, role: StaffRole.ADMIN }
  });

  const bmw = await prisma.carModel.create({
    data: {
      brand: "BMW",
      name: "X5",
      bodyType: BodyType.SUV,
      basePrice: 8900000,
      powerHp: 340,
      drive: "AWD",
      fuel: "Petrol",
      imageUrl: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1400&q=80"
    }
  });

  const audi = await prisma.carModel.create({
    data: {
      brand: "Audi",
      name: "Q7",
      bodyType: BodyType.SUV,
      basePrice: 8200000,
      powerHp: 340,
      drive: "AWD",
      fuel: "Petrol",
      imageUrl: "https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1400&q=80"
    }
  });

  const x5Base = await prisma.trim.create({
    data: { modelId: bmw.id, name: "Base", priceDelta: 0 }
  });

  const x5M = await prisma.trim.create({
    data: { modelId: bmw.id, name: "M Sport", priceDelta: 650000 }
  });

  const q7Base = await prisma.trim.create({
    data: { modelId: audi.id, name: "Base", priceDelta: 0 }
  });

  const options = await prisma.option.createMany({
    data: [
      { trimId: x5Base.id, code: "COLOR_BLACK", name: "Цвет: Черный", price: 0, category: "Color", isDefault: true },
      { trimId: x5Base.id, code: "COLOR_BLUE", name: "Цвет: Синий металлик", price: 65000, category: "Color" },
      { trimId: x5Base.id, code: "WHEELS_19", name: "Диски 19”", price: 0, category: "Wheels", isDefault: true },
      { trimId: x5Base.id, code: "WHEELS_21", name: "Диски 21”", price: 180000, category: "Wheels" },
      { trimId: x5Base.id, code: "PKG_COMFORT", name: "Пакет Комфорт", price: 240000, category: "Package" },
      { trimId: x5Base.id, code: "PKG_SPORT", name: "Пакет Спорт", price: 290000, category: "Package" },

      { trimId: x5M.id, code: "COLOR_WHITE", name: "Цвет: Белый", price: 0, category: "Color", isDefault: true },
      { trimId: x5M.id, code: "WHEELS_21", name: "Диски 21”", price: 0, category: "Wheels", isDefault: true },
      { trimId: x5M.id, code: "CARBON_TRIM", name: "Отделка: Карбон", price: 210000, category: "Interior" },

      { trimId: q7Base.id, code: "COLOR_SILVER", name: "Цвет: Серебристый", price: 0, category: "Color", isDefault: true },
      { trimId: q7Base.id, code: "PANORAMA", name: "Панорамная крыша", price: 190000, category: "Comfort" },
      { trimId: q7Base.id, code: "ADAPT_CRUISE", name: "Адаптивный круиз", price: 220000, category: "Safety" }
    ]
  });

  // Incompatibility example: COMFORT vs SPORT on x5Base
  const comfort = await prisma.option.findFirstOrThrow({ where: { trimId: x5Base.id, code: "PKG_COMFORT" }});
  const sport = await prisma.option.findFirstOrThrow({ where: { trimId: x5Base.id, code: "PKG_SPORT" }});

  await prisma.optionIncompatibility.create({
    data: { trimId: x5Base.id, optionAId: comfort.id, optionBId: sport.id, reason: "Mutually exclusive packages" }
  });

  console.log("Seed complete");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
