import { NextResponse } from "next/server";
import { verifyRequestToken } from "@/app/lib/firebase-admin";

export async function POST(request: Request) {
  const decodedToken = await verifyRequestToken(request);
  if (!decodedToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { structuredData } = await request.json();

    if (!structuredData?.patientInfo || !structuredData?.symptomsTimeline || !structuredData?.dateRange) {
      return NextResponse.json({ error: "Missing structuredData" }, { status: 400 });
    }

    const prompt = `You are a medical report writer. Using ONLY the following structured symptom data, generate two reports:

STRUCTURED DATA:
${JSON.stringify(structuredData.symptomsTimeline, null, 2)}

PATIENT INFO:
Name: ${structuredData.patientInfo.name}
Age: ${structuredData.patientInfo.age}
Gender: ${structuredData.patientInfo.gender}
Date Range: ${structuredData.dateRange.startDate} to ${structuredData.dateRange.endDate}

Generate:
1. PATIENT-FRIENDLY REPORT (100-150 words, simple language)
2. DOCTOR-FRIENDLY SUMMARY (150-200 words, clinical format)

NEVER diagnose or speculate. Use only facts from data.`;

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        max_tokens: 1500,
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