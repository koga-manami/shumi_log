import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tags = await prisma.tag.findMany({
    orderBy: {
      name: "asc",
    },
  });

  const response = tags.map((tag) => ({
    tag_id: tag.id,
    name: tag.name,
  }));

  return NextResponse.json(response);
}
