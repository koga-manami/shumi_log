import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { unlink, rmdir } from "fs/promises";
import path from "path";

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
    include: {
      photos: true,
    },
  });

  if (!log) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  if (log.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Delete photo files from file system
  for (const photo of log.photos) {
    try {
      const filePath = path.join(process.cwd(), "public", photo.filePath);
      await unlink(filePath);
    } catch {
      // File may not exist, continue with deletion
    }
  }

  // Try to remove the event's photo directory if it exists
  try {
    const eventDir = path.join(
      process.cwd(),
      "public",
      "uploads",
      session.user.id,
      logId
    );
    await rmdir(eventDir);
  } catch {
    // Directory may not exist or not be empty, continue
  }

  // Delete photos from DB (cascade should handle this, but explicit for safety)
  await prisma.photo.deleteMany({
    where: { logId: logId },
  });

  // Delete the event
  await prisma.log.delete({
    where: { id: logId },
  });

  return new NextResponse(null, { status: 204 });
}
