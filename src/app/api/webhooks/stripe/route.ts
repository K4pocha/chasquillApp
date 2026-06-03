import { NextRequest, NextResponse } from "next/server";
import { constructWebhookEvent } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import type Stripe from "stripe";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature." }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = await constructWebhookEvent(body, signature);
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const quoteId = session.metadata?.quoteId;

    if (quoteId) {
      const quote = await prisma.quote.update({
        where: { id: quoteId },
        data: {
          status: "PAID",
          stripeSessionId: session.id,
          stripePaymentIntent:
            typeof session.payment_intent === "string"
              ? session.payment_intent
              : null,
        },
        select: { clientId: true, professionalId: true, id: true },
      });

      await Promise.all([
        prisma.notification.create({
          data: {
            userId: quote.professionalId,
            title: "Pago recibido 💰",
            body: "Un cliente completó el pago por tu servicio.",
            link: `/dashboard/profesional/solicitudes/${quote.id}`,
          },
        }),
        prisma.notification.create({
          data: {
            userId: quote.clientId,
            title: "Pago confirmado ✅",
            body: "Tu pago fue procesado. El profesional comenzará pronto.",
            link: `/dashboard/cliente/solicitudes/${quote.id}`,
          },
        }),
      ]);
    }
  }

  return NextResponse.json({ received: true });
}

export const config = { api: { bodyParser: false } };
