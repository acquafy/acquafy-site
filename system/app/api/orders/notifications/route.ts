import { sendPendingNotifications } from "@/lib/orders/notifications";
import { reconcileOpenDeposits } from "@/lib/orders/payments";

export const runtime = "nodejs";

/** Vercel Cron (vercel.json at the repository root): records card deposits left open, then sends the order e-mails waiting in the outbox. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Unauthorized", { status: 401 });
  await reconcileOpenDeposits().catch(() => 0);
  try {
    return Response.json(await sendPendingNotifications(50), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return new Response("Outbox unavailable", { status: 503 });
  }
}
