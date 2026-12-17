export const attendanceLoggerMiddleware = (store) => (next) => (action) => {
  if (action && typeof action.type === 'string') {
    const time = new Date().toLocaleTimeString();
    const isAsync =
      action.type.endsWith('/pending') ||
      action.type.endsWith('/fulfilled') ||
      action.type.endsWith('/rejected');

    if (isAsync) {
      console.info(`[Attendance Async | ${time}]`, action.type, {
        status: action.meta?.requestStatus,
        error: action.error?.message || action.payload || null,
      });
    } else {
      console.debug(`[Attendance Action | ${time}]`, action.type, action.payload);
    }
  }

  const result = next(action);

  if (
    action?.type === 'attendance/attendanceSaved' ||
    action?.type === 'attendance/saveAttendanceBatch/fulfilled' ||
    action?.type === 'students/studentAdded'
  ) {
    const state = store.getState();
    console.info('[Attendance Monitor]', action.type, {
      totalStudents: state.students.list.length,
      totalRecords: state.attendance.records.length,
    });
  }

  return result;
};
