import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const SEED_STUDENTS = [
  {
    id: 'STU-101',
    name: 'Aarav Sen',
    department: 'CSE',
    semester: 'Sem 3',
    section: 'A',
    email: 'aarav.sen@college.edu',
  },
  {
    id: 'STU-102',
    name: 'Ananya Chatterjee',
    department: 'CSE',
    semester: 'Sem 3',
    section: 'A',
    email: 'ananya.c@college.edu',
  },
  {
    id: 'STU-103',
    name: 'Rohan Das',
    department: 'CSE',
    semester: 'Sem 3',
    section: 'A',
    email: 'rohan.das@college.edu',
  },
  {
    id: 'STU-104',
    name: 'Priya Mukherjee',
    department: 'CSE',
    semester: 'Sem 3',
    section: 'B',
    email: 'priya.m@college.edu',
  },
  {
    id: 'STU-105',
    name: 'Vikram Roy',
    department: 'ECE',
    semester: 'Sem 3',
    section: 'A',
    email: 'vikram.roy@college.edu',
  },
  {
    id: 'STU-106',
    name: 'Sneha Ghosh',
    department: 'CSE',
    semester: 'Sem 5',
    section: 'A',
    email: 'sneha.ghosh@college.edu',
  },
];

export const fetchStudentsAsync = createAsyncThunk(
  'students/fetchStudentsAsync',
  async (_, { rejectWithValue }) => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 450));
      return SEED_STUDENTS;
    } catch (err) {
      return rejectWithValue(err.message || 'Unable to load student roster.');
    }
  }
);

const initialState = {
  list: SEED_STUDENTS,
  status: 'idle',
  error: null,
};

const studentsSlice = createSlice({
  name: 'students',
  initialState,
  reducers: {
    studentAdded(state, action) {
      const exists = state.list.some(
        (s) => s.id.toLowerCase() === action.payload.id.trim().toLowerCase()
      );
      if (!exists) {
        state.list.push({
          ...action.payload,
          id: action.payload.id.trim(),
        });
      }
    },
    studentUpdated(state, action) {
      const { originalId, updated } = action.payload;
      const idx = state.list.findIndex((s) => s.id === originalId);
      if (idx !== -1) {
        state.list[idx] = { ...state.list[idx], ...updated };
      }
    },
    studentDeleted(state, action) {
      state.list = state.list.filter((s) => s.id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudentsAsync.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchStudentsAsync.fulfilled, (state, action) => {
        state.status = 'succeeded';
        if (state.list.length === 0) {
          state.list = action.payload;
        }
      })
      .addCase(fetchStudentsAsync.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message;
      });
  },
});

export const { studentAdded, studentUpdated, studentDeleted } =
  studentsSlice.actions;

export default studentsSlice.reducer;
