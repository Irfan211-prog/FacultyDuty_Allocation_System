import React, { useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import worker from "pdfjs-dist/build/pdf.worker.entry";

import { db } from "./firebase";
import { collection, addDoc, getDocs } from "firebase/firestore";
import "./UploadTimetable.css";

pdfjsLib.GlobalWorkerOptions.workerSrc = worker;

function UploadTimetablePDF() {

  const [file, setFile] = useState(null);
  const [sirName, setSirName] = useState("");
  const [availableSlots, setAvailableSlots] = useState("");
  const [loading, setLoading] = useState(false);

  const periodTimes = [
    "09:00 AM - 10:00 AM",
    "10:00 AM - 11:00 AM",
    "11:00 AM - 12:00 PM",
    "12:00 PM - 01:00 PM",
    "02:00 PM - 03:00 PM",
    "03:00 PM - 04:00 PM",
    "04:00 PM - 05:00 PM"
  ];

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setAvailableSlots("");
    setSirName("");
  };

  const extractTextFromPDF = async () => {

    if (!file) {
      alert("Upload a PDF first");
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

      extractSirName(fullText);
      analyzeSlots(fullText);

    } catch (err) {

      console.error("PDF ERROR:", err);
      alert("Error reading PDF: " + err.message);

    }

    setLoading(false);
  };

  const extractSirName = (text) => {

    const lines = text
      .split(/\r?\n/)
      .map(line => line.trim())
      .filter(line => line && line.toLowerCase() !== "day");

    const name = lines.length > 0 ? lines[0] : "";
    setSirName(name);
  };

  const analyzeSlots = (text) => {

    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

    const splitRegex = new RegExp(`(${days.join("|")})`, "g");

    const parts = text
      .split(splitRegex)
      .filter(p => p.trim() !== "");

    let slots = [];

    for (let i = 0; i < parts.length; i++) {

      if (days.includes(parts[i])) {

        const day = parts[i];

        const subjects = parts[i + 1]
          ?.trim()
          .split(/\s+/)
          .slice(0, periodTimes.length);

        if (!subjects) continue;

        subjects.forEach((subject, index) => {

          if (subject.toLowerCase() === "free") {

            slots.push(`${day}: ${periodTimes[index]}`);

          }

        });

      }

    }

    setAvailableSlots(slots.join(", "));
  };

  const saveToFirebase = async () => {

    if (!sirName || !availableSlots) {

      alert("No data to save");
      return;

    }

    try {

      const querySnapshot = await getDocs(collection(db, "examSlots"));

      const duplicate = querySnapshot.docs.some(
        (doc) =>
          doc.data().sirName.toLowerCase() === sirName.toLowerCase()
      );

      if (duplicate) {

        alert("This faculty's timetable is already uploaded!");
        return;

      }

      await addDoc(collection(db, "examSlots"), {

        sirName,
        availableSlots,
        createdAt: new Date()

      });

      alert("Saved successfully to Firebase");

    } catch (error) {

      console.error(error);
      alert("Error saving data");

    }

  };

  return (
    <>

      <div className="hero-section">
        <h1>Upload Faculty Schedule</h1>
        <p>Extract the Free slots of the faculty.</p>
      </div>

      <div className="container">

        <div className="card">

          <input
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
          />

          <button
            onClick={extractTextFromPDF}
            disabled={loading}
          >
            {loading ? "Processing..." : "Upload"}
          </button>

          {sirName && <h2>Faculty: {sirName}</h2>}

          <div className="results">

            {availableSlots ? (
              <p>{availableSlots}</p>
            ) : (
              <p>No free slots found</p>
            )}

          </div>

          <button
            className="save-btn"
            onClick={saveToFirebase}
          >
            Save
          </button>

        </div>

      </div>

    </>
  );
}

export default UploadTimetablePDF;