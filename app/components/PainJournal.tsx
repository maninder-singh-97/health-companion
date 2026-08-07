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

interface BodyPart {
  id: string;
  name: string;
  color: string;
  region: string;
}

interface IssueEntry {
  type: "skin" | "bone" | "muscle" | "other";
  description: string;
  createdAt: string;
  id: string;
}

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

  const bodyParts: BodyPart[] = [
    { id: "head", name: "Head", color: "#ffc9a3", region: "Head & Neck" },
    { id: "chest", name: "Chest", color: "#ff6b9d", region: "Torso" },
    { id: "abdomen", name: "Abdomen", color: "#ff6b9d", region: "Torso" },
    { id: "upperBack", name: "Upper Back", color: "#ff6b9d", region: "Torso" },  // ← ADD THIS
    { id: "lowerBack", name: "Lower Back", color: "#ff6b9d", region: "Torso" },  // ← ADD THIS
    { id: "leftShoulder", name: "Left Shoulder", color: "#c44569", region: "Limbs" },
  // ... rest of array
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
      }
      setLoading(false);
    });
  }, []);

  // ============= FUNCTIONS =============
  const loadIssues = async (userId: string) => {
    try {
      const q = query(
        collection(db, "issues"),
        where("userId", "==", userId),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(q);

      const grouped: Record<string, IssueEntry[]> = {};
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        const bodyPart = data.bodyPart;

        if (!grouped[bodyPart]) grouped[bodyPart] = [];
        grouped[bodyPart].push({
          type: data.issueType,
          description: data.description,
          createdAt: data.createdAt,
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
      await addDoc(collection(db, "issues"), {
        userId: user.uid,
        bodyPart: selectedPart,
        issueType: selectedIssueType,
        description: issueDescription,
        createdAt: new Date().toISOString(),
      });

      setShowIssueForm(false);
      setSelectedIssueType(null);
      setIssueDescription("");
      await loadIssues(user.uid);
    } catch (err) {
      console.error("Failed to save issue:", err);
    }
  };

  const handleDeleteIssue = async (bodyPart: string, entryId: string) => {
    try {
      await deleteDoc(doc(db, "issues", entryId));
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

  // ============= LOGIN/REGISTER SCREEN =============
  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-slate-900 to-slate-800">
        <div className="bg-slate-800 rounded-2xl p-8 max-w-md w-full mx-4">
          <h1 className="text-3xl font-bold text-white mb-2 text-center">
            Pain Journal
          </h1>
          <p className="text-slate-400 text-center mb-8 text-sm">
            Track your chronic pain patterns
          </p>

          {/* Google Login Button */}
          <button
            onClick={handleGoogleLogin}
            className="w-full p-3 mb-6 bg-white hover:bg-gray-100 text-slate-900 font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Sign in with Google
          </button>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-600"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-slate-800 text-slate-400">Or use email</span>
            </div>
          </div>

          {/* Email Login */}
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full p-3 mb-4 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none"
          />

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full p-3 mb-4 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none"
          />

          {authError && <p className="text-red-400 text-sm mb-4">{authError}</p>}

          <button
            onClick={isRegister ? handleRegister : handleLogin}
            className="w-full p-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors mb-4"
          >
            {isRegister ? "Create Account" : "Login"}
          </button>

          <button
            onClick={() => setIsRegister(!isRegister)}
            className="w-full text-blue-400 hover:text-blue-300 text-sm"
          >
            {isRegister ? "Have an account? Login" : "Need an account? Register"}
          </button>
        </div>
      </div>
    );
  }

  // ============= MAIN APP =============
  return (
    <div className="flex flex-col items-center gap-6 p-8 bg-gradient-to-b from-slate-900 to-slate-800 min-h-screen">
      <div className="flex justify-between items-center w-full max-w-6xl">
        <h1 className="text-4xl font-bold text-white">Pain Journal</h1>
        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold"
        >
          Logout
        </button>
      </div>

      {/* View Toggle */}
      <div className="flex gap-4 mb-8">
        <button
          onClick={() => setView("front")}
          className={`px-6 py-3 rounded-lg font-bold text-lg transition-all ${
            view === "front"
              ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/50"
              : "bg-slate-700 text-slate-300 hover:bg-slate-600"
          }`}
        >
          Front View
        </button>
        <button
          onClick={() => setView("back")}
          className={`px-6 py-3 rounded-lg font-bold text-lg transition-all ${
            view === "back"
              ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/50"
              : "bg-slate-700 text-slate-300 hover:bg-slate-600"
          }`}
        >
          Back View
        </button>
      </div>

      <div className="flex gap-12 w-full max-w-6xl">
        {/* SVG Body Figure */}
        <div className="flex-1 flex justify-center">
          <svg
            viewBox="0 0 200 500"
            className="w-full max-w-sm h-auto bg-slate-800 rounded-2xl p-8 shadow-2xl"
            onClick={(e) => {
              const target = e.target as SVGElement;
              if (target.id) {
                setSelectedPart(target.id);
                setShowIssueForm(false);
              }
            }}
          >
            {/* HEAD */}
            <circle
              id="head"
              cx="100"
              cy="35"
              r="18"
              fill={getPartColor("head")}
              stroke="#333"
              strokeWidth="1.5"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("head")}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* FRONT VIEW ONLY */}
            {view === "front" && (
              <>
                {/* CHEST - FRONT */}
                <ellipse
                  id="chest"
                  cx="100"
                  cy="85"
                  rx="22"
                  ry="28"
                  fill={getPartColor("chest")}
                  stroke="#333"
                  strokeWidth="1.5"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("chest")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* ABDOMEN - FRONT */}
                <ellipse
                  id="abdomen"
                  cx="100"
                  cy="130"
                  rx="20"
                  ry="30"
                  fill={getPartColor("abdomen")}
                  stroke="#333"
                  strokeWidth="1.5"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("abdomen")}
                  onMouseLeave={() => setHoveredPart(null)}
                />
              </>
            )}

            {/* BACK VIEW ONLY */}
            {view === "back" && (
              <>
                {/* UPPER BACK */}
                <ellipse
                  id="upperBack"
                  cx="100"
                  cy="80"
                  rx="20"
                  ry="25"
                  fill={getPartColor("upperBack")}
                  stroke="#333"
                  strokeWidth="1.5"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("upperBack")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* LOWER BACK */}
                <ellipse
                  id="lowerBack"
                  cx="100"
                  cy="135"
                  rx="18"
                  ry="28"
                  fill={getPartColor("lowerBack")}
                  stroke="#333"
                  strokeWidth="1.5"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("lowerBack")}
                  onMouseLeave={() => setHoveredPart(null)}
                />
              </>
            )}

            {/* LEFT SHOULDER */}
            <circle
              id="leftShoulder"
              cx="75"
              cy="65"
              r="8"
              fill={getPartColor("leftShoulder")}
              stroke="#333"
              strokeWidth="1.5"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("leftShoulder")}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* RIGHT SHOULDER */}
            <circle
              id="rightShoulder"
              cx="125"
              cy="65"
              r="8"
              fill={getPartColor("rightShoulder")}
              stroke="#333"
              strokeWidth="1.5"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("rightShoulder")}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* ... rest of your SVG elements stay the same ... */}

            {/* LEFT UPPER ARM */}
            <rect
              id="leftUpperArm"
              x="55"
              y="70"
              width="15"
              height="40"
              rx="7.5"
              fill={getPartColor("leftUpperArm")}
              stroke="#333"
              strokeWidth="1.5"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("leftUpperArm")}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* RIGHT UPPER ARM */}
            <rect
              id="rightUpperArm"
              x="130"
              y="70"
              width="15"
              height="40"
              rx="7.5"
              fill={getPartColor("rightUpperArm")}
              stroke="#333"
              strokeWidth="1.5"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("rightUpperArm")}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* LEFT ELBOW */}
            <circle
              id="leftElbow"
              cx="62"
              cy="110"
              r="5"
              fill={getPartColor("leftElbow")}
              stroke="#333"
              strokeWidth="1"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("leftElbow")}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* RIGHT ELBOW */}
            <circle
              id="rightElbow"
              cx="138"
              cy="110"
              r="5"
              fill={getPartColor("rightElbow")}
              stroke="#333"
              strokeWidth="1"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("rightElbow")}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* LEFT FOREARM */}
            <rect
              id="leftForearm"
              x="55"
              y="115"
              width="12"
              height="35"
              rx="6"
              fill={getPartColor("leftForearm")}
              stroke="#333"
              strokeWidth="1.5"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("leftForearm")}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* RIGHT FOREARM */}
            <rect
              id="rightForearm"
              x="133"
              y="115"
              width="12"
              height="35"
              rx="6"
              fill={getPartColor("rightForearm")}
              stroke="#333"
              strokeWidth="1.5"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("rightForearm")}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* LEFT WRIST */}
            <circle
              id="leftWrist"
              cx="61"
              cy="155"
              r="4"
              fill={getPartColor("leftWrist")}
              stroke="#333"
              strokeWidth="1"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("leftWrist")}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* RIGHT WRIST */}
            <circle
              id="rightWrist"
              cx="139"
              cy="155"
              r="4"
              fill={getPartColor("rightWrist")}
              stroke="#333"
              strokeWidth="1"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("rightWrist")}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* LEFT HAND */}
            <ellipse
              id="leftHand"
              cx="56"
              cy="167"
              rx="7"
              ry="10"
              fill={getPartColor("leftHand")}
              stroke="#333"
              strokeWidth="1"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("leftHand")}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* RIGHT HAND */}
            <ellipse
              id="rightHand"
              cx="144"
              cy="167"
              rx="7"
              ry="10"
              fill={getPartColor("rightHand")}
              stroke="#333"
              strokeWidth="1"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("rightHand")}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* LEFT HIP */}
            <circle
              id="leftHip"
              cx="85"
              cy="165"
              r="6"
              fill={getPartColor("leftHip")}
              stroke="#333"
              strokeWidth="1"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("leftHip")}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* RIGHT HIP */}
            <circle
              id="rightHip"
              cx="115"
              cy="165"
              r="6"
              fill={getPartColor("rightHip")}
              stroke="#333"
              strokeWidth="1"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("rightHip")}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* LEFT THIGH */}
            <rect
              id="leftThigh"
              x="80"
              y="172"
              width="18"
              height="65"
              rx="9"
              fill={getPartColor("leftThigh")}
              stroke="#333"
              strokeWidth="1.5"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("leftThigh")}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* RIGHT THIGH */}
            <rect
              id="rightThigh"
              x="102"
              y="172"
              width="18"
              height="65"
              rx="9"
              fill={getPartColor("rightThigh")}
              stroke="#333"
              strokeWidth="1.5"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("rightThigh")}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* LEFT KNEE */}
            <circle
              id="leftKnee"
              cx="89"
              cy="238"
              r="5"
              fill={getPartColor("leftKnee")}
              stroke="#333"
              strokeWidth="1"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("leftKnee")}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* RIGHT KNEE */}
            <circle
              id="rightKnee"
              cx="111"
              cy="238"
              r="5"
              fill={getPartColor("rightKnee")}
              stroke="#333"
              strokeWidth="1"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("rightKnee")}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* LEFT CALF */}
            <rect
              id="leftCalf"
              x="81"
              y="243"
              width="16"
              height="60"
              rx="8"
              fill={getPartColor("leftCalf")}
              stroke="#333"
              strokeWidth="1.5"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("leftCalf")}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* RIGHT CALF */}
            <rect
              id="rightCalf"
              x="103"
              y="243"
              width="16"
              height="60"
              rx="8"
              fill={getPartColor("rightCalf")}
              stroke="#333"
              strokeWidth="1.5"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("rightCalf")}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* LEFT ANKLE */}
            <circle
              id="leftAnkle"
              cx="85"
              cy="310"
              r="4"
              fill={getPartColor("leftAnkle")}
              stroke="#333"
              strokeWidth="1"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("leftAnkle")}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* RIGHT ANKLE */}
            <circle
              id="rightAnkle"
              cx="115"
              cy="310"
              r="4"
              fill={getPartColor("rightAnkle")}
              stroke="#333"
              strokeWidth="1"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("rightAnkle")}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* LEFT FOOT */}
            <ellipse
              id="leftFoot"
              cx="85"
              cy="325"
              rx="10"
              ry="14"
              fill={getPartColor("leftFoot")}
              stroke="#333"
              strokeWidth="1"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("leftFoot")}
              onMouseLeave={() => setHoveredPart(null)}
            />

            {/* RIGHT FOOT */}
            <ellipse
              id="rightFoot"
              cx="115"
              cy="325"
              rx="10"
              ry="14"
              fill={getPartColor("rightFoot")}
              stroke="#333"
              strokeWidth="1"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("rightFoot")}
              onMouseLeave={() => setHoveredPart(null)}
            />
          </svg>
        </div>

        {/* Info Panel */}
        <div className="flex-1">
          <div className="bg-slate-800 rounded-2xl p-8 sticky top-8 max-h-[90vh] overflow-y-auto">
            {selectedPart ? (
              <>
                <div className="bg-gradient-to-br from-amber-400 to-amber-500 rounded-xl p-6 mb-6">
                  <p className="text-slate-900 text-sm font-semibold opacity-75">SELECTED</p>
                  <p className="text-slate-900 text-3xl font-bold mt-2">
                    {getBodyPart(selectedPart)?.name}
                  </p>
                </div>

                {!showIssueForm ? (
                  <button
                    onClick={() => setShowIssueForm(true)}
                    className="w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors mb-6"
                  >
                    + Add Issue/Pain
                  </button>
                ) : (
                  <div className="bg-slate-700 rounded-xl p-6 mb-6">
                    <h3 className="text-white font-bold mb-4">What type of issue?</h3>

                    <div className="grid grid-cols-2 gap-3 mb-6">
                      {[
                        { type: "skin", label: "🧴 Skin", color: "bg-yellow-600" },
                        { type: "bone", label: "🦴 Bone", color: "bg-gray-600" },
                        { type: "muscle", label: "💪 Muscle", color: "bg-red-600" },
                        { type: "other", label: "❓ Other", color: "bg-purple-600" },
                      ].map((option) => (
                        <button
                          key={option.type}
                          onClick={() => setSelectedIssueType(option.type as any)}
                          className={`px-3 py-3 rounded-lg font-semibold text-white transition-all ${
                            selectedIssueType === option.type
                              ? `${option.color} scale-105 shadow-lg`
                              : "bg-slate-600 hover:bg-slate-500"
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>

                    <textarea
                      value={issueDescription}
                      onChange={(e) => setIssueDescription(e.target.value)}
                      placeholder="Describe your issue... (e.g., itching, soreness, numbness)"
                      className="w-full p-3 rounded-lg bg-slate-600 text-white placeholder-slate-400 border border-slate-500 focus:border-blue-500 focus:outline-none resize-none mb-4"
                      rows={4}
                    />

                    <div className="flex gap-3">
                      <button
                        onClick={handleSaveIssue}
                        disabled={!selectedIssueType || !issueDescription.trim()}
                        className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white font-bold rounded-lg transition-colors"
                      >
                        Save Issue
                      </button>
                      <button
                        onClick={() => {
                          setShowIssueForm(false);
                          setSelectedIssueType(null);
                          setIssueDescription("");
                        }}
                        className="flex-1 px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white font-bold rounded-lg transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Issue History */}
                {issues[selectedPart] && issues[selectedPart].length > 0 && (
                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-white font-bold">Issue History</h3>
                      <button
                        onClick={() =>
                          setShowHistory(
                            showHistory === selectedPart ? null : selectedPart
                          )
                        }
                        className="text-blue-400 hover:text-blue-300 text-sm font-semibold"
                      >
                        {showHistory === selectedPart
                          ? "Hide"
                          : `Show (${issues[selectedPart].length})`}
                      </button>
                    </div>

                    {showHistory === selectedPart && (
                      <div className="space-y-3">
                        {issues[selectedPart].map((entry) => (
                          <div key={entry.id} className={`${getIssueTypeColor(entry.type)} rounded-lg p-4`}>
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <p className="text-white text-xs font-semibold uppercase opacity-75">
                                  {entry.type}
                                </p>
                                <p className="text-white text-xs opacity-75 mt-1">
                                  📅 {formatDate(entry.createdAt)}
                                </p>
                              </div>
                              <button
                                onClick={() => handleDeleteIssue(selectedPart, entry.id)}
                                className="text-white hover:text-red-200 font-bold text-lg"
                              >
                                ✕
                              </button>
                            </div>
                            <p className="text-white text-sm mt-3">{entry.description}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="bg-slate-700 rounded-xl p-6 mb-6 text-center">
                <p className="text-slate-400 text-lg">
                  Click on a body part to add an issue
                </p>
              </div>
            )}

            {/* Body Parts List */}
            <div>
              <h3 className="text-white font-bold mb-4">Body Parts</h3>
              <div className="space-y-4">
                {regionOrder.map(
                  (region) =>
                    groupedByRegion[region] && (
                      <div key={region}>
                        <p className="text-slate-400 text-xs font-bold uppercase mb-2">
                          {region}
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          {groupedByRegion[region].map((part) => (
                            <button
                              key={part.id}
                              onClick={() => {
                                setSelectedPart(part.id);
                                setShowIssueForm(false);
                              }}
                              className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                                selectedPart === part.id
                                  ? "bg-amber-500 text-slate-900"
                                  : issues[part.id] && issues[part.id].length > 0
                                  ? "bg-green-600 text-white"
                                  : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                              }`}
                            >
                              {issues[part.id] && issues[part.id].length > 0 ? "✓ " : ""}
                              {part.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    )
                )}
              </div>
            </div>

            {/* Cloud Storage Info */}
            <div className="bg-blue-900/40 border border-blue-600 rounded-lg p-4 mt-8">
              <p className="text-blue-200 text-xs">
                ☁️ <span className="font-semibold">Synced to Firebase</span>
                <br />
                Access from any device, completely free!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}