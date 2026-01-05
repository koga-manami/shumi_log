import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import fs from "fs";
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

  // Build where clause for logs (to filter by user and optionally by date/tag)
  const logWhere: Prisma.LogWhereInput = {
    userId: session.user.id,
  };

  if (year && month) {
    const y = parseInt(year);
    const m = parseInt(month);
    const startDate = new Date(Date.UTC(y, m - 1, 1));
    const endDate = new Date(Date.UTC(y, m, 1));
    logWhere.date = {
      gte: startDate,
      lt: endDate,
    };
  } else if (year) {
    const y = parseInt(year);
    const startDate = new Date(Date.UTC(y, 0, 1));
    const endDate = new Date(Date.UTC(y + 1, 0, 1));
    logWhere.date = {
      gte: startDate,
      lt: endDate,
    };
  }

  if (tagId) {
    logWhere.OR = [{ tag1Id: tagId }, { tag2Id: tagId }];
  }

  // Fetch photos with related log data
  const photos = await prisma.photo.findMany({
    where: {
      userId: session.user.id,
      log: logWhere,
    },
    include: {
      log: {
        include: {
          tag1: true,
          tag2: true,
        },
      },
    },
    orderBy: {
      log: {
        date: sort === "asc" ? "asc" : "desc",
      },
    },
  });

  // If no photos in DB, return test photos
  if (photos.length === 0) {
    const testPhotosDir = path.join(process.cwd(), "public/uploads/test");
    
    try {
      const files = fs.readdirSync(testPhotosDir);
      const imageFiles = files.filter((file) =>
        /\.(jpg|jpeg|png|gif|webp)$/i.test(file)
      );

      // Create test photo data with mock event info
      const testPhotos = imageFiles.map((file, index) => ({
        photo_id: `test-${index}`,
        log_id: `test-log-${index % 2}`, // Group some photos under same event
        file_path: `/uploads/test/${file}`,
        event_name: index % 2 === 0 ? "テストイベント1" : "テストイベント2",
        place: index % 2 === 0 ? "テスト会場A" : "テスト会場B",
        date: "2025-05-05",
        tags_1: null,
        tags_2: null,
      }));

      return NextResponse.json(testPhotos);
    } catch {
      return NextResponse.json([]);
    }
  }

  // Transform photos to API response format
  const response = photos.map((photo) => ({
    photo_id: photo.id,
    log_id: photo.logId,
    file_path: photo.filePath,
    event_name: photo.log.eventName,
    place: photo.log.place,
    date: photo.log.date
      ? `${photo.log.date.getUTCFullYear()}-${String(photo.log.date.getUTCMonth() + 1).padStart(2, "0")}-${String(photo.log.date.getUTCDate()).padStart(2, "0")}`
      : null,
    tags_1: photo.log.tag1Id,
    tags_2: photo.log.tag2Id,
  }));

  return NextResponse.json(response);
}
