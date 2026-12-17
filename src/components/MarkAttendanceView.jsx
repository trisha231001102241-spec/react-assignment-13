import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  setSessionDate,
  setSessionSubject,
  setSessionSemester,
  setSessionSection,
} from '../features/filters/filtersSlice';
import {
  selectClassRosterForSession,
  selectSubjects,
  selectAttendanceRecords,
  selectAttendanceMeta,
} from '../features/attendance/attendanceSelectors';
import {
  saveAttendanceBatch,
  buildAttendanceKey,
  clearAttendanceNotice,
} from '../features/attendance/attendanceSlice';

const STATUS_OPTIONS = [
  { code: 'P', label: 'Present (P)' },
  { code: 'A', label: 'Absent (A)' },
  { code: 'PL', label: 'Internship Placed (PL)' },
  { code: 'E', label: 'Official Engagement (E)' },
  { code: 'L', label: 'Late (L)' },
];

export default function MarkAttendanceView() {
  const dispatch = useDispatch();
  const filters = useSelector((state) => state.filters);
  const subjects = useSelector(selectSubjects);
  const roster = useSelector(selectClassRosterForSession);
  const records = useSelector(selectAttendanceRecords);
  const meta = useSelector(selectAttendanceMeta);

  const [draftStatuses, setDraftStatuses] = useState({});

  useEffect(() => {
    const nextDraft = {};
    roster.forEach((student) => {
      const key = buildAttendanceKey(
        student.id,
        filters.sessionSubject,
        filters.sessionDate
      );
      const existing = records.find((r) => r.key === key);
      nextDraft[student.id] = existing ? existing.status : 'P';
    });
    setDraftStatuses(nextDraft);
  }, [roster, records, filters.sessionSubject, filters.sessionDate]);

  const handleStatusChange = (studentId, status) => {
    setDraftStatuses((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleSaveClassAttendance = (e) => {
    e.preventDefault();
    if (roster.length === 0) return;

    const batch = roster.map((student) => ({
      studentId: student.id,
      subjectCode: filters.sessionSubject,
      semester: student.semester,
      section: student.section,
      date: filters.sessionDate,
      status: draftStatuses[student.id] || 'P',
    }));

    dispatch(saveAttendanceBatch(batch));
  };

  return (
    <section className="panel-card">
      <div className="panel-head">
        <div>
          <h2>Class Session & Attendance Marking</h2>
          <p className="muted">
            Select date, subject, semester, and section. Saving automatically updates
            existing entries to prevent duplicate records for the same student,
            subject, and date.
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={handleSaveClassAttendance}
          disabled={meta.saveStatus === 'saving' || roster.length === 0}
        >
          {meta.saveStatus === 'saving' ? 'Saving...' : 'Save Attendance'}
        </button>
      </div>

      {meta.lastNotice && (
        <div className="notice-banner">
          <span>{meta.lastNotice}</span>
          <button
            className="btn-link"
            onClick={() => dispatch(clearAttendanceNotice())}
          >
            Dismiss
          </button>
        </div>
      )}

      {meta.saveError && <div className="error-banner">{meta.saveError}</div>}

      <div className="filters-row session-bar">
        <div className="filter-group">
          <label htmlFor="session-date">Date</label>
          <input
            id="session-date"
            type="date"
            value={filters.sessionDate}
            onChange={(e) => dispatch(setSessionDate(e.target.value))}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="session-subject">Subject</label>
          <select
            id="session-subject"
            value={filters.sessionSubject}
            onChange={(e) => dispatch(setSessionSubject(e.target.value))}
          >
            {subjects.map((s) => (
              <option key={s.code} value={s.code}>
                {s.code} — {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="session-semester">Semester</label>
          <select
            id="session-semester"
            value={filters.sessionSemester}
            onChange={(e) => dispatch(setSessionSemester(e.target.value))}
          >
            <option value="ALL">All Semesters</option>
            <option value="Sem 3">Sem 3</option>
            <option value="Sem 5">Sem 5</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="session-section">Section</label>
          <select
            id="session-section"
            value={filters.sessionSection}
            onChange={(e) => dispatch(setSessionSection(e.target.value))}
          >
            <option value="ALL">All Sections</option>
            <option value="A">Section A</option>
            <option value="B">Section B</option>
          </select>
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Name</th>
              <th>Dept / Sem / Sec</th>
              <th>Existing Entry</th>
              <th>Mark Status</th>
            </tr>
          </thead>
          <tbody>
            {roster.length === 0 ? (
              <tr>
                <td colSpan="5" className="empty-cell">
                  No students registered for this semester/section combination.
                </td>
              </tr>
            ) : (
              roster.map((student) => {
                const key = buildAttendanceKey(
                  student.id,
                  filters.sessionSubject,
                  filters.sessionDate
                );
                const existing = records.find((r) => r.key === key);
                const selectedStatus = draftStatuses[student.id] || 'P';

                return (
                  <tr key={student.id}>
                    <td>
                      <strong>{student.id}</strong>
                    </td>
                    <td>{student.name}</td>
                    <td>
                      {student.department} • {student.semester} • Sec{' '}
                      {student.section}
                    </td>
                    <td>
                      {existing ? (
                        <span className={`badge status-${existing.status}`}>
                          Saved: {existing.status}
                        </span>
                      ) : (
                        <span className="muted">Not marked yet</span>
                      )}
                    </td>
                    <td>
                      <div className="status-pill-group">
                        {STATUS_OPTIONS.map((opt) => (
                          <button
                            type="button"
                            key={opt.code}
                            className={`status-choice ${
                              selectedStatus === opt.code
                                ? `selected status-${opt.code}`
                                : ''
                            }`}
                            onClick={() =>
                              handleStatusChange(student.id, opt.code)
                            }
                          >
                            {opt.code}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
