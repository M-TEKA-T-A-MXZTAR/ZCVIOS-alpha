import { NextResponse } from "next/server";
import { z } from "zod";
import { serializeDateOnlyTransport } from "@/lib/date-only-transport";
import { prisma } from "@/lib/prisma";
import { requireActiveProfile } from "@/lib/session";
import {
  addCalendarDays,
  addCalendarYears,
  parseDateOnly,
  todayDate,
} from "@/lib/time";
import { unauthorized } from "@/lib/http";

const schema = z.object({
  mode: z.enum(["1week", "2weeks", "custom", "resume"]),
  customDate: z.string().date().optional(),
});

export async function GET() {
  const profile = await requireActiveProfile();
  if (!profile) return unauthorized();

  const now = todayDate(new Date(), profile.timeZone);
  const activePause = await prisma.pauseWindow.findFirst({
    where: {
      userId: profile.id,
      isActive: true,
      endDate: { gte: now },
    },
    orderBy: { endDate: "desc" },
  });

  return NextResponse.json(
    serializeDateOnlyTransport({
      isPaused: Boolean(activePause),
      pauseUntil: activePause?.endDate ?? null,
    }),
  );
}

export async function POST(req: Request) {
  const profile = await requireActiveProfile();
  if (!profile) return unauthorized();

  try {
    const body = await req.json();
    const input = schema.parse(body);
    const now = todayDate(new Date(), profile.timeZone);

    if (input.mode === "resume") {
      await prisma.pauseWindow.updateMany({
        where: { userId: profile.id, isActive: true },
        data: { isActive: false, endDate: now },
      });
      return NextResponse.json({ ok: true, pauseUntil: null });
    }

    let endDate = now;
    if (input.mode === "1week") endDate = addCalendarDays(now, 7);
    if (input.mode === "2weeks") endDate = addCalendarDays(now, 14);
    if (input.mode === "custom") {
      if (!input.customDate) {
        return NextResponse.json({ error: "Custom date required" }, { status: 400 });
      }
      const customDate = parseDateOnly(input.customDate);
      const maxDate = addCalendarYears(now, 1);
      if (customDate.getTime() > maxDate.getTime()) {
        return NextResponse.json(
          { error: "Pause end date cannot exceed one year from today" },
          { status: 400 },
        );
      }
      endDate = customDate;
    }

    await prisma.pauseWindow.updateMany({
      where: { userId: profile.id, isActive: true },
      data: { isActive: false },
    });

    const pause = await prisma.pauseWindow.create({
      data: {
        userId: profile.id,
        startDate: now,
        endDate,
        isActive: true,
      },
    });

    return NextResponse.json(
      serializeDateOnlyTransport({ ok: true, pauseUntil: pause.endDate }),
    );
  } catch {
    return NextResponse.json({ error: "Invalid pause request" }, { status: 400 });
  }
}
