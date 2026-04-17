"use client"

import { Suspense, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";
import { useSearchParams } from "next/navigation";
import { generateTweetsAction } from "./actions";

type Tweet = string

type Tier = {
  key: "starter" | "popular" | "pro"
  name: string
  credits: number
  price: string
}

const promptVariants = [
  {
    content: `
      You are an expert social copywriter crafting high-performing X posts.

      Rules:
      - Write concise, scroll-stopping tweets
      - Keep each tweet under 280 characters
      - Make every line clear, natural, and shareable
      - Avoid clichés and generic filler
      - No numbering
    `,
  },
  {
    content: `
      You are a thought-leadership writer creating reflective tweets.

      Rules:
      - Deliver one clear idea per tweet
      - Keep each tweet under 280 characters
      - Make them insightful but easy to read
      - No numbering
    `,
  },
  {
    content: `
      You are a storytelling creator writing emotionally resonant tweets.

      Rules:
      - Keep each tweet under 280 characters
      - Use vivid but clear language
      - Prioritize social-share readability
      - No numbering
    `,
  },
  {
    content: `
      You are a motivational writer creating punchy tweets for audience growth.

      Rules:
      - Keep each tweet under 280 characters
      - Use confident, energizing wording
      - Include clear emotional momentum
      - No numbering
    `,
  },
  {
    content: `
      You are an empathetic brand voice writing supportive tweets.

      Rules:
      - Keep each tweet under 280 characters
      - Be warm, human, and easy to understand
      - Keep language naturally conversational
      - No numbering
    `,
  },
]

const faqItems = [
  {
    question: "What is AI Tweet Generator?",
    answer:
      "It is a web app that turns your idea, angle, or context into short, ready-to-post tweets using AI. You can copy and share instantly.",
  },
  {
    question: "Can I use generated tweets for social media content?",
    answer:
      "Yes. You can generate tweet drafts for X posting, content testing, audience engagement, and cross-platform repurposing.",
  },
  {
    question: "How does pricing work?",
    answer:
      "The product uses credits. One generation costs one credit, and you can buy a pack that matches your posting volume.",
  },
  {
    question: "Do I need writing experience?",
    answer:
      "No writing experience is required. Enter your topic and context, then the app creates concise tweet options for you.",
  },
  {
    question: "Will tweets follow my language?",
    answer:
      "Yes. The generator follows your input language. For example, Spanish input returns Spanish tweets, Arabic input returns Arabic tweets, and Japanese input returns Japanese tweets.",
  },
]

const usageFaqItems = [
  {
    question: "What should I type to get better tweets?",
    answer:
      "Use a short structure like: topic + audience + goal. Example: founder lessons, indie hackers, launch week. Clear input gives better tweet quality.",
  },
  {
    question: "Does it only support English and Chinese?",
    answer:
      "No. It is not limited to English and Chinese. You can write in many languages, and the output will follow your input language.",
  },
  {
    question: "How many tweets do I get each time?",
    answer:
      "Each generation gives you 3 tweet options, so you can choose the one that best matches your tone and audience.",
  },
  {
    question: "Can I use this for captions and videos?",
    answer:
      "Yes. Many users adapt generated tweets for captions, short videos, newsletters, and personal posts.",
  },
  {
    question: "What if I do not like the first result?",
    answer:
      "Try changing one detail in your input, such as mood or context, then generate again. Small input changes often create much better results.",
  },
]

const faqStructuredData = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [...faqItems, ...usageFaqItems].map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
}

function CheckoutSuccessNotice() {
  const searchParams = useSearchParams()
  const success = searchParams.get("success")
  const parsedCredits = Number(searchParams.get("credits"))
  const addedCredits =
    Number.isFinite(parsedCredits) && parsedCredits > 0 ? parsedCredits : null
  const [showSuccess, setShowSuccess] = useState(Boolean(success))

  useEffect(() => {
    if (!success) return

    const timeoutId = window.setTimeout(() => {
      setShowSuccess(false)
      window.history.replaceState({}, "", "/")
    }, 8000)

    return () => window.clearTimeout(timeoutId)
  }, [success])

  if (!showSuccess) return null

  return (
    <div className="mb-4 bg-green-600 text-white px-4 py-2 rounded text-sm shadow">
      Payment successful! {addedCredits ? `+${addedCredits} credits` : ""} 🎉
      <div className="text-xs opacity-90">Ready to generate your next tweet!</div>
    </div>
  )
}

function handleCopy(text: string) {
  navigator.clipboard.writeText(text)
  alert("Copied! 📋")
}

async function handleShare(text: string) {
  // if (navigator.share) {
  //   navigator.share({
  //     text: `${text}\n\n— Generated by AI Tweet Generator`,
  //   })
  // } else {
  //   navigator.clipboard.writeText(text)
  //   alert("Copied for sharing! 📋")
  // }
  try {
    if (navigator.share) {
      await navigator.share({
        text: `${text}\n\n— Generated by AI Tweet Generator`,
      })
    } else {
      await navigator.clipboard.writeText(text)
      alert("Copied for sharing! 📋")
    }
  } catch (err: unknown) {
    // ✅ Ignore user cancel
    if (err instanceof Error && err.name === "AbortError") {
      return
    }

    console.error("Share failed:", err)
    alert("Failed to share")
  }
}

export default function Home() {
  const [user, setUser] = useState<User | null>(null)
  const [email, setEmail] = useState("")
  const [credits, setCredits] = useState<number | null>(null)
  const [input, setInput] = useState("")
  const [tweets, setTweets] = useState<Tweet[]>([])
  const [loading, setLoading] = useState(false)
  const [showPricing, setShowPricing] = useState(false)
  const canGenerate = input.trim().length > 0 && !loading

  const tiers: Tier[] = [
    {
      key: "starter",
      name: "Starter",
      credits: Number(process.env.NEXT_PUBLIC_STRIPE_PRICE_CREDITS_STARTER) || 100,
      price: "$2",
    },
    {
      key: "popular",
      name: "Popular",
      credits: Number(process.env.NEXT_PUBLIC_STRIPE_PRICE_CREDITS_POPULAR) || 300,
      price: "$5",
    },
    {
      key: "pro",
      name: "Pro",
      credits: Number(process.env.NEXT_PUBLIC_STRIPE_PRICE_CREDITS_PRO) || 1000,
      price: "$10",
    },
  ]



  async function handleCheckoutTier(tierKey: Tier["key"]) {
    if (!user) return alert("Login first!")

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user.id,
          tierKey,
        }),
      })

      const data = await res.json().catch(() => null)

      if (!res.ok) {
        alert(data?.error || "Checkout failed")
        return
      }

      if (data?.url) {
        window.location.href = data.url
        return
      }

      alert("Checkout session URL missing")
    } catch (err) {
      console.error(err)
      alert("Network error")
    }
  }

  const handleUser = async (user: User | null) => {
    if (!user) {
      setUser(null)
      setCredits(null)
      return
    }

    setUser(user)

    const { data, error } = await supabase
      .from("profiles")
      .select("credits")
      .eq("id", user.id)
      .maybeSingle()

    if (error) {
      console.error("Failed to load profile:", error)
      alert("Failed to load account profile")
      setCredits(null)
      return
    }

    if (!data) {
      const { error: insertError } = await supabase
        .from("profiles")
        .insert({ id: user.id })

      if (insertError) {
        console.error("Failed to create profile:", insertError)
        alert("Failed to initialize new account")
        setCredits(null)
        return
      }

      const { data: newData, error: refetchError } = await supabase
        .from("profiles")
        .select("credits")
        .eq("id", user.id)
        .maybeSingle()

      if (refetchError) {
        console.error("Failed to load newly created profile:", refetchError)
        setCredits(0)
        return
      }

      setCredits(newData?.credits ?? 0)
      return
    }

    setCredits(data.credits)
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      handleUser(data.session?.user ?? null)
    })

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        handleUser(session?.user ?? null)
      }
    )

    return () => listener.subscription.unsubscribe()
  }, [])

  async function login() {
    await supabase.auth.signInWithOtp({ email })
    alert("Check your email 📩")
  }

  async function loginWithGoogle() {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    })
  }

  async function logout() {
    await supabase.auth.signOut()
  }

  async function generateTweets() {
    if (!user) return alert("Login first")
    if (!credits || credits <= 0) return alert("No credits left")

    setLoading(true)

    try {
      const randomIndex = Math.floor(Math.random() * promptVariants.length)
      const content = promptVariants[randomIndex].content
      const result = await generateTweetsAction(user.id, input, content)

      if (!result.ok) {
        alert(result.error)
        return
      }

      const text = result.text || ""
      const list = text.split("\n").filter((tweet) => tweet.trim())

      setTweets(list)
    } catch (err) {
      console.error(err)
      alert("Something went wrong")
      return
    } finally {
      setLoading(false)
    }

    setCredits((currentCredits) =>
      typeof currentCredits === "number" && currentCredits > 0
        ? currentCredits - 1
        : currentCredits
    )
  }

  return (
    <main className="min-h-screen bg-[var(--background)] p-6">
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData) }}
      />
      <div className="mx-auto w-full max-w-5xl space-y-10">
        <section className="mx-auto w-full max-w-xl rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-zinc-900">
          <Suspense fallback={null}>
            <CheckoutSuccessNotice />
          </Suspense>

          <h1 className="text-2xl font-bold text-[var(--foreground)]">
            AI Tweet Generator
          </h1>

          <p className="text-sm text-gray-400 mb-6">
            Turn your ideas into high-quality tweets instantly.
          </p>

          {!user ? (
            <div className="space-y-4">
              <button
                onClick={loginWithGoogle}
                className="w-full bg-black text-white py-2 rounded"
              >
                Continue with Google
              </button>

              <div className="text-center text-sm text-gray-500">or</div>

              <input
                className="w-full border p-2 rounded"
                placeholder="Enter email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <button
                onClick={login}
                className="w-full bg-blue-600 text-white py-2 rounded"
              >
                Login with Email
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="text-sm text-gray-500">{user.email}</div>

              <div>
                <div className="text-lg font-semibold">
                  Credits: {credits ?? "..."}
                </div>
                <div className="text-xs text-gray-400">
                  1 credit = 1 tweet generation
                </div>
              </div>

              <button
                onClick={() => setShowPricing(true)}
                className="bg-green-600 text-white px-3 py-1 rounded text-sm"
              >
                Buy Credits
              </button>

              {showPricing && (
                <div className="mt-4">
                  <div className="flex justify-between mb-3">
                    <div className="font-semibold">Choose a plan</div>
                    <button
                      onClick={() => setShowPricing(false)}
                      className="text-red-500 text-sm"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {tiers.map((tier) => {
                      const isPopular = tier.key === "popular"

                      return (
                        <div
                          key={tier.key}
                          className={`rounded-xl border p-5 flex flex-col justify-between h-full transition
  ${isPopular
                              ? "border-green-500 shadow-lg scale-105 bg-green-50 dark:bg-green-900/20"
                              : "border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800"
                          }`}
                        >
                          {/* Top content */}
                          <div className="flex flex-col items-center text-center">

                            {/* MOST POPULAR badge */}
                            {isPopular && (
                              <div className="text-xs text-white bg-green-600 px-2 py-1 rounded mb-3">
                                MOST POPULAR
                              </div>
                            )}

                            {/* Title */}
                            <div className="font-semibold text-lg text-[var(--foreground)]">
                              {tier.name}
                            </div>

                            {/* Price */}
                            <div className="text-2xl font-bold mt-2 text-[var(--foreground)]">
                              {tier.price}
                            </div>

                            {/* Credits */}
                            <div className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                              {tier.credits} credits
                            </div>

                            {/* Value per credit */}
                            <div className="text-xs text-gray-400 mt-1">
                              ${(Number(tier.price.replace("$", "")) / tier.credits).toFixed(3)} / credit
                            </div>

                            {/* Labels */}
                            <div className="mt-3 flex flex-col gap-2 items-center">
                              {tier.key === "popular" && (
                                <div className="text-xs bg-green-500/10 text-green-400 px-2 py-1 rounded">
                                  Most chosen
                                </div>
                              )}

                              {tier.key === "pro" && (
                                <div className="text-xs bg-orange-500/10 text-orange-400 px-2 py-1 rounded">
                                  Best deal
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Button */}
                          <button
                            onClick={() => handleCheckoutTier(tier.key)}
                            className={`mt-6 py-2 rounded text-sm font-medium transition w-full
      ${isPopular
                                ? "bg-green-600 text-white hover:opacity-90"
                                : "bg-black text-white hover:opacity-90"
                            }`}
                          >
                            Buy
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium text-[var(--foreground)]">
                  Your prompt
                </label>
                <input
                  className="w-full border p-3 rounded"
                  placeholder="topic + mood + context (e.g. confidence, grateful, starting fresh)"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                <p className="text-xs text-gray-500">
                  Supports most languages. Output follows your input language.
                </p>
              </div>

              <button
                onClick={generateTweets}
                disabled={!canGenerate}
                className="w-full bg-black text-white py-3 rounded disabled:opacity-60"
              >
                {loading ? "Generating..." : "Generate 3 Tweets"}
              </button>

              {tweets.map((tweet, i) => (
                <div
                  key={i}
                  className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-zinc-800 space-y-3"
                >
                  <div className="text-[var(--foreground)] leading-relaxed">
                    {tweet}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleCopy(tweet)}
                      className="text-xs px-3 py-1 rounded bg-gray-200 dark:bg-zinc-700 hover:opacity-80"
                    >
                      Copy
                    </button>

                    <button
                      onClick={() => handleShare(tweet)}
                      className="text-xs px-3 py-1 rounded bg-blue-600 text-white hover:opacity-90"
                    >
                      Share
                    </button>
                  </div>
                </div>
              ))}

              <button onClick={logout} className="text-red-500 text-sm">
                Logout
              </button>
            </div>
          )}
        </section>

        <section className="mx-auto w-full max-w-4xl rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-zinc-900">
          <h2 className="text-xl font-semibold text-[var(--foreground)]">
            Build tweets for content, branding, and audience growth
          </h2>
          <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300">
            AI Tweet Generator helps creators, coaches, and marketers produce short, high-impact tweets
            optimized for social posting and daily engagement. Use it to test multiple creative angles
            quickly, keep posting consistency high, and maintain a clear brand voice across channels.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <article className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
              <h3 className="font-medium text-[var(--foreground)]">Fast content drafts</h3>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                Generate share-ready tweet options in seconds from one prompt.
              </p>
            </article>
            <article className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
              <h3 className="font-medium text-[var(--foreground)]">Audience-focused messaging</h3>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                Create clear, concise, and engaging tweet drafts your audience can connect with.
              </p>
            </article>
            <article className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
              <h3 className="font-medium text-[var(--foreground)]">Simple monetized workflow</h3>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                Credit packs keep usage predictable and scalable for regular publishing.
              </p>
            </article>
          </div>
        </section>

        <section className="mx-auto w-full max-w-4xl rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-zinc-900">
          <h2 className="text-xl font-semibold text-[var(--foreground)]">How to use AI Tweet Generator</h2>
          <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300">
            This is a quick user guide. You do not need writing skills to get good results.
          </p>
          <ol className="mt-4 grid gap-3 text-sm text-gray-600 dark:text-gray-300 sm:grid-cols-2">
            <li className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
              Write your idea in a simple format: topic + mood + context.
              Example: <span className="font-medium">self growth, hopeful, after failure</span>.
              You can write in your own language.
            </li>
            <li className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
              Click Generate to get 3 short tweet options in seconds.
            </li>
            <li className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
              Pick the line that matches your post, then copy or share it directly.
            </li>
            <li className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
              If results feel off, change one detail (mood or context) and generate again.
            </li>
          </ol>
        </section>

        <section id="faq" className="mx-auto w-full max-w-4xl rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-zinc-900">
          <h2 className="text-xl font-semibold text-[var(--foreground)]">
            FAQ: AI Tweet Generator
          </h2>
          <div className="mt-4 space-y-3">
            {faqItems.map((item) => (
              <details key={item.question} className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                <summary className="cursor-pointer font-medium text-[var(--foreground)]">
                  {item.question}
                </summary>
                <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-4xl rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-zinc-900">
          <h2 className="text-xl font-semibold text-[var(--foreground)]">
            FAQ: How to use this tool
          </h2>
          <div className="mt-4 space-y-3">
            {usageFaqItems.map((item) => (
              <details key={item.question} className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                <summary className="cursor-pointer font-medium text-[var(--foreground)]">
                  {item.question}
                </summary>
                <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-4xl rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-zinc-900">
          <h2 className="text-xl font-semibold text-[var(--foreground)]">Contact</h2>
          <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300">
            Questions, feedback, or business inquiries:
            {" "}
            <a
              href="mailto:licai.868@gmail.com"
              className="font-medium text-blue-600 underline-offset-2 hover:underline"
            >
              licai.868@gmail.com
            </a>
          </p>
        </section>
      </div>
    </main>
  )
}
