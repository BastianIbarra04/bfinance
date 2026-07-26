import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const sub = await req.json();

    console.log("📩 Endpoint:", sub.endpoint);

    const resultado = await prisma.pushSubscription.create({
      data: {
        endpoint: sub.endpoint,
        p256dh: sub.keys.p256dh,
        auth: sub.keys.auth,
      },
    });

    console.log("✅ Guardado:", resultado);

    return NextResponse.json(resultado);
  } catch (error) {
    console.error("❌ ERROR:", error);

    return NextResponse.json(
      {
        error: String(error),
      },
      {
        status: 500,
      }
    );
  }
}