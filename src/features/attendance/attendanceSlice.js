import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Valid statuses:
// 'P'  -> Present
// 'A'  -> Absent
// 'PL' -> Internship placed
// 'E'  -> Official Engagement
// 'L'  -> Late (also tracked in summary counts alongside P/A/PL/E)

const todayStr = new Date().toISOString().slice(0, 10);

const SEED_RECORDS = [
  {
    key: 'STU-101__CS301__2026-12-14',
    studentId: 'STU-101',
    subjectCode: 'CS301',
    semester: 'Sem 3',
    section: 'A',
    date: '2026-12-14',
    status: 'P',
  },
  {
    key: 'STU-102__CS301__2026-12-14',
    studentId: 'STU-102',
    subjectCode: 'CS301',
    semester: 'Sem 3',
    section: 'A',
    date: '2026-12-14',
    status: 'A',
  },
  {
    key: 'STU-103__CS301__2026-12-14',
    studentId: 'STU-103',
    subjectCode: 'CS301',
    semester: 'Sem 3',
    section: 'A',
    date: '2026-12-14',
    status: 'PL',
  },
  {
    key: 'STU-101__CS301__2026-12-15',
    studentId: 'STU-101',
    subjectCode: 'CS301',
    semester: 'Sem 3',
    section: 'A',
    date: '2026-12-15',
    status: 'P',
  },
  {
    key: 'STU-102__CS301__2026-12-15',
    studentId: 'STU-102',
    subjectCode: 'CS301',
    semester: 'Sem 3',
    section: 'A',
    date: '2026-12-15',
    status: 'A',
  },
  {
    key: 'STU-103__CS301__2026-12-15',
    studentId: 'STU-103',
    subjectCode: 'CS301',
    semester: 'Sem 3',
    section: 'A',
    date: '2026-12-15',
    status: 'E',
  },
  {
    key: 'STU-101__CS301__2026-12-16',
    studentId: 'STU-101',
    subjectCode: 'CS301',
    semester: 'Sem 3',
    section: 'A',
    date: '2026-12-16',
    status: 'A',
  },
  {
    key: 'STU-102__CS301__2026-12-16',
    studentId: 'STU-102',
    subjectCode: 'CS301',
    semester: 'Sem 3',
    section: 'A',
    date: '2026-12-16',
    status: 'A',
  },
  {
    key: 'STU-103__CS301__2026-12-16',
    studentId: 'STU-103',
    subjectCode: 'CS301',
    semester: 'Sem 3',
    section: 'A',
    date: '2026-12-16',
    status: 'P',
  },
];

export const buildAttendanceKey = (studentId, subjectCode, date) =>
  `${studentId}__${subjectCode}__${date}`;

export const saveAttendanceBatch = createAsyncThunk(
  'attendance/saveAttendanceBatch',
  async (entries, { rejectWithValue }) => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 400));
      if (!Array.isArray(entries) || entries.length === 0) {
        return rejectWithValue('No attendance entries to save.');
      }
      return entries;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to save attendance.');
    }
  }
);

function upsertRecord(records, entry) {
  const key = buildAttendanceKey(entry.studentId, entry.subjectCode, entry.date);
  const existingIdx = records.findIndex((r) => r.key === key);
  const normalized = {
    key,
    studentId: entry.studentId,
    subjectCode: entry.subjectCode,
    semester: entry.semester || '',
    section: entry.section || '',
    date: entry.date || todayStr,
    status: entry.status,
  };

  if (existingIdx !== -1) {
    // Prevents duplicate entries for same student + subject + date by updating in place
    records[existingIdx] = normalized;
    return { updated: true };
  }
  records.push(normalized);
  return { updated: false };
}

const initialState = {
  records: SEED_RECORDS,
  saveStatus: 'idle', // 'idle' | 'saving' | 'succeeded' | 'failed'
  saveError: null,
  lastNotice: null,
};

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState,
  reducers: {
    attendanceSaved(state, action) {
      const { updated } = upsertRecord(state.records, action.payload);
      state.lastNotice = updated
        ? 'Updated existing attendance entry (duplicate prevented).'
        : 'Attendance record saved.';
    },
    attendanceRecordUpdated(state, action) {
      const { key, status, date } = action.payload;
      const idx = state.records.findIndex((r) => r.key === key);
      if (idx === -1) return;
      const current = state.records[idx];
      const nextDate = date || current.date;
      const nextKey = buildAttendanceKey(
        current.studentId,
        current.subjectCode,
        nextDate
      );

      // If date changed and collides with another record for same student + subject + date, merge
      const collisionIdx = state.records.findIndex(
        (r, i) => i !== idx && r.key === nextKey
      );
      if (collisionIdx !== -1) {
        state.records[collisionIdx] = {
          ...state.records[collisionIdx],
          status,
        };
        state.records.splice(idx, 1);
        state.lastNotice =
          'Merged with existing record for that student, subject, and date.';
      } else {
        state.records[idx] = {
          ...current,
          date: nextDate,
          key: nextKey,
          status,
        };
        state.lastNotice = 'Attendance record updated.';
      }
    },
    attendanceRecordDeleted(state, action) {
      state.records = state.records.filter((r) => r.key !== action.payload);
      state.lastNotice = 'Attendance record removed.';
    },
    clearAttendanceNotice(state) {
      state.lastNotice = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(saveAttendanceBatch.pending, (state) => {
        state.saveStatus = 'saving';
        state.saveError = null;
      })
      .addCase(saveAttendanceBatch.fulfilled, (state, action) => {
        state.saveStatus = 'succeeded';
        let updatedCount = 0;
        let createdCount = 0;
        action.payload.forEach((entry) => {
          const res = upsertRecord(state.records, entry);
          if (res.updated) updatedCount += 1;
          else createdCount += 1;
        });
        state.lastNotice = `Saved batch: ${createdCount} added, ${updatedCount} updated (no duplicates).`;
      })
      .addCase(saveAttendanceBatch.rejected, (state, action) => {
        state.saveStatus = 'failed';
        state.saveError = action.payload || action.error.message;
      });
  },
});

export const {
  attendanceSaved,
  attendanceRecordUpdated,
  attendanceRecordDeleted,
  clearAttendanceNotice,
} = attendanceSlice.actions;

export default attendanceSlice.reducer;
