"use client";

import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  deleteDoc,
  doc,
  getDoc,
  setDoc,
  orderBy,
} from "firebase/firestore";
import { auth, db } from "./firebase-config";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import {
  generateStructuredReport,
  generateConsultationReports,
  generatePDF,
} from "../lib/reportEngine";
import { BodyPart, IssueEntry } from "../lib/types";
import AuthScreen from "./AuthScreen";
import BodyMap from "./BodyMap";
import IssuePanel from "./IssuePanel";
import CalendarView from "./CalendarView";
import ReportPanel from "./ReportPanel";

export default function PainJournal() {
  // Auth state
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [authError, setAuthError] = useState("");
  // App state
  const [view, setView] = useState<"front" | "back">("front");
  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const [showIssueForm, setShowIssueForm] = useState(false);
  const [selectedIssueType, setSelectedIssueType] = useState<"skin" | "bone" | "muscle" | "other" | null>(null);
  const [issueDescription, setIssueDescription] = useState("");
  const [issues, setIssues] = useState<Record<string, IssueEntry[]>>({});
  const [showHistory, setShowHistory] = useState<string | null>(null);
  const [mainView, setMainView] = useState<"track" | "calendar">("track");
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [expandedRegions, setExpandedRegions] = useState<Record<string, boolean>>({});
  const [userProfile, setUserProfile] = useState({
    name: "",
    age: "",
    gender: "other"
  });
  const [profileSaveStatus, setProfileSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [reportDateRange, setReportDateRange] = useState({
    startDate: new Date(new Date().setDate(new Date().getDate() - 7)).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    showPicker: false,
  });
  const [generatingReport, setGeneratingReport] = useState(false);
  const [severityLevel, setSeverityLevel] = useState(5);
  const bodyParts: BodyPart[] = [
    { id: "head", name: "Head", color: "#ffc9a3", region: "Head & Neck" },
    { id: "neck", name: "Neck", color: "#ffc9a3", region: "Head & Neck" },
    { id: "chest", name: "Chest", color: "#ff6b9d", region: "Torso" },
    { id: "abdomen", name: "Abdomen", color: "#ff6b9d", region: "Torso" },
    { id: "upperBack", name: "Upper Back", color: "#ff6b9d", region: "Torso" },
    { id: "lowerBack", name: "Lower Back", color: "#ff6b9d", region: "Torso" },
    { id: "leftButtock", name: "Left Buttock", color: "#ff6b9d", region: "Torso" },
    { id: "rightButtock", name: "Right Buttock", color: "#ff6b9d", region: "Torso" },
    { id: "leftShoulder", name: "Left Shoulder", color: "#c44569", region: "Limbs" },
    { id: "leftUpperArm", name: "Left Upper Arm", color: "#c44569", region: "Limbs" },
    { id: "leftElbow", name: "Left Elbow", color: "#c44569", region: "Limbs" },
    { id: "leftForearm", name: "Left Forearm", color: "#ffc9a3", region: "Limbs" },
    { id: "leftWrist", name: "Left Wrist", color: "#ffc9a3", region: "Limbs" },
    { id: "leftHand", name: "Left Hand", color: "#ffc9a3", region: "Limbs" },
    { id: "rightShoulder", name: "Right Shoulder", color: "#c44569", region: "Limbs" },
    { id: "rightUpperArm", name: "Right Upper Arm", color: "#c44569", region: "Limbs" },
    { id: "rightElbow", name: "Right Elbow", color: "#c44569", region: "Limbs" },
    { id: "rightForearm", name: "Right Forearm", color: "#ffc9a3", region: "Limbs" },
    { id: "rightWrist", name: "Right Wrist", color: "#ffc9a3", region: "Limbs" },
    { id: "rightHand", name: "Right Hand", color: "#ffc9a3", region: "Limbs" },
    { id: "leftHip", name: "Left Hip", color: "#4361ee", region: "Legs" },
    { id: "leftThigh", name: "Left Thigh", color: "#4361ee", region: "Legs" },
    { id: "leftKnee", name: "Left Knee", color: "#4361ee", region: "Legs" },
    { id: "leftCalf", name: "Left Calf", color: "#4361ee", region: "Legs" },
    { id: "leftAnkle", name: "Left Ankle", color: "#ffc9a3", region: "Legs" },
    { id: "leftFoot", name: "Left Foot", color: "#ffc9a3", region: "Legs" },
    { id: "rightHip", name: "Right Hip", color: "#4361ee", region: "Legs" },
    { id: "rightThigh", name: "Right Thigh", color: "#4361ee", region: "Legs" },
    { id: "rightKnee", name: "Right Knee", color: "#4361ee", region: "Legs" },
    { id: "rightCalf", name: "Right Calf", color: "#4361ee", region: "Legs" },
    { id: "rightAnkle", name: "Right Ankle", color: "#ffc9a3", region: "Legs" },
    { id: "rightFoot", name: "Right Foot", color: "#ffc9a3", region: "Legs" },
  ];

  // ============= EFFECTS =============
  useEffect(() => {
    onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthenticated(!!currentUser);
      if (currentUser) {
        loadIssues(currentUser.uid);
        loadUserProfile(currentUser.uid);
      }
      setLoading(false);
    });
  }, []);

  // ============= FUNCTIONS =============
  const loadUserProfile = async (userId: string) => {
    try {
      const snap = await getDoc(doc(db, "users", userId));
      if (snap.exists()) {
        const data = snap.data();
        setUserProfile({
          name: data.name || "",
          age: data.age || "",
          gender: data.gender || "other",
        });
      }
    } catch (err) {
      console.error("Failed to load profile:", err);
    }
  };

  const saveUserProfile = async () => {
    if (!user) return;
    setProfileSaveStatus("saving");
    try {
      await setDoc(doc(db, "users", user.uid), userProfile, { merge: true });
      setProfileSaveStatus("saved");
      setTimeout(() => setProfileSaveStatus("idle"), 2000);
    } catch (err) {
      console.error("Failed to save profile:", err);
      setProfileSaveStatus("idle");
    }
  };

  const loadIssues = async (userId: string) => {
    try {
      const q = query(
        collection(db, "healthEntries"),
        where("userId", "==", userId),
        orderBy("date", "desc")
      );
      const querySnapshot = await getDocs(q);

      const grouped: Record<string, IssueEntry[]> = {};
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        const bodyPart = data.bodyRegion;

        if (!grouped[bodyPart]) grouped[bodyPart] = [];
        grouped[bodyPart].push({
          type: data.symptoms[0] as any,
          description: data.notes,
          createdAt: data.date + "T12:00:00Z",
          id: doc.id,
        });
      });

      setIssues(grouped);
    } catch (err) {
      console.error("Failed to load issues:", err);
    }
  };

  const handleRegister = async () => {
    try {
      setAuthError("");
      await createUserWithEmailAndPassword(auth, email, password);
      setEmail("");
      setPassword("");
      setIsRegister(false);
    } catch (err: any) {
      setAuthError(err.message);
    }
  };

  const handleLogin = async () => {
    try {
      setAuthError("");
      await signInWithEmailAndPassword(auth, email, password);
      setEmail("");
      setPassword("");
    } catch (err: any) {
      setAuthError(err.message);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setAuthError("");
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      setAuthError(err.message);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const handleSaveIssue = async () => {
    if (!user || !selectedPart || !selectedIssueType || !issueDescription.trim()) {
      return;
    }

    try {
      // New schema optimized for reporting
      await addDoc(collection(db, "healthEntries"), {
        userId: user.uid,
        date: new Date().toISOString().split('T')[0], // YYYY-MM-DD
        bodyRegion: selectedPart,
        symptoms: [selectedIssueType], // array for future expansion
        severity: severityLevel,
        notes: issueDescription,
        triggers: [], // can be filled in future
        medications: [], // can be filled in future
        status: "new", // new, ongoing, improving, resolved
        timestamp: new Date().toISOString(),
      });

      setShowIssueForm(false);
      setSelectedIssueType(null);
      setIssueDescription("");
      setSeverityLevel(5);
      await loadIssues(user.uid);
    } catch (err) {
      console.error("Failed to save issue:", err);
    }
  };

  const handleDeleteIssue = async (bodyPart: string, entryId: string) => {
    try {
      await deleteDoc(doc(db, "healthEntries", entryId));
      await loadIssues(user.uid);
    } catch (err) {
      console.error("Failed to delete issue:", err);
    }
  };

  // ============= HELPERS =============
  const getBodyPart = (id: string) => bodyParts.find((part) => part.id === id);
  const getPartColor = (id: string) => {
    if (issues[id] && issues[id].length > 0) return "#10b981";
    if (selectedPart === id) return "#ffb703";
    if (hoveredPart === id) return "#fb5607";
    return getBodyPart(id)?.color || "#ccc";
  };

  const getIssueTypeColor = (type: string) => {
    switch (type) {
      case "skin":
        return "bg-yellow-600";
      case "bone":
        return "bg-gray-600";
      case "muscle":
        return "bg-red-600";
      case "other":
        return "bg-purple-600";
      default:
        return "bg-slate-600";
    }
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const groupedByRegion = bodyParts.reduce(
    (acc, part) => {
      if (!acc[part.region]) {
        acc[part.region] = [];
      }
      acc[part.region].push(part);
      return acc;
    },
    {} as Record<string, BodyPart[]>
  );

  const regionOrder = ["Head & Neck", "Limbs", "Torso", "Legs"];

  // ============= LOADING STATE =============
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <p className="text-white text-lg">Loading...</p>
      </div>
    );
  }

  // ============= REPORT ENGINE =============
  // Aggregation, structured-report fetch, LLM formatting, and PDF generation
  // live in app/lib/reportEngine.ts. This just orchestrates them against
  // component state.

  const generateReport = async () => {
    if (!userProfile.name || !userProfile.age) {
      alert("Please complete your profile first!");
      return;
    }
    if (!user) return;

    setGeneratingReport(true);
    try {
      const idToken = await user.getIdToken();

      // Generate structured data first
      const structuredReport = await generateStructuredReport(reportDateRange, user.uid, userProfile);

      // Get LLM formatting
      const reportText = await generateConsultationReports(idToken, structuredReport);

      // Generate PDF
      await generatePDF(structuredReport, reportText);

      alert("Report generated successfully! Check your downloads.");
    } catch (error) {
      alert(`Error: ${error}`);
    } finally {
      setGeneratingReport(false);
    }
  };

  // ============= LOGIN/REGISTER SCREEN =============
  if (!isAuthenticated) {
    return (
      <AuthScreen
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        isRegister={isRegister}
        setIsRegister={setIsRegister}
        authError={authError}
        handleLogin={handleLogin}
        handleRegister={handleRegister}
        handleGoogleLogin={handleGoogleLogin}
      />
    );
  }

  // ============= MAIN APP =============

  // Get all dates that have entries
  const getDatesWithEntries = () => {
    const dates = new Set<string>();
    Object.values(issues).forEach((entries) => {
      entries.forEach((entry) => {
        const dateOnly = entry.createdAt.split('T')[0];
        dates.add(dateOnly);
      });
    });
    return dates;
  };

  // Get entries for selected date
  const getEntriesForDate = (date: string) => {
    const allEntries: (IssueEntry & { bodyPart: string })[] = [];
    Object.entries(issues).forEach(([bodyPart, entries]) => {
      entries.forEach((entry) => {
        const entryDate = entry.createdAt.split('T')[0];
        if (entryDate === date) {
          allEntries.push({ ...entry, bodyPart });
        }
      });
    });
    return allEntries.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  };

  // Get current month info
  const getCurrentMonth = () => {
    const [year, month] = selectedDate.split('-');
    return { year: parseInt(year), month: parseInt(month) };
  };

  // Generate calendar days
  const generateCalendarDays = () => {
    const { year, month } = getCurrentMonth();
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    const daysInMonth = lastDay.getDate();
    // Monday-first week: shift JS's Sunday-first getDay() (0=Sun) so Monday=0..Sunday=6
    const startingDayOfWeek = (firstDay.getDay() + 6) % 7;

    const days = [];
    // Empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    // Days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    return days;
  };

  const datesWithEntries = getDatesWithEntries();
  const selectedDateEntries = getEntriesForDate(selectedDate);
  const { year, month } = getCurrentMonth();
  const calendarDays = generateCalendarDays();

  return (
    <div className="flex flex-col items-center gap-6 p-8 bg-gradient-to-b from-slate-900 to-slate-800 min-h-screen">
      <div className="flex justify-between items-center w-full max-w-6xl">
        <div>
          <h1 className="text-4xl font-bold text-white">Health Tracker</h1>
          {user?.displayName && (
            <p className="text-slate-400 text-sm mt-1">Welcome, {user.displayName}! 👋</p>
          )}
          {!user?.displayName && (
            <p className="text-slate-400 text-sm mt-1">Welcome! 👋</p>
          )}
        </div>
        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold"
        >
          Logout
        </button>
      </div>

      {/* DISCLAIMER BANNER */}
      <div className="w-full max-w-6xl bg-blue-900/40 border border-blue-500 rounded-lg p-4">
        <p className="text-blue-200 text-sm">
          ℹ️ <span className="font-bold">INFO:</span> This AI-powered summary is based on data YOU logged.
          It's like a ChatGPT for your wellness data - organizing and summarizing what you tracked.
          Not medical advice. Always consult healthcare providers for health concerns.
        </p>
      </div>

      {/* Main Navigation Tabs */}
      <div className="flex gap-4 mb-8">
        <button
          onClick={() => setMainView("track")}
          className={`px-6 py-3 rounded-lg font-bold text-lg transition-all ${
            mainView === "track"
              ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/50"
              : "bg-slate-700 text-slate-300 hover:bg-slate-600"
          }`}
        >
          📍 Track Health
        </button>
        <button
          onClick={() => setMainView("calendar")}
          className={`px-6 py-3 rounded-lg font-bold text-lg transition-all ${
            mainView === "calendar"
              ? "bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg shadow-purple-500/50"
              : "bg-slate-700 text-slate-300 hover:bg-slate-600"
          }`}
        >
          📅 Calendar
        </button>
      </div>

    {/* TRACK HEALTH VIEW */}
      {mainView === "track" && (
        <div className="flex gap-12 w-full max-w-6xl">
          <BodyMap
            view={view}
            setView={setView}
            getPartColor={getPartColor}
            setHoveredPart={setHoveredPart}
            setSelectedPart={setSelectedPart}
            setShowIssueForm={setShowIssueForm}
          />
          <IssuePanel
            selectedPart={selectedPart}
            setSelectedPart={setSelectedPart}
            getBodyPart={getBodyPart}
            showIssueForm={showIssueForm}
            setShowIssueForm={setShowIssueForm}
            selectedIssueType={selectedIssueType}
            setSelectedIssueType={setSelectedIssueType}
            issueDescription={issueDescription}
            setIssueDescription={setIssueDescription}
            severityLevel={severityLevel}
            setSeverityLevel={setSeverityLevel}
            handleSaveIssue={handleSaveIssue}
            issues={issues}
            showHistory={showHistory}
            setShowHistory={setShowHistory}
            getIssueTypeColor={getIssueTypeColor}
            formatDate={formatDate}
            handleDeleteIssue={handleDeleteIssue}
            regionOrder={regionOrder}
            groupedByRegion={groupedByRegion}
            expandedRegions={expandedRegions}
            setExpandedRegions={setExpandedRegions}
          />
        </div>
      )}

      {/* CALENDAR VIEW */}
      {mainView === "calendar" && (
        <div className="w-full max-w-6xl">
          <div className="flex gap-12">
            <CalendarView
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              datesWithEntries={datesWithEntries}
              year={year}
              month={month}
              calendarDays={calendarDays}
            />
            <ReportPanel
              userProfile={userProfile}
              setUserProfile={setUserProfile}
              profileSaveStatus={profileSaveStatus}
              saveUserProfile={saveUserProfile}
              reportDateRange={reportDateRange}
              setReportDateRange={setReportDateRange}
              generatingReport={generatingReport}
              generateReport={generateReport}
              selectedDate={selectedDate}
              selectedDateEntries={selectedDateEntries}
              getIssueTypeColor={getIssueTypeColor}
              handleDeleteIssue={handleDeleteIssue}
            />
          </div>
        </div>
      )}
    </div>
  );
}
