import { collection, query, where, orderBy, getDocs } from "firebase/firestore";
import { db } from "../components/firebase-config";

// ============= STEP 1: DETERMINISTIC AGGREGATION ENGINE =============

export const aggregateSymptoms = (entries: any[]) => {
  const symptomMap: Record<string, any> = {};

  // Group entries by symptom
  entries.forEach((entry) => {
    entry.symptoms.forEach((symptom: string) => {
      if (!symptomMap[symptom]) {
        symptomMap[symptom] = {
          entries: [],
          triggers: new Set(),
          medications: new Set(),
          statuses: new Set(),
        };
      }
      symptomMap[symptom].entries.push(entry);
      entry.triggers?.forEach((t: string) => symptomMap[symptom].triggers.add(t));
      entry.medications?.forEach((m: string) => symptomMap[symptom].medications.add(m));
      symptomMap[symptom].statuses.add(entry.status);
    });
  });

  // Calculate episodes and statistics for each symptom
  const aggregated: Record<string, any> = {};

  Object.entries(symptomMap).forEach(([symptom, data]: [string, any]) => {
    const sortedEntries = data.entries.sort((a: any, b: any) =>
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    // Detect episodes (consecutive days)
    const episodes = detectEpisodes(sortedEntries);

    // Calculate statistics
    const severities = sortedEntries.map((e: any) => e.severity || 5);
    const avgSeverity = (severities.reduce((a: number, b: number) => a + b, 0) / severities.length).toFixed(1);
    const maxSeverity = Math.max(...severities);
    const minSeverity = Math.min(...severities);

    // Determine trend
    const trend = determineTrend(sortedEntries);

    // Find associated symptoms
    const associatedSymptoms = findAssociatedSymptoms(symptom, sortedEntries, symptomMap);

    aggregated[symptom] = {
      episodes,
      totalDays: sortedEntries.length,
      totalEpisodes: episodes.length,
      firstSeen: sortedEntries[0].date,
      lastSeen: sortedEntries[sortedEntries.length - 1].date,
      averageSeverity: parseFloat(avgSeverity),
      maxSeverity,
      minSeverity,
      trend, // "improving", "worsening", "stable", "intermittent"
      bodyRegions: Array.from(new Set(sortedEntries.map((e: any) => e.bodyRegion).filter(Boolean))),
      commonTriggers: Array.from(data.triggers),
      medications: Array.from(data.medications),
      currentStatus: sortedEntries[sortedEntries.length - 1].status,
      associatedSymptoms,
      notes: sortedEntries.map((e: any) => e.notes).filter(Boolean),
    };
  });

  return aggregated;
};

// Detect consecutive day episodes
export const detectEpisodes = (entries: any[]) => {
  if (entries.length === 0) return [];

  const episodes = [];
  let currentEpisode = {
    start: entries[0].date,
    end: entries[0].date,
    severities: [entries[0].severity || 5],
  };

  for (let i = 1; i < entries.length; i++) {
    const currentDate = new Date(entries[i].date);
    const lastDate = new Date(currentEpisode.end);
    const diffDays = Math.floor((currentDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays <= 1) {
      // Consecutive or same day
      currentEpisode.end = entries[i].date;
      currentEpisode.severities.push(entries[i].severity || 5);
    } else {
      // New episode
      episodes.push({
        start: currentEpisode.start,
        end: currentEpisode.end,
        durationDays: calculateDaysDiff(currentEpisode.start, currentEpisode.end),
        averageSeverity: (
          currentEpisode.severities.reduce((a, b) => a + b, 0) / currentEpisode.severities.length
        ).toFixed(1),
        maxSeverity: Math.max(...currentEpisode.severities),
      });

      currentEpisode = {
        start: entries[i].date,
        end: entries[i].date,
        severities: [entries[i].severity || 5],
      };
    }
  }

  // Add final episode
  episodes.push({
    start: currentEpisode.start,
    end: currentEpisode.end,
    durationDays: calculateDaysDiff(currentEpisode.start, currentEpisode.end),
    averageSeverity: (
      currentEpisode.severities.reduce((a, b) => a + b, 0) / currentEpisode.severities.length
    ).toFixed(1),
    maxSeverity: Math.max(...currentEpisode.severities),
  });

  return episodes;
};

// Helper: Calculate days difference
export const calculateDaysDiff = (start: string, end: string) => {
  const startDate = new Date(start);
  const endDate = new Date(end);
  return Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
};

// Determine trend based on severity progression
export const determineTrend = (entries: any[]) => {
  // Fewer than 2 entries means there's no actual trend to observe yet —
  // calling that "stable" would overstate what the data shows.
  if (entries.length < 2) return "insufficient data";

  const firstHalf = entries.slice(0, Math.ceil(entries.length / 2));
  const secondHalf = entries.slice(Math.ceil(entries.length / 2));

  const firstAvg =
    firstHalf.reduce((sum, e) => sum + (e.severity || 5), 0) / firstHalf.length;
  const secondAvg =
    secondHalf.reduce((sum, e) => sum + (e.severity || 5), 0) / secondHalf.length;

  const diff = secondAvg - firstAvg;

  if (Math.abs(diff) < 1) return "stable";
  if (diff > 1) return "worsening";
  if (diff < -1) return "improving";
  return "intermittent";
};

// Find symptoms that occurred on same days
export const findAssociatedSymptoms = (
  mainSymptom: string,
  entries: any[],
  symptomMap: Record<string, any>
) => {
  const mainDates = new Set(entries.map((e: any) => e.date));
  const associated: Record<string, number> = {};

  Object.entries(symptomMap).forEach(([symptom, data]: [string, any]) => {
    if (symptom === mainSymptom) return;

    const coOccurrences = data.entries.filter((e: any) => mainDates.has(e.date)).length;
    if (coOccurrences > 0) {
      associated[symptom] = coOccurrences;
    }
  });

  return Object.entries(associated)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([symptom]) => symptom);
};

// ============= STEP 2: STRUCTURED REPORT JSON =============

export const generateStructuredReport = async (
  dateRange: { startDate: string; endDate: string },
  userId: string,
  patientInfo: { name: string; age: string; gender: string }
) => {
  try {
    const q = query(
      collection(db, "healthEntries"),
      where("userId", "==", userId),
      where("date", ">=", dateRange.startDate),
      where("date", "<=", dateRange.endDate),
      orderBy("date", "asc")
    );

    const snapshot = await getDocs(q);
    const entries = snapshot.docs.map((d) => d.data());

    if (entries.length === 0) {
      throw new Error("No entries found in this date range");
    }

    const aggregated = aggregateSymptoms(entries);

    return {
      patientInfo: {
        ...patientInfo,
        reportDate: new Date().toISOString().split('T')[0],
      },
      dateRange,
      totalEntries: entries.length,
      symptomsTimeline: aggregated,
      rawEntries: entries, // For PDF generation
    };
  } catch (error) {
    console.error("Report generation error:", error);
    throw error;
  }
};

// ============= STEP 3: LLM FORMATTING (via server-side route) =============

export const generateConsultationReports = async (idToken: string, structuredData: any) => {
  try {
    const response = await fetch("/api/generate-report", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ structuredData }),
    });

    if (!response.ok) {
      const errBody = await response.text();
      throw new Error(`Report API error (${response.status}): ${errBody}`);
    }

    const data = await response.json();
    return data.text;
  } catch (error) {
    console.error("LLM error:", error);
    throw error;
  }
};

// ============= STEP 4: PDF GENERATION =============

// jsPDF's doc.text() has no markdown renderer — it just prints raw
// characters. The LLM is told not to use markdown, but strip it here too
// as a safety net in case it slips through anyway.
const stripMarkdown = (text: string) =>
  text
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^[-*]\s+/gm, "")
    .replace(/`(.*?)`/g, "$1");

export const generatePDF = async (structuredData: any, reportText: string) => {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF();
  let yPos = 20;

  doc.setFontSize(20);
  doc.text("WELLNESS SUMMARY", 20, yPos);
  doc.setFontSize(9);
  doc.setTextColor(150);
  doc.text("AI-Powered Health Data Summary", 20, yPos + 8);
  yPos += 16;

  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Name: ${structuredData.patientInfo.name}`, 20, yPos);
  yPos += 5;
  doc.text(`Age: ${structuredData.patientInfo.age}`, 20, yPos);
  yPos += 5;
  doc.text(
    `Period: ${structuredData.dateRange.startDate} to ${structuredData.dateRange.endDate}`,
    20,
    yPos
  );
  yPos += 10;

  // Quick Summary — deterministic, one line per symptom, for a fast read
  doc.setTextColor(0);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("QUICK SUMMARY", 20, yPos);
  yPos += 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  Object.entries(structuredData.symptomsTimeline).forEach(([symptom, data]: [string, any]) => {
    if (yPos > 270) {
      doc.addPage();
      yPos = 20;
    }
    const where = data.bodyRegions?.length ? ` (${data.bodyRegions.join(", ")})` : "";
    doc.text(
      `• ${symptom}${where}: ${data.totalDays} days logged, avg severity ${data.averageSeverity}/10, ${data.trend}, currently ${data.currentStatus}`,
      20,
      yPos
    );
    yPos += 5;
  });
  yPos += 8;

  if (yPos > 250) {
    doc.addPage();
    yPos = 20;
  }

  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("DETAILS", 20, yPos);
  yPos += 6;

  doc.setFont("helvetica", "normal");
  doc.setTextColor(0);
  doc.setFontSize(11);
  const lines = doc.splitTextToSize(stripMarkdown(reportText), 170);
  doc.text(lines, 20, yPos);

  doc.setFontSize(8);
  doc.setTextColor(150);
  doc.text(
    "This is a personal health summary, not medical advice.",
    20,
    doc.internal.pageSize.height - 10
  );

  doc.save(
    `Health_Summary_${structuredData.patientInfo.name}_${new Date()
      .toISOString()
      .split("T")[0]}.pdf`
  );
};
