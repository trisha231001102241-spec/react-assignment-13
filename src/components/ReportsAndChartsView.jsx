import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  setThresholdPercent,
  setReportType,
  setReportStudentId,
  setReportSubject,
  setReportSemester,
  setReportStartDate,
  setReportEndDate,
} from '../features/filters/filtersSlice';
import {
  selectAllStudents,
  selectSubjects,
  selectStudentAttendanceStats,
  selectSubjectSummary,
  selectFilteredReports,
  selectAttendanceRecords,
} from '../features/attendance/attendanceSelectors';
import {
  attendanceRecordUpdated,
  attendanceRecordDeleted,
} from '../features/attendance/attendanceSlice';

function exportRowsToCsv(rows, reportType) {
  if (!rows || rows.length === 0) return;

  const headers =
    reportType === 'monthly'
      ? [
          'Month',
          'Student ID',
          'Student Name',
          'Semester',
          'Subject',
          'Present (P)',
          'Absent (A)',
          'Placed (PL)',
          'Engagement (E)',
          'Total Classes',
          'Attendance %',
        ]
      : [
          'Date',
          'Student ID',
          'Student Name',
          'Semester',
          'Subject',
          'Status',
        ];

  const csvLines = [headers.join(',')];

  rows.forEach((row) => {
    const vals =
      reportType === 'monthly'
        ? [
            row.period,
            row.studentId,
            row.studentName,
            row.semester,
            row.subjectCode,
            row.p,
            row.a,
            row.pl,
            row.e,
            row.total,
            `${row.percentage}%`,
          ]
        : [
            row.date,
            row.studentId,
            row.studentName,
            row.semester,
            row.subjectCode,
            row.status,
          ];

    const escaped = vals.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`);
    csvLines.push(escaped.join(','));
  });

  const blob = new Blob([csvLines.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `attendance-${reportType}-report.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function ReportsAndChartsView() {
  const dispatch = useDispatch();
  const filters = useSelector((state) => state.filters);
  const students = useSelector(selectAllStudents);
  const subjects = useSelector(selectSubjects);
  const studentStats = useSelector(selectStudentAttendanceStats);
  const subjectSummary = useSelector(selectSubjectSummary);
  const reportRows = useSelector(selectFilteredReports);
  const rawRecords = useSelector(selectAttendanceRecords);

  const belowThresholdStudents = studentStats.filter((s) => s.belowThreshold);

  const dailyDates = Array.from(new Set(rawRecords.map((r) => r.date))).sort();

  return (
    <div className="reports-stack">
      <section className="panel-card">
        <div className="panel-head">
          <div>
            <h2>Attendance Threshold & Defaulter Watchlist</h2>
            <p className="muted">
              Identify students whose attendance falls below your configurable
              threshold (default 45%).
            </p>
          </div>
          <div className="filter-group threshold-box">
            <label htmlFor="threshold-input">Threshold (%)</label>
            <input
              id="threshold-input"
              type="number"
              min="0"
              max="100"
              value={filters.thresholdPercent}
              onChange={(e) => dispatch(setThresholdPercent(e.target.value))}
            />
          </div>
        </div>

        {belowThresholdStudents.length === 0 ? (
          <p className="ok-text">
            All students are at or above the {filters.thresholdPercent}%
            threshold.
          </p>
        ) : (
          <div className="alert-chips">
            {belowThresholdStudents.map((s) => (
              <span className="alert-chip" key={s.id}>
                <strong>{s.name}</strong> ({s.id}) — {s.percentage}% (&lt;
                {filters.thresholdPercent}%)
              </span>
            ))}
          </div>
        )}
      </section>

      <section className="two-col charts-grid">
        <div className="panel-card">
          <h3>Student Attendance Percentages (Chart)</h3>
          <div className="bar-chart">
            {studentStats.map((st) => (
              <div className="bar-row" key={st.id}>
                <div className="bar-meta">
                  <span>
                    {st.name} ({st.id})
                  </span>
                  <strong>{st.percentage}%</strong>
                </div>
                <div className="bar-track">
                  <div
                    className={`bar-fill ${
                      st.belowThreshold ? 'bar-danger' : 'bar-primary'
                    }`}
                    style={{ width: `${Math.min(100, st.percentage)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel-card">
          <h3>Subject & Date Summary</h3>
          <div className="table-wrap">
            <table className="data-table compact">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>P / A / PL / E</th>
                  <th>Rate</th>
                </tr>
              </thead>
              <tbody>
                {subjectSummary.map((sub) => (
                  <tr key={sub.code}>
                    <td>
                      <strong>{sub.code}</strong> — {sub.name}
                    </td>
                    <td>
                      {sub.p} / {sub.a} / {sub.pl} / {sub.e}
                    </td>
                    <td>
                      <strong>{sub.pct}%</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted small-note">
            Recorded dates ({dailyDates.length}):{' '}
            {dailyDates.length > 0 ? dailyDates.join(', ') : 'None'}
          </p>
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-head">
          <div>
            <h2>Daily & Monthly Attendance Reports</h2>
            <p className="muted">
              Filter by student, subject, semester, and date range; update
              existing entries; or export to CSV.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => exportRowsToCsv(reportRows, filters.reportType)}
            disabled={reportRows.length === 0}
          >
            Export CSV
          </button>
        </div>

        <div className="filters-row">
          <div className="filter-group">
            <label htmlFor="rep-type">Report Mode</label>
            <select
              id="rep-type"
              value={filters.reportType}
              onChange={(e) => dispatch(setReportType(e.target.value))}
            >
              <option value="daily">Daily Records</option>
              <option value="monthly">Monthly Summary</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="rep-student">Student</label>
            <select
              id="rep-student"
              value={filters.reportStudentId}
              onChange={(e) => dispatch(setReportStudentId(e.target.value))}
            >
              <option value="ALL">All Students</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} — {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="rep-subject">Subject</label>
            <select
              id="rep-subject"
              value={filters.reportSubject}
              onChange={(e) => dispatch(setReportSubject(e.target.value))}
            >
              <option value="ALL">All Subjects</option>
              {subjects.map((sb) => (
                <option key={sb.code} value={sb.code}>
                  {sb.code}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="rep-sem">Semester</label>
            <select
              id="rep-sem"
              value={filters.reportSemester}
              onChange={(e) => dispatch(setReportSemester(e.target.value))}
            >
              <option value="ALL">All Semesters</option>
              <option value="Sem 3">Sem 3</option>
              <option value="Sem 5">Sem 5</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="rep-from">From Date</label>
            <input
              id="rep-from"
              type="date"
              value={filters.reportStartDate}
              onChange={(e) => dispatch(setReportStartDate(e.target.value))}
            />
          </div>

          <div className="filter-group">
            <label htmlFor="rep-to">To Date</label>
            <input
              id="rep-to"
              type="date"
              value={filters.reportEndDate}
              onChange={(e) => dispatch(setReportEndDate(e.target.value))}
            />
          </div>
        </div>

        <div className="table-wrap">
          {filters.reportType === 'monthly' ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Student</th>
                  <th>Sem</th>
                  <th>Subject</th>
                  <th>P / A / PL / E</th>
                  <th>Attendance %</th>
                </tr>
              </thead>
              <tbody>
                {reportRows.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="empty-cell">
                      No monthly attendance rows match these filters.
                    </td>
                  </tr>
                ) : (
                  reportRows.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <strong>{row.period}</strong>
                      </td>
                      <td>
                        {row.studentName} ({row.studentId})
                      </td>
                      <td>{row.semester}</td>
                      <td>{row.subjectCode}</td>
                      <td>
                        {row.p} / {row.a} / {row.pl} / {row.e}
                      </td>
                      <td>
                        <strong>{row.percentage}%</strong>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Student</th>
                  <th>Sem</th>
                  <th>Subject</th>
                  <th>Status</th>
                  <th>Update / Remove</th>
                </tr>
              </thead>
              <tbody>
                {reportRows.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="empty-cell">
                      No daily attendance records match these filters.
                    </td>
                  </tr>
                ) : (
                  reportRows.map((rec) => (
                    <tr key={rec.key}>
                      <td>{rec.date}</td>
                      <td>
                        {rec.studentName} ({rec.studentId})
                      </td>
                      <td>{rec.semester}</td>
                      <td>{rec.subjectCode}</td>
                      <td>
                        <select
                          aria-label={`Status for ${rec.studentName} on ${rec.date}`}
                          value={rec.status}
                          onChange={(e) =>
                            dispatch(
                              attendanceRecordUpdated({
                                key: rec.key,
                                status: e.target.value,
                              })
                            )
                          }
                        >
                          <option value="P">P (Present)</option>
                          <option value="A">A (Absent)</option>
                          <option value="PL">PL (Placed)</option>
                          <option value="E">E (Engagement)</option>
                          <option value="L">L (Late)</option>
                        </select>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn-link danger"
                          onClick={() =>
                            dispatch(attendanceRecordDeleted(rec.key))
                          }
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
