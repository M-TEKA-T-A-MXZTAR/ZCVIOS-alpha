import { NextResponse } from "next/server";
import { decryptApiKeyOrNull } from "@/lib/crypto";
import { serializeDateOnlyTransport } from "@/lib/date-only-transport";
import { getOrCreateDailyMission } from "@/lib/engine";
import { prisma } from "@/lib/prisma";
import { requireActiveProfile } from "@/lib/session";
import { endOfWeekMonday, startOfWeekMonday, todayDate } from "@/lib/time";
import { unauthorized } from "@/lib/http";

const getMeta = async (userId: string, timeZone: string) => {
  const today = todayDate(new Date(), timeZone);
  const weekStart = startOfWeekMonday(today);
  const day = today.getUTCDay();

  const revenue = await prisma.weeklyRevenue.findUnique({
    where: { userId_weekStart: { userId, weekStart } },
  });

  const pause = await prisma.pauseWindow.findFirst({
    where: {
      userId,
      isActive: true,
      endDate: { gte: today },
    },
  });

  const weeklyRevenueMissing = day >= 3 && !revenue;
  const revenueReminderWindow = (day === 1 || day === 2) && !revenue;
  const revenueReminderMessage =
    day === 1
      ? "Monday revenue check-in is due. Save this week’s revenue to refresh strategy."
      : day === 2
        ? "Tuesday grace window: save this week's review data to keep planning metrics active."
        : "";

  return {
    isPaused: Boolean(pause),
    pauseUntil: pause?.endDate ?? null,
    currentWeekRevenue: revenue ? revenue.revenueCents / 100 : null,
    weeklyRevenueMissing,
    revenueReminderWindow,
    revenueReminderMessage,
    weekWindowEnd: endOfWeekMonday(weekStart),
  };
};

export async function GET() {
  const profile = await requireActiveProfile();
  if (!profile) return unauthorized();

  const user = await prisma.user.findUnique({ where: { id: profile.id } });
  const apiKey = decryptApiKeyOrNull(user?.openAiApiKeyEncrypted);
  const result = await getOrCreateDailyMission({ userId: profile.id, apiKey, timeZone: profile.timeZone });
  const meta = await getMeta(profile.id, profile.timeZone);

  return NextResponse.json(
    serializeDateOnlyTransport({
      ...result,
      ...meta,
    }),
  );
}

export async function POST() {
  const profile = await requireActiveProfile();
  if (!profile) return unauthorized();

  const user = await prisma.user.findUnique({ where: { id: profile.id } });
  const apiKey = decryptApiKeyOrNull(user?.openAiApiKeyEncrypted);
  const result = await getOrCreateDailyMission({
    userId: profile.id,
    apiKey,
    timeZone: profile.timeZone,
    forceRegenerate: true,
  });

  return NextResponse.json(serializeDateOnlyTransport(result));
}
