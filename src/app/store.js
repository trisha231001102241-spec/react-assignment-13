import { configureStore } from '@reduxjs/toolkit';
import studentsReducer from '../features/students/studentsSlice';
import attendanceReducer from '../features/attendance/attendanceSlice';
import filtersReducer from '../features/filters/filtersSlice';
import subjectsReducer from '../features/subjects/subjectsSlice';
import { attendanceLoggerMiddleware } from '../middleware/attendanceLoggerMiddleware';
import { loadPersistedState, savePersistedState } from './persistence';

const persistedState = loadPersistedState();

export const store = configureStore({
  reducer: {
    students: studentsReducer,
    attendance: attendanceReducer,
    filters: filtersReducer,
    subjects: subjectsReducer,
  },
  preloadedState: persistedState,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(attendanceLoggerMiddleware),
});

store.subscribe(() => {
  savePersistedState(store.getState());
});
