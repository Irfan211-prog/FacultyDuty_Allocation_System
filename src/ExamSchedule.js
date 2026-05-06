import React, { useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import worker from "pdfjs-dist/build/pdf.worker.entry";

import { db } from "./firebase";
import { collection, addDoc, getDocs, deleteDoc } from "firebase/firestore";

import "./ExamSchedule.css";

pdfjsLib.GlobalWorkerOptions.workerSrc = worker;

function UploadExamSchedule() {

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const extractAndSavePDF = async () => {

    if (!file) {
      alert("Upload a PDF first!");
      return;
    }

    setLoading(true);

    try {

      const arrayBuffer = await file.arrayBuffer();

      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;

      let fullText = "";

      for (let i = 1; i <= pdf.numPages; i++) {

        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();

        const pageText = textContent.items
          .map(item => item.str)
          .join("\n");

        fullText += pageText + "\n";

      }

      const structuredData = parseExamSchedule(fullText);

      console.log("Extracted Data:", structuredData);

      if (structuredData.length === 0) {

        alert("No exam schedule found. Check PDF format.");

      } else {

        for (const row of structuredData) {

          await addDoc(collection(db, "examSchedule"), row);

        }

        alert("Exam schedule uploaded successfully!");

      }

    } catch (err) {

      console.error("PDF ERROR:", err);
      alert("Error processing PDF: " + err.message);

    }

    setLoading(false);

  };

  // 🔴 ERASE ALL DATA FUNCTION
  const eraseAllData = async () => {

    const confirmDelete = window.confirm(
      "Are you sure you want to erase ALL exam schedule data?"
    );

    if (!confirmDelete) return;

    try {

      const querySnapshot = await getDocs(collection(db, "examSchedule"));

      for (const doc of querySnapshot.docs) {

        await deleteDoc(doc.ref);

      }

      alert("All exam schedule data erased successfully!");

    } catch (err) {

      console.error(err);
      alert("Error deleting data");

    }

  };

  // Parser function
  const parseExamSchedule = (text) => {

    const lines = text
      .split(/\r?\n/)
      .map(line => line.trim())
      .filter(line => line !== "");

    const data = [];

    const days = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday"
    ];

    for (let i = 0; i < lines.length; i++) {

      if (/^\d{2}\/\d{2}\/\d{2}$/.test(lines[i])) {

        const date = lines[i];
        const day = lines[i + 1];
        const time = lines[i + 2] + " " + lines[i + 3];

        if (days.includes(day)) {

          data.push({
            date: date,
            day: day,
            time: time,
            createdAt: new Date()
          });

        }

      }

    }

    return data;

  };

  return (

    <div className="exam-upload-container">

      <header className="exam-upload-hero">
        <h1>Upload Examination Schedule</h1>
        <p>Extract only Date, Day and Time from PDF and store in Firebase</p>
      </header>

      <div className="exam-upload-card">

        <input
          type="file"
          accept="application/pdf"
          onChange={handleFileChange}
        />

        <button
          onClick={extractAndSavePDF}
          disabled={loading}
        >
          {loading ? "Processing..." : "Upload & Save"}
        </button>

        <button
          onClick={eraseAllData}
          style={{
            marginTop: "10px",
            backgroundColor: "#e74c3c",
            color: "white"
          }}
        >
          Erase All Exam Data
        </button>

      </div>

    </div>

  );

}

export default UploadExamSchedule;