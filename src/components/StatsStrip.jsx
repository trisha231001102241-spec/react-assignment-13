import React from 'react';
import { useSelector } from 'react-redux';
import { selectOverviewCounts } from '../features/attendance/attendanceSelectors';

export default function StatsStrip() {
  const counts = useSelector(selectOverviewCounts);

  return (
    <section className="stats-grid">
      <div className="stat-card">
        <span className="stat-label">Total Students</span>
        <strong className="stat-value">{counts.totalStudents}</strong>
      </div>
      <div className="stat-card present">
        <span className="stat-label">Present (P) Today</span>
        <strong className="stat-value">{counts.presentToday}</strong>
      </div>
      <div className="stat-card absent">
        <span className="stat-label">Absent (A) Today</span>
        <strong className="stat-value">{counts.absentToday}</strong>
      </div>
      <div className="stat-card late">
        <span className="stat-label">Late (L) Today</span>
        <strong className="stat-value">{counts.lateToday}</strong>
      </div>
      <div className="stat-card extra">
        <span className="stat-label">Placed (PL) / Engagement (E)</span>
        <strong className="stat-value">
          {counts.placedToday} PL / {counts.engagementToday} E
        </strong>
      </div>
    </section>
  );
}
