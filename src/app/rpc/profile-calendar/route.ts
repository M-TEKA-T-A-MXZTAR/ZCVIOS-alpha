import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireActiveProfile } from "@/lib/session";
import { validateIanaTimeZone } from "@/lib/time";
import { unauthorized } from "@/lib/http";

const schema = z.object({
  timeZone: z.string().min(1),
});

export async function GET() {
  const profile = await requireActiveProfile();
  if (!profile) return unauthorized();

  return NextResponse.json({ timeZone: profile.timeZone });
}

export async function POST(req: Request) {
  const profile = await requireActiveProfile();
  if (!profile) return unauthorized();

  try {
    const body = await req.json();
    const input = schema.parse(body);

    const ianaZone = validateIanaTimeZone(input.timeZone);

    await prisma.profileCalendar.upsert({
      where: { ownerId: profile.id },
      update: { ianaZone },
      create: { ownerId: profile.id, ianaZone },
    });

    return NextResponse.json({ ok: true, timeZone: ianaZone });
  } catch (error) {
    if (error instanceof RangeError) {
      return NextResponse.json({ error: "Invalid IANA time zone identifier" }, { status: 400 });
    }
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
