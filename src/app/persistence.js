const STORAGE_KEY = 'assignment13_attendance_state_v1';

export function loadPersistedState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

export function savePersistedState(state) {
  try {
    const payload = {
      students: state.students,
      attendance: state.attendance,
      subjects: state.subjects,
      filters: state.filters,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or privacy-mode write errors
  }
}
