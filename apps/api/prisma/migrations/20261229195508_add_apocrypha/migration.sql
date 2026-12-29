-- CreateTable
CREATE TABLE "email_verifications" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "token_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "consumed_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "email_verifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "apocrypha_books" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "title_text" TEXT NOT NULL,
    "chapter_count" INTEGER NOT NULL,
    "sort_order" INTEGER NOT NULL,
    "rights_status" TEXT NOT NULL DEFAULT 'pending_review',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "apocrypha_books_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "apocrypha_verses" (
    "id" UUID NOT NULL,
    "book_id" UUID NOT NULL,
    "chapter_number" INTEGER NOT NULL,
    "verse_number" INTEGER NOT NULL,
    "text" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "apocrypha_verses_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "email_verifications_user_id_idx" ON "email_verifications"("user_id");

-- CreateIndex
CREATE INDEX "email_verifications_expires_at_idx" ON "email_verifications"("expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "apocrypha_books_code_key" ON "apocrypha_books"("code");

-- CreateIndex
CREATE INDEX "apocrypha_books_rights_status_idx" ON "apocrypha_books"("rights_status");

-- CreateIndex
CREATE INDEX "apocrypha_verses_book_id_idx" ON "apocrypha_verses"("book_id");

-- CreateIndex
CREATE UNIQUE INDEX "apocrypha_verses_book_id_chapter_number_verse_number_key" ON "apocrypha_verses"("book_id", "chapter_number", "verse_number");

-- AddForeignKey
ALTER TABLE "email_verifications" ADD CONSTRAINT "email_verifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "apocrypha_verses" ADD CONSTRAINT "apocrypha_verses_book_id_fkey" FOREIGN KEY ("book_id") REFERENCES "apocrypha_books"("id") ON DELETE CASCADE ON UPDATE CASCADE;
