import React from 'react';
import { useSelector } from 'react-redux';
import { selectOverviewCounts } from '../features/attendance/attendanceSelectors';

export default function Navbar({ activeTab, setActiveTab }) {
  const counts = useSelector(selectOverviewCounts);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="brand" onClick={() => setActiveTab('mark')}>
          <span className="brand-badge">RTK</span>
          <div>
            <h1>AttendPulse</h1>
            <p className="brand-sub">Assignment 13 • Student Attendance System</p>
          </div>
        </div>

        <nav className="nav-links">
          <button
            className={`nav-btn ${activeTab === 'mark' ? 'active' : ''}`}
            onClick={() => setActiveTab('mark')}
          >
            Mark Attendance
          </button>
          <button
            className={`nav-btn ${activeTab === 'students' ? 'active' : ''}`}
            onClick={() => setActiveTab('students')}
          >
            Students ({counts.totalStudents})
          </button>
          <button
            className={`nav-btn ${activeTab === 'reports' ? 'active' : ''}`}
            onClick={() => setActiveTab('reports')}
          >
            Reports & Analytics
          </button>
        </nav>

        <div className="nav-alert">
          Low Attendance (&lt;Threshold):{' '}
          <strong className={counts.lowAttendanceCount > 0 ? 'warn-text' : 'ok-text'}>
            {counts.lowAttendanceCount}
          </strong>
        </div>
      </div>
    </header>
  );
}
