import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { encodeToSlug } from "@/lib/slug";

type BaseArgs = {
  normalizedUrl: string;
  userId: string | null;
};

export async function createLinkWithCustomSlug(
  args: BaseArgs & { customSlug: string }
) {
  const { normalizedUrl, userId, customSlug } = args;

  const link = await prisma.link.create({
    data: {
      longUrl: normalizedUrl,
      userId: userId || undefined,
      slug: customSlug,
    },
  });

  return link;
}

export async function createLinkWithGeneratedSlug(args: BaseArgs) {
  const { normalizedUrl, userId } = args;

  // The generated slug is derived from the row's autoincrement id, so we need
  // the row to exist first. Use a per-insert unique placeholder (not a shared
  // "temp") so concurrent generations never collide on the unique slug index,
  // and wrap both steps in a transaction so the placeholder never persists.
  return prisma.$transaction(async (tx) => {
    const created = await tx.link.create({
      data: {
        longUrl: normalizedUrl,
        userId: userId || undefined,
        slug: `temp_${randomUUID()}`,
      },
    });

    const generatedSlug = encodeToSlug(created.id);

    return tx.link.update({
      where: { id: created.id },
      data: { slug: generatedSlug },
    });
  });
}
