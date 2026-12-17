import { createSlice } from '@reduxjs/toolkit';

const todayStr = new Date().toISOString().slice(0, 10);

const initialState = {
  // Student directory & class session filters
  searchQuery: '',
  department: 'ALL',
  semester: 'ALL',
  section: 'ALL',
  // Session selection for marking attendance
  sessionDate: todayStr,
  sessionSubject: 'CS301',
  sessionSemester: 'Sem 3',
  sessionSection: 'A',
  // Threshold & Report filters
  thresholdPercent: 45,
  reportType: 'daily', // 'daily' | 'monthly'
  reportStudentId: 'ALL',
  reportSubject: 'ALL',
  reportSemester: 'ALL',
  reportStartDate: '',
  reportEndDate: todayStr,
};

const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
    },
    setDepartmentFilter(state, action) {
      state.department = action.payload;
    },
    setSemesterFilter(state, action) {
      state.semester = action.payload;
    },
    setSectionFilter(state, action) {
      state.section = action.payload;
    },
    setSessionDate(state, action) {
      state.sessionDate = action.payload;
    },
    setSessionSubject(state, action) {
      state.sessionSubject = action.payload;
    },
    setSessionSemester(state, action) {
      state.sessionSemester = action.payload;
    },
    setSessionSection(state, action) {
      state.sessionSection = action.payload;
    },
    setThresholdPercent(state, action) {
      state.thresholdPercent = Number(action.payload) || 0;
    },
    setReportType(state, action) {
      state.reportType = action.payload;
    },
    setReportStudentId(state, action) {
      state.reportStudentId = action.payload;
    },
    setReportSubject(state, action) {
      state.reportSubject = action.payload;
    },
    setReportSemester(state, action) {
      state.reportSemester = action.payload;
    },
    setReportStartDate(state, action) {
      state.reportStartDate = action.payload;
    },
    setReportEndDate(state, action) {
      state.reportEndDate = action.payload;
    },
    resetFilters(state) {
      state.searchQuery = '';
      state.department = 'ALL';
      state.semester = 'ALL';
      state.section = 'ALL';
      state.thresholdPercent = 45;
      state.reportStudentId = 'ALL';
      state.reportSubject = 'ALL';
      state.reportSemester = 'ALL';
      state.reportStartDate = '';
      state.reportEndDate = todayStr;
    },
  },
});

export const {
  setSearchQuery,
  setDepartmentFilter,
  setSemesterFilter,
  setSectionFilter,
  setSessionDate,
  setSessionSubject,
  setSessionSemester,
  setSessionSection,
  setThresholdPercent,
  setReportType,
  setReportStudentId,
  setReportSubject,
  setReportSemester,
  setReportStartDate,
  setReportEndDate,
  resetFilters,
} = filtersSlice.actions;

export default filtersSlice.reducer;
