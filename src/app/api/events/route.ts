import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function GET(request: NextRequest) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const year = searchParams.get("year");
  const month = searchParams.get("month");
  const tagId = searchParams.get("tag_id");
  const sort = searchParams.get("sort") || "desc";

  const where: Prisma.LogWhereInput = {
    userId: session.user.id,
  };

  if (year && month) {
    const y = parseInt(year);
    const m = parseInt(month);
    const startDate = new Date(Date.UTC(y, m - 1, 1));
    const endDate = new Date(Date.UTC(y, m, 1));
    where.date = {
      gte: startDate,
      lt: endDate,
    };
  } else if (year) {
    const y = parseInt(year);
    const startDate = new Date(Date.UTC(y, 0, 1));
    const endDate = new Date(Date.UTC(y + 1, 0, 1));
    where.date = {
      gte: startDate,
      lt: endDate,
    };
  }

  if (tagId) {
    where.OR = [{ tag1Id: tagId }, { tag2Id: tagId }];
  }

  const logs = await prisma.log.findMany({
    where,
    include: {
      tag1: true,
      tag2: true,
      photos: {
        select: { filePath: true },
      },
    },
    orderBy: {
      date: sort === "asc" ? "asc" : "desc",
    },
  });

  const events = logs.map((log) => ({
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
    thumbnail_url: log.photos[0]?.filePath || null,
    photos: log.photos.map((p) => p.filePath),
  }));

  return NextResponse.json(events);
}

export async function POST(request: NextRequest) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const contentType = request.headers.get("content-type") || "";
  
  let date: string | null = null;
  let event_name: string | null = null;
  let place: string | null = null;
  let seat: string | null = null;
  let rating: number | null = null;
  let memo: string | null = null;
  let tags_1: string | null = null;
  let tags_2: string | null = null;
  let photoFiles: File[] = [];

  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    date = formData.get("date") as string | null;
    event_name = formData.get("event_name") as string | null;
    place = formData.get("place") as string | null;
    seat = formData.get("seat") as string | null;
    const ratingStr = formData.get("rating") as string | null;
    rating = ratingStr ? parseInt(ratingStr, 10) : null;
    memo = formData.get("memo") as string | null;
    tags_1 = formData.get("tags_1") as string | null;
    tags_2 = formData.get("tags_2") as string | null;
    
    const photos = formData.getAll("photos");
    photoFiles = photos.filter((p): p is File => p instanceof File && p.size > 0);
  } else {
    const body = await request.json();
    date = body.date;
    event_name = body.event_name;
    place = body.place;
    seat = body.seat;
    rating = body.rating;
    memo = body.memo;
    tags_1 = body.tags_1;
    tags_2 = body.tags_2;
  }

  if (!date || !event_name) {
    return NextResponse.json(
      { error: "date and event_name are required" },
      { status: 400 }
    );
  }

  try {
    const log = await prisma.log.create({
      data: {
        userId: session.user.id,
        eventName: event_name,
        place: place || null,
        seat: seat || null,
        date: new Date(date),
        rating: rating || null,
        memo: memo || null,
        tag1Id: tags_1 || null,
        tag2Id: tags_2 || null,
      },
    });

    const savedPhotoPaths: string[] = [];

    if (photoFiles.length > 0) {
      const uploadDir = path.join(
        process.cwd(),
        "public",
        "uploads",
        session.user.id,
        log.id
      );
      await mkdir(uploadDir, { recursive: true });

      for (let i = 0; i < photoFiles.length; i++) {
        const file = photoFiles[i];
        const ext = path.extname(file.name) || ".jpg";
        const fileName = `${Date.now()}_${i}${ext}`;
        const filePath = path.join(uploadDir, fileName);
        const publicPath = `/uploads/${session.user.id}/${log.id}/${fileName}`;

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        await writeFile(filePath, buffer);

        await prisma.photo.create({
          data: {
            userId: session.user.id,
            logId: log.id,
            filePath: publicPath,
          },
        });

        savedPhotoPaths.push(publicPath);
      }
    }

    return NextResponse.json(
      {
        log_id: log.id,
        date: log.date
          ? `${log.date.getUTCFullYear()}-${String(log.date.getUTCMonth() + 1).padStart(2, "0")}-${String(log.date.getUTCDate()).padStart(2, "0")}`
          : null,
        event_name: log.eventName,
        place: log.place,
        seat: log.seat,
        rating: log.rating,
        memo: log.memo,
        photos: savedPhotoPaths,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create event:", error);
    return NextResponse.json(
      { error: "Failed to create event" },
      { status: 500 }
    );
  }
}
