"use client";

interface AuthScreenProps {
  email: string;
  setEmail: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
  isRegister: boolean;
  setIsRegister: (v: boolean) => void;
  authError: string;
  handleLogin: () => void;
  handleRegister: () => void;
  handleGoogleLogin: () => void;
}

export default function AuthScreen({
  email,
  setEmail,
  password,
  setPassword,
  isRegister,
  setIsRegister,
  authError,
  handleLogin,
  handleRegister,
  handleGoogleLogin,
}: AuthScreenProps) {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-slate-900 to-slate-800">
      <div className="bg-slate-800 rounded-2xl p-8 max-w-md w-full mx-4">
        <h1 className="text-3xl font-bold text-white mb-2 text-center">
          Health Tracker
          </h1>
        <p className="text-slate-400 text-center mb-8 text-sm">
          Track your health patterns and wellness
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
