import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { addDays, nowInShop, parseDays, weekday, minToTime } from "../src/lib/time";

const prisma = new PrismaClient();

async function main() {
  // --if-empty: заполнять только пустую базу (используется при сборке на Vercel)
  if (process.argv.includes("--if-empty") && (await prisma.user.count()) > 0) {
    console.log("✔ База уже заполнена — seed пропущен");
    return;
  }
  await prisma.appointment.deleteMany();
  await prisma.barber.deleteMany();
  await prisma.service.deleteMany();
  await prisma.user.deleteMany();

  const services = await Promise.all(
    [
      { name: "Мужская стрижка", description: "Консультация, мытьё головы, стрижка, укладка", price: 1800, duration: 60 },
      { name: "Стрижка машинкой", description: "Одна или две насадки, окантовка", price: 1200, duration: 30 },
      { name: "Моделирование бороды", description: "Форма, контуры, горячее полотенце, масло", price: 1200, duration: 30 },
      { name: "Королевское бритьё", description: "Опасная бритва, распаривание, уходовая косметика", price: 1500, duration: 45 },
      { name: "Комплекс: стрижка + борода", description: "Полный образ за один визит — выгоднее на 400 ₽", price: 2600, duration: 90 },
      { name: "Детская стрижка", description: "Для юных джентльменов до 12 лет", price: 1300, duration: 45 },
    ].map((s, i) => prisma.service.create({ data: { ...s, sort: i } })),
  );
  const S = Object.fromEntries(services.map((s) => [s.name, s]));

  const hash = (p: string) => bcrypt.hash(p, 10);
  await prisma.user.create({ data: { login: "admin", passwordHash: await hash("admin123"), role: "ADMIN" } });

  const barbersData = [
    {
      login: "artem", name: "Артём Волков", specialization: "Классика и фейды", experience: 8,
      phone: "+7 (916) 123-45-67", telegram: "artem_amberblade",
      bio: "Чистые переходы, точная геометрия, стрижки, которые держат форму месяц.",
      workStart: 600, workEnd: 1200, workDays: "1,2,3,4,5",
      services: ["Мужская стрижка", "Стрижка машинкой", "Комплекс: стрижка + борода", "Детская стрижка"],
    },
    {
      login: "mark", name: "Марк Соколов", specialization: "Бороды и королевское бритьё", experience: 6,
      phone: "+7 (925) 234-56-78", telegram: "mark_shave",
      bio: "Мастер опасной бритвы. Подберёт форму бороды под черты лица.",
      workStart: 660, workEnd: 1260, workDays: "2,3,4,5,6",
      services: ["Моделирование бороды", "Королевское бритьё", "Комплекс: стрижка + борода", "Мужская стрижка"],
    },
    {
      login: "daniil", name: "Даниил Орлов", specialization: "Текстурные и креативные стрижки", experience: 4,
      phone: "+7 (903) 345-67-89", telegram: null,
      bio: "Кроп, текстура, современные силуэты. Любит смелые решения.",
      workStart: 720, workEnd: 1260, workDays: "3,4,5,6,0",
      services: ["Мужская стрижка", "Стрижка машинкой", "Детская стрижка", "Моделирование бороды", "Комплекс: стрижка + борода"],
    },
  ];

  const barbers = [];
  for (const [i, b] of barbersData.entries()) {
    const user = await prisma.user.create({ data: { login: b.login, passwordHash: await hash("barber123"), role: "BARBER" } });
    barbers.push(
      await prisma.barber.create({
        data: {
          name: b.name, specialization: b.specialization, experience: b.experience, phone: b.phone,
          telegram: b.telegram, bio: b.bio, workStart: b.workStart, workEnd: b.workEnd, workDays: b.workDays,
          sort: i, userId: user.id,
          services: { connect: b.services.map((n) => ({ id: S[n].id })) },
        },
      }),
    );
  }

  // Тестовые записи: ближайшие рабочие дни каждого мастера
  const today = nowInShop().date;
  const clients = [
    ["Илья", "+7 (999) 111-22-33", "Хочу покороче по бокам"],
    ["Сергей", "+7 (999) 222-33-44", null],
    ["Никита", "+7 (999) 333-44-55", "Буду с сыном"],
    ["Павел", "+7 (999) 444-55-66", null],
    ["Олег", "+7 (999) 555-66-77", "Первый визит"],
  ] as const;
  let c = 0;
  for (const b of barbers) {
    const days = parseDays(b.workDays);
    let found = 0;
    for (let d = 0; d < 10 && found < 2; d++) {
      const date = addDays(today, d);
      if (!days.includes(weekday(date))) continue;
      found++;
      const svc = found === 1 ? S["Мужская стрижка"] : S["Комплекс: стрижка + борода"];
      const usable = await prisma.barber.findFirst({ where: { id: b.id, services: { some: { id: svc.id } } } });
      const service = usable ? svc : S["Моделирование бороды"];
      const start = b.workEnd - 180; // ближе к вечеру, чтобы запись была в будущем
      const [name, phone, comment] = clients[c++ % clients.length];
      await prisma.appointment.create({
        data: {
          barberId: b.id, serviceId: service.id, date, start, end: start + service.duration,
          clientName: name, clientPhone: phone, comment, price: service.price,
        },
      });
    }
  }

  // Одна завершённая запись в прошлом — для статистики
  await prisma.appointment.create({
    data: {
      barberId: barbers[0].id, serviceId: S["Мужская стрижка"].id, date: addDays(today, -1), start: 660, end: 720,
      clientName: "Антон", clientPhone: "+7 (999) 666-77-88", status: "DONE", price: S["Мужская стрижка"].price,
    },
  });

  const count = await prisma.appointment.count();
  console.log("\n✔ База заполнена: услуг", services.length, "· барберов", barbers.length, "· записей", count);
  console.log("\n  Вход для персонала: http://localhost:3000/login");
  console.log("  ─────────────────────────────────────────────");
  console.log("  Администратор   логин: admin    пароль: admin123");
  console.log("  Барбер Артём    логин: artem    пароль: barber123");
  console.log("  Барбер Марк     логин: mark     пароль: barber123");
  console.log("  Барбер Даниил   логин: daniil   пароль: barber123");
  console.log("  ─────────────────────────────────────────────");
  console.log("  Рабочие часы:", barbers.map((b) => `${b.name.split(" ")[0]} ${minToTime(b.workStart)}–${minToTime(b.workEnd)}`).join(", "), "\n");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
