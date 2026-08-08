"use client";

interface BodyMapProps {
  view: "front" | "back";
  setView: (v: "front" | "back") => void;
  getPartColor: (id: string) => string;
  setHoveredPart: (id: string | null) => void;
  setSelectedPart: (id: string | null) => void;
  setShowIssueForm: (v: boolean) => void;
}

export default function BodyMap({
  view,
  setView,
  getPartColor,
  setHoveredPart,
  setSelectedPart,
  setShowIssueForm,
}: BodyMapProps) {
  return (
    <div className="flex-1 flex flex-col">
      {/* Front/Back Toggle - INTEGRATED INTO IMAGE SECTION */}
      <div className="flex gap-4 mb-4 justify-center">
        <button
          onClick={() => setView("front")}
          className={`px-6 py-2 rounded-lg font-bold text-sm transition-all ${
            view === "front"
              ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/50"
              : "bg-slate-700 text-slate-300 hover:bg-slate-600"
          }`}
        >
          Front View
        </button>
        <button
          onClick={() => setView("back")}
          className={`px-6 py-2 rounded-lg font-bold text-sm transition-all ${
            view === "back"
              ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/50"
              : "bg-slate-700 text-slate-300 hover:bg-slate-600"
          }`}
        >
          Back View
        </button>
      </div>

      {/* SVG Body Map */}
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

          {/* NECK - FRONT ONLY */}
          {view === "front" && (
          <rect
              id="neck"
              x="90"
              y="52"
              width="20"
              height="18"
              rx="5"
              fill={getPartColor("neck")}
              stroke="#333"
              strokeWidth="1.5"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredPart("neck")}
              onMouseLeave={() => setHoveredPart(null)}
          />
          )}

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
              {/* LEFT BUTTOCK */}
              <ellipse
                id="leftButtock"
                cx="88"
                cy="175"
                rx="10"
                ry="18"
                fill={getPartColor("leftButtock")}
                stroke="#333"
                strokeWidth="1.5"
                className="cursor-pointer transition-all"
                onMouseEnter={() => setHoveredPart("leftButtock")}
                onMouseLeave={() => setHoveredPart(null)}
              />

              {/* RIGHT BUTTOCK */}
              <ellipse
                id="rightButtock"
                cx="112"
                cy="175"
                rx="10"
                ry="18"
                fill={getPartColor("rightButtock")}
                stroke="#333"
                strokeWidth="1.5"
                className="cursor-pointer transition-all"
                onMouseEnter={() => setHoveredPart("rightButtock")}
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
    </div>
  );
}
