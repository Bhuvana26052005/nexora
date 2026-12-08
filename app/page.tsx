import Link from "next/link";

const stars = [
  { left: "5%", top: "12%", size: 2, delay: "0s" },
  { left: "12%", top: "30%", size: 1, delay: "1s" },
  { left: "18%", top: "8%", size: 2, delay: "2s" },
  { left: "25%", top: "45%", size: 1, delay: "0.5s" },
  { left: "32%", top: "18%", size: 2, delay: "1.5s" },
  { left: "40%", top: "35%", size: 1, delay: "2.5s" },
  { left: "48%", top: "10%", size: 2, delay: "0.8s" },
  { left: "55%", top: "42%", size: 1, delay: "1.8s" },
  { left: "63%", top: "20%", size: 2, delay: "2.8s" },
  { left: "70%", top: "50%", size: 1, delay: "0.3s" },
  { left: "78%", top: "15%", size: 2, delay: "1.3s" },
  { left: "85%", top: "35%", size: 1, delay: "2.3s" },
  { left: "92%", top: "10%", size: 2, delay: "0.7s" },
  { left: "8%", top: "65%", size: 1, delay: "1.7s" },
  { left: "20%", top: "80%", size: 2, delay: "2.7s" },
  { left: "35%", top: "70%", size: 1, delay: "0.2s" },
  { left: "50%", top: "85%", size: 2, delay: "1.2s" },
  { left: "65%", top: "72%", size: 1, delay: "2.2s" },
  { left: "80%", top: "82%", size: 2, delay: "0.6s" },
  { left: "95%", top: "68%", size: 1, delay: "1.6s" },
  { left: "15%", top: "52%", size: 2, delay: "2.6s" },
  { left: "45%", top: "55%", size: 1, delay: "0.4s" },
  { left: "75%", top: "60%", size: 2, delay: "1.4s" },
  { left: "88%", top: "75%", size: 1, delay: "2.4s" },
];

const courses = [
  {
    title: "Programming",
    description: "Master programming fundamentals and modern languages.",
    icon: "⌘",
  },
  {
    title: "Data Structures",
    description: "Build strong foundations in algorithms and problem solving.",
    icon: "◇",
  },
  {
    title: "Artificial Intelligence",
    description: "Explore AI, machine learning and intelligent systems.",
    icon: "✦",
  },
  {
    title: "Web Development",
    description: "Create modern websites and full-stack applications.",
    icon: "◉",
  },
  {
    title: "Data Science",
    description: "Learn data analysis, visualization and machine learning.",
    icon: "▣",
  },
  {
    title: "Database Systems",
    description: "Understand SQL, DBMS and data management.",
    icon: "▤",
  },
  {
    title: "Cloud & DevOps",
    description: "Learn cloud platforms, deployment and DevOps.",
    icon: "☁",
  },
  {
    title: "Cybersecurity",
    description: "Understand security, networks and ethical hacking.",
    icon: "◈",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-black text-white">

      {/* ================= STAR FIELD ================= */}
      <div className="pointer-events-none fixed inset-0 z-0">

        {stars.map((star, index) => (
          <span
            key={index}
            className="absolute animate-pulse rounded-full bg-white"
            style={{
              left: star.left,
              top: star.top,
              width: `${star.size}px`,
              height: `${star.size}px`,
              animationDelay: star.delay,
              boxShadow: "0 0 8px 2px rgba(255,255,255,0.8)",
            }}
          />
        ))}

        <div className="absolute left-[-10%] top-[10%] h-[500px] w-[500px] rounded-full bg-purple-700/20 blur-[150px]" />

        <div className="absolute right-[-10%] top-[20%] h-[500px] w-[500px] rounded-full bg-blue-700/20 blur-[150px]" />

        <div className="absolute bottom-[-10%] left-[35%] h-[500px] w-[500px] rounded-full bg-cyan-700/10 blur-[150px]" />

      </div>

      {/* ================= NAVBAR ================= */}
      <nav className="relative z-20 flex items-center justify-between border-b border-white/10 px-6 py-5 md:px-12">

        {/* Logo */}
        <Link
          href="/"
          className="text-2xl font-bold tracking-[0.3em] text-white"
        >
          NEXORA
        </Link>

        {/* Navigation Links */}
        <div className="hidden items-center gap-8 md:flex">

          <Link
            href="/"
            className="text-sm text-gray-300 transition hover:text-white"
          >
            Home
          </Link>

          <Link
            href="#courses"
            className="text-sm text-gray-300 transition hover:text-white"
          >
            Courses
          </Link>

          <Link
            href="/coding"
            className="text-sm text-gray-300 transition hover:text-cyan-400"
          >
            Coding Playground
          </Link>

          <Link
            href="#ai-tutor"
            className="text-sm text-gray-300 transition hover:text-white"
          >
            AI Tutor
          </Link>

          <Link
            href="#about"
            className="text-sm text-gray-300 transition hover:text-white"
          >
            About
          </Link>

        </div>

        {/* Sign Up Button */}
        <Link
          href="/signup"
          className="rounded-full border border-white/20 px-5 py-2 text-sm text-white transition hover:bg-white/10"
        >
          Sign Up
        </Link>

      </nav>

      {/* ================= HERO ================= */}
      <section className="relative z-10 flex min-h-[85vh] items-center justify-center px-6 text-center">

        <div className="max-w-5xl">

          {/* Small Label */}
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm text-gray-300 backdrop-blur">

            <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />

            The Future of Technical Learning

          </div>

          {/* Heading */}
          <h1 className="text-5xl font-bold leading-tight tracking-tight md:text-7xl lg:text-8xl">

            The Interactive

            <br />

            <span className="bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Learning Universe
            </span>

          </h1>

          {/* Description */}
          <p className="mx-auto mt-8 max-w-2xl text-lg leading-8 text-gray-400 md:text-xl">
            Learn programming, AI, data science, web development and more
            through an interactive universe designed for the next generation
            of developers.
          </p>

          {/* Hero Buttons */}
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">

            {/* Enter NEXORA → Sign Up */}
            <Link
              href="/signup"
              className="rounded-full bg-white px-8 py-4 font-semibold text-black transition hover:scale-105 hover:bg-gray-200"
            >
              Enter NEXORA →
            </Link>

            {/* Explore Courses */}
            <Link
              href="#courses"
              className="rounded-full border border-white/20 bg-white/5 px-8 py-4 font-semibold text-white backdrop-blur transition hover:bg-white/10"
            >
              Explore Courses
            </Link>

          </div>

          <p className="mt-6 text-sm text-gray-600">
            Create your account and start your journey through NEXORA.
          </p>

        </div>

      </section>

      {/* ================= COURSES ================= */}
      <section
        id="courses"
        className="relative z-10 px-6 py-24 md:px-12"
      >

        <div className="mx-auto max-w-7xl">

          <div className="mb-14 text-center">

            <p className="mb-3 text-sm uppercase tracking-[0.3em] text-cyan-400">
              Explore
            </p>

            <h2 className="text-4xl font-bold md:text-5xl">
              Knowledge Domains
            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-gray-400">
              Explore the technologies and concepts that shape the world of
              software engineering.
            </p>

          </div>

          {/* Course Cards */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

            {courses.map((course) => (

              <div
                key={course.title}
                className="group rounded-2xl border border-white/10 bg-white/[0.03] p-7 backdrop-blur transition duration-300 hover:-translate-y-2 hover:border-purple-400/40 hover:bg-white/[0.06]"
              >

                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-2xl text-cyan-400">
                  {course.icon}
                </div>

                <h3 className="text-xl font-semibold">
                  {course.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-gray-400">
                  {course.description}
                </p>

                <Link
                  href="/signup"
                  className="mt-6 inline-block text-sm font-medium text-cyan-400 opacity-0 transition group-hover:opacity-100"
                >
                  Start Learning →
                </Link>

              </div>

            ))}

          </div>

        </div>

      </section>

      {/* ================= AI TUTOR ================= */}
      <section
        id="ai-tutor"
        className="relative z-10 px-6 py-28 md:px-12"
      >

        <div className="mx-auto max-w-6xl">

          <div className="relative overflow-hidden rounded-3xl border border-purple-400/20 bg-gradient-to-br from-purple-900/20 via-black to-blue-900/20 p-10 md:p-16">

            <div className="absolute right-[-100px] top-[-100px] h-[300px] w-[300px] rounded-full bg-purple-600/20 blur-[100px]" />

            <div className="relative">

              <p className="text-sm uppercase tracking-[0.3em] text-purple-400">
                AI Powered
              </p>

              <h2 className="mt-4 max-w-3xl text-4xl font-bold md:text-6xl">

                Your Personal

                <br />

                <span className="text-purple-300">
                  AI Tutor
                </span>

              </h2>

              <p className="mt-6 max-w-2xl text-lg leading-8 text-gray-400">
                Ask questions, understand difficult concepts, review your
                code, generate quizzes and get personalized learning guidance
                with your AI-powered learning companion.
              </p>

              <Link
                href="/signup"
                className="mt-8 inline-block rounded-full border border-purple-400/30 bg-purple-500/10 px-7 py-3 font-medium text-purple-200 transition hover:bg-purple-500/20"
              >
                Start Learning →
              </Link>

            </div>

          </div>

        </div>

      </section>

      {/* ================= ABOUT ================= */}
      <section
        id="about"
        className="relative z-10 px-6 py-24 md:px-12"
      >

        <div className="mx-auto max-w-4xl text-center">

          <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">
            About NEXORA
          </p>

          <h2 className="mt-4 text-4xl font-bold md:text-5xl">
            Learn. Explore. Create.
          </h2>

          <p className="mt-6 text-lg leading-8 text-gray-400">
            NEXORA is designed to transform technical education into an
            interactive experience. Instead of simply reading tutorials,
            learners can explore concepts, practice coding, track progress and
            interact with AI.
          </p>

        </div>

      </section>

      {/* ================= FOOTER ================= */}
      <footer className="relative z-10 border-t border-white/10 px-6 py-10 md:px-12">

        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 md:flex-row">

          <div>

            <Link
              href="/"
              className="font-bold tracking-[0.3em]"
            >
              NEXORA
            </Link>

            <p className="mt-2 text-sm text-gray-500">
              The Interactive Learning Universe
            </p>

          </div>

          <div className="flex gap-6 text-sm text-gray-500">

            <Link
              href="#courses"
              className="transition hover:text-white"
            >
              Courses
            </Link>

            <Link
              href="/coding"
              className="transition hover:text-white"
            >
              Coding Playground
            </Link>

            <Link
              href="/signup"
              className="transition hover:text-white"
            >
              Sign Up
            </Link>

          </div>

        </div>

        <div className="mx-auto mt-8 max-w-7xl border-t border-white/5 pt-6 text-center text-xs text-gray-600">
          © 2026 NEXORA. Learn beyond boundaries.
        </div>

      </footer>

    </main>
  );
}