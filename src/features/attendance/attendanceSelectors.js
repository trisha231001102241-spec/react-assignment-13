import { createSelector } from '@reduxjs/toolkit';

export const selectAllStudents = (state) => state.students.list;
export const selectStudentsStatus = (state) => state.students.status;
export const selectAttendanceRecords = (state) => state.attendance.records;
export const selectAttendanceMeta = (state) => ({
  saveStatus: state.attendance.saveStatus,
  saveError: state.attendance.saveError,
  lastNotice: state.attendance.lastNotice,
});
export const selectSubjects = (state) => state.subjects.list;
export const selectFilters = (state) => state.filters;

// Present ('P'), Internship Placed ('PL'), and Official Engagement ('E') count as credited attendance
const CREDITED_STATUSES = new Set(['P', 'PL', 'E']);

export const selectFilteredStudents = createSelector(
  [selectAllStudents, selectFilters],
  (students, filters) => {
    const q = filters.searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      const matchesQuery =
        !q ||
        s.id.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q);
      const matchesDept =
        filters.department === 'ALL' || s.department === filters.department;
      const matchesSem =
        filters.semester === 'ALL' || s.semester === filters.semester;
      const matchesSec =
        filters.section === 'ALL' || s.section === filters.section;
      return matchesQuery && matchesDept && matchesSem && matchesSec;
    });
  }
);

export const selectClassRosterForSession = createSelector(
  [selectAllStudents, selectFilters],
  (students, filters) =>
    students.filter((s) => {
      const semMatch =
        !filters.sessionSemester ||
        filters.sessionSemester === 'ALL' ||
        s.semester === filters.sessionSemester;
      const secMatch =
        !filters.sessionSection ||
        filters.sessionSection === 'ALL' ||
        s.section === filters.sessionSection;
      return semMatch && secMatch;
    })
);

export const selectStudentAttendanceStats = createSelector(
  [selectAllStudents, selectAttendanceRecords, selectFilters],
  (students, records, filters) => {
    const threshold = filters.thresholdPercent;

    return students.map((student) => {
      const studentRecs = records.filter((r) => {
        if (r.studentId !== student.id) return false;
        if (filters.reportSubject !== 'ALL' && r.subjectCode !== filters.reportSubject) {
          return false;
        }
        return true;
      });

      const totalClasses = studentRecs.length;
      const presentCount = studentRecs.filter((r) => r.status === 'P').length;
      const absentCount = studentRecs.filter((r) => r.status === 'A').length;
      const placedCount = studentRecs.filter((r) => r.status === 'PL').length;
      const engagementCount = studentRecs.filter((r) => r.status === 'E').length;
      const lateCount = studentRecs.filter((r) => r.status === 'L').length;
      const creditedCount = studentRecs.filter((r) =>
        CREDITED_STATUSES.has(r.status)
      ).length;

      const percentage =
        totalClasses > 0
          ? Number(((creditedCount / totalClasses) * 100).toFixed(1))
          : 0;

      const belowThreshold = totalClasses > 0 && percentage < threshold;

      return {
        ...student,
        totalClasses,
        presentCount,
        absentCount,
        placedCount,
        engagementCount,
        lateCount,
        creditedCount,
        percentage,
        belowThreshold,
      };
    });
  }
);

export const selectOverviewCounts = createSelector(
  [selectAllStudents, selectAttendanceRecords, selectStudentAttendanceStats, selectFilters],
  (students, records, studentStats, filters) => {
    const todayRecs = records.filter((r) => r.date === filters.sessionDate);
    const presentToday = todayRecs.filter((r) => r.status === 'P').length;
    const absentToday = todayRecs.filter((r) => r.status === 'A').length;
    const placedToday = todayRecs.filter((r) => r.status === 'PL').length;
    const engagementToday = todayRecs.filter((r) => r.status === 'E').length;
    const lateToday = todayRecs.filter((r) => r.status === 'L').length;
    const lowAttendanceCount = studentStats.filter((s) => s.belowThreshold).length;

    return {
      totalStudents: students.length,
      presentToday,
      absentToday,
      placedToday,
      engagementToday,
      lateToday,
      lowAttendanceCount,
    };
  }
);

export const selectSubjectSummary = createSelector(
  [selectSubjects, selectAttendanceRecords],
  (subjects, records) =>
    subjects.map((subj) => {
      const subRecs = records.filter((r) => r.subjectCode === subj.code);
      const total = subRecs.length;
      const p = subRecs.filter((r) => r.status === 'P').length;
      const a = subRecs.filter((r) => r.status === 'A').length;
      const pl = subRecs.filter((r) => r.status === 'PL').length;
      const e = subRecs.filter((r) => r.status === 'E').length;
      const credited = subRecs.filter((r) => CREDITED_STATUSES.has(r.status)).length;
      const pct = total > 0 ? Number(((credited / total) * 100).toFixed(1)) : 0;

      return {
        ...subj,
        total,
        p,
        a,
        pl,
        e,
        pct,
      };
    })
);

export const selectFilteredReports = createSelector(
  [selectAllStudents, selectSubjects, selectAttendanceRecords, selectFilters],
  (students, subjects, records, filters) => {
    const studentMap = Object.fromEntries(students.map((s) => [s.id, s]));
    const subjectMap = Object.fromEntries(subjects.map((sb) => [sb.code, sb]));

    const filtered = records.filter((rec) => {
      const stu = studentMap[rec.studentId];
      if (
        filters.reportStudentId !== 'ALL' &&
        rec.studentId !== filters.reportStudentId
      ) {
        return false;
      }
      if (
        filters.reportSubject !== 'ALL' &&
        rec.subjectCode !== filters.reportSubject
      ) {
        return false;
      }
      if (filters.reportSemester !== 'ALL') {
        const recSem = rec.semester || stu?.semester || '';
        if (recSem !== filters.reportSemester) return false;
      }
      if (filters.reportStartDate && rec.date < filters.reportStartDate) {
        return false;
      }
      if (filters.reportEndDate && rec.date > filters.reportEndDate) {
        return false;
      }
      return true;
    });

    if (filters.reportType === 'monthly') {
      const buckets = {};
      filtered.forEach((rec) => {
        const monthKey = rec.date.slice(0, 7); // YYYY-MM
        const groupKey = `${monthKey}__${rec.subjectCode}__${rec.studentId}`;
        if (!buckets[groupKey]) {
          buckets[groupKey] = {
            id: groupKey,
            period: monthKey,
            studentId: rec.studentId,
            studentName: studentMap[rec.studentId]?.name || rec.studentId,
            semester: rec.semester || studentMap[rec.studentId]?.semester || '-',
            subjectCode: rec.subjectCode,
            subjectName: subjectMap[rec.subjectCode]?.name || rec.subjectCode,
            p: 0,
            a: 0,
            pl: 0,
            e: 0,
            total: 0,
          };
        }
        buckets[groupKey].total += 1;
        if (rec.status === 'P') buckets[groupKey].p += 1;
        else if (rec.status === 'A') buckets[groupKey].a += 1;
        else if (rec.status === 'PL') buckets[groupKey].pl += 1;
        else if (rec.status === 'E') buckets[groupKey].e += 1;
      });

      return Object.values(buckets).map((b) => {
        const credited = b.p + b.pl + b.e;
        return {
          ...b,
          percentage:
            b.total > 0 ? Number(((credited / b.total) * 100).toFixed(1)) : 0,
        };
      });
    }

    return filtered.map((rec) => ({
      ...rec,
      studentName: studentMap[rec.studentId]?.name || rec.studentId,
      subjectName: subjectMap[rec.subjectCode]?.name || rec.subjectCode,
      semester: rec.semester || studentMap[rec.studentId]?.semester || '-',
    }));
  }
);
