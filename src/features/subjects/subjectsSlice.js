import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  list: [
    { code: 'CS301', name: 'Data Structures & Algorithms', semester: 'Sem 3', department: 'CSE' },
    { code: 'CS302', name: 'Database Management Systems', semester: 'Sem 3', department: 'CSE' },
    { code: 'CS501', name: 'Distributed Systems & Cloud', semester: 'Sem 5', department: 'CSE' },
    { code: 'EC301', name: 'Digital Signal Processing', semester: 'Sem 3', department: 'ECE' },
    { code: 'ME502', name: 'Thermodynamics & Heat Transfer', semester: 'Sem 5', department: 'ME' },
  ],
};

const subjectsSlice = createSlice({
  name: 'subjects',
  initialState,
  reducers: {
    subjectAdded(state, action) {
      const exists = state.list.some((s) => s.code === action.payload.code);
      if (!exists) {
        state.list.push(action.payload);
      }
    },
  },
});

export const { subjectAdded } = subjectsSlice.actions;
export default subjectsSlice.reducer;
