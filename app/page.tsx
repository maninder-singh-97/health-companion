export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 p-8">
      <div className="max-w-4xl mx-auto">

        <h1 className="text-4xl font-bold text-slate-800">
          🩺 Health Companion
        </h1>

        <p className="text-slate-500 mt-2">
          Track chronic pain, symptoms, and your daily health.
        </p>

        <div className="grid md:grid-cols-2 gap-6 mt-10">

          {/* Pain Card */}
          <div className="bg-white rounded-3xl shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-5">
              Current Pain
            </h2>

            <div className="flex items-center justify-between">
              <span className="text-gray-500">
                Pain Level
              </span>

              <span className="text-3xl font-bold text-red-500">
                6/10
              </span>
            </div>

            <div className="mt-6">
              <p className="text-gray-500 mb-3">
                Areas
              </p>

              <div className="flex gap-2 flex-wrap">
                <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full">
                  Lower Back
                </span>

                <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full">
                  Neck
                </span>

                <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full">
                  Shoulder
                </span>
              </div>
            </div>
          </div>

          {/* Symptoms */}
          <div className="bg-white rounded-3xl shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-5">
              Today's Symptoms
            </h2>

            <div className="space-y-3 text-gray-600">
              <p>✅ Fatigue</p>
              <p>✅ Headache</p>
              <p>✅ Muscle Stiffness</p>
              <p>⬜ Dizziness</p>
              <p>⬜ Fever</p>
            </div>
          </div>

        </div>

        {/* CTA */}

        <button className="mt-8 bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl font-semibold shadow-lg transition">
          + Log New Entry
        </button>

      </div>
    </main>
  );
}