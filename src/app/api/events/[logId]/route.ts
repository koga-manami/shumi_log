import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ logId: string }> }
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { logId } = await params;

  const log = await prisma.log.findUnique({
    where: { id: logId },
  });

  if (!log) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  if (log.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.log.delete({
    where: { id: logId },
  });

  return new NextResponse(null, { status: 204 });
}
