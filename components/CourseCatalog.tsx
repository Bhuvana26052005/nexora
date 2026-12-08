"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export type CourseRecord = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  category: string | null;
  difficulty: string | null;
  estimated_hours: number | null;
  modules_count: number | null;
  thumbnail_url: string | null;
};

const COURSE_FIELDS =
  "id, title, slug, description, category, difficulty, estimated_hours, modules_count, thumbnail_url";

export function readErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return "Unable to load courses. Please try again.";
}

export default function CourseCatalog({
  previewLimit,
}: {
  previewLimit?: number;
}) {
  const [courses, setCourses] = useState<CourseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadCourses() {
      setLoading(true);
      setErrorMessage("");

      try {
        const { data, error } = await supabase
          .from("courses")
          .select(COURSE_FIELDS)
          .order("title", { ascending: true });

        if (error) {
          throw error;
        }

        if (active) {
          setCourses(data ?? []);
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

    void loadCourses();

    return () => {
      active = false;
    };
  }, []);

  const visibleCourses =
    previewLimit === undefined ? courses : courses.slice(0, previewLimit);

  if (loading) {
    return (
      <p className="py-12 text-center text-gray-400" role="status">
        Loading courses...
      </p>
    );
  }

  if (errorMessage) {
    return (
      <p
        className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-center text-sm text-red-300"
        role="alert"
      >
        Unable to load courses: {errorMessage}
      </p>
    );
  }

  if (courses.length === 0) {
    return (
      <p className="py-12 text-center text-gray-400">
        No courses are available yet. Please check back soon.
      </p>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {visibleCourses.map((course) => (
        <article
          key={course.id}
          className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-purple-400/40 hover:bg-white/[0.06]"
        >
          {course.thumbnail_url ? (
            <div className="relative h-40 overflow-hidden bg-white/5">
              <Image
                src={course.thumbnail_url}
                alt={`${course.title} course thumbnail`}
                fill
                unoptimized
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover transition duration-300 group-hover:scale-105"
              />
            </div>
          ) : (
            <div className="flex h-40 items-center justify-center border-b border-white/10 bg-gradient-to-br from-purple-900/30 via-black to-cyan-900/20">
              <span className="text-4xl text-cyan-400" aria-hidden="true">
                ✦
              </span>
            </div>
          )}

          <div className="flex flex-1 flex-col p-6">
            {course.category && (
              <p className="text-xs uppercase tracking-[0.2em] text-cyan-400">
                {course.category}
              </p>
            )}

            <h3 className="mt-2 text-xl font-semibold text-white">
              {course.title}
            </h3>

            <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-gray-400">
              {course.description || "No course description is available."}
            </p>

            <div className="mt-5 flex flex-wrap gap-2 text-xs text-gray-400">
              {course.difficulty && (
                <span className="rounded-full border border-white/10 px-3 py-1">
                  {course.difficulty}
                </span>
              )}
              {course.estimated_hours !== null && (
                <span className="rounded-full border border-white/10 px-3 py-1">
                  {course.estimated_hours} hours
                </span>
              )}
            </div>

            <Link
              href={`/courses/${encodeURIComponent(course.slug)}`}
              className="mt-6 inline-flex items-center justify-center rounded-full border border-white/20 px-5 py-2.5 text-sm font-medium text-white transition hover:border-cyan-400/50 hover:bg-white/10"
            >
              View Course →
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
