"use server" // This makes the file 100% server-side

import OpenAI from "openai"
import { createClient } from "@supabase/supabase-js"

type GenerateTweetsResult =
  | { ok: true; text: string }
  | { ok: false; error: string }

function getServerClients() {
  const openaiApiKey = process.env.OPENAI_API_KEY
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!openaiApiKey) {
    throw new Error("Missing OPENAI_API_KEY on server")
  }
  if (!openaiApiKey.startsWith("sk-")) {
    throw new Error("Invalid OPENAI_API_KEY format")
  }
  if (!supabaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL on server")
  }
  if (!supabaseServiceRoleKey) {
    throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY on server")
  }

  const openai = new OpenAI({ apiKey: openaiApiKey })
  const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  return { openai, supabase }
}

export async function generateTweetsAction(userId: string, input: string, content: string) {
  try {
    const { openai, supabase } = getServerClients()

    const cleanedInput = input.trim()
    if (!cleanedInput) {
      return { ok: false, error: "Please enter a topic" } satisfies GenerateTweetsResult
    }

    // 1. Verify credits on the server first
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("credits")
      .eq("id", userId)
      .single()

    if (profileError) {
      console.error("generateTweetsAction profileError:", profileError)
      return { ok: false, error: "Failed to load profile" } satisfies GenerateTweetsResult
    }
    if (!profile || profile.credits <= 0) {
      return { ok: false, error: "No credits" } satisfies GenerateTweetsResult
    }

    // 2. Call OpenAI
    const languageControlPrompt = `
      Output language rule:
      - Detect the main language of the user's input.
      - Return all tweets in that same language.
      - Support any user language when possible (for example: English, Chinese, Spanish, Arabic, Japanese, Malay).
      - Do not translate to English unless the user input is English.
      - Keep the tweets natural for native speakers of that language.
    `

    const res = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: `${content}\n\n${languageControlPrompt}` },
        {
          role: "user",
          content: `Create 3 concise, high-quality tweets based on this prompt:\n${cleanedInput}\n\nRules:\n- Return exactly 3 tweet options.\n- Each tweet must be under 280 characters.\n- Keep tone natural and share-ready for X.\n- No numbering.\n- Do not include surrounding quotation marks.`,
        },
      ],
    })

    // 3. Deduct credit in DB
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ credits: profile.credits - 1 })
      .eq("id", userId)

    if (updateError) {
      console.error("generateTweetsAction updateError:", updateError)
      return { ok: false, error: "Failed to deduct credit" } satisfies GenerateTweetsResult
    }

    return {
      ok: true,
      text: res.choices[0].message.content ?? "",
    } satisfies GenerateTweetsResult
  } catch (error) {
    console.error("generateTweetsAction failed:", error)
    const message = error instanceof Error ? error.message : "Server configuration error"
    const safeMessage =
      message.startsWith("Missing ") || message.startsWith("Invalid ")
        ? message
        : "Server configuration error"

    return { ok: false, error: safeMessage } satisfies GenerateTweetsResult
  }
}
