"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function SignInPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    // Sign in with Supabase
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      console.error("Sign in error:", error);

      setMessage(error.message);
      setLoading(false);
      return;
    }

    // Make sure a user was returned
    if (!data.user) {
      setMessage("Login failed. Please try again.");
      setLoading(false);
      return;
    }

    console.log("Login successful:", data.user.id);

    // Go to dashboard
    router.push("/dashboard");
  }

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center px-6">

      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-10">

          <Link
            href="/"
            className="text-3xl font-bold tracking-[0.3em]"
          >
            NEXORA
          </Link>

          <p className="text-gray-400 mt-3">
            Welcome back to your learning universe
          </p>

        </div>

        {/* Sign In Card */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8">

          <h1 className="text-2xl font-semibold mb-2">
            Sign In
          </h1>

          <p className="text-gray-400 mb-8">
            Continue your learning journey.
          </p>

          <form
            onSubmit={handleSignIn}
            className="space-y-5"
          >

            {/* Email */}
            <div>

              <label className="block text-sm text-gray-300 mb-2">
                Email
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                autoComplete="email"
                className="w-full px-4 py-3 rounded-lg bg-black border border-white/20 text-white outline-none focus:border-white/50"
              />

            </div>

            {/* Password */}
            <div>

              <label className="block text-sm text-gray-300 mb-2">
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                autoComplete="current-password"
                className="w-full px-4 py-3 rounded-lg bg-black border border-white/20 text-white outline-none focus:border-white/50"
              />

            </div>

            {/* Error / Message */}
            {message && (
              <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                {message}
              </div>
            )}

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-white text-black font-semibold hover:bg-gray-200 transition disabled:opacity-50"
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>

          </form>

          {/* Sign Up Link */}
          <p className="text-center text-gray-400 mt-7 text-sm">

            Don't have an account?{" "}

            <Link
              href="/signup"
              className="text-white hover:underline"
            >
              Create Account
            </Link>

          </p>

        </div>

        {/* Back Home */}
        <div className="text-center mt-6">

          <Link
            href="/"
            className="text-gray-500 hover:text-white text-sm"
          >
            ← Back to Home
          </Link>

        </div>

      </div>

    </main>
  );
}