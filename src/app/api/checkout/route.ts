import { NextResponse } from "next/server"
import Stripe from "stripe"

const stripeSecretKey = process.env.STRIPE_SECRET_KEY
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL

const stripe = stripeSecretKey
  ? new Stripe(stripeSecretKey)
  : null

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null)
    const userId = body?.userId as string | undefined
    const priceId = body?.priceId as string | undefined
    const tierKey = body?.tierKey as "starter" | "popular" | "pro" | undefined

    const PRICE_ID_BY_TIER = {
      starter: process.env.STRIPE_PRICE_ID_STARTER,
      popular: process.env.STRIPE_PRICE_ID_POPULAR,
      pro: process.env.STRIPE_PRICE_ID_PRO,
    } as const
    
    const CREDITS_BY_TIER = {
      starter: Number(process.env.STRIPE_PRICE_CREDITS_STARTER),
      popular: Number(process.env.STRIPE_PRICE_CREDITS_POPULAR),
      pro: Number(process.env.STRIPE_PRICE_CREDITS_PRO),
    } as const

    const stripePriceId = priceId ?? (tierKey ? PRICE_ID_BY_TIER[tierKey] : undefined)
    const credits =
      tierKey && Number.isFinite(CREDITS_BY_TIER[tierKey]) && CREDITS_BY_TIER[tierKey] > 0
        ? CREDITS_BY_TIER[tierKey]
        : undefined

    console.log("priceId:", stripePriceId)

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 })
    }

    if (!stripePriceId) {
      return NextResponse.json({ error: "Missing priceId" }, { status: 400 })
    }
    if (!credits) {
      return NextResponse.json({ error: "Missing credits config" }, { status: 500 })
    }

    if (!stripe) {
      return NextResponse.json(
        { error: "Server missing STRIPE_SECRET_KEY" },
        { status: 500 }
      )
    }

    if (!siteUrl) {
      return NextResponse.json(
        { error: "Server missing NEXT_PUBLIC_SITE_URL" },
        { status: 500 }
      )
    }

    //It creates a dynamic URL for the user to land on after a successful payment.
    const successUrl = new URL(siteUrl)
    successUrl.searchParams.set("success", "true")
    successUrl.searchParams.set("credits", String(credits))

    //the backend logic for initiating a Stripe Checkout Session.
    //This is the core API call to Stripe. 
    // You are sending a "request for payment" with these rules:
    const session = await stripe.checkout.sessions.create({
      //Restricts the user to credit/debit cards only.
      payment_method_types: ["card"],

      //Tells Stripe this is a one-time purchase
      mode: "payment",

      //This is the "shopping cart." You provide the stripePriceId
      line_items: [
        {
          price: stripePriceId,
          quantity: 1,
        },
      ],

      //Where to send the user after they finish
      success_url: successUrl.toString(),

      //if they click the "back" button on the Stripe page
      cancel_url: `${siteUrl}/?canceled=true`, //optional | `${siteUrl}`
      
      //Metadata isn't shown to the customer, but it "travels" with the transaction
      //When Stripe eventually finishes the payment, it sends a Webhook (a notification) back to your server.
      //you include the userId in the metadata so your server knows exactly which user to give the credits to once the payment clears.

      metadata: {
        userId: userId,
        priceId: stripePriceId,
        credits: String(credits),
      },
    })

    return NextResponse.json({ url: session.url })
  } catch (err: unknown) {
    console.error("Checkout error:", err)

    const message =
      err instanceof Stripe.errors.StripeError
        ? err.message
        : err instanceof Error
          ? err.message
          : "Checkout failed"

    return NextResponse.json({ error: message }, { status: 500 })
  }
}
