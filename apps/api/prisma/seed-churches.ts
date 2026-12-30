import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Демонстрационные записи для локальной разработки (ADR-033):
// реальные церкви попадут в каталог заявками через модерацию (ADR-030).
const CHURCHES = [
  {
    slug: 'bethany-moscow',
    name: 'Община «Вифания»',
    denomination: 'Евангельские христиане-баптисты',
    description:
      'Демонстрационная запись локальной разработки: домашняя церковь с служением прославления и воскресной школой.',
    country: 'Россия',
    region: 'Москва',
    city: 'Москва',
    address: 'ул. Тихая, 12',
    memberCount: 148,
    members: [
      { fullName: 'Сергей Александрович Морозов', role: 'bishop' },
      { fullName: 'Павел Игоревич Ветров', role: 'pastor' },
      { fullName: 'Анна Владимировна Лебедева', role: 'pastor' },
      { fullName: 'Михаил Олегович Соколов', role: 'prophet' },
      { fullName: 'Елена Сергеевна Орлова', role: 'teacher' },
      { fullName: 'Дмитрий Андреевич Ким', role: 'teacher' },
      { fullName: 'Группа прославления «Вифания»', role: 'worship' },
      { fullName: 'Игорь Петрович Гусев', role: 'deacon' },
    ],
  },
  {
    slug: 'cornerstone-spb',
    name: 'Церковь «Краеугольный камень»',
    denomination: 'Христиане веры евангельской',
    description:
      'Демонстрационная запись: городская церковь, служения милосердия и молодёжное служение.',
    country: 'Россия',
    region: 'Санкт-Петербург',
    city: 'Санкт-Петербург',
    address: 'наб. Речная, 4',
    memberCount: 322,
    members: [
      { fullName: 'Виктор Николаевич Градов', role: 'bishop' },
      { fullName: 'Алексей Викторович Градов', role: 'pastor' },
      { fullName: 'Мария Дмитриевна Белова', role: 'teacher' },
      { fullName: 'Служение прославления «Камень»', role: 'worship' },
      { fullName: 'Николай Семёнович Тихонов', role: 'deacon' },
    ],
  },
  {
    slug: 'light-kazan',
    name: 'Община «Свет миру»',
    denomination: 'Объединённая методистская церковь',
    description:
      'Демонстрационная запись: небольшая община с домашними группами.',
    country: 'Россия',
    region: 'Республика Татарстан',
    city: 'Казань',
    address: 'ул. Садовая, 7',
    memberCount: 64,
    members: [
      { fullName: 'Тимур Ринатович Валеев', role: 'pastor' },
      { fullName: 'Ольга Андреевна Смирнова', role: 'prophet' },
      { fullName: 'Рустем Ильдарович Хайруллин', role: 'teacher' },
      { fullName: 'Анна Маратовна Валеева', role: 'worship' },
    ],
  },
];

async function main(): Promise<void> {
  for (const c of CHURCHES) {
    const church = await prisma.church.upsert({
      where: { slug: c.slug },
      update: { memberCount: c.memberCount, description: c.description },
      create: {
        slug: c.slug,
        name: c.name,
        denomination: c.denomination,
        description: c.description,
        country: c.country,
        region: c.region,
        city: c.city,
        address: c.address,
        memberCount: c.memberCount,
        status: 'approved',
      },
    });
    for (let i = 0; i < c.members.length; i++) {
      const m = c.members[i];
      const exists = await prisma.churchMember.findUnique({
        where: {
          churchId_fullName_role: {
            churchId: church.id,
            fullName: m.fullName,
            role: m.role,
          },
        },
      });
      if (!exists) {
        await prisma.churchMember.create({
          data: {
            churchId: church.id,
            fullName: m.fullName,
            role: m.role,
            sortOrder: i,
          },
        });
      }
    }
  }
  console.log(`✓ Церквей в каталоге: ${CHURCHES.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
