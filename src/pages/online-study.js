
import React, { useEffect, useState } from "react";
import Layout from "@/components/layout/Layout";
import { motion, AnimatePresence } from "framer-motion";

import {
  BookOpen,
  ExternalLink,
  GraduationCap,
  Search,
  Loader2,
  AlertCircle,
  RefreshCw,
  PlayCircle,
  Layers,
  X,
  ChevronRight,
} from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 15,
    },
  },
};

export default function OnlineStudy() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("All");

  // Fetch resources from Google Sheet
  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/online-study", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to load resources");
      }

      setCourses(Array.isArray(data) ? data : []);
      setSelectedCourse("All");

    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // Create unique course categories
  const courseCategories = [
    "All",
    ...new Set(
      courses
        .map((item) => item.course_name?.trim())
        .filter(Boolean)
    ),
  ];

  // Filter resources according to selected course and search
  const filteredCourses = courses.filter((course) => {
    const searchText = search.trim().toLowerCase();

    const title = (course.title || "").toLowerCase();
    const description = (course.description || "").toLowerCase();
    const platform = (course.platform_name || "").toLowerCase();
    const courseName = (course.course_name || "").toLowerCase();

    const matchesSearch =
      title.includes(searchText) ||
      description.includes(searchText) ||
      platform.includes(searchText) ||
      courseName.includes(searchText);

    const matchesCourse =
      selectedCourse === "All" ||
      course.course_name?.trim() === selectedCourse;

    return matchesSearch && matchesCourse;
  });

  return (
    <Layout>
      <div className="min-h-screen bg-slate-50/50 py-16 sm:py-24 relative overflow-hidden">

        {/* Background */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] opacity-20 pointer-events-none">

          <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-indigo-400 rounded-full blur-3xl" />

          <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-400 rounded-full blur-3xl" />

          <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-400 rounded-full blur-3xl" />

        </div>

        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

          {/* Page Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-blue-700 text-sm font-semibold mb-5">

              <GraduationCap className="w-4 h-4" />

              Online Learning Resources

            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl mb-6">

              Online{" "}

              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                Study
              </span>

            </h1>

            <p className="max-w-2xl mx-auto text-lg text-slate-600 leading-relaxed">

              Explore online courses, educational resources and
              learning materials to enhance your knowledge and skills.

            </p>

          </motion.div>

          {/* Search */}
          <div className="max-w-xl mx-auto mb-10">

            <div className="relative">

              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search courses, topics or platforms..."
                className="w-full pl-12 pr-12 py-4 rounded-2xl bg-white border border-slate-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-700"
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              )}

            </div>

          </div>

          {/* Course Categories */}
          {!loading && !error && courseCategories.length > 1 && (

            <div className="mb-12">

              <div className="text-center mb-5">

                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                  Browse By Course
                </h2>

              </div>

              <div className="flex flex-wrap justify-center gap-3">

                {courseCategories.map((courseName) => {

                  const count =
                    courseName === "All"
                      ? courses.length
                      : courses.filter(
                          (item) =>
                            item.course_name?.trim() === courseName
                        ).length;

                  const active = selectedCourse === courseName;

                  return (
                    <button
                      key={courseName}
                      onClick={() => setSelectedCourse(courseName)}
                      className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all duration-300 ${
                        active
                          ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20 -translate-y-0.5"
                          : "bg-white text-slate-600 border border-slate-200 hover:border-blue-300 hover:text-blue-600 hover:shadow-md"
                      }`}
                    >

                      {courseName === "All" ? (
                        <Layers className="w-4 h-4" />
                      ) : (
                        <BookOpen className="w-4 h-4" />
                      )}

                      {courseName}

                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          active
                            ? "bg-white/20 text-white"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {count}
                      </span>

                    </button>
                  );
                })}

              </div>

            </div>
          )}

          {/* Loading */}
          {loading && (

            <div className="flex flex-col items-center justify-center py-24">

              <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />

              <p className="text-slate-500 font-medium">
                Loading study resources...
              </p>

            </div>

          )}

          {/* Error */}
          {!loading && error && (

            <div className="max-w-lg mx-auto text-center bg-white rounded-2xl border border-red-100 p-8 shadow-sm">

              <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />

              <h2 className="text-xl font-bold text-slate-800 mb-2">
                Unable to Load Resources
              </h2>

              <p className="text-slate-500 text-sm mb-6">
                {error}
              </p>

              <button
                onClick={fetchCourses}
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                Try Again
              </button>

            </div>

          )}

          {/* Resources Section */}
          {!loading && !error && (

            <>

              {/* Section Heading */}
              <div className="flex flex-wrap justify-between items-center gap-4 mb-7">

                <div>

                  <h2 className="text-xl font-bold text-slate-900">
                    {selectedCourse === "All"
                      ? "All Learning Resources"
                      : selectedCourse}
                  </h2>

                  <p className="text-sm text-slate-500 mt-1">
                    {filteredCourses.length} resources found
                  </p>

                </div>

                <button
                  onClick={fetchCourses}
                  title="Refresh resources"
                  className="p-3 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-200 transition-all"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>

              </div>

              {/* Resource Cards */}
              {filteredCourses.length > 0 ? (

                <AnimatePresence mode="wait">

                  <motion.div
                    key={selectedCourse + search}
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3"
                  >

                    {filteredCourses.map((course) => (

                      <motion.div
                        key={course.id}
                        variants={itemVariants}
                        className="group relative bg-white rounded-2xl shadow-sm border border-slate-200/70 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
                      >

                        {/* Top Gradient */}
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500 z-20" />

                        {/* Image */}
                        <div className="relative h-52 bg-gradient-to-br from-blue-100 via-indigo-100 to-purple-100 overflow-hidden flex items-center justify-center">

                          <div className="absolute inset-0 flex flex-col items-center justify-center text-blue-300">

                            <BookOpen className="w-16 h-16 mb-2" />

                            <span className="text-xs font-semibold">
                              Online Learning
                            </span>

                          </div>

                          <img
                            src={
                              course.image_name
                                ? `/images/onlinestudy/${encodeURIComponent(course.image_name)}`
                                : "/images/onlinestudy/default.jpg"
                            }
                            alt={course.title}
                            loading="lazy"
                            onError={(e) => {
                              if (
                                !e.currentTarget.dataset.fallback &&
                                course.image_name
                              ) {
                                e.currentTarget.dataset.fallback = "true";
                                e.currentTarget.src =
                                  "/images/onlinestudy/default.jpg";
                              } else {
                                e.currentTarget.style.display = "none";
                              }
                            }}
                            className="relative z-10 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />

                          {/* Platform Badge */}
                          {course.platform_name && (

                            <div className="absolute top-4 left-4 z-20">

                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/95 backdrop-blur text-blue-700 text-xs font-bold shadow-sm">

                                <Layers className="w-3.5 h-3.5" />

                                {course.platform_name}

                              </span>

                            </div>

                          )}

                        </div>

                        {/* Card Content */}
                        <div className="p-6 flex flex-col flex-1">

                          {/* Course Name */}
                          {course.course_name && (

                            <div className="mb-3">

                              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg">

                                <GraduationCap className="w-3.5 h-3.5" />

                                {course.course_name}

                              </span>

                            </div>

                          )}

                          {/* Resource Title */}
                          <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-blue-600 transition-colors leading-snug">

                            {course.title || "Learning Resource"}

                          </h3>

                          {/* Description */}
                          {course.description && (

                            <p className="text-sm text-slate-600 leading-relaxed mb-6 flex-1">

                              {course.description}

                            </p>

                          )}

                          {/* Learning Link */}
                          {course.link && (

                            <a
                              href={course.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-auto flex items-center justify-center gap-2 w-full py-3 px-5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-sm hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md shadow-blue-500/20"
                            >

                              <PlayCircle className="w-4 h-4" />

                              Start Learning

                              <ExternalLink className="w-4 h-4 ml-auto" />

                            </a>

                          )}

                        </div>

                      </motion.div>

                    ))}

                  </motion.div>

                </AnimatePresence>

              ) : (

                <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">

                  <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />

                  <h3 className="text-xl font-bold text-slate-800 mb-2">
                    No Resources Found
                  </h3>

                  <p className="text-slate-500 text-sm">
                    No resources available in this course.
                  </p>

                  <button
                    onClick={() => {
                      setSelectedCourse("All");
                      setSearch("");
                    }}
                    className="mt-5 text-blue-600 font-semibold text-sm hover:underline"
                  >
                    View All Resources
                  </button>

                </div>

              )}

            </>

          )}

        </div>
      </div>
    </Layout>
  );
}
