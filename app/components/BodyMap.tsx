"use client";

import { useState } from "react";

interface BodyPart {
  id: string;
  name: string;
  color: string;
  region: string;
}

interface Issue {
  type: "skin" | "bone" | "muscle" | "other";
  description: string;
}

export default function BodyMap() {
  const [view, setView] = useState<"front" | "back">("front");
  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const [showIssueForm, setShowIssueForm] = useState(false);
  const [selectedIssueType, setSelectedIssueType] = useState<"skin" | "bone" | "muscle" | "other" | null>(null);
  const [issueDescription, setIssueDescription] = useState("");
  const [issues, setIssues] = useState<Record<string, Issue>>({});

  const bodyParts: BodyPart[] = [
    // Head & Neck
    { id: "head", name: "Head", color: "#ffc9a3", region: "Head & Neck" },
    { id: "face", name: "Face", color: "#ffc9a3", region: "Head & Neck" },
    { id: "neck", name: "Neck", color: "#ffc9a3", region: "Head & Neck" },

    // Torso
    { id: "chest", name: "Chest", color: "#ff6b9d", region: "Torso" },
    { id: "abdomen", name: "Abdomen", color: "#ff6b9d", region: "Torso" },
    { id: "upperBack", name: "Upper Back", color: "#ff6b9d", region: "Torso" },
    { id: "lowerBack", name: "Lower Back", color: "#ff6b9d", region: "Torso" },

    // Left Arm
    { id: "leftShoulder", name: "Left Shoulder", color: "#c44569", region: "Limbs" },
    { id: "leftUpperArm", name: "Left Upper Arm", color: "#c44569", region: "Limbs" },
    { id: "leftElbow", name: "Left Elbow", color: "#c44569", region: "Limbs" },
    { id: "leftForearm", name: "Left Forearm", color: "#ffc9a3", region: "Limbs" },
    { id: "leftWrist", name: "Left Wrist", color: "#ffc9a3", region: "Limbs" },
    { id: "leftHand", name: "Left Hand", color: "#ffc9a3", region: "Limbs" },

    // Right Arm
    { id: "rightShoulder", name: "Right Shoulder", color: "#c44569", region: "Limbs" },
    { id: "rightUpperArm", name: "Right Upper Arm", color: "#c44569", region: "Limbs" },
    { id: "rightElbow", name: "Right Elbow", color: "#c44569", region: "Limbs" },
    { id: "rightForearm", name: "Right Forearm", color: "#ffc9a3", region: "Limbs" },
    { id: "rightWrist", name: "Right Wrist", color: "#ffc9a3", region: "Limbs" },
    { id: "rightHand", name: "Right Hand", color: "#ffc9a3", region: "Limbs" },

    // Left Leg
    { id: "leftHip", name: "Left Hip", color: "#4361ee", region: "Legs" },
    { id: "leftThigh", name: "Left Thigh", color: "#4361ee", region: "Legs" },
    { id: "leftKnee", name: "Left Knee", color: "#4361ee", region: "Legs" },
    { id: "leftCalf", name: "Left Calf", color: "#4361ee", region: "Legs" },
    { id: "leftAnkle", name: "Left Ankle", color: "#ffc9a3", region: "Legs" },
    { id: "leftFoot", name: "Left Foot", color: "#ffc9a3", region: "Legs" },

    // Right Leg
    { id: "rightHip", name: "Right Hip", color: "#4361ee", region: "Legs" },
    { id: "rightThigh", name: "Right Thigh", color: "#4361ee", region: "Legs" },
    { id: "rightKnee", name: "Right Knee", color: "#4361ee", region: "Legs" },
    { id: "rightCalf", name: "Right Calf", color: "#4361ee", region: "Legs" },
    { id: "rightAnkle", name: "Right Ankle", color: "#ffc9a3", region: "Legs" },
    { id: "rightFoot", name: "Right Foot", color: "#ffc9a3", region: "Legs" },
  ];

  const getBodyPart = (id: string) => bodyParts.find((part) => part.id === id);
  const getPartColor = (id: string) => {
    if (issues[id]) return "#10b981"; // Green if issue exists
    if (selectedPart === id) return "#ffb703"; // Gold if selected
    if (hoveredPart === id) return "#fb5607"; // Orange on hover
    return getBodyPart(id)?.color || "#ccc"; // Default color
  };

  const handleSaveIssue = () => {
    if (selectedPart && selectedIssueType && issueDescription.trim()) {
      setIssues({
        ...issues,
        [selectedPart]: {
          type: selectedIssueType,
          description: issueDescription,
        },
      });
      setShowIssueForm(false);
      setSelectedIssueType(null);
      setIssueDescription("");
    }
  };

  const handleDeleteIssue = (partId: string) => {
    const newIssues = { ...issues };
    delete newIssues[partId];
    setIssues(newIssues);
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

  // Group body parts by region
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

  return (
    <div className="flex flex-col items-center gap-6 p-8 bg-gradient-to-b from-slate-900 to-slate-800 min-h-screen">
      <h1 className="text-4xl font-bold text-white mb-2">Body Map Annotation</h1>
      <p className="text-slate-300 mb-6">Click on any body part to select it</p>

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
              }
            }}
          >
            {view === "front" ? (
              <>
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

                {/* FACE */}
                <ellipse
                  id="face"
                  cx="100"
                  cy="38"
                  rx="12"
                  ry="14"
                  fill={getPartColor("face")}
                  stroke="#333"
                  strokeWidth="1"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("face")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* NECK */}
                <rect
                  id="neck"
                  x="95"
                  y="52"
                  width="10"
                  height="12"
                  fill={getPartColor("neck")}
                  stroke="#333"
                  strokeWidth="1"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("neck")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* LEFT SHOULDER */}
                <ellipse
                  id="leftShoulder"
                  cx="75"
                  cy="65"
                  rx="12"
                  ry="8"
                  fill={getPartColor("leftShoulder")}
                  stroke="#333"
                  strokeWidth="1.5"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("leftShoulder")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* RIGHT SHOULDER */}
                <ellipse
                  id="rightShoulder"
                  cx="125"
                  cy="65"
                  rx="12"
                  ry="8"
                  fill={getPartColor("rightShoulder")}
                  stroke="#333"
                  strokeWidth="1.5"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("rightShoulder")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* CHEST */}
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

                {/* ABDOMEN */}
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

                {/* LEFT ELBOW */}
                <circle
                  id="leftElbow"
                  cx="62.5"
                  cy="115"
                  r="5"
                  fill={getPartColor("leftElbow")}
                  stroke="#333"
                  strokeWidth="1"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("leftElbow")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* LEFT FOREARM */}
                <rect
                  id="leftForearm"
                  x="55"
                  y="118"
                  width="15"
                  height="45"
                  rx="7.5"
                  fill={getPartColor("leftForearm")}
                  stroke="#333"
                  strokeWidth="1.5"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("leftForearm")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* LEFT WRIST */}
                <circle
                  id="leftWrist"
                  cx="62.5"
                  cy="168"
                  r="4"
                  fill={getPartColor("leftWrist")}
                  stroke="#333"
                  strokeWidth="1"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("leftWrist")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* LEFT HAND */}
                <ellipse
                  id="leftHand"
                  cx="57"
                  cy="178"
                  rx="8"
                  ry="10"
                  fill={getPartColor("leftHand")}
                  stroke="#333"
                  strokeWidth="1"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("leftHand")}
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

                {/* RIGHT ELBOW */}
                <circle
                  id="rightElbow"
                  cx="137.5"
                  cy="115"
                  r="5"
                  fill={getPartColor("rightElbow")}
                  stroke="#333"
                  strokeWidth="1"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("rightElbow")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* RIGHT FOREARM */}
                <rect
                  id="rightForearm"
                  x="130"
                  y="118"
                  width="15"
                  height="45"
                  rx="7.5"
                  fill={getPartColor("rightForearm")}
                  stroke="#333"
                  strokeWidth="1.5"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("rightForearm")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* RIGHT WRIST */}
                <circle
                  id="rightWrist"
                  cx="137.5"
                  cy="168"
                  r="4"
                  fill={getPartColor("rightWrist")}
                  stroke="#333"
                  strokeWidth="1"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("rightWrist")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* RIGHT HAND */}
                <ellipse
                  id="rightHand"
                  cx="143"
                  cy="178"
                  rx="8"
                  ry="10"
                  fill={getPartColor("rightHand")}
                  stroke="#333"
                  strokeWidth="1"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("rightHand")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* LEFT HIP */}
                <ellipse
                  id="leftHip"
                  cx="85"
                  cy="155"
                  rx="10"
                  ry="12"
                  fill={getPartColor("leftHip")}
                  stroke="#333"
                  strokeWidth="1.5"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("leftHip")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* RIGHT HIP */}
                <ellipse
                  id="rightHip"
                  cx="115"
                  cy="155"
                  rx="10"
                  ry="12"
                  fill={getPartColor("rightHip")}
                  stroke="#333"
                  strokeWidth="1.5"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("rightHip")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* LEFT THIGH */}
                <rect
                  id="leftThigh"
                  x="80"
                  y="165"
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
                  y="165"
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
                  cy="232"
                  r="6"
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
                  cy="232"
                  r="6"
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
                  y="240"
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
                  y="240"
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
                  cx="89"
                  cy="305"
                  r="5"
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
                  cx="111"
                  cy="305"
                  r="5"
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
                  cy="320"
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
                  cy="320"
                  rx="10"
                  ry="14"
                  fill={getPartColor("rightFoot")}
                  stroke="#333"
                  strokeWidth="1"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("rightFoot")}
                  onMouseLeave={() => setHoveredPart(null)}
                />
              </>
            ) : (
              <>
                {/* BACK VIEW */}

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

                {/* NECK */}
                <rect
                  id="neck"
                  x="95"
                  y="52"
                  width="10"
                  height="12"
                  fill={getPartColor("neck")}
                  stroke="#333"
                  strokeWidth="1"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("neck")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* LEFT SHOULDER (BACK) */}
                <ellipse
                  id="leftShoulder"
                  cx="75"
                  cy="65"
                  rx="12"
                  ry="8"
                  fill={getPartColor("leftShoulder")}
                  stroke="#333"
                  strokeWidth="1.5"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("leftShoulder")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* RIGHT SHOULDER (BACK) */}
                <ellipse
                  id="rightShoulder"
                  cx="125"
                  cy="65"
                  rx="12"
                  ry="8"
                  fill={getPartColor("rightShoulder")}
                  stroke="#333"
                  strokeWidth="1.5"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("rightShoulder")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* UPPER BACK */}
                <path
                  id="upperBack"
                  d="M 75 70 Q 85 80 100 82 Q 115 80 125 70 L 120 110 Q 100 115 80 110 Z"
                  fill={getPartColor("upperBack")}
                  stroke="#333"
                  strokeWidth="1.5"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("upperBack")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* LOWER BACK */}
                <path
                  id="lowerBack"
                  d="M 80 115 Q 100 120 120 115 L 115 155 Q 100 160 85 155 Z"
                  fill={getPartColor("lowerBack")}
                  stroke="#333"
                  strokeWidth="1.5"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("lowerBack")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* LEFT UPPER ARM (BACK) */}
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

                {/* LEFT ELBOW (BACK) */}
                <circle
                  id="leftElbow"
                  cx="62.5"
                  cy="115"
                  r="5"
                  fill={getPartColor("leftElbow")}
                  stroke="#333"
                  strokeWidth="1"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("leftElbow")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* LEFT FOREARM (BACK) */}
                <rect
                  id="leftForearm"
                  x="55"
                  y="118"
                  width="15"
                  height="45"
                  rx="7.5"
                  fill={getPartColor("leftForearm")}
                  stroke="#333"
                  strokeWidth="1.5"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("leftForearm")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* LEFT WRIST (BACK) */}
                <circle
                  id="leftWrist"
                  cx="62.5"
                  cy="168"
                  r="4"
                  fill={getPartColor("leftWrist")}
                  stroke="#333"
                  strokeWidth="1"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("leftWrist")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* LEFT HAND (BACK) */}
                <ellipse
                  id="leftHand"
                  cx="57"
                  cy="178"
                  rx="8"
                  ry="10"
                  fill={getPartColor("leftHand")}
                  stroke="#333"
                  strokeWidth="1"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("leftHand")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* RIGHT UPPER ARM (BACK) */}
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

                {/* RIGHT ELBOW (BACK) */}
                <circle
                  id="rightElbow"
                  cx="137.5"
                  cy="115"
                  r="5"
                  fill={getPartColor("rightElbow")}
                  stroke="#333"
                  strokeWidth="1"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("rightElbow")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* RIGHT FOREARM (BACK) */}
                <rect
                  id="rightForearm"
                  x="130"
                  y="118"
                  width="15"
                  height="45"
                  rx="7.5"
                  fill={getPartColor("rightForearm")}
                  stroke="#333"
                  strokeWidth="1.5"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("rightForearm")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* RIGHT WRIST (BACK) */}
                <circle
                  id="rightWrist"
                  cx="137.5"
                  cy="168"
                  r="4"
                  fill={getPartColor("rightWrist")}
                  stroke="#333"
                  strokeWidth="1"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("rightWrist")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* RIGHT HAND (BACK) */}
                <ellipse
                  id="rightHand"
                  cx="143"
                  cy="178"
                  rx="8"
                  ry="10"
                  fill={getPartColor("rightHand")}
                  stroke="#333"
                  strokeWidth="1"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("rightHand")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* LEFT HIP (BACK) */}
                <ellipse
                  id="leftHip"
                  cx="85"
                  cy="155"
                  rx="10"
                  ry="12"
                  fill={getPartColor("leftHip")}
                  stroke="#333"
                  strokeWidth="1.5"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("leftHip")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* RIGHT HIP (BACK) */}
                <ellipse
                  id="rightHip"
                  cx="115"
                  cy="155"
                  rx="10"
                  ry="12"
                  fill={getPartColor("rightHip")}
                  stroke="#333"
                  strokeWidth="1.5"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("rightHip")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* LEFT THIGH (BACK) */}
                <rect
                  id="leftThigh"
                  x="80"
                  y="165"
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

                {/* RIGHT THIGH (BACK) */}
                <rect
                  id="rightThigh"
                  x="102"
                  y="165"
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

                {/* LEFT KNEE (BACK) */}
                <circle
                  id="leftKnee"
                  cx="89"
                  cy="232"
                  r="6"
                  fill={getPartColor("leftKnee")}
                  stroke="#333"
                  strokeWidth="1"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("leftKnee")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* RIGHT KNEE (BACK) */}
                <circle
                  id="rightKnee"
                  cx="111"
                  cy="232"
                  r="6"
                  fill={getPartColor("rightKnee")}
                  stroke="#333"
                  strokeWidth="1"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("rightKnee")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* LEFT CALF (BACK) */}
                <rect
                  id="leftCalf"
                  x="81"
                  y="240"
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

                {/* RIGHT CALF (BACK) */}
                <rect
                  id="rightCalf"
                  x="103"
                  y="240"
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

                {/* LEFT ANKLE (BACK) */}
                <circle
                  id="leftAnkle"
                  cx="89"
                  cy="305"
                  r="5"
                  fill={getPartColor("leftAnkle")}
                  stroke="#333"
                  strokeWidth="1"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("leftAnkle")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* RIGHT ANKLE (BACK) */}
                <circle
                  id="rightAnkle"
                  cx="111"
                  cy="305"
                  r="5"
                  fill={getPartColor("rightAnkle")}
                  stroke="#333"
                  strokeWidth="1"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("rightAnkle")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* LEFT FOOT (BACK) */}
                <ellipse
                  id="leftFoot"
                  cx="85"
                  cy="320"
                  rx="10"
                  ry="14"
                  fill={getPartColor("leftFoot")}
                  stroke="#333"
                  strokeWidth="1"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("leftFoot")}
                  onMouseLeave={() => setHoveredPart(null)}
                />

                {/* RIGHT FOOT (BACK) */}
                <ellipse
                  id="rightFoot"
                  cx="115"
                  cy="320"
                  rx="10"
                  ry="14"
                  fill={getPartColor("rightFoot")}
                  stroke="#333"
                  strokeWidth="1"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredPart("rightFoot")}
                  onMouseLeave={() => setHoveredPart(null)}
                />
              </>
            )}
          </svg>
        </div>

        {/* Info Panel */}
        <div className="flex-1">
          <div className="bg-slate-800 rounded-2xl p-8 sticky top-8 max-h-[90vh] overflow-y-auto">
            {selectedPart ? (
              <>
                {/* Selected Part Header */}
                <div className="bg-gradient-to-br from-amber-400 to-amber-500 rounded-xl p-6 mb-6">
                  <p className="text-slate-900 text-sm font-semibold opacity-75">SELECTED</p>
                  <p className="text-slate-900 text-3xl font-bold mt-2">
                    {getBodyPart(selectedPart)?.name}
                  </p>
                </div>

                {/* Issue Form */}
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

                    {/* Issue Type Selection */}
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

                    {/* Description Input */}
                    <textarea
                      value={issueDescription}
                      onChange={(e) => setIssueDescription(e.target.value)}
                      placeholder="Describe your issue or pain... (e.g., itching, dandruff, soreness)"
                      className="w-full p-3 rounded-lg bg-slate-600 text-white placeholder-slate-400 border border-slate-500 focus:border-blue-500 focus:outline-none resize-none mb-4"
                      rows={4}
                    />

                    {/* Action Buttons */}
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

                {/* Current Issue Display */}
                {issues[selectedPart] && (
                  <div className={`${getIssueTypeColor(issues[selectedPart].type)} rounded-xl p-6 mb-6`}>
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="text-white text-sm font-semibold uppercase opacity-75 mb-1">
                          {issues[selectedPart].type}
                        </p>
                        <p className="text-white text-lg font-bold">{getBodyPart(selectedPart)?.name}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteIssue(selectedPart)}
                        className="text-white hover:text-red-200 font-bold text-xl"
                      >
                        ✕
                      </button>
                    </div>
                    <p className="text-white mt-3">{issues[selectedPart].description}</p>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-slate-700 rounded-xl p-6 mb-6 text-center">
                <p className="text-slate-400 text-lg">Click on a body part to add an issue or pain</p>
              </div>
            )}

            {/* Body Parts List by Region */}
            <div>
              <h3 className="text-white font-bold mb-4">Body Parts</h3>
              <div className="space-y-4">
                {regionOrder.map((region) => (
                  groupedByRegion[region] && (
                    <div key={region}>
                      <p className="text-slate-400 text-xs font-bold uppercase mb-2">{region}</p>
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
                                : issues[part.id]
                                ? "bg-green-600 text-white"
                                : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                            }`}
                          >
                            {issues[part.id] && "✓ "}
                            {part.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )
                ))}
              </div>
            </div>

            {/* Issues Summary */}
            {Object.keys(issues).length > 0 && (
              <div className="mt-8">
                <h3 className="text-white font-bold mb-4">Issues Summary</h3>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {Object.entries(issues).map(([partId, issue]) => (
                    <div
                      key={partId}
                      className={`${getIssueTypeColor(issue.type)} rounded-lg p-3 cursor-pointer hover:opacity-80 transition-opacity`}
                      onClick={() => setSelectedPart(partId)}
                    >
                      <p className="text-white text-sm font-bold">{getBodyPart(partId)?.name}</p>
                      <p className="text-white text-xs opacity-75 uppercase mt-1">{issue.type}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}