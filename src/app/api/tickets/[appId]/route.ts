import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ appId: string }> }
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { appId } = await params;

  const existingApp = await prisma.application.findUnique({
    where: { id: appId },
  });

  if (!existingApp) {
    return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
  }

  if (existingApp.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { app_date, result_date, event_name, event_date, amount, pay_flg, result } = body;

    const application = await prisma.application.update({
      where: { id: appId },
      data: {
        appDate: app_date ? new Date(app_date) : existingApp.appDate,
        resultDate: result_date !== undefined 
          ? (result_date ? new Date(result_date) : null) 
          : existingApp.resultDate,
        eventName: event_name !== undefined ? event_name : existingApp.eventName,
        eventDate: event_date !== undefined 
          ? (event_date ? new Date(event_date) : null) 
          : existingApp.eventDate,
        amount: amount !== undefined ? amount : existingApp.amount,
        payFlg: pay_flg !== undefined ? pay_flg : existingApp.payFlg,
        result: result !== undefined ? result : existingApp.result,
      },
    });

    return NextResponse.json({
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
    });
  } catch (error) {
    console.error("Failed to update ticket:", error);
    return NextResponse.json(
      { error: "Failed to update ticket" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ appId: string }> }
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { appId } = await params;

  const existingApp = await prisma.application.findUnique({
    where: { id: appId },
  });

  if (!existingApp) {
    return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
  }

  if (existingApp.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { pay_flg } = body;

    if (pay_flg === undefined) {
      return NextResponse.json(
        { error: "pay_flg is required" },
        { status: 400 }
      );
    }

    const application = await prisma.application.update({
      where: { id: appId },
      data: {
        payFlg: pay_flg,
      },
    });

    return NextResponse.json({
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
    });
  } catch (error) {
    console.error("Failed to update pay_flg:", error);
    return NextResponse.json(
      { error: "Failed to update pay_flg" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ appId: string }> }
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { appId } = await params;

  const existingApp = await prisma.application.findUnique({
    where: { id: appId },
  });

  if (!existingApp) {
    return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
  }

  if (existingApp.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    await prisma.application.delete({
      where: { id: appId },
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Failed to delete ticket:", error);
    return NextResponse.json(
      { error: "Failed to delete ticket" },
      { status: 500 }
    );
  }
}
