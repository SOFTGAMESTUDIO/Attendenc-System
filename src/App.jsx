import React from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
} from "react-router-dom";

import { useAuth } from "./auth/authProvider.jsx";

// ✅ Basic Pages
import HomePage from "./pages/Home/Home.jsx";
import Login from "./pages/Registraction/Login.jsx";

// ✅ Admin Pages
import AdminDashboard from "./pages/Admin/Dashboard.jsx";
import ManageTeachers from "./pages/Admin/ManageTeachers.jsx";
import ManageStudents from "./pages/Admin/ManageStudents.jsx";
import ManageSubjects from "./pages/Admin/ManageSubjects.jsx";
import SubjectManagement from "./pages/Admin/DisplaySubjcet.jsx";

// ✅ Teacher Pages
import TeacherDashboard from "./pages/Teacher/Dashboard.jsx";
import  AttendanceSummaryPage  from "./pages/Teacher/ViewReports.jsx";
import MarkAttendance from "./pages/Teacher/MarkAttendance.jsx";

// ✅ Student Pages
import MySubjects from './pages/Student/Dashboard.jsx'
import SubjectAttendance from './pages/Student/MySubjects.jsx'

function App() {
  return (
    <Router>
      <Routes>
        {/* ---------------- Basic Routes ---------------- */}

        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />

        {/* ---------------- Admin Routes ---------------- */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRouteForAdmin>
              <AdminDashboard />
            </ProtectedRouteForAdmin>
          }
        />
        <Route
          path="/admin/manage-teachers"
          element={
            <ProtectedRouteForAdmin>
              <ManageTeachers />
            </ProtectedRouteForAdmin>
          }
        />
        <Route
          path="/admin/manage-students"
          element={
            <ProtectedRouteForAdmin>
              <ManageStudents />
            </ProtectedRouteForAdmin>
          }
        />

        <Route
          path="/admin/display-subjects"
          element={
            <ProtectedRouteForAdmin>
              <SubjectManagement />
            </ProtectedRouteForAdmin>
          }
        />

        <Route
          path="/admin/add-subjects"
          element={
            <ProtectedRouteForAdmin>
              <ManageSubjects />
            </ProtectedRouteForAdmin>
          }
        />

        {/* ---------------- Teacher Routes ---------------- */}
        <Route
          path="/teacher/dashboard"
          element={
            <ProtectedRoute>
              <TeacherDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teacher/subject/:id"
          element={
            <ProtectedRoute>
              <AttendanceSummaryPage/>
            </ProtectedRoute>
          }
        />
        <Route
          path="/teacher/mark-attendance"
          element={
            <ProtectedRoute>
              <MarkAttendance />
            </ProtectedRoute>
          }
        />

        {/* ---------------- Student Routes ---------------- */}
        <Route
          path="/student/dashboard"
          element={
            <ProtectedRoute>
              <MySubjects/>
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/subject/:id"
          element={
            <ProtectedRoute>
              <SubjectAttendance/>
            </ProtectedRoute>
          }
        />
      

        {/* Default Route */}
        <Route path="*" element={<h1>404 - Page Not Found</h1>} />
      </Routes>
    </Router>
  );
}

export default App;

/* ✅ Protected Routes */
export const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>; // ⏳ prevent instant redirect
  }

  return user ? children : <Navigate to="/login" />;
};

export const ProtectedRouteForAdmin = ({ children }) => {
  const { isAdmin, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>; // ⏳ prevent instant redirect
  }

  return isAdmin ? children : <Navigate to="/login" />;
};
