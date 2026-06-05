-- CreateTable
CREATE TABLE "RequestNoteMention" (
    "id" SERIAL NOT NULL,
    "requestNoteId" INTEGER NOT NULL,
    "mentionedUserId" INTEGER NOT NULL,
    "mentionedByUserId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RequestNoteMention_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RequestNoteMention_mentionedUserId_idx" ON "RequestNoteMention"("mentionedUserId");

-- CreateIndex
CREATE INDEX "RequestNoteMention_mentionedByUserId_idx" ON "RequestNoteMention"("mentionedByUserId");

-- CreateIndex
CREATE UNIQUE INDEX "RequestNoteMention_requestNoteId_mentionedUserId_key" ON "RequestNoteMention"("requestNoteId", "mentionedUserId");

-- AddForeignKey
ALTER TABLE "RequestNoteMention" ADD CONSTRAINT "RequestNoteMention_requestNoteId_fkey" FOREIGN KEY ("requestNoteId") REFERENCES "RequestNote"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RequestNoteMention" ADD CONSTRAINT "RequestNoteMention_mentionedUserId_fkey" FOREIGN KEY ("mentionedUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RequestNoteMention" ADD CONSTRAINT "RequestNoteMention_mentionedByUserId_fkey" FOREIGN KEY ("mentionedByUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
