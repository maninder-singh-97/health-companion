import { NextResponse } from "next/server";
import { verifyRequestToken } from "@/app/lib/firebase-admin";
import { checkRateLimit } from "@/app/lib/rateLimit";

export async function POST(request: Request) {
  const decodedToken = await verifyRequestToken(request);
  if (!decodedToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!checkRateLimit(decodedToken.uid, 5, 60_000)) {
    return NextResponse.json(
      { error: "Too many requests — please wait a minute and try again." },
      { status: 429 }
    );
  }

  try {
    const { structuredData } = await request.json();

    if (!structuredData?.patientInfo || !structuredData?.symptomsTimeline || !structuredData?.dateRange) {
      return NextResponse.json({ error: "Missing structuredData" }, { status: 400 });
    }

    const summary = Object.entries(structuredData.symptomsTimeline)
      .map(([symptom, data]: [string, any]) => {
        const where = data.bodyRegions?.length ? data.bodyRegions.join(", ") : "unspecified area";
        const notes = data.notes?.length ? data.notes.join("; ") : "";
        return `- ${symptom} issue, ${where}: ${data.totalDays} days logged (first: ${data.firstSeen}, last: ${data.lastSeen}), trend: ${data.trend}, status: ${data.currentStatus}${notes ? `, notes: ${notes}` : ""}`;
      })
      .join("\n");

    const prompt = `You are summarizing a personal wellness journal — like summarizing notes, not practicing medicine. Turn the logged entries below into one coherent, easy-to-read summary the person could glance at themselves or hand to a doctor.

Instructions
- Write in a clear, friendly, plain-language tone — approachable, not clinical, but not sloppy either.
- Do not list the entries one by one — combine related symptoms into a meaningful overall summary, grouped by body area where natural.
- Do NOT describe a symptom as "new," "recent," "chronic," or "long-standing" based on how many days it has been logged in this app — tracking duration is not the same as how long the condition has actually existed. Only make a duration/chronicity claim if the notes for that entry explicitly say so (e.g. a note says "for a long time" or "since last week"). Otherwise state only what is known: that it was logged, on which body area, and how it presented.
- If a symptom's trend is "insufficient data," say plainly that there isn't enough logged history yet to tell whether it's improving, worsening, or stable — do not describe it as "stable" in that case, since that implies a trend was actually observed.
- This is data summarization, not medical analysis: do not diagnose, do not speculate about causes or conditions, and do not recommend treatments, medications, supplements, or lifestyle changes.
- Mention medications only if they were already prescribed and are part of the journal entries below.
- Keep it concise (150-200 words).
- Plain text only — no markdown (no **, *, #, -, or other formatting symbols).

Person: ${structuredData.patientInfo.name}, Age ${structuredData.patientInfo.age}
Tracking period: ${structuredData.dateRange.startDate} to ${structuredData.dateRange.endDate}

Journal entries (deterministically aggregated from logged data — use ONLY this, do not invent anything not present here):
${summary}

Write a summary that: lists what was tracked and where on the body, describes any patterns you can actually see in the data (or says there isn't enough data yet), and stays grounded only in what's above.`;

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 700,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json({ error: errText }, { status: response.status });
    }

    const data = await response.json();
    const text = data.choices[0].message.content;

    return NextResponse.json({ text });
  } catch (error) {
    console.error("Report API error:", error);
    return NextResponse.json(
      { error: "Failed to generate report" },
      { status: 500 }
    );
  }
}