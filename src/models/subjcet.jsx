// models/Subject.js
import { db } from "../db/firebaseConfig";
import { collection, addDoc } from "firebase/firestore";

export const saveSubject = async (subjectData) => {
  try {
    const docRef = await addDoc(collection(db, "subjects"), subjectData);
    return docRef.id;
  } catch (error) {
    console.error("Error adding subject:", error);
    throw error;
  }
};
