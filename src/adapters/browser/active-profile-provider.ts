import { getServerSession } from "next-auth";
import type { ActiveProfileProvider } from "@/application/identity";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { validateIanaTimeZone } from "@/lib/time";

export const browserProfileProvider: ActiveProfileProvider = {
  getActiveProfile: async () => {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return null;
    }

    const calendar = await prisma.profileCalendar.findUnique({
      where: { ownerId: session.user.id },
      select: { ianaZone: true },
    });
    const timeZone = validateIanaTimeZone(calendar?.ianaZone ?? "UTC");

    return {
      id: session.user.id,
      displayName: session.user.name ?? null,
      email: session.user.email ?? null,
      timeZone,
      source: "browser-session",
    };
  },
};
