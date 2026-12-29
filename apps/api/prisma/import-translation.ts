import { PrismaClient } from '@prisma/client';
import { readFileSync } from 'node:fs';

const prisma = new PrismaClient();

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
  books: Array<{ code: string; chapters: string[][] }>;
}

async function main() {
  const file = process.argv[2];
  if (!file)
    throw new Error(
      'Использование: tsx prisma/import-translation.ts <file.json>',
    );
  const data = JSON.parse(readFileSync(file, 'utf8')) as ImportFile;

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
      'Лицензия не public_domain: перевод сохранён со статусом pending_review, стихи не импортированы (ТЗ §2.1).',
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
    for (let ci = 0; ci < bookFile.chapters.length; ci++) {
      const verses = bookFile.chapters[ci];
      await prisma.bibleVerse.createMany({
        data: verses.map((text, vi) => ({
          translationId: translation.id,
          bookId: book.id,
          chapterNumber: ci + 1,
          verseNumber: vi + 1,
          text,
        })),
        skipDuplicates: true,
      });
      total += verses.length;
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
