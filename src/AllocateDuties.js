import React, { useState, useEffect } from "react";
import { collection, getDocs, addDoc, query, where } from "firebase/firestore";
import { db } from "./firebase";
import "./AllocateDuties.css";

function ShowSlotComparison() {
  const [examSchedules, setExamSchedules] = useState([]);
  const [examSlots, setExamSlots] = useState([]);
  const [inputDay, setInputDay] = useState("");
  const [examTime, setExamTime] = useState("");
  const [examType, setExamType] = useState("");
  const [className, setClassName] = useState("");
  const [finalAllocation, setFinalAllocation] = useState(null); // Store only latest allocation
  const [message, setMessage] = useState("");

  const [availableDays, setAvailableDays] = useState([]);
  const [availableTimes, setAvailableTimes] = useState([]);
  const [showTable, setShowTable] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const scheduleSnap = await getDocs(collection(db, "examSchedule"));
      const slotsSnap = await getDocs(collection(db, "examSlots"));

      const schedules = scheduleSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setExamSchedules(schedules);
      setExamSlots(slotsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

      const days = [...new Set(schedules.map(s => s.day))];
      setAvailableDays(days);
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (inputDay) {
      const times = examSchedules
        .filter(exam => exam.day === inputDay)
        .map(exam => exam.time);
      setAvailableTimes(times);
    } else {
      setAvailableTimes([]);
    }
  }, [inputDay, examSchedules]);

  const normalizeTime = (time) => time.replace(/\./g, "").trim();

  const showComparison = async () => {
    if (!inputDay || !examType || !className || !examTime) {
      setMessage("Please enter Day, Exam Time, Exam Type, and Class Name.");
      setShowTable(false);
      return;
    }

    const requiredSlots = examType === "mid" ? 2 : 3;
    const dayExams = examSchedules.filter(
      exam => exam.day === inputDay && exam.time === examTime
    );

    if (dayExams.length === 0) {
      setMessage(`No exams scheduled on ${inputDay} at ${examTime}`);
      setShowTable(false);
      return;
    }

    let allocationDone = null;

    for (let exam of dayExams) {
      const classQuery = query(
        collection(db, "finalAllocations"),
        where("className", "==", className),
        where("day", "==", inputDay),
        where("examTime", "==", exam.time)
      );

      const classSnap = await getDocs(classQuery);
      if (!classSnap.empty) {
        setMessage("This class is already allocated for this time slot.");
        setShowTable(false);
        return;
      }

      const examStart = normalizeTime(exam.time);
      const periodTimes = [
        "09:00 AM - 10:00 AM",
        "10:00 AM - 11:00 AM",
        "11:00 AM - 12:00 PM",
        "12:00 PM - 01:00 PM",
        "02:00 PM - 03:00 PM",
        "03:00 PM - 04:00 PM",
        "04:00 PM - 05:00 PM"
      ];
      const startIndex = periodTimes.findIndex(p => p.startsWith(examStart));
      if (startIndex === -1) continue;

      const neededSlots = periodTimes.slice(startIndex, startIndex + requiredSlots);

      let availableFaculties = examSlots.filter(slot => {
        const facultySlots = slot.availableSlots
          .split(",")
          .map(s => s.trim())
          .filter(s => s.startsWith(inputDay))
          .map(s => s.replace(`${inputDay}:`, "").trim());

        return neededSlots.every(ns => facultySlots.includes(ns));
      });

      if (availableFaculties.length === 0) {
        setMessage("No faculty available for this slot.");
        setShowTable(false);
        return;
      }

      availableFaculties.sort((a, b) => {
        const aPriority = (a.maxHours || 0) - (a.minHours || 0);
        const bPriority = (b.maxHours || 0) - (b.minHours || 0);
        return bPriority - aPriority;
      });

      let selectedFaculty = null;
      for (let faculty of availableFaculties) {
        const facultyQuery = query(
          collection(db, "finalAllocations"),
          where("faculty", "==", faculty.sirName),
          where("day", "==", inputDay),
          where("examTime", "==", exam.time)
        );

        const facultySnap = await getDocs(facultyQuery);
        if (facultySnap.empty) {
          selectedFaculty = faculty;
          break;
        }
      }

      if (!selectedFaculty) {
        setMessage("All available faculties are already busy at this time.");
        setShowTable(false);
        return;
      }

      const allocation = {
        className: className,
        faculty: selectedFaculty.sirName,
        day: inputDay,
        examTime: exam.time,
        duration: examType === "mid" ? "Mid Exam" : "Semester Exam",
        invigilationHours: (selectedFaculty.invigilationHours || 0) + requiredSlots,
        allocatedAt: new Date()
      };

      await addDoc(collection(db, "finalAllocations"), allocation);
      allocationDone = { ...allocation, status: "Allocated" };
    }

    if (allocationDone) {
      setFinalAllocation(allocationDone); // Store only latest allocation
      setMessage("Faculty allocated successfully (priority given to higher max-min hours).");
      setShowTable(true);
    }
  };

  return (
    <div className="allocate-container">
      <div className="allocate-header">
        <h2>Faculty Duty Allocation</h2>
        <p>Allocate faculty duties based on availability and workload</p>
      </div>

      <div className="allocate-card">
        <label>
          Select Day:
          <select value={inputDay} onChange={(e) => setInputDay(e.target.value)}>
            <option value="">--Select--</option>
            {availableDays.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </label>

        <label>
          Select Exam Time:
          <select value={examTime} onChange={(e) => setExamTime(e.target.value)}>
            <option value="">--Select--</option>
            {availableTimes.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </label>

        <label>
          Exam Type:
          <select value={examType} onChange={(e) => setExamType(e.target.value)}>
            <option value="">--Select--</option>
            <option value="mid">Mid Exam (2 Hours)</option>
            <option value="sem">Semester Exam (3 Hours)</option>
          </select>
        </label>

        <label>
          Class / Room Name:
          <input
            type="text"
            placeholder="Enter Class Name (e.g., Room-101)"
            value={className}
            onChange={(e) => setClassName(e.target.value)}
          />
        </label>

        <button onClick={showComparison}>Allocate Faculty</button>

        {message && (
          <p
            className="message"
            style={{
              color: message.includes("No faculty") || message.includes("already busy") ? "red" : "green"
            }}
          >
            {message}
          </p>
        )}
      </div>

      {/* Show only latest allocation */}
      {showTable && finalAllocation && (
        <>
          <h3>Latest Faculty Allocation</h3>
          <table className="faculty-table">
            <thead>
              <tr>
                <th>Class</th>
                <th>Faculty</th>
                <th>Day</th>
                <th>Exam Time</th>
                <th>Exam Type</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{finalAllocation.className}</td>
                <td>{finalAllocation.faculty}</td>
                <td>{finalAllocation.day}</td>
                <td>{finalAllocation.examTime}</td>
                <td>{finalAllocation.duration}</td>
                <td>{finalAllocation.status}</td>
              </tr>
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}

export default ShowSlotComparison;