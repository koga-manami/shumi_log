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
  const sort = searchParams.get("sort") || "desc";

  const where: Prisma.ApplicationWhereInput = {
    userId: session.user.id,
  };

  if (year && month) {
    const y = parseInt(year);
    const m = parseInt(month);
    const startDate = new Date(Date.UTC(y, m - 1, 1));
    const endDate = new Date(Date.UTC(y, m, 1));
    where.appDate = {
      gte: startDate,
      lt: endDate,
    };
  } else if (year) {
    const y = parseInt(year);
    const startDate = new Date(Date.UTC(y, 0, 1));
    const endDate = new Date(Date.UTC(y + 1, 0, 1));
    where.appDate = {
      gte: startDate,
      lt: endDate,
    };
  }

  const applications = await prisma.application.findMany({
    where,
    orderBy: {
      appDate: sort === "asc" ? "asc" : "desc",
    },
  });

  const tickets = applications.map((app) => ({
    app_id: app.id,
    app_date: app.appDate
      ? `${app.appDate.getUTCFullYear()}-${String(app.appDate.getUTCMonth() + 1).padStart(2, "0")}-${String(app.appDate.getUTCDate()).padStart(2, "0")}`
      : null,
    result_date: app.resultDate ? app.resultDate.toISOString() : null,
    event_name: app.eventName,
    event_date: app.eventDate ? app.eventDate.toISOString() : null,
    amount: app.amount,
    pay_flg: app.payFlg,
    result: app.result,
  }));

  return NextResponse.json(tickets);
}

export async function POST(request: NextRequest) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { app_date, result_date, event_name, event_date, amount, pay_flg, result } = body;

    if (!app_date || !event_name) {
      return NextResponse.json(
        { error: "app_date and event_name are required" },
        { status: 400 }
      );
    }

    const application = await prisma.application.create({
      data: {
        userId: session.user.id,
        appDate: new Date(app_date),
        resultDate: result_date ? new Date(result_date) : null,
        eventName: event_name,
        eventDate: event_date ? new Date(event_date) : null,
        amount: amount || 0,
        payFlg: pay_flg || false,
        result: result || 0,
      },
    });

    return NextResponse.json(
      {
        app_id: application.id,
        app_date: application.appDate
          ? `${application.appDate.getUTCFullYear()}-${String(application.appDate.getUTCMonth() + 1).padStart(2, "0")}-${String(application.appDate.getUTCDate()).padStart(2, "0")}`
          : null,
        result_date: application.resultDate ? application.resultDate.toISOString() : null,
        event_name: application.eventName,
        event_date: application.eventDate ? application.eventDate.toISOString() : null,
        amount: application.amount,
        pay_flg: application.payFlg,
        result: application.result,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create ticket:", error);
    return NextResponse.json(
      { error: "Failed to create ticket" },
      { status: 500 }
    );
  }
}
