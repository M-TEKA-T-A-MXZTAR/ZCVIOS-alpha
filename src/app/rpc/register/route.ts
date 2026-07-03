import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { validateIanaTimeZone } from "@/lib/time";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1).max(80).optional(),
  timeZone: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const input = schema.parse(body);
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
      return NextResponse.json({ error: "Email already exists" }, { status: 409 });
    }

    let ianaZone = "UTC";
    if (input.timeZone) {
      try {
        ianaZone = validateIanaTimeZone(input.timeZone);
      } catch {
        // fall back to UTC if the submitted zone is invalid
      }
    }

    const passwordHash = await bcrypt.hash(input.password, 10);
    await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: input.email,
          passwordHash,
          name: input.name,
        },
      });
      await tx.profileCalendar.create({
        data: { ownerId: user.id, ianaZone },
      });
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }
}
