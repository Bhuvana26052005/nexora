import Link from "next/link";
import CourseCatalog from "../../components/CourseCatalog";

export default function CoursesPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-xl font-bold tracking-[0.25em]">
            NEXORA
          </Link>
          <Link
            href="/"
            className="rounded-full border border-white/20 px-5 py-2 text-sm text-gray-300 transition hover:bg-white hover:text-black"
          >
            Back to Home
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-12 md:py-16">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">
          Explore
        </p>
        <h1 className="mt-3 text-4xl font-bold md:text-5xl">
          Knowledge Domains
        </h1>
        <p className="mt-4 max-w-2xl text-gray-400">
          Explore courses from the NEXORA learning universe.
        </p>

        <div className="mt-10">
          <CourseCatalog />
        </div>
      </section>
    </main>
  );
}
