import React, { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { db } from "../../db/firebaseConfig";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import { FaCalendarCheck, FaChevronLeft } from "react-icons/fa";
import Layout from "../../components/Layout";

/**
 * Works with the Firestore structure shown in your screenshots:
 * subjects/{subjectId}
 *   - subjectName, subjectCode, students: [{ id, name, rollNo }, ...]
 *   - attendance (subcollection)
 *       - { date: "YYYY-MM-DD", records: [{ name, rollNo, status: ["Present"|"Absent"|"Leave"] }, ...] }
 *
 * Route: /teacher/subject/:id
 */
export default function AttendanceSummaryPage() {
  const { id: subjectId } = useParams();

  const [loading, setLoading] = useState(true);
  const [subject, setSubject] = useState(null);
  const [students, setStudents] = useState([]); // [{name, rollNo, id?}]
  const [attendanceDocs, setAttendanceDocs] = useState([]); // [{id, date, records: [...] }]
  const [error, setError] = useState("");

  // ---- helpers ----
  const normalizeStatus = (status) => {
    if (!status) return "-";
    if (Array.isArray(status)) return status[0] || "-";
    return status;
  };

  const formatDate = (d) => {
    // expects YYYY-MM-DD
    try {
      const [y, m, day] = d.split("-").map((x) => parseInt(x, 10));
      const dt = new Date(y, (m || 1) - 1, day || 1);
      return dt.toLocaleDateString();
    } catch (e) {
      return d;
    }
  };

  // ---- fetch ----
  useEffect(() => {
    let mounted = true;
    async function run() {
      setLoading(true);
      setError("");
      try {
        if (!subjectId) throw new Error("Missing subject id in route");

        // 1) subject doc
        const subRef = doc(db, "subjects", subjectId);
        const subSnap = await getDoc(subRef);
        if (!subSnap.exists()) throw new Error("Subject not found");

        const subData = { id: subSnap.id, ...subSnap.data() };
        const roster = Array.isArray(subData.students)
          ? subData.students.map((s) => ({
              id: s.id || s.rollNo || s.name,
              name: s.name || "—",
              rollNo: s.rollNo || "—",
            }))
          : [];

        // 2) attendance subcollection
        const attSnap = await getDocs(collection(db, "subjects", subjectId, "attendance"));
        const atts = attSnap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((d) => d?.date)
          .sort((a, b) => new Date(a.date) - new Date(b.date));

        if (!mounted) return;
        setSubject(subData);
        setStudents(roster);
        setAttendanceDocs(atts);
      } catch (e) {
        if (!mounted) return;
        console.error(e);
        setError(e.message || "Failed to load data");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    run();
    return () => {
      mounted = false;
    };
  }, [subjectId]);

  // ---- derived data ----
  const dates = useMemo(() => {
    const d = [...new Set(attendanceDocs.map((x) => x.date))];
    d.sort((a, b) => new Date(a) - new Date(b));
    return d;
  }, [attendanceDocs]);

  const tableRows = useMemo(() => {
    // Build per-student row data with statusByDate and totals
    return students.map((stu) => {
      const statusByDate = {};
      dates.forEach((dt) => (statusByDate[dt] = "-"));

      attendanceDocs.forEach((doc) => {
        const rec = Array.isArray(doc.records)
          ? doc.records.find((r) => (r.rollNo || "").toString() === (stu.rollNo || "").toString())
          : undefined;
        if (rec) statusByDate[doc.date] = normalizeStatus(rec.status);
      });

      let present = 0,
        absent = 0,
        leave = 0;
      Object.values(statusByDate).forEach((s) => {
        if (s === "Present") present += 1;
        else if (s === "Absent") absent += 1;
        else if (s === "Leave") leave += 1;
      });

      return {
        id: stu.id,
        name: stu.name,
        rollNo: stu.rollNo,
        statusByDate,
        present,
        absent,
        leave,
        totalDays: dates.length,
      };
    });
  }, [students, attendanceDocs, dates]);

  // ---- UI ----
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin h-10 w-10 rounded-full border-2 border-t-transparent border-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <div className="mb-4">
          <Link to=".." className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline">
            <FaChevronLeft /> Back
          </Link>
        </div>
        <div className="bg-red-50 text-red-700 border border-red-200 rounded-xl p-4">{error}</div>
      </div>
    );
  }

  return (
    <Layout>
 <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-600/10 flex items-center justify-center">
                <FaCalendarCheck className="text-blue-600" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Attendance Summary</h1>
                <p className="text-sm text-gray-600">
                  {subject?.subjectName || "Subject"}
                  {subject?.subjectCode ? ` • ${subject.subjectCode}` : ""}
                </p>
              </div>
            </div>
            <div className="text-sm text-gray-600">
              {dates.length > 0 ? (
                <span>
                  Showing {dates.length} day{dates.length !== 1 ? "s" : ""} • {students.length} student{students.length !== 1 ? "s" : ""}
                </span>
              ) : (
                <span>No attendance taken yet</span>
              )}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-100 text-gray-700 sticky top-0">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Name</th>
                  <th className="text-left px-4 py-3 font-medium">Roll No</th>
                  {dates.map((d) => (
                    <th key={d} className="px-4 py-3 text-center font-medium whitespace-nowrap">
                      {formatDate(d)}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-center font-medium">Present</th>
                  <th className="px-4 py-3 text-center font-medium">Absent</th>
                  <th className="px-4 py-3 text-center font-medium">Leave</th>
                  <th className="px-4 py-3 text-center font-medium">% Present</th>
                </tr>
              </thead>
              <tbody>
                {tableRows.length === 0 && (
                  <tr>
                    <td colSpan={2 + dates.length + 4} className="px-4 py-10 text-center text-gray-500">
                      {students.length === 0
                        ? "No students found for this subject."
                        : "No attendance records found yet."}
                    </td>
                  </tr>
                )}

                {tableRows.map((row, idx) => (
                  <tr key={row.id || idx} className={idx % 2 ? "bg-gray-50" : "bg-white"}>
                    <td className="px-4 py-3 border-t border-gray-100 whitespace-nowrap">{row.name}</td>
                    <td className="px-4 py-3 border-t border-gray-100 whitespace-nowrap font-mono">{row.rollNo}</td>

                    {dates.map((d) => {
                      const st = row.statusByDate[d];
                      const badgeBase = "inline-flex items-center justify-center rounded-full px-2 h-6 text-xs font-medium";
                      const cls =
                        st === "Present"
                          ? "bg-green-100 text-green-800"
                          : st === "Absent"
                          ? "bg-red-100 text-red-800"
                          : st === "Leave"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-gray-100 text-gray-600";
                      return (
                        <td key={d} className="px-4 py-3 border-t border-gray-100 text-center">
                          <span className={`${badgeBase} ${cls}`}>{st}</span>
                        </td>
                      );
                    })}

                    <td className="px-4 py-3 border-t border-gray-100 text-center font-semibold text-green-700">{row.present || 0}</td>
                    <td className="px-4 py-3 border-t border-gray-100 text-center font-semibold text-red-700">{row.absent || 0}</td>
                    <td className="px-4 py-3 border-t border-gray-100 text-center font-semibold text-yellow-700">{row.leave || 0}</td>
                    <td className="px-4 py-3 border-t border-gray-100 text-center">
                      <span className="inline-flex items-center justify-center rounded-full px-2 h-7 text-xs font-semibold bg-blue-50 text-blue-700">
                        {row.totalDays > 0 ? Math.round((row.present / row.totalDays) * 100) : 0}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
    </Layout>
   
  );
}
