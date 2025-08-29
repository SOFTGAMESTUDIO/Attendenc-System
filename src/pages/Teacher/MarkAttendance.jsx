import React, { useEffect, useState } from "react";
import { db } from "../../db/firebaseConfig";
import {
  collection,
  getDocs,
  addDoc,
  query,
  where,
} from "firebase/firestore";
import { useAuth } from "../../auth/authProvider";
import { useNavigate } from "react-router-dom";
import Layout from "../../components/Layout";

export default function MarkAttendance() {
  const [selectedSubject, setSelectedSubject] = useState("");
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  // ✅ Single function: fetch teacher → subjects → students
  const fetchData = async (subjectId = "") => {
    try {
      setIsLoading(true);
      // 1. Get teacher
      const teachersRef = collection(db, "teachers");
      const teacherQuery = query(teachersRef, where("uid", "==", user.uid));
      const teacherSnapshot = await getDocs(teacherQuery);

      if (teacherSnapshot.empty) {
        console.warn("No teacher found for UID:", user.uid);
        return;
      }

      const teacherDoc = teacherSnapshot.docs[0].data();
      const teacherId = teacherDoc.id; // or teacherDoc.data().id

      // 2. Get subjects taught by this teacher
      const subjectSnap = await getDocs(collection(db, "subjects"));
      const subs = subjectSnap.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((subj) => subj.teachers?.some((t) => t.id === teacherId));

      setSubjects(subs);

      // 3. If subject selected → fetch students
      if (subjectId) {
        const subject = subs.find((s) => s.id === subjectId);
        if (!subject) {
          setStudents([]);
          return;
        }

        let studs = [];

        if (subject.students?.length) {
          studs = subject.students.map((s) => ({
            ...s,
            status: ["Absent"], // default absent
          }));
        } else if (subject.studentIds?.length) {
          const studentsRef = collection(db, "students");
          const studentSnap = await getDocs(studentsRef);

          studs = studentSnap.docs
            .map((doc) => ({ id: doc.id, ...doc.data() }))
            .filter((s) => subject.studentIds.includes(s.rollNo))
            .map((s) => ({ ...s, status: ["Absent"] }));
        }

        setStudents(studs);
      } else {
        setStudents([]);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ Run once on mount
  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  // ✅ Run when subject changes
  useEffect(() => {
    if (selectedSubject) {
      fetchData(selectedSubject);
    }
  }, [selectedSubject]);

  // ✅ Update attendance status
  const handleAttendanceChange = (id, status) => {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status: [status] } : s
      )
    );
  };

  // ✅ Save attendance
  const handleSubmit = async () => {
    if (!selectedSubject) return alert("Please select a subject first!");

    const attendanceData = students.map((s) => ({
      name: s.name,
      rollNo: s.rollNo,
      status: s.status?.[0] || "Absent",
    }));

    try {
      setIsLoading(true);
      const subject = subjects.find((s) => s.id === selectedSubject);
      const attendanceRef = collection(
        db,
        "subjects",
        selectedSubject,
        "attendance"
      );

      await addDoc(attendanceRef, {
        subjectId: subject.subjectCode,
        subjectName: subject.subjectName,
        date: new Date().toISOString().split("T")[0],
        records: attendanceData,
      });

      alert("✅ Attendance submitted successfully!");
    } catch (err) {
      console.error("Error saving attendance:", err);
      alert("❌ Failed to save attendance.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout>
 <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Mark Attendance</h1>
            <p className="text-gray-600 mt-1">Track and manage student attendance</p>
          </div>
          <button
            onClick={() => navigate("/teacher/dashboard")}
            className="flex items-center text-blue-600 hover:text-blue-800 font-medium transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L7.414 9H15a1 1 0 110 2H7.414l2.293 2.293a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
            Back to Dashboard
          </button>
        </div>

        {/* Subject Selection Card */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8 border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Select Subject</h2>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <select
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
              >
                <option value="">Choose a subject</option>
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.subjectName} ({sub.subjectCode || sub.id})
                  </option>
                ))}
              </select>
            </div>
            <div className="w-12 h-12 flex items-center justify-center bg-blue-100 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        )}

        {/* Student Attendance Table */}
        {!isLoading && selectedSubject && students.length > 0 && (
          <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
            <div className="px-6 py-5 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-800">
                Attendance for {subjects.find((s) => s.id === selectedSubject)?.subjectName}
              </h2>
              <p className="text-gray-600 mt-1">Mark attendance for {students.length} students</p>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Roll No</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student Name</th>
                    <th className="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {students.map((s) => (
                    <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{s.rollNo}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{s.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex justify-center gap-4">
                          {["Present", "Leave", "Absent"].map((status) => (
                            <label
                              key={status}
                              className={`inline-flex items-center px-4 py-2 rounded-full border cursor-pointer transition-colors ${
                                s.status?.[0] === status
                                  ? status === "Present"
                                    ? "bg-green-100 text-green-800 border-green-200"
                                    : status === "Leave"
                                    ? "bg-yellow-100 text-yellow-800 border-yellow-200"
                                    : "bg-red-100 text-red-800 border-red-200"
                                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                              }`}
                            >
                              <input
                                type="radio"
                                name={`status-${s.id}`}
                                value={status}
                                checked={s.status?.[0] === status}
                                onChange={() => handleAttendanceChange(s.id, status)}
                                className="sr-only"
                              />
                              <span className="text-sm font-medium">{status}</span>
                            </label>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Submit Button */}
            <div className="px-6 py-5 bg-gray-50 border-t border-gray-200">
              <button
                onClick={handleSubmit}
                disabled={isLoading}
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-75 transition-colors"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="-ml-1 mr-3 h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Submit Attendance
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* No students message */}
        {!isLoading && selectedSubject && students.length === 0 && (
          <div className="bg-white rounded-xl shadow-md p-8 text-center border border-gray-100">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <h3 className="mt-4 text-xl font-medium text-gray-900">No students found</h3>
            <p className="mt-2 text-gray-600">There are no students enrolled in this subject.</p>
          </div>
        )}

        {/* Empty state - no subject selected */}
        {!isLoading && !selectedSubject && (
          <div className="bg-white rounded-xl shadow-md p-12 text-center border border-gray-100">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <h3 className="mt-4 text-xl font-medium text-gray-900">Select a subject to begin</h3>
            <p className="mt-2 text-gray-600">Choose a subject from the dropdown above to mark attendance.</p>
          </div>
        )}
      </div>
    </div>
    </Layout>
   
  );
}