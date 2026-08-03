'use client'

import { useState } from 'react'
import { RotateCw } from 'lucide-react'

const FRONT_REGIONS = [
  { id: 'Head', d: 'M150,14 C168,14 181,28 181,47 C181,66 168,80 150,80 C132,80 119,66 119,47 C119,28 132,14 150,14 Z' },
  { id: 'Neck', d: 'M137,74 Q150,84 163,74 L165,98 Q150,107 135,98 Z' },
  { id: 'Chest', d: 'M112,92 Q150,79 188,92 L194,162 Q150,178 106,162 Z' },
  { id: 'Abdomen', d: 'M106,162 Q150,178 194,162 L187,232 Q150,245 113,232 Z' },
  { id: 'Left Hip', d: 'M113,232 Q150,245 187,232 L179,262 Q150,271 121,262 Z', mirror: true, mergedLabel: 'Pelvis' },
  { id: 'Right Hip', d: '', skip: true },
// Smaller shoulders
  { id: 'Left Shoulder', d: 'M118,94 C106,92 94,100 88,112 C84,122 86,134 96,140 L108,134 C106,120 110,104 118,94 Z' },
  { id: 'Right Shoulder', d: 'M182,94 C194,92 206,100 212,112 C216,122 214,134 204,140 L192,134 C194,120 190,104 182,94 Z' },
// Left arm (moved upward)
  { id: 'Left Upper Arm', d: 'M96,138 C90,158 88,180 88,205 L106,207 C108,182 112,160 118,140 Z' },
  { id: 'Left Elbow', d: 'M86,205 C78,211 78,223 86,231 C94,239 106,237 112,227 C116,217 110,207 100,203 Z' },  
  { id: 'Left Forearm', d: 'M88,231 C82,254 80,280 80,310 L100,310 C102,282 106,256 112,231 Z' },
  { id: 'Left Hand', d: 'M72,310 C72,300 80,292 90,292 C100,292 108,300 108,310 C108,322 98,332 86,332 C76,332 70,322 72,310 Z' },
// Right arm (reduced by 15%)
  { id: 'Right Upper Arm', d: 'M204,138 C210,158 212,180 212,205 L196,207 C194,182 190,160 184,140 Z' },
  { id: 'Right Elbow', d: 'M214,205 C222,211 222,223 214,231 C206,239 194,237 188,227 C184,217 190,207 200,203 Z' },
  { id: 'Right Forearm', d: 'M212,231 C218,254 220,280 220,310 L200,310 C198,282 194,256 188,231 Z' },
  { id: 'Right Hand', d: 'M228,310 C228,300 220,292 210,292 C200,292 192,300 192,310 C192,322 202,332 214,332 C224,332 230,322 228,310 Z' },
  { id: 'Pelvis', d: 'M113,232 Q150,245 187,232 L179,262 Q150,271 121,262 Z' },
  { id: 'Left Thigh', d: 'M121,262 C114,292 109,322 107,352 L138,354 C138,326 136,296 133,264 Z' },
  { id: 'Right Thigh', d: 'M179,262 C186,292 191,322 193,352 L162,354 C162,326 164,296 167,264 Z' },
  { id: 'Left Knee', d: 'M108,356 C108,347 116,340 124,340 C132,340 138,348 137,357 C136,366 128,373 120,372 C112,371 108,364 108,356 Z' },
  { id: 'Right Knee', d: 'M192,356 C192,347 184,340 176,340 C168,340 162,348 163,357 C164,366 172,373 180,372 C188,371 192,364 192,356 Z' },
  { id: 'Left Shin', d: 'M110,376 C108,406 106,436 105,462 L133,462 C132,434 132,404 135,376 Z' },
  { id: 'Right Shin', d: 'M190,376 C192,406 194,436 195,462 L167,462 C168,434 168,404 165,376 Z' },
  { id: 'Left Foot', d: 'M100,468 Q94,478 100,488 L136,488 Q142,478 138,468 Z' },
  { id: 'Right Foot', d: 'M200,468 Q206,478 200,488 L164,488 Q158,478 162,468 Z' },
]

const BACK_REGIONS = [
  { id: 'Head (back)', d: 'M150,14 C168,14 181,28 181,47 C181,66 168,80 150,80 C132,80 119,66 119,47 C119,28 132,14 150,14 Z' },
  { id: 'Neck (back)', d: 'M137,74 Q150,84 163,74 L165,98 Q150,107 135,98 Z' },
  { id: 'Upper Back', d: 'M112,92 Q150,79 188,92 L194,162 Q150,178 106,162 Z' },
  { id: 'Lower Back', d: 'M106,162 Q150,178 194,162 L187,232 Q150,245 113,232 Z' },
  { id: 'Glutes', d: 'M113,232 Q150,245 187,232 L179,262 Q150,271 121,262 Z' },
// Smaller shoulders
  { id: 'Left Shoulder (back)', d: 'M118,94 C106,92 94,100 88,112 C84,122 86,134 96,140 L108,134 C106,120 110,104 118,94 Z' },
  { id: 'Right Shoulder (back)', d: 'M182,94 C194,92 206,100 212,112 C216,122 214,134 204,140 L192,134 C194,120 190,104 182,94 Z' },
  { id: 'Left Upper Arm (back)', d: 'M96,138 C90,158 88,180 88,205 L106,207 C108,182 112,160 118,140 Z' },
  { id: 'Left Elbow (back)', d: 'M86,205 C78,211 78,223 86,231 C94,239 106,237 112,227 C116,217 110,207 100,203 Z' },  
  { id: 'Left Forearm (back)', d: 'M88,231 C82,254 80,280 80,310 L100,310 C102,282 106,256 112,231 Z' },
  { id: 'Left Hand (back)', d: 'M72,310 C72,300 80,292 90,292 C100,292 108,300 108,310 C108,322 98,332 86,332 C76,332 70,322 72,310 Z' },
// Right arm (reduced by 15%)
  { id: 'Right Upper Arm (back)', d: 'M204,138 C210,158 212,180 212,205 L196,207 C194,182 190,160 184,140 Z' },
  { id: 'Right Elbow (back)', d: 'M214,205 C222,211 222,223 214,231 C206,239 194,237 188,227 C184,217 190,207 200,203 Z' },
  { id: 'Right Forearm (back)', d: 'M212,231 C218,254 220,280 220,310 L200,310 C198,282 194,256 188,231 Z' },
  { id: 'Right Hand', d: 'M228,310 C228,300 220,292 210,292 C200,292 192,300 192,310 C192,322 202,332 214,332 C224,332 230,322 228,310 Z' },
  
  { id: 'Left Hamstring', d: 'M121,262 C114,292 109,322 107,352 L138,354 C138,326 136,296 133,264 Z' },
  { id: 'Right Hamstring', d: 'M179,262 C186,292 191,322 193,352 L162,354 C162,326 164,296 167,264 Z' },
  { id: 'Left Knee (back)', d: 'M108,356 C108,347 116,340 124,340 C132,340 138,348 137,357 C136,366 128,373 120,372 C112,371 108,364 108,356 Z' },
  { id: 'Right Knee (back)', d: 'M192,356 C192,347 184,340 176,340 C168,340 162,348 163,357 C164,366 172,373 180,372 C188,371 192,364 192,356 Z' },
  { id: 'Left Calf', d: 'M110,376 C108,406 106,436 105,462 L133,462 C132,434 132,404 135,376 Z' },
  { id: 'Right Calf', d: 'M190,376 C192,406 194,436 195,462 L167,462 C168,434 168,404 165,376 Z' },
  { id: 'Left Heel', d: 'M100,468 Q94,478 100,488 L136,488 Q142,478 138,468 Z' },
  { id: 'Right Heel', d: 'M200,468 Q206,478 200,488 L164,488 Q158,478 162,468 Z' },
]

export default function BodyMap() {
  const [selectedAreas, setSelectedAreas] = useState([])
  const [view, setView] = useState('front')

  const toggleArea = (area) => {
    setSelectedAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    )
  }

  const isSelected = (area) => selectedAreas.includes(area)
  const regions = (view === 'front' ? FRONT_REGIONS : BACK_REGIONS).filter((r) => !r.skip)

  return (
    <div
      className="min-h-screen w-full flex flex-col items-center py-12 px-4"
      style={{
        background: 'radial-gradient(circle at 50% 0%, #16223d 0%, #0a0f1e 60%, #060a14 100%)',
      }}
    >
      <div className="flex flex-col items-center max-w-md w-full">
        <p className="text-xs tracking-[0.3em] uppercase text-teal-400/70 font-medium mb-2">
          Pain locator
        </p>
        <h2 className="text-2xl font-semibold text-slate-100 mb-1">Tap where it hurts</h2>
        <p className="text-sm text-slate-500 mb-6">Select as many regions as you need</p>

        <div className="flex bg-slate-900/60 border border-slate-800 rounded-full p-1 mb-6">
          {['front', 'back'].map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-5 py-1.5 text-sm rounded-full transition-all duration-200 ${
                view === v
                  ? 'bg-teal-500/90 text-slate-950 font-medium'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {v === 'front' ? 'Front' : 'Back'}
            </button>
          ))}
        </div>

        <div className="relative">
          <svg viewBox="0 0 300 500" className="w-64 h-auto drop-shadow-2xl">
            <defs>
              <linearGradient id="bodyFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3f4d67" />
                <stop offset="100%" stopColor="#2a3347" />
              </linearGradient>
              <filter id="glow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {regions.map((r) => {
              const selected = isSelected(r.id)
              return (
                <path
                  key={r.id}
                  d={r.d}
                  fill={selected ? '#fb7185' : 'url(#bodyFill)'}
                  stroke={selected ? '#fecdd3' : '#1e293b'}
                  strokeWidth={selected ? 1.5 : 1}
                  filter={selected ? 'url(#glow)' : undefined}
                  onClick={() => toggleArea(r.id)}
                  className="cursor-pointer transition-all duration-200 hover:brightness-125"
                  style={selected ? { animation: 'pulse-glow 1.8s ease-in-out infinite' } : undefined}
                />
              )
            })}
          </svg>

          <button
            onClick={() => setView((v) => (v === 'front' ? 'back' : 'front'))}
            className="absolute -right-2 top-0 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 rounded-full p-2 text-slate-300 transition-colors"
            aria-label="Flip view"
          >
            <RotateCw size={16} />
          </button>
        </div>

        <div className="mt-8 w-full">
          <p className="text-xs tracking-widest uppercase text-slate-500 mb-3 text-center">
            Selected regions
          </p>
          <div className="flex flex-wrap justify-center gap-2 min-h-[2.5rem]">
            {selectedAreas.length === 0 ? (
              <span className="text-slate-600 text-sm">None yet</span>
            ) : (
              selectedAreas.map((area) => (
                <button
                  key={area}
                  onClick={() => toggleArea(area)}
                  className="group px-3 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-1.5 hover:bg-rose-500/20 transition-colors"
                >
                  {area}
                  <span className="text-rose-400/60 group-hover:text-rose-300">×</span>
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse-glow {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.75; }
        }
      `}</style>
    </div>
  )
}