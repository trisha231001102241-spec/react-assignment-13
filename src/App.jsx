import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchStudentsAsync } from './features/students/studentsSlice';
import { selectStudentsStatus } from './features/attendance/attendanceSelectors';
import Navbar from './components/Navbar';
import StatsStrip from './components/StatsStrip';
import MarkAttendanceView from './components/MarkAttendanceView';
import StudentDirectoryView from './components/StudentDirectoryView';
import ReportsAndChartsView from './components/ReportsAndChartsView';

export default function App() {
  const dispatch = useDispatch();
  const studentsStatus = useSelector(selectStudentsStatus);
  const [activeTab, setActiveTab] = useState('mark');

  useEffect(() => {
    if (studentsStatus === 'idle') {
      dispatch(fetchStudentsAsync());
    }
  }, [dispatch, studentsStatus]);

  return (
    <div className="app-shell">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="main-container">
        <section className="hero-banner">
          <div>
            <span className="hero-eyebrow">Redux Toolkit • Assignment 13</span>
            <h2>Student Attendance Management System</h2>
            <p>
              Multi-slice Redux Toolkit architecture with <code>configureStore</code>,{' '}
              <code>createSlice</code>, <code>createAsyncThunk</code>,{' '}
              <code>extraReducers</code>, memoized selectors, custom middleware,
              threshold alerts, visual charts, and CSV export.
            </p>
          </div>
          <div className="hero-tip">
            Codes: <strong>P</strong> Present • <strong>A</strong> Absent •{' '}
            <strong>PL</strong> Placed • <strong>E</strong> Engagement
          </div>
        </section>

        <StatsStrip />

        {activeTab === 'mark' && <MarkAttendanceView />}
        {activeTab === 'students' && <StudentDirectoryView />}
        {activeTab === 'reports' && <ReportsAndChartsView />}
      </main>

      <footer className="footer">
        <p>
          AttendPulse • Redux Toolkit Student Attendance System • State persisted
          in localStorage
        </p>
      </footer>
    </div>
  );
}
