import { PrismaClient } from '@prisma/client';
import { readFileSync } from 'node:fs';

const prisma = new PrismaClient();

type VerseCell = string | { n: number; text: string };

interface ImportChapter {
  number: number;
  verses: VerseCell[];
}

interface ImportBook {
  code: string;
  chapters: ImportChapter[];
}

interface ImportFile {
  translation: {
    code: string;
    name: string;
    abbreviation: string;
    languageCode: string;
    publisher: string;
    sourceName: string;
    licenseType: string;
    licenseReference?: string;
    attributionText: string;
  };
  books: ImportBook[];
}

interface ApocryphaImportBook {
  code: string;
  titleText: string;
  chapters: ImportChapter[];
}
interface ApocryphaImportFile {
  translation: ImportFile['translation'];
  apocryphaBooks: ApocryphaImportBook[];
}

async function main(): Promise<void> {
  const file = process.argv[2];
  if (!file)
    throw new Error(
      'Использование: tsx prisma/import-translation.ts <file.json>',
    );
  const data = JSON.parse(readFileSync(file, 'utf8')) as ImportFile;

  if ('apocryphaBooks' in data) {
    const apk = data as unknown as ApocryphaImportFile;
    // Перевод-носитель апокрифов должен существовать (SYNOD уже импортирован как канон).
    const translation = await prisma.bibleTranslation.findUnique({
      where: { code: apk.translation.code },
    });
    if (!translation)
      throw new Error(
        `Перевод ${apk.translation.code} не найден — сначала импортируйте канон.`,
      );

    let books = 0,
      verses = 0;
    for (const ab of apk.apocryphaBooks) {
      const book = await prisma.apocryphaBook.upsert({
        where: { code: ab.code },
        update: {}, // сохраняем rights_status, установленный владельцем
        create: {
          code: ab.code,
          titleText: ab.titleText,
          chapterCount: ab.chapters.length,
          sortOrder: 66 + Number(ab.code.replace('APK', '')),
          rightsStatus: 'pending_review', // ADR-018: не публикуем до проверки прав
        },
      });
      await prisma.apocryphaVerse.deleteMany({ where: { bookId: book.id } });
      const rows = ab.chapters.flatMap((ch) =>
        ch.verses.map((cell, i) => ({
          bookId: book.id,
          chapterNumber: ch.number,
          verseNumber:
            typeof cell === 'string' ? i + 1 : (cell as { n: number }).n,
          text:
            typeof cell === 'string' ? cell : (cell as { text: string }).text,
        })),
      );
      if (rows.length > 0)
        await prisma.apocryphaVerse.createMany({ data: rows });
      books++;
      verses += rows.length;
    }
    console.log(
      `✓ Апокрифы: книг ${books}, стихов ${verses} (rights_status=pending_review, ADR-018)`,
    );
    return;
  }

  const isPublicDomain = data.translation.licenseType === 'public_domain';
  const translation = await prisma.bibleTranslation.upsert({
    where: { code: data.translation.code },
    update: {},
    create: {
      code: data.translation.code,
      name: data.translation.name,
      abbreviation: data.translation.abbreviation,
      languageCode: data.translation.languageCode,
      publisher: data.translation.publisher,
      sourceName: data.translation.sourceName,
      licenseType: data.translation.licenseType,
      licenseReference: data.translation.licenseReference ?? null,
      attributionText: data.translation.attributionText,
      permissions: { read: true, search: true, bookmark: true },
      rightsStatus: isPublicDomain ? 'approved' : 'pending_review',
    },
  });

  if (!isPublicDomain) {
    console.log(
      'Лицензия не public_domain: статус pending_review, стихи не импортированы (ТЗ §2.1).',
    );
    return;
  }

  let total = 0;
  for (const bookFile of data.books) {
    const book = await prisma.bibleBook.findUnique({
      where: { canonicalCode: bookFile.code },
    });
    if (!book) {
      console.warn(
        `Книга ${bookFile.code} не найдена в справочнике — пропущена`,
      );
      continue;
    }
    for (const ch of bookFile.chapters) {
      await prisma.bibleVerse.createMany({
        data: ch.verses.map((cell, i) => ({
          translationId: translation.id,
          bookId: book.id,
          chapterNumber: ch.number,
          verseNumber: typeof cell === 'string' ? i + 1 : cell.n,
          text: typeof cell === 'string' ? cell : cell.text,
        })),
        skipDuplicates: true,
      });
      total += ch.verses.length;
    }
  }
  console.log(
    `✓ Импортировано стихов: ${total} для перевода ${translation.code}`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
