"use client";

import { IssueEntry } from "../lib/types";

interface ReportPanelProps {
  userProfile: { name: string; age: string; gender: string };
  setUserProfile: (v: { name: string; age: string; gender: string }) => void;
  profileSaveStatus: "idle" | "saving" | "saved";
  saveUserProfile: () => void;
  reportDateRange: { startDate: string; endDate: string; showPicker: boolean };
  setReportDateRange: (v: { startDate: string; endDate: string; showPicker: boolean }) => void;
  generatingReport: boolean;
  generateReport: () => void;
  selectedDate: string;
  selectedDateEntries: (IssueEntry & { bodyPart: string })[];
  getIssueTypeColor: (type: string) => string;
  handleDeleteIssue: (bodyPart: string, entryId: string) => void;
}

export default function ReportPanel({
  userProfile,
  setUserProfile,
  profileSaveStatus,
  saveUserProfile,
  reportDateRange,
  setReportDateRange,
  generatingReport,
  generateReport,
  selectedDate,
  selectedDateEntries,
  getIssueTypeColor,
  handleDeleteIssue,
}: ReportPanelProps) {
  return (
    <div className="flex-1 bg-slate-800 rounded-2xl p-8 flex flex-col">
      {/* Profile Section */}
      <div className="bg-slate-700 rounded-lg p-4 mb-6">
        <h3 className="text-white font-bold mb-4">👤 Your Profile</h3>
        <input
          type="text"
          placeholder="Full Name"
          value={userProfile.name}
          onChange={(e) => setUserProfile({ ...userProfile, name: e.target.value })}
          className="w-full px-3 py-2 bg-slate-600 text-white rounded-lg border border-slate-500 mb-3 text-sm"
        />
        <input
          type="number"
          placeholder="Age"
          value={userProfile.age}
          onChange={(e) => setUserProfile({ ...userProfile, age: e.target.value })}
          className="w-full px-3 py-2 bg-slate-600 text-white rounded-lg border border-slate-500 mb-3 text-sm"
        />
        <select
          value={userProfile.gender}
          onChange={(e) => setUserProfile({ ...userProfile, gender: e.target.value })}
          className="w-full px-3 py-2 bg-slate-600 text-white rounded-lg border border-slate-500 mb-3 text-sm"
        >
          <option value="">Select Gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>
        <button
          onClick={saveUserProfile}
          disabled={profileSaveStatus === "saving"}
          className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-bold rounded-lg transition-colors text-sm"
        >
          {profileSaveStatus === "saving"
            ? "Saving..."
            : profileSaveStatus === "saved"
            ? "✓ Saved"
            : "Save Profile"}
        </button>
      </div>

      {/* Date Range Picker for Reports */}
      <div className="bg-slate-700 rounded-lg p-4 mb-6">
        <h3 className="text-white font-bold mb-4">📊 AI Wellness Summary</h3>
        <div className="flex gap-3 mb-4">
          <div className="flex-1">
            <label className="text-slate-300 text-xs font-bold mb-2 block">
              Start Date
            </label>
            <input
              type="date"
              value={reportDateRange.startDate}
              onChange={(e) =>
                setReportDateRange({ ...reportDateRange, startDate: e.target.value })
              }
              className="w-full px-3 py-2 bg-slate-600 text-white rounded-lg border border-slate-500 text-sm"
            />
          </div>
          <div className="flex-1">
            <label className="text-slate-300 text-xs font-bold mb-2 block">
              End Date
            </label>
            <input
              type="date"
              value={reportDateRange.endDate}
              onChange={(e) =>
                setReportDateRange({ ...reportDateRange, endDate: e.target.value })
              }
              className="w-full px-3 py-2 bg-slate-600 text-white rounded-lg border border-slate-500 text-sm"
            />
          </div>
        </div>
        <button
          onClick={generateReport}
          disabled={generatingReport}
          className={`w-full px-4 py-3 rounded-lg font-bold text-white transition-all ${
            generatingReport
              ? "bg-gray-600 cursor-not-allowed"
              : "bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 shadow-lg"
          }`}
        >
          {generatingReport ? "⏳ Creating Summary..." : "📄 Create Wellness Summary"}
        </button>
      </div>

      {/* Entries for Selected Date */}
      <div className="flex-1 overflow-y-auto">
        <h2 className="text-white text-2xl font-bold mb-6">
          📅 {new Date(selectedDate).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </h2>
        {selectedDateEntries.length === 0 ? (
          <div className="bg-slate-700 rounded-xl p-6 text-center">
            <p className="text-slate-400">No entries for this date</p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-slate-300 text-sm mb-4">
              {selectedDateEntries.length} entr{selectedDateEntries.length === 1 ? 'y' : 'ies'}
            </p>
            {selectedDateEntries.map((entry) => (
              <div
                key={entry.id}
                className={`${getIssueTypeColor(entry.type)} rounded-lg p-4`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="text-white font-bold text-lg capitalize">
                      {entry.bodyPart}
                    </p>
                    <p className="text-white text-xs font-semibold uppercase opacity-75 mt-1">
                      {entry.type}
                    </p>
                    <p className="text-white text-xs opacity-75 mt-1">
                      {new Date(entry.createdAt).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteIssue(entry.bodyPart, entry.id)}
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
    </div>
  );
}
