'use client'

import { useState, useEffect } from 'react'
import BodyMap from './components/BodyMap'

export default function Home() {
  const [name, setName] = useState('')
  const [age, setAge] = useState('')
  const [height, setHeight] = useState('')
  const [weight, setWeight] = useState('')
  const [gender, setGender] = useState('')
  const [savedGender, setSavedGender] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)

  const saveProfile = () => {
    const profile = {
      name,
      age,
      height,
      weight,
      gender,
    }

    localStorage.setItem('userProfile', JSON.stringify(profile))
    setSavedGender(gender)
    alert('Profile saved successfully!')
    setProfileOpen(false)
  }

  // Load saved profile when the page opens
  useEffect(() => {
    const savedProfile = localStorage.getItem('userProfile')

    if (savedProfile) {
      const profile = JSON.parse(savedProfile)

      setName(profile.name || '')
      setAge(profile.age || '')
      setHeight(profile.height || '')
      setWeight(profile.weight || '')
      setGender(profile.gender || '')
      setSavedGender(profile.gender || '')

      setProfileOpen(false)
    } else {
      setProfileOpen(true)
    }
  }, [])

  return (
    <main className="min-h-screen bg-slate-950 p-8">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-white">
              🩺 Health Companion
            </h1>

            <p className="text-slate-400 mt-2">
              Track chronic pain and symptoms over time.
            </p>
          </div>

          <div className="flex flex-col items-center">
            <button
              onClick={() => setProfileOpen(true)}
              className="w-12 h-12 rounded-full bg-slate-800 hover:bg-slate-700 text-white text-xl transition"
            >
              👤
            </button>

            <span className="text-slate-400 text-sm mt-2">
              Profile
            </span>
          </div>
        </div>

        {/* Body Map */}
        <div className="mt-16">
          <BodyMap gender={savedGender} />
        </div>

      </div>

      {/* Profile Drawer */}
      {profileOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex justify-end">
          <div className="w-full max-w-md bg-slate-900 border-l border-slate-800 h-full p-6 overflow-y-auto">

            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold text-white">
                Profile
              </h2>

              <button
                onClick={() => setProfileOpen(false)}
                className="text-slate-400 hover:text-white text-2xl"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">

              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <input
                type="number"
                placeholder="Age"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <input
                type="number"
                placeholder="Height (cm)"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <input
                type="number"
                placeholder="Weight (kg)"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>

              <button
                onClick={saveProfile}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-semibold transition duration-200"
              >
                Save Profile
              </button>

            </div>
          </div>
        </div>
      )}

    </main>
  )
}