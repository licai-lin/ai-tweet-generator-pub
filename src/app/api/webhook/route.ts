import { NextResponse } from "next/server"
import Stripe from "stripe"
import { headers } from "next/headers"
import { createClient } from "@supabase/supabase-js"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string)

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const PRICE_TO_CREDITS: Record<string, number> = {
  [process.env.STRIPE_PRICE_ID_STARTER ?? ""]: Number(process.env.STRIPE_PRICE_CREDITS_STARTER),
  [process.env.STRIPE_PRICE_ID_POPULAR ?? ""]: Number(process.env.STRIPE_PRICE_CREDITS_POPULAR),
  [process.env.STRIPE_PRICE_ID_PRO ?? ""]: Number(process.env.STRIPE_PRICE_CREDITS_PRO),
}

export async function POST(req: Request) {
  const body = await req.text()

  const headersList = await headers()
  const sig = headersList.get("stripe-signature")

  if (!sig) {
    return NextResponse.json({ error: "Missing stripe-signature" }, { status: 400 })
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err) {
    console.error("Webhook signature failed:", err)
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session

    const userId = session.metadata?.userId
    const priceId = session.metadata?.priceId

    console.log("🔥 userId:", userId)

    if (!userId) {
      console.error("❌ Missing userId in metadata")
      return NextResponse.json({ received: true })
    }

    if (!priceId) {
      console.error("❌ Missing priceId in metadata")
      return NextResponse.json({ received: true })
    }

    const credits = PRICE_TO_CREDITS[priceId]
    if (!Number.isFinite(credits) || credits <= 0) {
      console.error("Unknown priceId:", priceId)
      return NextResponse.json({ error: "Invalid Price ID" }, { status: 400 })
    }

    const { error } = await supabase.rpc("increment_credits", {
      user_id: userId,
      amount: credits,
    })

    if (error) {
      console.error("❌ Supabase error:", error)
    } else {
      console.log("✅ Credits added")
    }
  }

  return NextResponse.json({ received: true })
}
