import React from "react";
import { useNavigate } from "react-router-dom";
import "./AdminHome.css";
import logo from "./iiitdmk_logo.png";

import { collection, getDocs } from "firebase/firestore";
import { db } from "./firebase";

import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

import * as pdfjsLib from "pdfjs-dist";
import { PDFDocument } from "pdf-lib";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.js`;

function AdminHome() {
  const navigate = useNavigate();

  // Logout handler
  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  // Download Excel Function
  const downloadExcel = async () => {
    try {
      const snap = await getDocs(collection(db, "faculty"));

      const data = snap.docs.map((doc) => ({
        Email: doc.data().email,
        MinHours: doc.data().minHours || 0,
        MaxHours: doc.data().maxHours || 0,
      }));

      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();

      XLSX.utils.book_append_sheet(workbook, worksheet, "Faculty Hours");

      const excelBuffer = XLSX.write(workbook, {
        bookType: "xlsx",
        type: "array",
      });

      const blob = new Blob([excelBuffer], {
        type:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      saveAs(blob, "Faculty_Invigilation_Hours.xlsx");
    } catch (error) {
      console.error("Download failed:", error);
      alert("Error downloading Excel");
    }
  };

  // -----------------------------
  // PDF SPLITTING LOGIC
  // -----------------------------
  const splitPDF = async (file) => {
  try {
    const originalBuffer = await file.arrayBuffer();

    const pdfjsBuffer = originalBuffer.slice(0);
    const pdflibBuffer = originalBuffer.slice(0);

    const loadingTask = pdfjsLib.getDocument({ data: pdfjsBuffer });
    const pdf = await loadingTask.promise;

    const emailRegex = /[a-zA-Z0-9._%+-]+@iiitk\.ac\.in/;

    const srcPdf = await PDFDocument.load(pdflibBuffer);

    let totalFiles = 0;

    // LOOP THROUGH ALL PAGES
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {

      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();

      let emails = [];

      textContent.items.forEach((item) => {
        const text = item.str.trim();
        const y = item.transform[5];

        if (emailRegex.test(text)) {
          emails.push({ email: text, yFromBottom: y });
        }
      });

      if (emails.length === 0) continue;

      emails.sort((a, b) => b.yFromBottom - a.yFromBottom);

      const srcPage = srcPdf.getPage(pageNum - 1);
      const { width, height } = srcPage.getSize();

      for (let i = 0; i < emails.length; i++) {

        const newPdf = await PDFDocument.create();

        const sliceTop = i === 0 ? height : emails[i].yFromBottom + 15;

        const sliceBottom =
          i === emails.length - 1 ? 0 : emails[i + 1].yFromBottom + 15;

        const sliceHeight = sliceTop - sliceBottom;

        if (sliceHeight <= 0) continue;

        const newPage = newPdf.addPage([width, sliceHeight]);

        const embedPage = await newPdf.embedPage(srcPage);

        newPage.drawPage(embedPage, {
          x: 0,
          y: -sliceBottom,
          width: width,
          height: height,
        });

        const pdfBytes = await newPdf.save();

        const blob = new Blob([pdfBytes], { type: "application/pdf" });

        saveAs(blob, `${emails[i].email}.pdf`);

        totalFiles++;
      }
    }

    if (totalFiles === 0) {
      alert("No faculty emails found in the PDF");
    } else {
      alert(`Successfully split into ${totalFiles} files.`);
    }

  } catch (err) {
    console.error("Split Error:", err);
    alert("Error splitting PDF: " + err.message);
  }
};

  const handleSplitUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    splitPDF(file);
  };

  return (
    <div className="admin-home">
      {/* Navbar */}
      <nav className="admin-navbar">
        <div className="admin-logo-container">
          <img src={logo} alt="IIITDM Logo" className="admin-logo-img" />
          <span className="admin-logo-text">IIITDM Kurnool - Admin</span>
        </div>

        <div className="admin-nav-buttons">
          <button className="download-btn" onClick={downloadExcel}>
            Download Excel
          </button>

          <button
            className="download-btn"
            onClick={() => document.getElementById("pdfUpload").click()}
          >
            Split Timetable
          </button>

          <input
            id="pdfUpload"
            type="file"
            accept="application/pdf"
            style={{ display: "none" }}
            onChange={handleSplitUpload}
          />

          <button className="admin-logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="admin-hero">
        <h1>Welcome Admin</h1>
        <p>
          Upload faculty schedules, analyze free hours, and manage duty & room
          allocations from one dashboard.
        </p>
      </section>

      {/* Features */}
      <section className="admin-features">
        <div className="admin-feature-card">
          <h2>Upload Timetable</h2>
          <p>Upload faculty timetable to analyze free hours.</p>
          <button
            className="card-btn"
            onClick={() => navigate("/upload-timetable")}
          >
            Upload Now
          </button>
        </div>

        <div className="admin-feature-card">
          <h2>View Timetables</h2>
          <p>See the uploaded timetables.</p>
          <button
            className="card-btn"
            onClick={() => navigate("/timetable-view")}
          >
            View
          </button>
        </div>

        <div className="admin-feature-card">
          <h2>Allocate Rooms</h2>
          <p>Assign rooms to available faculty for exams.</p>
          <button
            className="card-btn"
            onClick={() => navigate("/allocate-duties")}
          >
            Allocate
          </button>
        </div>

        <div className="admin-feature-card">
          <h2>View Duties</h2>
          <p>See all faculty duty assignments.</p>
          <button
            className="card-btn"
            onClick={() => navigate("/admin-duties")}
          >
            View Duties
          </button>
        </div>

        <div className="admin-feature-card">
          <h2>Exam Schedule</h2>
          <p>Upload exam timetable to analyze.</p>
          <button
            className="card-btn"
            onClick={() => navigate("/admin-exam")}
          >
            Upload Now
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="admin-footer">
        <p>© 2026 IIITDM Kurnool | Admin Panel</p>
      </footer>
    </div>
  );
}

export default AdminHome;