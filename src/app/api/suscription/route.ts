import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const sub = await req.json();

    console.log("📩 BODY:", JSON.stringify(sub, null, 2));

    const resultado = await prisma.pushSubscription.upsert({
      where: {
        endpoint: sub.endpoint,
      },
      update: {
        p256dh: sub.keys.p256dh,
        auth: sub.keys.auth,
      },
      create: {
        endpoint: sub.endpoint,
        p256dh: sub.keys.p256dh,
        auth: sub.keys.auth,
      },
    });

    console.log("✅ Resultado:", resultado);

    const todas = await prisma.pushSubscription.findMany();

    console.log("📊 Total en BD:", todas.length);

    return NextResponse.json({
      ok: true,
      total: todas.length,
      resultado,
    });
  } catch (e) {
    console.error("❌ ERROR:", e);

    return NextResponse.json(
      {
        ok: false,
        error: String(e),
      },
      {
        status: 500,
      }
    );
  }
}