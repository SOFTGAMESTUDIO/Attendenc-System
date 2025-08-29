import React, { useEffect, useState } from "react";
import { db } from "../../db/firebaseConfig";
import { collection, getDocs, query, where } from "firebase/firestore";
import { Link } from "react-router-dom";
import {
  FaBook,
  FaClipboardList,
  FaChartBar,
  FaUserTie,
  FaChalkboardTeacher,
  FaCalendarCheck,
} from "react-icons/fa";
import { useAuth } from "../../auth/authProvider";
import Layout from "../../components/Layout";

export default function TeacherDashboard() {
  const [subjects, setSubjects] = useState([]);
  const [attendanceStats, setAttendanceStats] = useState({
    total: 0,
    marked: 0,
  });
  const { user } = useAuth();
  const [teacher, setTeacher] = useState(null);

  useEffect(() => {
    const fetchTeacherData = async () => {
      if (!user?.uid) return;

      try {
        // Fetch teacher document
        const teachersRef = collection(db, "teachers");
        const teacherQuery = query(teachersRef, where("uid", "==", user.uid));
        const teacherSnapshot = await getDocs(teacherQuery);

        if (teacherSnapshot.empty) {
          console.warn("No teacher found for UID:", user.uid);
          return;
        }

        const teacherData = teacherSnapshot.docs[0].data();
        const teacherId = teacherData.id; // This should be "250005" or similar

        setTeacher(teacherData);

        const subjectsRef = collection(db, "subjects");
        const subjectSnapshot = await getDocs(subjectsRef);

        const subjectsData = subjectSnapshot.docs
          .map((doc) => ({ id: doc.id, ...doc.data() }))
          .filter((subj) => subj.teachers.some((t) => t.id === teacherId));

        setSubjects(subjectsData);

        // Fetch attendance stats (simplified example)
        let totalSessions = 0;
        let markedSessions = 0;

        for (const subject of subjectsData) {
          const attendanceRef = collection(
            db,
            "subjects",
            subject.id,
            "attendance"
          );
          const attendanceSnapshot = await getDocs(attendanceRef);
          markedSessions += attendanceSnapshot.size;
          totalSessions += 5; // Example: assuming 5 sessions per subject
        }

        setAttendanceStats({ total: totalSessions, marked: markedSessions });
      } catch (error) {
        console.error("Error fetching teacher data:", error);
      }
    };

    fetchTeacherData();
  }, [user]);

  // Calculate attendance percentage
  const attendancePercentage =
    attendanceStats.total > 0
      ? Math.round((attendanceStats.marked / attendanceStats.total) * 100)
      : 0;

  return (
    <Layout>
       <div className="min-h-screen bg-gray-50">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-lg font-semibold text-gray-600 mb-2">
                  Subjects
                </h2>
                <p className="text-3xl font-bold text-blue-600">
                  {subjects.length}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <FaBook className="text-blue-600 text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-lg font-semibold text-gray-600 mb-2">
                  Attendance Sessions
                </h2>
                <p className="text-3xl font-bold text-green-600">
                  {attendanceStats.marked}/{attendanceStats.total}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <FaCalendarCheck className="text-green-600 text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-lg font-semibold text-gray-600 mb-2">
                  Completion
                </h2>
                <p className="text-3xl font-bold text-purple-600">
                  {attendancePercentage}%
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <FaChartBar className="text-purple-600 text-xl" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* My Subjects Section */}
          <div className="lg:col-span-2">
            <div className="bg-white shadow-sm rounded-xl p-6 border border-gray-100">
              <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
                <FaBook className="mr-2 text-blue-600" /> My Subjects
              </h2>

              {subjects.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {subjects.map((subject) => (
                    <div
                      key={subject.id}
                      className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
                    >
                      <h3 className="font-medium text-gray-800 mb-1">
                        {subject.subjectName}
                      </h3>
                      <p className="text-sm text-gray-500 mb-2">
                        Code: {subject.subjectCode}
                      </p>
                      <div className="flex justify-between items-center mt-3">
                        <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                          {subject.credits || 3} credits
                        </span>
                        <Link
                          to={`/teacher/subject/${subject.id}`}
                          className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                        >
                          View details
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FaBook className="text-gray-300 text-4xl mx-auto mb-3" />
                  <p className="text-gray-500">No subjects assigned yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions Section */}
          <div>
            <div className="bg-white shadow-sm rounded-xl p-6 border border-gray-100 mb-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
                <FaClipboardList className="mr-2 text-blue-600" /> Quick Actions
              </h2>

              <div className="space-y-4">
                <Link
                  to="/teacher/mark-attendance"
                  className="flex items-center gap-4 p-4 bg-blue-50 border border-blue-100 rounded-xl hover:bg-blue-100 transition-colors"
                >
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <FaClipboardList className="text-blue-600 text-xl" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-800">
                      Mark Attendance
                    </h3>
                    <p className="text-sm text-gray-500">
                      Record student presence
                    </p>
                  </div>
                </Link>

               
              </div>
            </div>

            {/* Profile Summary */}
            <div className="bg-white shadow-sm rounded-xl p-6 border border-gray-100">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <FaUserTie className="mr-2 text-blue-600" /> Profile
              </h2>

              <div className="flex items-center mb-4">
                <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center text-white font-medium text-lg mr-3">
                  {teacher?.name ? teacher.name.charAt(0).toUpperCase() : "T"}
                </div>
                <div>
                  <h3 className="font-medium text-gray-800">
                    {teacher?.name || "Teacher Name"}
                  </h3>
                  <p className="text-sm text-gray-500">Faculty Member</p>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Employee ID:</span>
                  <span className="font-medium">{teacher?.id || "N/A"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Email:</span>
                  <span className="font-medium">
                    {teacher?.email || user?.email || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Department:</span>
                  <span className="font-medium">
                    {teacher?.department || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Subjects:</span>
                  <span className="font-medium">{subjects.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
    </Layout>
   
  );
}

// Attendance Summary Component (Improved Design)
