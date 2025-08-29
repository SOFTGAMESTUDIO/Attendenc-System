// models/Teacher.js
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../db/firebaseConfig";
import { collection, addDoc } from "firebase/firestore";

export const saveTeacher = async (teacherData) => {
  try {


     const Pass = teacherData.password;
      const Email = `${teacherData.id}@sgsteacher.com`;

      const user = await createUserWithEmailAndPassword(auth, Email, Pass);


    const docRef = await addDoc(collection(db, "teachers"), {uid: user.user.uid, ...teacherData} );
    return docRef.id;
  } catch (error) {
    console.error("Error adding teacher:", error);
    throw error;
  }
};
