import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { unlink, rmdir, writeFile, mkdir } from "fs/promises";
import path from "path";

export async function GET(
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
      tag1: true,
      tag2: true,
    },
  });

  if (!log) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  if (log.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({
    log_id: log.id,
    date: log.date
      ? `${log.date.getUTCFullYear()}-${String(log.date.getUTCMonth() + 1).padStart(2, "0")}-${String(log.date.getUTCDate()).padStart(2, "0")}`
      : null,
    event_name: log.eventName,
    place: log.place,
    seat: log.seat,
    rating: log.rating,
    memo: log.memo,
    tags: [log.tag1?.name, log.tag2?.name].filter(Boolean),
    tags_1: log.tag1Id,
    tags_2: log.tag2Id,
    photos: log.photos.map((p) => p.filePath),
    photo_details: log.photos.map((p) => ({
      photo_id: p.id,
      file_path: p.filePath,
    })),
  });
}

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

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ logId: string }> }
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { logId } = await params;

  // Check if event exists and belongs to user
  const existingLog = await prisma.log.findUnique({
    where: { id: logId },
    include: {
      photos: true,
      tag1: true,
      tag2: true,
    },
  });

  if (!existingLog) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  if (existingLog.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const contentType = request.headers.get("content-type") || "";
    
    let date: string | undefined;
    let event_name: string | undefined;
    let place: string | undefined;
    let seat: string | undefined;
    let rating: number | undefined;
    let memo: string | undefined;
    let tags_1: string | null | undefined;
    let tags_2: string | null | undefined;
    let newPhotoFiles: File[] = [];
    let deletePhotoIds: string[] = [];

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      
      const dateVal = formData.get("date");
      if (dateVal !== null) date = dateVal as string;
      
      const eventNameVal = formData.get("event_name");
      if (eventNameVal !== null) event_name = eventNameVal as string;
      
      const placeVal = formData.get("place");
      if (placeVal !== null) place = placeVal as string;
      
      const seatVal = formData.get("seat");
      if (seatVal !== null) seat = seatVal as string;
      
      const ratingVal = formData.get("rating");
      if (ratingVal !== null) rating = parseInt(ratingVal as string, 10);
      
      const memoVal = formData.get("memo");
      if (memoVal !== null) memo = memoVal as string;
      
      const tags1Val = formData.get("tags_1");
      if (tags1Val !== null) tags_1 = (tags1Val as string) || null;
      
      const tags2Val = formData.get("tags_2");
      if (tags2Val !== null) tags_2 = (tags2Val as string) || null;
      
      // Handle new photos
      const newPhotos = formData.getAll("new_images");
      newPhotoFiles = newPhotos.filter((p): p is File => p instanceof File && p.size > 0);
      
      // Handle photo deletions
      const deleteIds = formData.getAll("delete_photo_ids");
      deletePhotoIds = deleteIds.map((id) => id.toString());
    } else {
      const body = await request.json();
      if (body.date !== undefined) date = body.date;
      if (body.event_name !== undefined) event_name = body.event_name;
      if (body.place !== undefined) place = body.place;
      if (body.seat !== undefined) seat = body.seat;
      if (body.rating !== undefined) rating = body.rating;
      if (body.memo !== undefined) memo = body.memo;
      if (body.tags_1 !== undefined) tags_1 = body.tags_1;
      if (body.tags_2 !== undefined) tags_2 = body.tags_2;
      if (body.delete_photo_ids !== undefined) deletePhotoIds = body.delete_photo_ids;
    }

    // Delete specified photos
    if (deletePhotoIds.length > 0) {
      for (const photoId of deletePhotoIds) {
        const photo = await prisma.photo.findUnique({
          where: { id: photoId },
        });
        
        if (photo && photo.logId === logId) {
          // Delete file from filesystem
          try {
            const filePath = path.join(process.cwd(), "public", photo.filePath);
            await unlink(filePath);
          } catch {
            // File may not exist, continue
          }
          
          // Delete from database
          await prisma.photo.delete({
            where: { id: photoId },
          });
        }
      }
    }

    // Add new photos
    const savedPhotoPaths: string[] = [];
    if (newPhotoFiles.length > 0) {
      const uploadDir = path.join(
        process.cwd(),
        "public",
        "uploads",
        session.user.id,
        logId
      );
      await mkdir(uploadDir, { recursive: true });

      for (let i = 0; i < newPhotoFiles.length; i++) {
        const file = newPhotoFiles[i];
        const ext = path.extname(file.name) || ".jpg";
        const fileName = `${Date.now()}_${i}${ext}`;
        const filePath = path.join(uploadDir, fileName);
        const publicPath = `/uploads/${session.user.id}/${logId}/${fileName}`;

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        await writeFile(filePath, buffer);

        await prisma.photo.create({
          data: {
            userId: session.user.id,
            logId: logId,
            filePath: publicPath,
          },
        });

        savedPhotoPaths.push(publicPath);
      }
    }

    // Build update data object
    const updateData: {
      eventName?: string;
      place?: string | null;
      seat?: string | null;
      date?: Date;
      rating?: number | null;
      memo?: string | null;
      tag1Id?: string | null;
      tag2Id?: string | null;
    } = {};

    if (event_name !== undefined) updateData.eventName = event_name;
    if (place !== undefined) updateData.place = place || null;
    if (seat !== undefined) updateData.seat = seat || null;
    if (date !== undefined) updateData.date = new Date(date);
    if (rating !== undefined) updateData.rating = rating;
    if (memo !== undefined) updateData.memo = memo || null;
    if (tags_1 !== undefined) updateData.tag1Id = tags_1;
    if (tags_2 !== undefined) updateData.tag2Id = tags_2;

    // Update the event
    const updatedLog = await prisma.log.update({
      where: { id: logId },
      data: updateData,
      include: {
        tag1: true,
        tag2: true,
        photos: true,
      },
    });

    return NextResponse.json({
      log_id: updatedLog.id,
      date: updatedLog.date
        ? `${updatedLog.date.getUTCFullYear()}-${String(updatedLog.date.getUTCMonth() + 1).padStart(2, "0")}-${String(updatedLog.date.getUTCDate()).padStart(2, "0")}`
        : null,
      event_name: updatedLog.eventName,
      place: updatedLog.place,
      seat: updatedLog.seat,
      rating: updatedLog.rating,
      memo: updatedLog.memo,
      tags: [updatedLog.tag1?.name, updatedLog.tag2?.name].filter(Boolean),
      photos: updatedLog.photos.map((p) => ({
        photo_id: p.id,
        file_path: p.filePath,
      })),
    });
  } catch (error) {
    console.error("Failed to update event:", error);
    return NextResponse.json(
      { error: "Failed to update event" },
      { status: 500 }
    );
  }
}
