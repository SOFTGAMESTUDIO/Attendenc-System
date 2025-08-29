import React, { useEffect, useState } from "react";
import { useAuth } from "../../auth/authProvider";
import { db } from "../../db/firebaseConfig";
import { collection, getDocs, query, where } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import Layout from "../../components/Layout";
import {
  AcademicCapIcon,
  UserGroupIcon,
  ChartBarIcon,
  ClipboardDocumentCheckIcon,
  ClockIcon,
  CalendarIcon,
  ArrowRightIcon,
} from "@heroicons/react/24/outline";

const HomePage = () => {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({ students: 0, teachers: 0, subjects: 0 });

  // ✅ Fetch profile if user exists
  useEffect(() => {
    const fetchProfile = async () => {
      if (!user?.uid || !user?.email || isAdmin) return;

      try {
        let collectionName = "";
        if (user.email.includes("@sgsteacher.com")) {
          collectionName = "teachers";
        } else if (user.email.includes("@sgs.com")) {
          collectionName = "students";
        } else {
          return;
        }

        const ref = collection(db, collectionName);
        const q = query(ref, where("uid", "==", user.uid));
        const snapshot = await getDocs(q);

        if (!snapshot.empty) {
          setProfile(snapshot.docs[0].data());
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      }
    };

    const fetchStats = async () => {
      try {
        // In a real app, you would fetch actual counts from your database
        const teachersSnapshot = await getDocs(collection(db, "teachers"));
        const studentsSnapshot = await getDocs(collection(db, "students"));
        const subjectsSnapshot = await getDocs(collection(db, "subjects"));

        setStats({
          students: studentsSnapshot.size,
          teachers: teachersSnapshot.size,
          subjects: subjectsSnapshot.size,
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      }
    };

    if (user) {
      fetchProfile();
      fetchStats();
    }
  }, [user, isAdmin]);

  // ✅ Determine role
  const role = isAdmin
    ? "admin"
    : user?.email?.includes("@sgsteacher.com")
    ? "teacher"
    : user?.email?.includes("@sgs.com")
    ? "student"
    : null;

  // Feature cards for unauthenticated users
  const featureCards = [
    {
      title: "Admin Management",
      description:
        "Create and manage students, teachers, and subjects with ease",
      icon: <AcademicCapIcon className="h-8 w-8 text-indigo-600" />,
      color: "bg-indigo-50",
      borderColor: "border-indigo-100",
    },
    {
      title: "Teacher Portal",
      description: "Take attendance, assign marks, and generate reports",
      icon: <UserGroupIcon className="h-8 w-8 text-purple-600" />,
      color: "bg-purple-50",
      borderColor: "border-purple-100",
    },
    {
      title: "Student Access",
      description:
        "View attendance records and percentage rates for all subjects",
      icon: <ChartBarIcon className="h-8 w-8 text-green-600" />,
      color: "bg-green-50",
      borderColor: "border-green-100",
    },
  ];

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          {/* 🔹 No User - Landing Page */}
          {!user && (
            <div className="space-y-16">
              {/* Hero Section */}
              <div className="text-center">
                <h1 className="text-4xl font-bold text-gray-900 sm:text-5xl lg:text-6xl bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
                  Smart Attendance System
                </h1>
                <p className="mt-5 max-w-2xl mx-auto text-xl text-gray-600">
                  Modern attendance management for educational institutions with
                  real-time tracking and reporting.
                </p>
              </div>

              {/* Features Grid */}
              <div className="mt-16">
                <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
                  System Features
                </h2>
                <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                  {featureCards.map((card, index) => (
                    <div key={index} className="group relative">
                      <div
                        className={`absolute -inset-0.5 bg-gradient-to-r from-indigo-400 to-purple-400 rounded-lg blur opacity-25 group-hover:opacity-75 transition duration-300`}
                      ></div>
                      <div className="relative p-6 bg-white rounded-lg shadow-md border ${card.borderColor} h-full">
                        <div className="rounded-full bg-white p-3 shadow-lg inline-flex">
                          {card.icon}
                        </div>
                        <h3 className="mt-4 text-xl font-semibold text-gray-900">
                          {card.title}
                        </h3>
                        <p className="mt-2 text-gray-600">{card.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Stats Section */}
              <div className="bg-white rounded-xl shadow-lg p-8 md:p-12">
                <h2 className="text-3xl font-bold text-center text-gray-900 mb-10">
                  Why Choose Our System?
                </h2>
                <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                  <div className="text-center">
                    <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-50 text-blue-600">
                      <ClockIcon className="h-6 w-6" />
                    </div>
                    <div className="mt-4">
                      <h4 className="text-lg font-medium text-gray-900">
                        Time Efficient
                      </h4>
                      <p className="mt-2 text-gray-600">
                        Reduce manual attendance taking by up to 70%
                      </p>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-50 text-green-600">
                      <ClipboardDocumentCheckIcon className="h-6 w-6" />
                    </div>
                    <div className="mt-4">
                      <h4 className="text-lg font-medium text-gray-900">
                        Accurate Reporting
                      </h4>
                      <p className="mt-2 text-gray-600">
                        Generate precise attendance reports with analytics
                      </p>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-purple-50 text-purple-600">
                      <CalendarIcon className="h-6 w-6" />
                    </div>
                    <div className="mt-4">
                      <h4 className="text-lg font-medium text-gray-900">
                        Easy Tracking
                      </h4>
                      <p className="mt-2 text-gray-600">
                        Monitor attendance patterns over time
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 🔹 Authenticated Users Dashboard */}
          {user && (
            <div className="space-y-8">
              {/* Welcome Header */}
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                      Welcome back, {profile?.name || user.displayName || role}!
                    </h1>
                    <p className="text-gray-600 mt-1">{user.email}</p>
                  </div>
                  <div className="mt-4 md:mt-0 bg-indigo-100 text-indigo-800 text-sm font-medium px-4 py-1.5 rounded-full uppercase tracking-wide">
                    {role}
                  </div>
                </div>
              </div>

              {/* Stats Overview */}
              {role === "admin" && (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  <div className="bg-white overflow-hidden shadow rounded-lg border border-gray-100">
                    <div className="px-4 py-5 sm:p-6">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 bg-indigo-500 rounded-lg p-3">
                          <UserGroupIcon className="h-7 w-7 text-white" />
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">
                              Students
                            </dt>
                            <dd className="flex items-baseline">
                              <div className="text-2xl font-semibold text-gray-900">
                                {stats.students}
                              </div>
                            </dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white overflow-hidden shadow rounded-lg border border-gray-100">
                    <div className="px-4 py-5 sm:p-6">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 bg-purple-500 rounded-lg p-3">
                          <AcademicCapIcon className="h-7 w-7 text-white" />
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">
                              Teachers
                            </dt>
                            <dd className="flex items-baseline">
                              <div className="text-2xl font-semibold text-gray-900">
                                {stats.teachers}
                              </div>
                            </dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white overflow-hidden shadow rounded-lg border border-gray-100">
                    <div className="px-4 py-5 sm:p-6">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 bg-green-500 rounded-lg p-3">
                          <ClipboardDocumentCheckIcon className="h-7 w-7 text-white" />
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">
                              Subjects
                            </dt>
                            <dd className="flex items-baseline">
                              <div className="text-2xl font-semibold text-gray-900">
                                {stats.subjects}
                              </div>
                            </dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Dashboard Access Card */}
              <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl shadow-lg overflow-hidden">
                <div className="p-8 text-center">
                  <h2 className="text-2xl font-bold text-white mb-2">
                    Access Your Dashboard
                  </h2>
                  <p className="text-indigo-100 mb-6">
                    {role === "admin"
                      ? "Manage students, teachers, and subjects"
                      : role === "teacher"
                      ? "Take attendance and generate reports"
                      : "View your attendance records and statistics"}
                  </p>

                  <button
                    onClick={() => navigate(`/${role}/dashboard`)}
                    className="group inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-indigo-700 bg-white hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-200 transition-all duration-200"
                  >
                    Go to {role.charAt(0).toUpperCase() + role.slice(1)}{" "}
                    Dashboard
                    <ArrowRightIcon className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>

              {/* Quick Stats for Students and Teachers */}
            </div>
          )}
        </main>
      </div>
    </Layout>
  );
};

export default HomePage;
