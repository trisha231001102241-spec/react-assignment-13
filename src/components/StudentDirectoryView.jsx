import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  studentAdded,
  studentUpdated,
  studentDeleted,
  fetchStudentsAsync,
} from '../features/students/studentsSlice';
import {
  setSearchQuery,
  setDepartmentFilter,
  setSemesterFilter,
  setSectionFilter,
} from '../features/filters/filtersSlice';
import {
  selectFilteredStudents,
  selectStudentAttendanceStats,
  selectStudentsStatus,
} from '../features/attendance/attendanceSelectors';

const EMPTY_FORM = {
  id: '',
  name: '',
  department: 'CSE',
  semester: 'Sem 3',
  section: 'A',
  email: '',
};

export default function StudentDirectoryView() {
  const dispatch = useDispatch();
  const filters = useSelector((state) => state.filters);
  const filteredStudents = useSelector(selectFilteredStudents);
  const studentStats = useSelector(selectStudentAttendanceStats);
  const status = useSelector(selectStudentsStatus);

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);

  const statsById = Object.fromEntries(studentStats.map((s) => [s.id, s]));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.id.trim() || !form.name.trim() || !form.email.trim()) return;

    if (editingId) {
      dispatch(
        studentUpdated({
          originalId: editingId,
          updated: {
            id: form.id.trim(),
            name: form.name.trim(),
            department: form.department,
            semester: form.semester,
            section: form.section,
            email: form.email.trim(),
          },
        })
      );
      setEditingId(null);
    } else {
      dispatch(
        studentAdded({
          id: form.id.trim(),
          name: form.name.trim(),
          department: form.department,
          semester: form.semester,
          section: form.section,
          email: form.email.trim(),
        })
      );
    }
    setForm(EMPTY_FORM);
  };

  const startEdit = (student) => {
    setEditingId(student.id);
    setForm({
      id: student.id,
      name: student.name,
      department: student.department,
      semester: student.semester,
      section: student.section,
      email: student.email,
    });
  };

  return (
    <div className="split-layout">
      <form className="panel-card form-stack" onSubmit={handleSubmit}>
        <div className="panel-head">
          <h2>{editingId ? 'Edit Student' : 'Add Student'}</h2>
          {editingId && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
            >
              Cancel
            </button>
          )}
        </div>

        <div className="filter-group">
          <label htmlFor="stu-id">Student ID</label>
          <input
            id="stu-id"
            type="text"
            placeholder="e.g. STU-107"
            value={form.id}
            disabled={Boolean(editingId)}
            onChange={(e) => setForm({ ...form, id: e.target.value })}
            required
          />
        </div>

        <div className="filter-group">
          <label htmlFor="stu-name">Full Name</label>
          <input
            id="stu-name"
            type="text"
            placeholder="Student full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </div>

        <div className="two-col">
          <div className="filter-group">
            <label htmlFor="stu-dept">Department</label>
            <select
              id="stu-dept"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
            >
              <option value="CSE">CSE</option>
              <option value="ECE">ECE</option>
              <option value="ME">ME</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="stu-sem">Semester</label>
            <select
              id="stu-sem"
              value={form.semester}
              onChange={(e) => setForm({ ...form, semester: e.target.value })}
            >
              <option value="Sem 3">Sem 3</option>
              <option value="Sem 5">Sem 5</option>
            </select>
          </div>
        </div>

        <div className="two-col">
          <div className="filter-group">
            <label htmlFor="stu-sec">Section</label>
            <select
              id="stu-sec"
              value={form.section}
              onChange={(e) => setForm({ ...form, section: e.target.value })}
            >
              <option value="A">A</option>
              <option value="B">B</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="stu-email">Email</label>
            <input
              id="stu-email"
              type="email"
              placeholder="name@college.edu"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary full">
          {editingId ? 'Save Student Changes' : 'Add Student Record'}
        </button>
      </form>

      <div className="panel-card">
        <div className="panel-head">
          <div>
            <h2>Student Records ({filteredStudents.length})</h2>
            <p className="muted">
              Search by ID or name, filter by department/semester/section, and
              monitor individual attendance percentages.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => dispatch(fetchStudentsAsync())}
          >
            {status === 'loading' ? 'Syncing...' : 'Sync Roster'}
          </button>
        </div>

        <div className="filters-row">
          <div className="filter-group grow">
            <label htmlFor="stu-search">Search ID or Name</label>
            <input
              id="stu-search"
              type="text"
              placeholder="Search STU-101 or Aarav..."
              value={filters.searchQuery}
              onChange={(e) => dispatch(setSearchQuery(e.target.value))}
            />
          </div>

          <div className="filter-group">
            <label htmlFor="filter-dept">Department</label>
            <select
              id="filter-dept"
              value={filters.department}
              onChange={(e) => dispatch(setDepartmentFilter(e.target.value))}
            >
              <option value="ALL">All</option>
              <option value="CSE">CSE</option>
              <option value="ECE">ECE</option>
              <option value="ME">ME</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="filter-sem">Semester</label>
            <select
              id="filter-sem"
              value={filters.semester}
              onChange={(e) => dispatch(setSemesterFilter(e.target.value))}
            >
              <option value="ALL">All</option>
              <option value="Sem 3">Sem 3</option>
              <option value="Sem 5">Sem 5</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="filter-sec">Section</label>
            <select
              id="filter-sec"
              value={filters.section}
              onChange={(e) => dispatch(setSectionFilter(e.target.value))}
            >
              <option value="ALL">All</option>
              <option value="A">A</option>
              <option value="B">B</option>
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name & Email</th>
                <th>Dept / Sem / Sec</th>
                <th>Attendance %</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="5" className="empty-cell">
                    No student records match the current filters.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((stu) => {
                  const st = statsById[stu.id] || {
                    percentage: 0,
                    belowThreshold: false,
                    creditedCount: 0,
                    totalClasses: 0,
                  };
                  return (
                    <tr key={stu.id}>
                      <td>
                        <strong>{stu.id}</strong>
                      </td>
                      <td>
                        <div>{stu.name}</div>
                        <small className="muted">{stu.email}</small>
                      </td>
                      <td>
                        {stu.department} • {stu.semester} • Sec {stu.section}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            st.belowThreshold ? 'badge-danger' : 'badge-ok'
                          }`}
                        >
                          {st.percentage}% ({st.creditedCount}/{st.totalClasses})
                        </span>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn-link"
                            onClick={() => startEdit(stu)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn-link danger"
                            onClick={() => dispatch(studentDeleted(stu.id))}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
