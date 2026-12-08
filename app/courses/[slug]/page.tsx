"use client";

import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import {
  readErrorMessage,
  type CourseRecord,
} from "../../../components/CourseCatalog";

type CourseModule = {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  module_order: number;
};

type CourseLesson = {
  id: string;
  module_id: string;
  title: string;
  slug: string;
  description: string | null;
  lesson_order: number;
  estimated_minutes: number | null;
  xp_reward: number | null;
};

export default function CourseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [course, setCourse] = useState<CourseRecord | null>(null);
  const [modules, setModules] = useState<CourseModule[]>([]);
  const [lessons, setLessons] = useState<CourseLesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadCourse() {
      setLoading(true);
      setNotFound(false);
      setErrorMessage("");
      setCourse(null);
      setModules([]);
      setLessons([]);

      try {
        const { data: courseData, error: courseError } = await supabase
          .from("courses")
          .select(
            "id, title, slug, description, category, difficulty, estimated_hours, modules_count, thumbnail_url"
          )
          .eq("slug", slug)
          .maybeSingle();

        if (courseError) {
          throw courseError;
        }

        if (!courseData) {
          if (active) {
            setNotFound(true);
          }
          return;
        }

        const { data: moduleData, error: moduleError } = await supabase
          .from("modules")
          .select("id, course_id, title, description, module_order")
          .eq("course_id", courseData.id)
          .order("module_order", { ascending: true });

        if (moduleError) {
          throw moduleError;
        }

        const orderedModules: CourseModule[] = moduleData ?? [];
        let orderedLessons: CourseLesson[] = [];

        if (orderedModules.length > 0) {
          const { data: lessonData, error: lessonError } = await supabase
            .from("lessons")
            .select(
              "id, module_id, title, slug, description, lesson_order, estimated_minutes, xp_reward"
            )
            .in(
              "module_id",
              orderedModules.map((module) => module.id)
            )
            .order("lesson_order", { ascending: true });

          if (lessonError) {
            throw lessonError;
          }

          orderedLessons = lessonData ?? [];
        }

        if (active) {
          setCourse(courseData);
          setModules(orderedModules);
          setLessons(orderedLessons);
        }
      } catch (error) {
        if (active) {
          setErrorMessage(readErrorMessage(error));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadCourse();

    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <main className="min-h-screen bg-black text-white">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-xl font-bold tracking-[0.25em]">
            NEXORA
          </Link>
          <Link
            href="/courses"
            className="rounded-full border border-white/20 px-5 py-2 text-sm text-gray-300 transition hover:bg-white hover:text-black"
          >
            All Courses
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-6 py-10 md:py-14">
        {loading && (
          <p className="py-20 text-center text-gray-400" role="status">
            Loading course...
          </p>
        )}

        {!loading && errorMessage && (
          <div
            className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6 text-center"
            role="alert"
          >
            <h1 className="text-xl font-semibold text-red-300">
              Unable to load course
            </h1>
            <p className="mt-3 text-sm text-gray-300">{errorMessage}</p>
            <Link
              href="/courses"
              className="mt-6 inline-flex rounded-full border border-white/20 px-5 py-2 text-sm hover:bg-white/10"
            >
              Return to Courses
            </Link>
          </div>
        )}

        {!loading && !errorMessage && notFound && (
          <div className="py-20 text-center">
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">
              Course Not Found
            </p>
            <h1 className="mt-4 text-3xl font-bold">
              This course isn&apos;t available.
            </h1>
            <p className="mt-3 text-gray-400">
              The course may have been removed or the link may be incorrect.
            </p>
            <Link
              href="/courses"
              className="mt-7 inline-flex rounded-full border border-white/20 px-6 py-3 text-sm transition hover:bg-white/10"
            >
              Browse Courses
            </Link>
          </div>
        )}

        {!loading && !errorMessage && !notFound && course && (
          <>
            <Link
              href="/courses"
              className="text-sm text-gray-400 transition hover:text-cyan-300"
            >
              ← All Courses
            </Link>

            <div className="mt-6 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03]">
              {course.thumbnail_url && (
                <div className="relative h-52 bg-white/5 sm:h-72">
                  <Image
                    src={course.thumbnail_url}
                    alt={`${course.title} course thumbnail`}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, 1024px"
                    className="object-cover"
                  />
                </div>
              )}

              <div className="p-6 sm:p-10">
                {course.category && (
                  <p className="text-sm uppercase tracking-[0.25em] text-cyan-400">
                    {course.category}
                  </p>
                )}
                <h1 className="mt-3 text-3xl font-bold md:text-5xl">
                  {course.title}
                </h1>
                <p className="mt-5 max-w-3xl leading-7 text-gray-300">
                  {course.description || "No course description is available."}
                </p>

                <div className="mt-7 flex flex-wrap gap-3 text-sm text-gray-300">
                  {course.difficulty && (
                    <span className="rounded-full border border-white/15 bg-white/5 px-4 py-2">
                      {course.difficulty}
                    </span>
                  )}
                  {course.estimated_hours !== null && (
                    <span className="rounded-full border border-white/15 bg-white/5 px-4 py-2">
                      {course.estimated_hours} hours
                    </span>
                  )}
                  <span className="rounded-full border border-white/15 bg-white/5 px-4 py-2">
                    {modules.length} {modules.length === 1 ? "module" : "modules"}
                  </span>
                </div>
              </div>
            </div>

            <section className="mt-12">
              <div className="mb-6">
                <p className="text-sm uppercase tracking-[0.25em] text-cyan-400">
                  Curriculum
                </p>
                <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                  Modules and Lessons
                </h2>
              </div>

              {modules.length === 0 ? (
                <p className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-gray-400">
                  This course does not have any modules yet.
                </p>
              ) : (
                <div className="space-y-5">
                  {modules.map((module, index) => {
                    const moduleLessons = lessons.filter(
                      (lesson) => lesson.module_id === module.id
                    );

                    return (
                      <article
                        key={module.id}
                        className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-7"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-xs uppercase tracking-[0.2em] text-gray-500">
                              Module {module.module_order || index + 1}
                            </p>
                            <h3 className="mt-2 text-xl font-semibold">
                              {module.title}
                            </h3>
                            {module.description && (
                              <p className="mt-2 text-sm leading-6 text-gray-400">
                                {module.description}
                              </p>
                            )}
                          </div>
                          <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-gray-400">
                            {moduleLessons.length}{" "}
                            {moduleLessons.length === 1 ? "lesson" : "lessons"}
                          </span>
                        </div>

                        {moduleLessons.length === 0 ? (
                          <p className="mt-5 border-t border-white/10 pt-4 text-sm text-gray-500">
                            No lessons in this module yet.
                          </p>
                        ) : (
                          <ol className="mt-5 space-y-3 border-t border-white/10 pt-4">
                            {moduleLessons.map((lesson, lessonIndex) => (
                              <li
                                key={lesson.id}
                                id={`lesson-${lesson.id}`}
                                className="scroll-mt-6"
                              >
                                <Link
                                  href={`#lesson-${lesson.id}`}
                                  className="group/lesson flex flex-col gap-2 rounded-xl border border-white/5 bg-black/30 p-4 transition hover:border-cyan-400/30 hover:bg-white/[0.04] sm:flex-row sm:items-center sm:justify-between"
                                >
                                  <span className="font-medium text-gray-200 group-hover/lesson:text-cyan-200">
                                    <span className="mr-3 text-sm text-gray-500">
                                      {lesson.lesson_order || lessonIndex + 1}.
                                    </span>
                                    {lesson.title}
                                  </span>
                                  <span className="flex gap-3 text-xs text-gray-500">
                                    {lesson.estimated_minutes !== null && (
                                      <span>
                                        {lesson.estimated_minutes} min
                                      </span>
                                    )}
                                    {lesson.xp_reward !== null && (
                                      <span>{lesson.xp_reward} XP</span>
                                    )}
                                  </span>
                                </Link>
                                {lesson.description && (
                                  <p className="px-4 pt-2 text-sm leading-6 text-gray-500">
                                    {lesson.description}
                                  </p>
                                )}
                              </li>
                            ))}
                          </ol>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </section>
    </main>
  );
}
