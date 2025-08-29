import React, { useEffect, useState } from "react";
import { useAuth } from "../auth/authProvider";
import { db, auth } from "../db/firebaseConfig";
import { collection, getDocs, query, where } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { FaChalkboardTeacher } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [profile, setProfile] = useState(null);

  // ✅ Logout function
  const logout = async () => {
    try {
      await signOut(auth);
      navigate("/Login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // ✅ Fetch profile (teacher/student)
  useEffect(() => {
    const fetchProfile = async () => {
      if (!user?.uid || !user?.email) return;

      try {
        let collectionName = "";
        if (user.email.includes("@sgsteacher.com")) {
          collectionName = "teachers";
        } else if (user.email.includes("@sgs.com")) {
          collectionName = "students";
        } else {
          console.warn("Unknown user type:", user.email);
          return;
        }

        const ref = collection(db, collectionName);
        const q = query(ref, where("uid", "==", user.uid));
        const snapshot = await getDocs(q);

        if (!snapshot.empty) {
          setProfile(snapshot.docs[0].data());
        } else {
          console.warn(`No ${collectionName} found for UID:`, user.uid);
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      }
    };

    fetchProfile();
  }, [user]);

  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center">
          <FaChalkboardTeacher className="mr-2 text-blue-600" />
          {isAdmin
            ? "Admin Dashboard"
            : user?.email?.includes("@sgsteacher.com")
            ? "Teacher Dashboard"
            : user?.email?.includes("@sgs.com")
            ? "Student Dashboard"
            : "Attendance System"}
        </h1>

        <div className="flex items-center space-x-4">
          {user ? (
            <>
              {/* ✅ Profile Info */}
              <div className="text-right">
                <p className="text-sm font-medium text-gray-700">
                  {profile?.name || user?.displayName || "User"}
                </p>
                <p className="text-xs text-gray-500">
                  {isAdmin
                    ? "Administrator"
                    : user?.email?.includes("@sgsteacher.com")
                    ? "Teacher"
                    : user?.email?.includes("@sgs.com")
                    ? "Student"
                    : "Guest"}
                </p>
              </div>

              {/* ✅ Profile Circle */}
              <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-medium">
                {profile?.name
                  ? profile.name.charAt(0).toUpperCase()
                  : user?.displayName
                  ? user.displayName.charAt(0).toUpperCase()
                  : "U"}
              </div>

              {/* ✅ Logout Button */}
              <button
                onClick={logout}
                className="ml-4 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                Logout
              </button>
            </>
          ) : (
            // ✅ Show Login if no user
            <button
              onClick={() => navigate("/Login")}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              Login
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
