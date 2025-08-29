import React, { useState, useEffect } from "react";
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  onSnapshot,
  query,
  orderBy
} from "firebase/firestore";
import { 
  createUserWithEmailAndPassword,
  sendPasswordResetEmail
} from "firebase/auth";
import { db, auth } from "../../db/firebaseConfig";
import { MagnifyingGlassIcon, PencilIcon, TrashIcon, PlusIcon, EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";
import { useNavigate } from "react-router-dom";
import Layout from "../../components/Layout";

// Teacher Form Component
const TeacherForm = ({ teacher, onSubmit, onCancel, loading }) => {
  const [formData, setFormData] = useState({
    id: teacher?.id || "",
    name: teacher?.name || "",
    department: teacher?.department || "",
    password: ""
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          {teacher ? "Edit Teacher" : "Add New Teacher"}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 mb-2" htmlFor="name">
              Full Name
            </label>
            <input
              id="name"
              name="name"
              placeholder="Teacher Name"
              value={formData.name}
              onChange={handleChange}
              className="border border-gray-300 rounded-lg w-full p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-2" htmlFor="id">
              Teacher ID
            </label>
            <input
              id="id"
              name="id"
              placeholder="Teacher ID"
              value={formData.id}
              onChange={handleChange}
              className="border border-gray-300 rounded-lg w-full p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
              disabled={!!teacher} // Disable ID editing for existing teachers
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-2" htmlFor="department">
              Department
            </label>
            <input
              id="department"
              name="department"
              placeholder="Department"
              value={formData.department}
              onChange={handleChange}
              className="border border-gray-300 rounded-lg w-full p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-2" htmlFor="password">
              {teacher ? "New Password (leave blank to keep current)" : "Password"}
            </label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              className="border border-gray-300 rounded-lg w-full p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required={!teacher}
              minLength={6}
            />
          </div>
          <div className="flex justify-end space-x-3 mt-6">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Saving..." : teacher ? "Update" : "Save"} Teacher
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Teacher Table Component
const TeachersTable = ({ teachers, searchTerm, onEdit, onDelete, loading, }) => {
  const [showPasswords, setShowPasswords] = useState({});
  
  const togglePasswordVisibility = (teacherId) => {
    setShowPasswords(prev => ({
      ...prev,
      [teacherId]: !prev[teacherId]
    }));
  };

  const filteredTeachers = teachers.filter(teacher =>
    teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <tr>
        <td colSpan="5" className="py-8 text-center">
          <div className="flex justify-center">
            <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-12 w-12 mb-4"></div>
          </div>
          <p>Loading teachers...</p>
        </td>
      </tr>
    );
  }

  if (filteredTeachers.length === 0) {
    return (
      <tr>
        <td colSpan="5" className="py-8 text-center text-gray-500">
          No teachers found. {searchTerm && "Try a different search term."}
        </td>
      </tr>
    );
  }

  return filteredTeachers.map((teacher) => (
    <tr key={teacher.id} className="border-b border-gray-200 hover:bg-gray-50">
      <td className="py-3 px-4">{teacher.name}</td>
      <td className="py-3 px-4">{teacher.id}</td>
      <td className="py-3 px-4">{teacher.department}</td>
      <td className="py-3 px-4">
        <div className="flex items-center">
          <span className="font-mono">
            {showPasswords[teacher.id] ? teacher.password : '•'.repeat(8)}
          </span>
          <button
            onClick={() => togglePasswordVisibility(teacher.id)}
            className="ml-2 text-gray-500 hover:text-gray-700"
            title={showPasswords[teacher.id] ? "Hide password" : "Show password"}
          >
            {showPasswords[teacher.id] ? (
              <EyeSlashIcon className="h-4 w-4" />
            ) : (
              <EyeIcon className="h-4 w-4" />
            )}
          </button>
        </div>
      </td>
      <td className="py-3 px-4">
        <div className="flex justify-center space-x-2">
          <button
            onClick={() => onEdit(teacher)}
            className="text-blue-600 hover:text-blue-800 p-1 rounded-full hover:bg-blue-100"
            title="Edit"
          >
            <PencilIcon className="h-5 w-5" />
          </button>
          
          <button
            onClick={() => onDelete(teacher)}
            className="text-red-600 hover:text-red-800 p-1 rounded-full hover:bg-red-100"
            title="Delete"
          >
            <TrashIcon className="h-5 w-5" />
          </button>
        </div>
      </td>
    </tr>
  ));
};

export default function ManageTeachers() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [notification, setNotification] = useState({ show: false, message: "", type: "" });
  const navigate = useNavigate();

  // Show notification
  const showNotification = (message, type = "success") => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: "", type: "" }), 3000);
  };

  // Load teachers from Firestore
  useEffect(() => {
    setLoading(true);
    const q = query(collection(db, "teachers"), orderBy("name"));
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const teachersData = [];
      querySnapshot.forEach((doc) => {
        teachersData.push({ id: doc.id, ...doc.data() });
      });
      setTeachers(teachersData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleCreateTeacher = async (formData) => {
    setActionLoading(true);
    try {
      const email = `${formData.id}@sgsteacher.com`;
      const userCredential = await createUserWithEmailAndPassword(
        auth, 
        email, 
        formData.password
      );
      
      await addDoc(collection(db, "teachers"), {
        name: formData.name,
        id: formData.id,
        department: formData.department,
        password: formData.password,
        uid: userCredential.user.uid
      });
      
      showNotification("Teacher created successfully!");
      setShowModal(false);
    } catch (error) {
      console.error("Error creating teacher: ", error);
      showNotification("Error creating teacher: " + error.message, "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateTeacher = async (formData) => {
    setActionLoading(true);
    try {
      // Update Firestore document
      const teacherRef = doc(db, "teachers", selectedTeacher.id);
      const updateData = {
        name: formData.name,
        department: formData.department
      };
      
      // Only update password if provided
      if (formData.password) {
        updateData.password = formData.password;
      }
      
      await updateDoc(teacherRef, updateData);
      
      if (formData.password) {
        showNotification("Teacher updated with new password!");
      } else {
        showNotification("Teacher updated successfully!");
      }
      
      setShowModal(false);
    } catch (error) {
      console.error("Error updating teacher: ", error);
      showNotification("Error updating teacher: " + error.message, "error");
    } finally {
      setActionLoading(false);
    }
  };



  const handleDeleteTeacher = async (teacher) => {
    if (!window.confirm(`Are you sure you want to delete ${teacher.name}? This will remove their account permanently.`)) return;

    setActionLoading(true);
    try {
      // Delete from Firestore
      await deleteDoc(doc(db, "teachers", teacher.id));
      showNotification("Teacher deleted successfully!");
    } catch (error) {
      console.error("Error deleting teacher: ", error);
      showNotification("Error deleting teacher: " + error.message, "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSubmit = (formData) => {
    if (selectedTeacher) {
      handleUpdateTeacher(formData);
    } else {
      handleCreateTeacher(formData);
    }
  };

  const handleEdit = (teacher) => {
    setSelectedTeacher(teacher);
    setShowModal(true);
  };

  const openAddModal = () => {
    setSelectedTeacher(null);
    setShowModal(true);
  };

  return (
    <Layout>
 <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Notification */}
        {notification.show && (
          <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
            notification.type === "error" ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"
          }`}>
            {notification.message}
          </div>
        )}


         <button
            onClick={() => navigate("/admin/dashboard")}
            className="flex items-center text-blue-600 hover:text-blue-800 font-medium transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L7.414 9H15a1 1 0 110 2H7.414l2.293 2.293a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
             Back to Dashboard
          </button>
        
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
            <h1 className="text-2xl font-bold text-gray-800 mb-4 md:mb-0">Manage Teachers</h1>
            <button
              onClick={openAddModal}
              disabled={actionLoading}
              className="flex items-center bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition duration-200 disabled:opacity-50"
            >
              <PlusIcon className="h-5 w-5 mr-2" />
              Add New Teacher
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative mb-6">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search teachers by name, ID, or department..."
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Teachers Table */}
          <div className="overflow-x-auto rounded-lg shadow">
            <table className="min-w-full bg-white">
              <thead className="bg-gray-800 text-white">
                <tr>
                  <th className="py-3 px-4 text-left">Name</th>
                  <th className="py-3 px-4 text-left">ID</th>
                  <th className="py-3 px-4 text-left">Department</th>
                  <th className="py-3 px-4 text-left">Password</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="text-gray-700">
                <TeachersTable 
                  teachers={teachers} 
                  searchTerm={searchTerm} 
                  onEdit={handleEdit}
                  onDelete={handleDeleteTeacher}
                  loading={loading}
                />
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <TeacherForm 
          teacher={selectedTeacher}
          onSubmit={handleSubmit}
          onCancel={() => setShowModal(false)}
          loading={actionLoading}
        />
      )}

      <style jsx>{`
        .loader {
          border-top-color: #3b82f6;
          -webkit-animation: spinner 1.5s linear infinite;
          animation: spinner 1.5s linear infinite;
        }
        @-webkit-keyframes spinner {
          0% { -webkit-transform: rotate(0deg); }
          100% { -webkit-transform: rotate(360deg); }
        }
        @keyframes spinner {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
    </Layout>
   
  );
}