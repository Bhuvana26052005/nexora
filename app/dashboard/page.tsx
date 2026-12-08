"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

type Profile = {
  full_name: string | null;
  avatar_url: string | null;
  total_xp: number;
  learning_streak: number;
  courses_started: number;
  problems_solved: number;
  overall_progress: number;
};

export default function DashboardPage() {
  const router = useRouter();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    // Get currently logged-in user
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      router.push("/signin");
      return;
    }

    // Get user's profile
    const { data, error } = await supabase
      .from("profiles")
      .select(
        "full_name, avatar_url, total_xp, learning_streak, courses_started, problems_solved, overall_progress"
      )
      .eq("id", user.id)
      .single();

    if (error) {
       console.error("Profile error:", JSON.stringify(error, null, 2));
      setLoading(false);
      return;
    }

    setProfile(data);
    setLoading(false);
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/signin");
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your dashboard...</p>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">
            Unable to load your profile.
          </p>

          <button
            onClick={() => router.push("/signin")}
            className="px-5 py-2 bg-white text-black rounded-lg"
          >
            Go to Sign In
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white">

      {/* NAVBAR */}
      <nav className="border-b border-white/10 px-8 py-5 flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-[0.25em]">
          NEXORA
        </h1>

        <div className="flex items-center gap-6">
          <button
            onClick={() => router.push("/")}
            className="text-gray-400 hover:text-white"
          >
            Home
          </button>

          <button
            onClick={() => router.push("/coding")}
            className="text-gray-400 hover:text-white"
          >
            Coding Playground
          </button>

          <button
            onClick={handleSignOut}
            className="px-4 py-2 rounded-lg border border-white/20 hover:bg-white hover:text-black transition"
          >
            Sign Out
          </button>
        </div>
      </nav>

      {/* DASHBOARD */}
      <section className="max-w-7xl mx-auto px-8 py-12">

        {/* Welcome */}
        <div className="mb-10">
          <p className="text-gray-500 mb-2">
            Welcome back
          </p>

          <h2 className="text-4xl font-bold">
            {profile.full_name || "Learner"}
          </h2>

          <p className="text-gray-400 mt-3">
            Continue your learning journey with NEXORA.
          </p>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

          <StatCard
            title="Total XP"
            value={profile.total_xp}
            symbol="XP"
          />

          <StatCard
            title="Learning Streak"
            value={profile.learning_streak}
            symbol="Days"
          />

          <StatCard
            title="Courses Started"
            value={profile.courses_started}
            symbol=""
          />

          <StatCard
            title="Problems Solved"
            value={profile.problems_solved}
            symbol=""
          />

        </div>

        {/* OVERALL PROGRESS */}
        <div className="mt-8 bg-white/5 border border-white/10 rounded-2xl p-7">

          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-xl font-semibold">
                Overall Learning Progress
              </h3>

              <p className="text-gray-500 text-sm mt-1">
                Your progress across NEXORA
              </p>
            </div>

            <span className="text-2xl font-bold">
              {profile.overall_progress}%
            </span>
          </div>

          <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all"
              style={{
                width: `${profile.overall_progress}%`,
              }}
            />
          </div>

        </div>

        {/* COURSES */}
        <div className="mt-10">

          <h3 className="text-2xl font-semibold mb-5">
            Explore Learning
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

            <CourseCard
              title="Programming"
              description="Learn programming fundamentals and problem solving."
            />

            <CourseCard
              title="Artificial Intelligence"
              description="Explore AI, machine learning and intelligent systems."
            />

            <CourseCard
              title="Data Science"
              description="Learn data analysis, visualization and machine learning."
            />

            <CourseCard
              title="Web Development"
              description="Build modern websites and web applications."
            />

            <CourseCard
              title="Game Development"
              description="Create interactive games using modern tools."
            />

            <CourseCard
              title="AR / VR"
              description="Explore immersive augmented and virtual reality."
            />

          </div>

        </div>

      </section>

    </main>
  );
}


/* STAT CARD */

function StatCard({
  title,
  value,
  symbol,
}: {
  title: string;
  value: number;
  symbol: string;
}) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6">

      <p className="text-gray-500 text-sm">
        {title}
      </p>

      <div className="flex items-end gap-2 mt-3">

        <span className="text-3xl font-bold">
          {value}
        </span>

        {symbol && (
          <span className="text-gray-500 text-sm mb-1">
            {symbol}
          </span>
        )}

      </div>

    </div>
  );
}


/* COURSE CARD */

function CourseCard({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-white/30 transition">

      <h4 className="text-xl font-semibold">
        {title}
      </h4>

      <p className="text-gray-500 text-sm mt-3 leading-relaxed">
        {description}
      </p>

      <button className="mt-5 text-sm text-white hover:underline">
        Start Learning →
      </button>

    </div>
  );
}