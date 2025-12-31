import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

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
    const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
    const endDate = new Date(parseInt(year), parseInt(month), 1);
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
        take: 1,
        select: { filePath: true },
      },
    },
    orderBy: {
      date: sort === "asc" ? "asc" : "desc",
    },
  });

  const events = logs.map((log) => ({
    log_id: log.id,
    date: log.date ? log.date.toISOString().split("T")[0] : null,
    event_name: log.eventName,
    place: log.place,
    seat: log.seat,
    rating: log.rating,
    memo: log.memo,
    tags: [log.tag1?.name, log.tag2?.name].filter(Boolean),
    thumbnail_url: log.photos[0]?.filePath || null,
  }));

  return NextResponse.json(events);
}

export async function POST(request: NextRequest) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { date, event_name, place, seat, rating, memo, tags_1, tags_2 } = body;

  if (!date || !event_name) {
    return NextResponse.json(
      { error: "date and event_name are required" },
      { status: 400 }
    );
  }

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

  return NextResponse.json(
    {
      log_id: log.id,
      date: log.date ? log.date.toISOString().split("T")[0] : null,
      event_name: log.eventName,
      place: log.place,
      seat: log.seat,
      rating: log.rating,
      memo: log.memo,
    },
    { status: 201 }
  );
}
