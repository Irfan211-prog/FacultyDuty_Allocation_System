import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./Home";
import FacultyRegister from "./FacultyRegister";
import AdminLogin from "./AdminLogin";
import FacultyLogin from "./FacultyLogin";
import FacultyHome from "./FacultyHome";
import AdminLogin1 from "./AdminLogin1";
import AdminHome from "./AdminHome";
import UploadTimetable from "./UploadTimetable";
import CheckAvailability from "./CheckAvailability";
import ExamSchedule from "./ExamSchedule";
import FacultyInformation from "./FacultyInformation";
import AllocateDuties from "./AllocateDuties";
import ViewAllocations from "./viewAllocations";
import ViewInvigilationDuties from "./viewInvigilationDuty";
import TimeTableView from './TimeTableView';
import SwapDuties from "./SwapDuties";
import ChangePassword from "./ChangePassword";



function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/faculty-register" element={<FacultyRegister />} /> {/* Admin redirect here */}
        <Route path="/faculty-registration" element={<AdminLogin />} />
        <Route path="/faculty-login" element={<FacultyLogin />} />
        <Route path="/faculty-home" element={<FacultyHome />} />
        <Route path="/admin-login-availability" element={<AdminLogin1 />} />
        <Route path="/admin-home" element={<AdminHome />} />
        <Route path="/upload-timetable" element={<UploadTimetable />} />
        <Route path="/faculty-availability-admin" element={<CheckAvailability />} />
        <Route path="/admin-exam" element={<ExamSchedule />} />
        <Route path="/faculty-information" element={<FacultyInformation />} />
        <Route path="/allocate-duties" element={<AllocateDuties />} />
        <Route path="/admin-duties" element={<ViewAllocations />} />
        <Route path="/view-invigilation" element={<ViewInvigilationDuties />} />
        <Route path="/timetable-view" element={<TimeTableView />} />
        <Route path="/swap-duty" element={<SwapDuties />} />
        <Route path="/change-pswd" element={<ChangePassword />} />
      </Routes>
    </Router>
  );
}

export default App;