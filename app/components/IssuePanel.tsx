"use client";

import { BodyPart, IssueEntry } from "../lib/types";

interface IssuePanelProps {
  selectedPart: string | null;
  setSelectedPart: (id: string | null) => void;
  getBodyPart: (id: string) => BodyPart | undefined;
  showIssueForm: boolean;
  setShowIssueForm: (v: boolean) => void;
  selectedIssueType: "skin" | "bone" | "muscle" | "other" | null;
  setSelectedIssueType: (v: "skin" | "bone" | "muscle" | "other" | null) => void;
  issueDescription: string;
  setIssueDescription: (v: string) => void;
  severityLevel: number;
  setSeverityLevel: (v: number) => void;
  handleSaveIssue: () => void;
  issues: Record<string, IssueEntry[]>;
  showHistory: string | null;
  setShowHistory: (v: string | null) => void;
  getIssueTypeColor: (type: string) => string;
  formatDate: (isoString: string) => string;
  handleDeleteIssue: (bodyPart: string, entryId: string) => void;
  regionOrder: string[];
  groupedByRegion: Record<string, BodyPart[]>;
  expandedRegions: Record<string, boolean>;
  setExpandedRegions: (updater: (prev: Record<string, boolean>) => Record<string, boolean>) => void;
}

export default function IssuePanel({
  selectedPart,
  setSelectedPart,
  getBodyPart,
  showIssueForm,
  setShowIssueForm,
  selectedIssueType,
  setSelectedIssueType,
  issueDescription,
  setIssueDescription,
  severityLevel,
  setSeverityLevel,
  handleSaveIssue,
  issues,
  showHistory,
  setShowHistory,
  getIssueTypeColor,
  formatDate,
  handleDeleteIssue,
  regionOrder,
  groupedByRegion,
  expandedRegions,
  setExpandedRegions,
}: IssuePanelProps) {
  return (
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
                className="w-full px-4 py-4 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold rounded-lg transition-all shadow-lg text-lg"
              >
                <span className="text-2xl mr-2">📝</span>
                Add Entry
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
                      onClick={() => setSelectedIssueType(option.type as "skin" | "bone" | "muscle" | "other")}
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
                <div className="mb-4">
                  <label className="text-white text-sm font-bold mb-2 block">
                    Severity: {severityLevel}/10
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={severityLevel}
                    onChange={(e) => setSeverityLevel(parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>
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
                      setSeverityLevel(5);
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
        {/* Body Parts List - Expandable */}
        <div>
          <h3 className="text-white font-bold mb-4">Body Parts</h3>
          <div className="space-y-3">
            {regionOrder.map((region) =>
              groupedByRegion[region] ? (
                <div key={region}>
                  {/* Region Header with Toggle - BOLD & DISTINCT */}
                  <button
                    onClick={() =>
                      setExpandedRegions((prev) => ({
                        ...prev,
                        [region]: !prev[region],
                      }))
                    }
                    className="w-full flex items-center gap-2 px-4 py-3 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 transition-all text-left shadow-md"
                  >
                    <span className="text-white font-bold text-lg">
                      {expandedRegions[region] ? "▼" : "▶"}
                    </span>
                    <span className="text-white text-sm font-bold uppercase tracking-wide">
                      {region}
                    </span>
                  </button>

                  {/* Expandable Body Parts */}
                  {expandedRegions[region] && (
                    <div className="grid grid-cols-2 gap-2 mt-2 px-1">
                      {groupedByRegion[region].map((part) => (
                        <button
                          key={part.id}
                          onClick={() => {
                            setSelectedPart(part.id);
                            setShowIssueForm(false);
                          }}
                          className={`text-left px-3 py-2 rounded-lg text-xs font-medium transition-all ${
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
                  )}
                </div>
              ) : null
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
  );
}
