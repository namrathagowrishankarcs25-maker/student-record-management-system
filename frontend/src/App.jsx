import { useEffect, useState } from 'react';
import {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
  getCourses,
  createCourse,
  deleteCourse,
  getFaculty,
  createFaculty,
  deleteFaculty,
} from './api/academicApi';
import StudentTranscriptModal from './components/StudentTranscriptModal';

const emptyStudent = {
  usn: '',
  name: '',
  email: '',
  department: 'CSE',
  semester: 3,
  cgpa: 0.0,
  attendancePercentage: 85.0,
};

const emptyCourse = {
  courseCode: '',
  courseName: '',
  credits: 4,
  department: 'CSE',
  semester: 3,
};

const emptyFaculty = {
  facultyCode: '',
  name: '',
  designation: 'Assistant Professor',
  department: 'CSE',
  semesterBand: 'Sem 3 – 5 (Core Systems)',
  experienceYears: 5,
  assignedCourses: '',
  email: '',
};

const FALLBACK_FACULTY = [
  // CSE (4 — including 1 HoD)
  { id: 1, facultyCode: 'FAC-CS-1', name: 'Dr. Kavitha Subramanian', designation: 'Associate Professor', department: 'CSE', semesterBand: 'Sem 1 & 2 (Foundation)', experienceYears: 8, email: 'kavitha.s@alderbrook.edu' },
  { id: 2, facultyCode: 'FAC-CS-2', name: 'Prof. Arvind Deshpande', designation: 'Professor & Core Lead', department: 'CSE', semesterBand: 'Sem 3 – 5 (Core Systems)', experienceYears: 14, email: 'arvind.d@alderbrook.edu' },
  { id: 3, facultyCode: 'FAC-CS-3', name: 'Dr. Meenakshi Hegde', designation: 'Associate Professor', department: 'CSE', semesterBand: 'Sem 3 – 5 (Algorithms & DB)', experienceYears: 10, email: 'meenakshi.h@alderbrook.edu' },
  { id: 4, facultyCode: 'FAC-CS-4', name: 'Dr. Raghavendra Kulkarni', designation: 'Professor & Head of Department (HoD)', department: 'CSE', semesterBand: 'Sem 6+ (Distributed & Cloud)', experienceYears: 18, hod: true, email: 'raghavendra.k@alderbrook.edu' },

  // ISE (4 — including 1 HoD)
  { id: 5, facultyCode: 'FAC-IS-1', name: 'Prof. Sunitha Narayanan', designation: 'Assistant Professor', department: 'ISE', semesterBand: 'Sem 1 & 2 (Foundation)', experienceYears: 6, email: 'sunitha.n@alderbrook.edu' },
  { id: 6, facultyCode: 'FAC-IS-2', name: 'Dr. Pradeep Shenoy', designation: 'Professor', department: 'ISE', semesterBand: 'Sem 3 – 5 (Software Engg)', experienceYears: 15, email: 'pradeep.s@alderbrook.edu' },
  { id: 7, facultyCode: 'FAC-IS-3', name: 'Prof. Deepika Bhat', designation: 'Associate Professor', department: 'ISE', semesterBand: 'Sem 3 – 5 (Web & Networks)', experienceYears: 9, email: 'deepika.b@alderbrook.edu' },
  { id: 8, facultyCode: 'FAC-IS-4', name: 'Dr. Harishankar Menon', designation: 'Professor & Head of Department (HoD)', department: 'ISE', semesterBand: 'Sem 6+ (Enterprise & InfoSec)', experienceYears: 19, hod: true, email: 'harishankar.m@alderbrook.edu' },

  // ECE (4 — including 1 HoD)
  { id: 9, facultyCode: 'FAC-EC-1', name: 'Dr. Anandamurthy Rao', designation: 'Associate Professor', department: 'ECE', semesterBand: 'Sem 1 & 2 (Basic Electronics)', experienceYears: 8, email: 'anand.r@alderbrook.edu' },
  { id: 10, facultyCode: 'FAC-EC-2', name: 'Prof. Geetha Krishnamurthy', designation: 'Professor', department: 'ECE', semesterBand: 'Sem 3 – 5 (VLSI & Digital)', experienceYears: 13, email: 'geetha.k@alderbrook.edu' },
  { id: 11, facultyCode: 'FAC-EC-3', name: 'Dr. Siddharth Joshi', designation: 'Associate Professor', department: 'ECE', semesterBand: 'Sem 3 – 5 (Signals & Comm)', experienceYears: 11, email: 'siddharth.j@alderbrook.edu' },
  { id: 12, facultyCode: 'FAC-EC-4', name: 'Dr. Venkatachalam Iyer', designation: 'Professor & Head of Department (HoD)', department: 'ECE', semesterBand: 'Sem 6+ (Embedded & RF)', experienceYears: 20, hod: true, email: 'venkat.i@alderbrook.edu' },

  // AIML (4 — including 1 HoD)
  { id: 13, facultyCode: 'FAC-AI-1', name: 'Prof. Nandini Chakravarty', designation: 'Assistant Professor', department: 'AIML', semesterBand: 'Sem 1 & 2 (Math & Python)', experienceYears: 5, email: 'nandini.c@alderbrook.edu' },
  { id: 14, facultyCode: 'FAC-AI-2', name: 'Dr. Vikramaditya Nair', designation: 'Professor & AI Lead', department: 'AIML', semesterBand: 'Sem 3 – 5 (ML & Neural Nets)', experienceYears: 14, email: 'vikram.n@alderbrook.edu' },
  { id: 15, facultyCode: 'FAC-AI-3', name: 'Dr. Shweta Prabhu', designation: 'Associate Professor', department: 'AIML', semesterBand: 'Sem 3 – 5 (Data Science & NLP)', experienceYears: 9, email: 'shweta.p@alderbrook.edu' },
  { id: 16, facultyCode: 'FAC-AI-4', name: 'Dr. Karthikeya Murthy', designation: 'Professor & Head of Department (HoD)', department: 'AIML', semesterBand: 'Sem 6+ (Deep Learning & Vision)', experienceYears: 17, hod: true, email: 'karthikeya.m@alderbrook.edu' },
];

export default function App() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [facultyList, setFacultyList] = useState(FALLBACK_FACULTY);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'students' | 'courses' | 'faculty' | 'attendance' | 'reports'
  const [termParity, setTermParity] = useState('ODD'); // 'ODD' | 'EVEN' | 'ALL'
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [alertTab, setAlertTab] = useState('all');
  const [errorMsg, setErrorMsg] = useState('');

  // Forms
  const [studentForm, setStudentForm] = useState(emptyStudent);
  const [courseForm, setCourseForm] = useState(emptyCourse);
  const [facultyForm, setFacultyForm] = useState(emptyFaculty);
  const [showEnrollForm, setShowEnrollForm] = useState(false);
  const [showFacultyForm, setShowFacultyForm] = useState(false);

  // Directory & Sub-page Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [semesterFilter, setSemesterFilter] = useState('ALL');
  const [attendanceFilter, setAttendanceFilter] = useState('ALL');
  const [cgpaFilter, setCgpaFilter] = useState('ALL');
  const [courseDeptFilter, setCourseDeptFilter] = useState('ALL');
  const [facultyDeptFilter, setFacultyDeptFilter] = useState('ALL'); // 'ALL' | 'HOD' | 'CSE' | 'ISE' | 'ECE' | 'AIML'
  const [courseOverrides, setCourseOverrides] = useState({});
  const [facultyDeptOverrides, setFacultyDeptOverrides] = useState({});
  const [attendanceDrafts, setAttendanceDrafts] = useState({});

  const getFacKey = (fac) => fac?.facultyCode || `FAC-${fac?.id}`;

  const effectiveFacultyList = facultyList.map((f) => {
    const key = getFacKey(f);
    return facultyDeptOverrides[key]
      ? { ...f, department: facultyDeptOverrides[key] }
      : f;
  });

  const getEligibleFacultyForCourse = (course) => {
    if (!course || course.department === 'COMMON') return effectiveFacultyList;
    const deptMatches = effectiveFacultyList.filter(
      (f) => f.department === course.department
    );
    return deptMatches.length > 0 ? deptMatches : effectiveFacultyList;
  };

  const loadAll = async () => {
    try {
      const [stuRes, crsRes] = await Promise.all([getStudents(), getCourses()]);
      setStudents(stuRes.data || []);
      setCourses(crsRes.data || []);
    } catch (err) {
      console.error('Failed to load institutional records:', err);
    }

    try {
      const facRes = await getFaculty();
      if (facRes.data && facRes.data.length > 0) {
        setFacultyList(facRes.data);
      }
    } catch {
      // Uses FALLBACK_FACULTY if /api/faculty is unreachable
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (selectedStudent) {
      const refreshed = students.find((s) => s.id === selectedStudent.id);
      if (refreshed) setSelectedStudent(refreshed);
    }
  }, [students]);

  const matchesTermParity = (sem) => {
    const s = Number(sem);
    if (termParity === 'ODD') return s % 2 === 1;
    if (termParity === 'EVEN') return s % 2 === 0;
    return true;
  };

  const termStudents = students.filter((s) => matchesTermParity(s.semester));
  const termCourses = courses.filter((c) => matchesTermParity(c.semester));

  const isHod = (fac) =>
    Boolean(fac.hod) ||
    fac.designation?.toLowerCase().includes('hod') ||
    fac.designation?.toLowerCase().includes('head of department');

  const handleAddStudent = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await createStudent({
        ...studentForm,
        semester: Number(studentForm.semester),
        cgpa: Number(studentForm.cgpa),
        attendancePercentage: Number(studentForm.attendancePercentage),
      });
      setStudentForm(emptyStudent);
      setShowEnrollForm(false);
      await loadAll();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to register student. Check duplicate USN or email.');
    }
  };

  const handleDeleteStudent = async (student) => {
    const label = student.name ? `${student.name} (${student.usn})` : 'this student';
    if (
      !window.confirm(
        `Are you sure you want to remove ${label} and all associated course evaluations? This action cannot be undone.`
      )
    ) {
      return;
    }
    try {
      await deleteStudent(student.id);
      await loadAll();
    } catch {
      alert('Failed to delete student.');
    }
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await createCourse({
        ...courseForm,
        credits: Number(courseForm.credits),
        semester: Number(courseForm.semester),
      });
      setCourseForm(emptyCourse);
      await loadAll();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to add course. Check duplicate course code.');
    }
  };

  const handleDeleteCourse = async (course) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete course "${course.courseCode} – ${course.courseName}"?\n\nAll enrolled student marks for this course will also be removed and student CGPAs will be recalculated.`
    );
    if (!confirmed) return;

    try {
      await deleteCourse(course.id);
      await loadAll();
    } catch {
      alert('Failed to delete course.');
    }
  };

  const handleAddFaculty = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await createFaculty({
        ...facultyForm,
        experienceYears: Number(facultyForm.experienceYears || 0),
        hod: isHod(facultyForm),
      });
      setFacultyForm(emptyFaculty);
      setShowFacultyForm(false);
      await loadAll();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to add faculty member. Check duplicate code or email.');
    }
  };

  const handleChangeFacultyDepartment = (fac, newDept) => {
    const oldDept = fac.department;
    if (!newDept || newDept === oldDept) return;

    const confirmed = window.confirm(
      `Transfer ${fac.name} from ${oldDept} to ${newDept}?\n\n• Any ${oldDept} courses currently assigned to ${fac.name} will automatically transfer to the senior ${oldDept} faculty member.\n• ${fac.name} will now only be eligible to teach ${newDept} (and COMMON 1st-year) courses.`
    );
    if (!confirmed) return;

    const facKey = getFacKey(fac);

    // Find senior remaining faculty in oldDept to inherit oldDept courses
    const remainingOldDept = effectiveFacultyList
      .filter((f) => f.department === oldDept && getFacKey(f) !== facKey)
      .sort((a, b) => (b.experienceYears ?? 0) - (a.experienceYears ?? 0));
    const oldDeptSuccessor = remainingOldDept[0];

    setFacultyDeptOverrides((prev) => ({
      ...prev,
      [facKey]: newDept,
    }));

    setCourseOverrides((prev) => {
      const next = { ...prev };
      courses.forEach((c) => {
        if (next[c.courseCode] === facKey && c.department !== 'COMMON' && c.department !== newDept) {
          if (oldDeptSuccessor) {
            next[c.courseCode] = getFacKey(oldDeptSuccessor);
          } else {
            delete next[c.courseCode];
          }
        }
      });
      return next;
    });
  };

  const handleDeleteFaculty = async (fac) => {
    const hodWarning = isHod(fac)
      ? `\n\nNOTE: ${fac.name} is currently the Head of Department (HoD) for ${fac.department}. The next most experienced faculty member in ${fac.department} will automatically be promoted to HoD and inherit their assigned courses.`
      : `\n\nAny assigned courses will automatically be transferred to the senior faculty member in ${fac.department}.`;

    const confirmed = window.confirm(
      `Are you sure you want to retire/remove ${fac.name} (${fac.department})?${hodWarning}`
    );
    if (!confirmed) return;

    const removedKey = getFacKey(fac);
    const remainingDept = effectiveFacultyList
      .filter((f) => f.department === fac.department && getFacKey(f) !== removedKey)
      .sort((a, b) => (b.experienceYears ?? 0) - (a.experienceYears ?? 0));
    const successor = remainingDept[0] || effectiveFacultyList.find((f) => getFacKey(f) !== removedKey);

    try {
      const res = await deleteFaculty(fac.id);
      if (successor) {
        const successorKey = getFacKey(successor);
        setCourseOverrides((prev) => {
          const next = { ...prev };
          Object.keys(next).forEach((code) => {
            if (next[code] === removedKey) {
              next[code] = successorKey;
            }
          });
          return next;
        });
      }
      await loadAll();
      if (res?.data?.promotedHod && res.data.promotedHod !== 'None') {
        alert(
          `${fac.name} removed. ${res.data.promotedHod} has been promoted to Head of Department (HoD) for ${fac.department}.`
        );
      }
    } catch {
      alert('Failed to retire/delete faculty member.');
    }
  };

  const handleReassignCourse = (course, newFacKey) => {
    const targetFac = effectiveFacultyList.find((f) => getFacKey(f) === newFacKey);
    if (!targetFac) return;

    if (course.department !== 'COMMON' && targetFac.department !== course.department) {
      alert(
        `Department mismatch: ${targetFac.name} belongs to ${targetFac.department} and cannot be assigned a ${course.department} course. Transfer the faculty member's department first.`
      );
      return;
    }

    setCourseOverrides((prev) => ({
      ...prev,
      [course.courseCode]: newFacKey,
    }));
  };

  const handleUpdateAttendance = async (student) => {
    const rawVal = attendanceDrafts[student.id];
    if (rawVal === undefined || rawVal === '') return;
    const pct = Math.max(0, Math.min(100, Number(rawVal)));
    try {
      await updateStudent(student.id, {
        ...student,
        attendancePercentage: pct,
        attendanceStatus: pct >= 75 ? 'ELIGIBLE' : 'SHORTAGE',
      });
      setAttendanceDrafts((prev) => {
        const next = { ...prev };
        delete next[student.id];
        return next;
      });
      await loadAll();
    } catch {
      alert('Failed to update attendance percentage.');
    }
  };

  const handleExportCsv = () => {
    const headers = ['USN', 'Name', 'Email', 'Department', 'Semester', 'CGPA', 'Academic Status', 'Attendance %', 'Attendance Status'];
    const rows = termStudents.map((s) => [
      s.usn,
      `"${s.name}"`,
      s.email,
      s.department,
      s.semester,
      Number(s.cgpa).toFixed(2),
      s.academicStatus || (Number(s.cgpa) >= 5.0 ? 'PASS' : 'PROBATION'),
      Number(s.attendancePercentage).toFixed(1),
      Number(s.attendancePercentage) >= 75 ? 'ELIGIBLE' : 'SHORTAGE',
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `AIT_${termParity}_Semester_Academic_Report_2026_27.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredStudents = termStudents.filter((s) => {
    const matchesSearch =
      !normalizedQuery ||
      s.name?.toLowerCase().includes(normalizedQuery) ||
      s.usn?.toLowerCase().includes(normalizedQuery) ||
      s.email?.toLowerCase().includes(normalizedQuery) ||
      s.department?.toLowerCase().includes(normalizedQuery);

    const matchesDept = departmentFilter === 'ALL' || s.department === departmentFilter;
    const matchesSemester = semesterFilter === 'ALL' || Number(s.semester) === Number(semesterFilter);

    const isAttendanceEligible = s.attendanceStatus === 'ELIGIBLE' || Number(s.attendancePercentage) >= 75;
    const matchesAttendance =
      attendanceFilter === 'ALL' ||
      (attendanceFilter === 'ELIGIBLE' && isAttendanceEligible) ||
      (attendanceFilter === 'NOT_ELIGIBLE' && !isAttendanceEligible);

    const isCgpaEligible = s.academicStatus !== 'PROBATION' && Number(s.cgpa) >= 5.0;
    const matchesCgpa =
      cgpaFilter === 'ALL' ||
      (cgpaFilter === 'ELIGIBLE' && isCgpaEligible) ||
      (cgpaFilter === 'NOT_ELIGIBLE' && !isCgpaEligible);

    return matchesSearch && matchesDept && matchesSemester && matchesAttendance && matchesCgpa;
  });

  const filteredCourses = termCourses.filter((c) => {
    const matchesSearch =
      !normalizedQuery ||
      c.courseCode?.toLowerCase().includes(normalizedQuery) ||
      c.courseName?.toLowerCase().includes(normalizedQuery) ||
      c.department?.toLowerCase().includes(normalizedQuery);

    const matchesDept = courseDeptFilter === 'ALL' || c.department === courseDeptFilter;
    return matchesSearch && matchesDept;
  });

  const filteredFaculty = effectiveFacultyList.filter((f) => {
    const matchesDept =
      facultyDeptFilter === 'ALL' ||
      (facultyDeptFilter === 'HOD' && isHod(f)) ||
      f.department === facultyDeptFilter;

    const matchesSearch =
      !normalizedQuery ||
      f.name?.toLowerCase().includes(normalizedQuery) ||
      f.facultyCode?.toLowerCase().includes(normalizedQuery) ||
      f.department?.toLowerCase().includes(normalizedQuery) ||
      f.designation?.toLowerCase().includes(normalizedQuery) ||
      f.semesterBand?.toLowerCase().includes(normalizedQuery);

    return matchesDept && matchesSearch;
  });

  const totalStudents = termStudents.length;
  const avgCgpa =
    totalStudents > 0
      ? (termStudents.reduce((sum, s) => sum + Number(s.cgpa || 0), 0) / totalStudents).toFixed(2)
      : '0.00';
  const shortageStudents = termStudents.filter((s) => Number(s.attendancePercentage) < 75);
  const probationStudents = termStudents.filter((s) => Number(s.cgpa) < 5.0);
  const criticalStudents = termStudents.filter(
    (s) => Number(s.attendancePercentage) < 75 && Number(s.cgpa) < 5.0
  );
  const distinctionStudents = termStudents.filter(
    (s) => Number(s.cgpa) >= 8.5 && Number(s.attendancePercentage) >= 75
  );
  const distinctionPct =
    totalStudents > 0 ? ((distinctionStudents.length / totalStudents) * 100).toFixed(1) : '0.0';

  const inboxAlerts = termStudents.filter((s) => {
    const lowAtt = Number(s.attendancePercentage) < 75;
    const lowGpa = Number(s.cgpa) < 5.0;
    if (alertTab === 'critical') return lowAtt && lowGpa;
    if (alertTab === 'attendance') return lowAtt;
    if (alertTab === 'probation') return lowGpa;
    return lowAtt || lowGpa;
  });

  const branches = ['CSE', 'ISE', 'ECE', 'AIML'];

  const getAssignedFacultyForCourse = (course, indexInList = 0) => {
    const overrideKey = courseOverrides[course.courseCode];
    if (overrideKey) {
      const found = effectiveFacultyList.find((f) => getFacKey(f) === overrideKey);
      if (found && (course.department === 'COMMON' || found.department === course.department)) {
        return found;
      }
    }
    const sem = Number(course.semester);
    const dept = course.department === 'COMMON' ? branches[indexInList % branches.length] : course.department;
    const deptFaculty = effectiveFacultyList.filter((f) => f.department === dept);
    if (deptFaculty.length === 0) return effectiveFacultyList[0];

    if (sem <= 2) return deptFaculty[0];
    if (sem <= 5) {
      return deptFaculty[indexInList % 2 === 0 ? 1 : Math.min(2, deptFaculty.length - 1)];
    }
    return deptFaculty[Math.min(3, deptFaculty.length - 1)];
  };

  const hasActiveFilters =
    searchQuery !== '' ||
    departmentFilter !== 'ALL' ||
    semesterFilter !== 'ALL' ||
    attendanceFilter !== 'ALL' ||
    cgpaFilter !== 'ALL';

  const resetFilters = () => {
    setSearchQuery('');
    setDepartmentFilter('ALL');
    setSemesterFilter('ALL');
    setAttendanceFilter('ALL');
    setCgpaFilter('ALL');
  };

  const tabTitles = {
    overview: 'Department Academic Overview',
    students: 'Student Directory',
    courses: 'Course Catalog',
    faculty: 'Faculty Assignments',
    attendance: 'Attendance Tracker',
    reports: 'Reports & Analytics',
  };

  return (
    <div className="app-layout">
      {/* Collapsible Left Academic Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? '' : 'collapsed'}`}>
        <div
          className="brand-header"
          onClick={() => {
            setActiveTab('overview');
            setSelectedStudent(null);
            setShowEnrollForm(false);
            setShowFacultyForm(false);
          }}
          title="Return to Department Academic Overview"
          style={{ cursor: 'pointer' }}
        >
          <div
            className="brand-crest"
            style={{
              fontSize: '1.28rem',
              fontWeight: 800,
              letterSpacing: '0.07em',
              lineHeight: 1.15,
            }}
          >
            ALDERBROOK
          </div>
          <div
            className="brand-title"
            style={{
              textDecoration: 'underline',
              textUnderlineOffset: '3px',
              textDecorationColor: 'rgba(255, 255, 255, 0.45)',
              marginTop: '0.2rem',
            }}
          >
            Institute of Technology
          </div>
          <div className="brand-subtitle">Engineering Dept Portal</div>
        </div>

        <button
          className={`nav-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Department Academic Overview
        </button>
        <button
          className={`nav-btn ${activeTab === 'students' ? 'active' : ''}`}
          onClick={() => setActiveTab('students')}
        >
          Student Directory
        </button>
        <button
          className={`nav-btn ${activeTab === 'courses' ? 'active' : ''}`}
          onClick={() => setActiveTab('courses')}
        >
          Course Catalog
        </button>
        <button
          className={`nav-btn ${activeTab === 'faculty' ? 'active' : ''}`}
          onClick={() => setActiveTab('faculty')}
        >
          Faculty Assignments
        </button>
        <button
          className={`nav-btn ${activeTab === 'attendance' ? 'active' : ''}`}
          onClick={() => setActiveTab('attendance')}
        >
          Attendance Tracker
        </button>
        <button
          className={`nav-btn ${activeTab === 'reports' ? 'active' : ''}`}
          onClick={() => setActiveTab('reports')}
        >
          Reports &amp; Analytics
        </button>

        <div className="sidebar-footer">
          <div style={{ color: '#FFFFFF', fontWeight: 600, fontSize: '0.82rem' }}>
            Dr. R. K. Sharma
          </div>
          <div style={{ marginTop: '0.2rem' }}>Admin Panel • Dean of Engineering</div>
        </div>
      </aside>

      {/* Right Content Wrapper */}
      <div className="content-wrapper">
        <header className="utility-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="hamburger-btn"
              title={sidebarOpen ? 'Collapse Navigation Sidebar' : 'Expand Navigation Sidebar'}
              onClick={() => setSidebarOpen((prev) => !prev)}
            >
              ☰
            </button>

            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Dashboard / <strong style={{ color: 'var(--text-primary)' }}>{tabTitles[activeTab]}</strong>
            </div>

            <div className="term-pill" style={{ gap: '0.4rem' }}>
              <span className="term-dot"></span>
              <span>AY 2026–27 •</span>
              <select
                value={termParity}
                onChange={(e) => {
                  setTermParity(e.target.value);
                  setSemesterFilter('ALL');
                }}
                style={{
                  border: 'none',
                  background: 'transparent',
                  fontWeight: 700,
                  color: 'var(--navy-primary)',
                  padding: '0 0.2rem',
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                }}
              >
                <option value="ODD">Odd Semester (Sem 1, 3, 5)</option>
                <option value="EVEN">Even Semester (Sem 2, 4, 6)</option>
                <option value="ALL">All Semesters (Sem 1–6)</option>
              </select>
              <span
                style={{
                  background: '#DBEAFE',
                  color: '#1D4ED8',
                  fontSize: '0.66rem',
                  fontWeight: 700,
                  padding: '0.12rem 0.45rem',
                  borderRadius: '4px',
                  letterSpacing: '0.03em',
                }}
              >
                {termParity === 'ODD' ? 'CURRENT TERM' : termParity === 'EVEN' ? 'UPCOMING TERM' : 'FULL YEAR'}
              </span>
            </div>
          </div>

          <div className="header-right">
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input
                type="text"
                className="quick-search"
                placeholder={
                  activeTab === 'courses'
                    ? 'Search Course Code or Name...'
                    : activeTab === 'faculty'
                    ? 'Search Faculty Name or Dept...'
                    : 'Search by USN, Name, or Course...'
                }
                value={searchQuery}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchQuery(val);
                  if (activeTab !== 'students' && activeTab !== 'courses' && activeTab !== 'faculty') {
                    const looksLikeCourse = courses.some(
                      (c) =>
                        c.courseCode?.toLowerCase().includes(val.trim().toLowerCase()) ||
                        c.courseName?.toLowerCase().includes(val.trim().toLowerCase())
                    );
                    setActiveTab(looksLikeCourse && val.trim() ? 'courses' : 'students');
                  }
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  title="Clear search"
                  style={{
                    position: 'absolute',
                    right: '0.5rem',
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    fontWeight: 700,
                  }}
                >
                  ✕
                </button>
              )}
            </div>
            <div className="profile-badge">
              <div className="profile-avatar">RS</div>
              <div className="profile-meta">
                <div className="profile-name">Dr. R. Sharma</div>
                <div className="profile-role">Dean of Engineering</div>
              </div>
            </div>
          </div>
        </header>

        <main className="main-content">
          {errorMsg && <div className="alert-error">{errorMsg}</div>}

          {/* VIEW 1: DEPARTMENT ACADEMIC OVERVIEW */}
          {activeTab === 'overview' && (
            <div>
              <div className="page-header">
                <div>
                  <h1>Department Academic Overview</h1>
                  <p>
                    Engineering Department Performance &amp; Attendance Monitoring •{' '}
                    <strong>
                      {termParity === 'ODD'
                        ? 'Odd Semester (Sem 1, 3, 5)'
                        : termParity === 'EVEN'
                        ? 'Even Semester (Sem 2, 4, 6)'
                        : 'All Semesters (Sem 1–6)'}
                    </strong>
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.6rem' }}>
                  <button className="btn btn-outline" onClick={handleExportCsv}>
                    ↓ Export CSV Report
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={() => {
                      setActiveTab('students');
                      setShowEnrollForm(true);
                    }}
                  >
                    + Register Student
                  </button>
                </div>
              </div>

              <div className="kpi-grid">
                <div className="kpi-card">
                  <div className="kpi-label">Total Enrolled Students</div>
                  <div className="kpi-value tabular-nums">{totalStudents}</div>
                  <div className="kpi-subtext">
                    Across 4 Departments ({termParity === 'ALL' ? 'Sem 1–6' : termParity === 'ODD' ? 'Sem 1, 3, 5' : 'Sem 2, 4, 6'})
                  </div>
                </div>
                <div className="kpi-card accent-gold">
                  <div className="kpi-label">Institutional Avg CGPA</div>
                  <div className="kpi-value tabular-nums">{avgCgpa}</div>
                  <div className="kpi-subtext">Mandatory Credit-Weighted Scale</div>
                </div>
                <div className="kpi-card accent-green">
                  <div className="kpi-label">First Class Distinction</div>
                  <div className="kpi-value tabular-nums">{distinctionStudents.length}</div>
                  <div className="kpi-subtext">{distinctionPct}% of active term cohort</div>
                </div>
                <div className="kpi-card accent-red">
                  <div className="kpi-label">Attendance Shortage (&lt;75%)</div>
                  <div className="kpi-value tabular-nums">{shortageStudents.length}</div>
                  <div className="kpi-subtext">
                    {probationStudents.length} Academic Probation (&lt;5.0 CGPA)
                  </div>
                </div>
              </div>

              <div className="dashboard-grid">
                <div className="panel">
                  <div className="panel-header">
                    <div>
                      <div className="panel-title">Department Performance Breakdown</div>
                      <div className="panel-subtitle">
                        Cohort enrollment, mean CGPA, and pass rate across branches
                      </div>
                    </div>
                  </div>

                  <table>
                    <thead>
                      <tr>
                        <th>Department</th>
                        <th>Enrolled</th>
                        <th>Avg CGPA</th>
                        <th>Pass Rate</th>
                        <th>Progress</th>
                      </tr>
                    </thead>
                    <tbody className="tabular-nums">
                      {branches.map((branch) => {
                        const deptStudents = termStudents.filter((s) => s.department === branch);
                        const count = deptStudents.length;
                        const deptGpa =
                          count > 0
                            ? (
                                deptStudents.reduce((acc, s) => acc + Number(s.cgpa || 0), 0) / count
                              ).toFixed(2)
                            : '0.00';
                        const passedCount = deptStudents.filter((s) => Number(s.cgpa) >= 5.0).length;
                        const passRate = count > 0 ? ((passedCount / count) * 100).toFixed(1) : '0.0';

                        return (
                          <tr key={branch}>
                            <td><strong>{branch}</strong></td>
                            <td>{count} students</td>
                            <td><strong>{deptGpa} / 10</strong></td>
                            <td>{passRate}%</td>
                            <td style={{ width: '130px' }}>
                              <div className="progress-track">
                                <div
                                  className="progress-bar"
                                  style={{ width: `${Math.min(100, Number(passRate))}%` }}
                                ></div>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  <div style={{ marginTop: '1rem', textAlign: 'right' }}>
                    <button className="view-link" onClick={() => setActiveTab('reports')}>
                      View Detailed Department Reports →
                    </button>
                  </div>
                </div>

                <div className="panel">
                  <div className="panel-header">
                    <div>
                      <div className="panel-title">Automated Academic &amp; Attendance Alerts</div>
                      <div className="panel-subtitle">Proctor intervention queue for active term</div>
                    </div>
                  </div>

                  <div className="inbox-tabs">
                    <button
                      className={`inbox-tab ${alertTab === 'all' ? 'active' : ''}`}
                      onClick={() => setAlertTab('all')}
                    >
                      All Alerts ({shortageStudents.length + probationStudents.length - criticalStudents.length})
                    </button>
                    <button
                      className={`inbox-tab ${alertTab === 'critical' ? 'active' : ''}`}
                      onClick={() => setAlertTab('critical')}
                    >
                      Critical ({criticalStudents.length})
                    </button>
                    <button
                      className={`inbox-tab ${alertTab === 'attendance' ? 'active' : ''}`}
                      onClick={() => setAlertTab('attendance')}
                    >
                      Attendance ({shortageStudents.length})
                    </button>
                    <button
                      className={`inbox-tab ${alertTab === 'probation' ? 'active' : ''}`}
                      onClick={() => setAlertTab('probation')}
                    >
                      CGPA &lt; 5.0 ({probationStudents.length})
                    </button>
                  </div>

                  {inboxAlerts.slice(0, 6).map((s) => {
                    const lowAtt = Number(s.attendancePercentage) < 75;
                    const lowGpa = Number(s.cgpa) < 5.0;
                    return (
                      <div className="alert-row" key={s.id}>
                        <div style={{ fontSize: '0.82rem' }}>
                          <div style={{ color: 'var(--text-muted)', fontSize: '0.74rem' }}>
                            USN: <strong>{s.usn}</strong>
                          </div>
                          <div style={{ fontWeight: 600 }}>
                            {s.name}{' '}
                            <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>
                              ({s.department}, Sem {s.semester})
                            </span>
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          {lowAtt && (
                            <span className="badge badge-shortage">
                              Attendance {Number(s.attendancePercentage).toFixed(0)}%
                            </span>
                          )}{' '}
                          {lowGpa && (
                            <span className="badge badge-probation">
                              CGPA {Number(s.cgpa).toFixed(2)} / 10
                            </span>
                          )}
                        </div>
                        <button className="view-link" onClick={() => setSelectedStudent(s)}>
                          View Student
                        </button>
                      </div>
                    );
                  })}

                  <div style={{ marginTop: '0.85rem', textAlign: 'right' }}>
                    <button
                      className="view-link"
                      onClick={() => {
                        setAttendanceFilter('NOT_ELIGIBLE');
                        setActiveTab('students');
                      }}
                    >
                      View All Alerts in Directory →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 2: STUDENT DIRECTORY */}
          {activeTab === 'students' && (
            <div>
              <div className="page-header">
                <div>
                  <h1>Student Academic Directory</h1>
                  <p>
                    Showing {filteredStudents.length} of {termStudents.length} students in{' '}
                    {termParity === 'ODD'
                      ? 'Odd Semester (Sem 1, 3, 5)'
                      : termParity === 'EVEN'
                      ? 'Even Semester (Sem 2, 4, 6)'
                      : 'All Semesters (Sem 1–6)'}
                  </p>
                </div>
                <button
                  className="btn btn-primary"
                  onClick={() => setShowEnrollForm((prev) => !prev)}
                >
                  {showEnrollForm ? 'Close Enrollment Form' : '+ Register Student'}
                </button>
              </div>

              {showEnrollForm && (
                <div className="panel">
                  <div className="panel-title">New Student Registration</div>
                  <form onSubmit={handleAddStudent}>
                    <div className="form-grid">
                      <div className="form-group">
                        <label>USN (e.g. 1AI24CS099)</label>
                        <input
                          required
                          value={studentForm.usn}
                          onChange={(e) => setStudentForm({ ...studentForm, usn: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label>Full Name</label>
                        <input
                          required
                          value={studentForm.name}
                          onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label>Institutional Email</label>
                        <input
                          type="email"
                          required
                          value={studentForm.email}
                          onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label>Department / Branch</label>
                        <select
                          value={studentForm.department}
                          onChange={(e) => setStudentForm({ ...studentForm, department: e.target.value })}
                        >
                          <option value="CSE">CSE</option>
                          <option value="ISE">ISE</option>
                          <option value="ECE">ECE</option>
                          <option value="AIML">AIML</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Semester (1–8)</label>
                        <input
                          type="number"
                          min="1"
                          max="8"
                          required
                          value={studentForm.semester}
                          onChange={(e) => setStudentForm({ ...studentForm, semester: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label>Attendance %</label>
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          max="100"
                          required
                          value={studentForm.attendancePercentage}
                          onChange={(e) =>
                            setStudentForm({ ...studentForm, attendancePercentage: e.target.value })
                          }
                        />
                      </div>
                    </div>
                    <button type="submit" className="btn btn-primary">
                      Save Student Record
                    </button>
                  </form>
                </div>
              )}

              <div className="panel">
                <div className="filter-bar">
                  <div className="filter-group" style={{ minWidth: '210px' }}>
                    <label>Search Student</label>
                    <input
                      type="text"
                      placeholder="USN, Name, or Email..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <div className="filter-group">
                    <label>Department</label>
                    <select
                      value={departmentFilter}
                      onChange={(e) => setDepartmentFilter(e.target.value)}
                    >
                      <option value="ALL">All Departments</option>
                      <option value="CSE">CSE</option>
                      <option value="ISE">ISE</option>
                      <option value="ECE">ECE</option>
                      <option value="AIML">AIML</option>
                    </select>
                  </div>
                  <div className="filter-group">
                    <label>Semester</label>
                    <select
                      value={semesterFilter}
                      onChange={(e) => setSemesterFilter(e.target.value)}
                    >
                      <option value="ALL">All Term Semesters</option>
                      {[1, 2, 3, 4, 5, 6].map((sem) => (
                        <option key={sem} value={sem}>
                          Semester {sem}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="filter-group">
                    <label>Attendance Eligibility</label>
                    <select
                      value={attendanceFilter}
                      onChange={(e) => setAttendanceFilter(e.target.value)}
                    >
                      <option value="ALL">All</option>
                      <option value="ELIGIBLE">Eligible (&ge;75%)</option>
                      <option value="NOT_ELIGIBLE">Shortage (&lt;75%)</option>
                    </select>
                  </div>
                  <div className="filter-group">
                    <label>Academic Standing</label>
                    <select value={cgpaFilter} onChange={(e) => setCgpaFilter(e.target.value)}>
                      <option value="ALL">All</option>
                      <option value="ELIGIBLE">Good Standing (&ge;5.0)</option>
                      <option value="NOT_ELIGIBLE">Probation (&lt;5.0)</option>
                    </select>
                  </div>
                  {hasActiveFilters && (
                    <button type="button" className="btn btn-outline btn-sm" onClick={resetFilters}>
                      Reset Filters
                    </button>
                  )}
                </div>

                <table>
                  <thead>
                    <tr>
                      <th>USN</th>
                      <th>Student Name</th>
                      <th>Dept / Sem</th>
                      <th>CGPA</th>
                      <th>Academic Standing</th>
                      <th>Attendance</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody className="tabular-nums">
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan="7" style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
                          No student records match your current search/filter criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((s) => {
                        const attPct = Number(s.attendancePercentage || 0);
                        const cgpaVal = Number(s.cgpa || 0);
                        return (
                          <tr key={s.id}>
                            <td><strong>{s.usn}</strong></td>
                            <td>
                              <div style={{ fontWeight: 600 }}>{s.name}</div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.email}</div>
                            </td>
                            <td>{s.department} • Sem {s.semester}</td>
                            <td><strong>{cgpaVal.toFixed(2)} / 10</strong></td>
                            <td>
                              <span className={`badge ${cgpaVal >= 5.0 ? 'badge-eligible' : 'badge-probation'}`}>
                                {s.academicStatus || (cgpaVal >= 5.0 ? 'PASS' : 'PROBATION')}
                              </span>
                            </td>
                            <td>
                              <span className={`badge ${attPct >= 75 ? 'badge-eligible' : 'badge-shortage'}`}>
                                {attPct.toFixed(1)}% ({attPct >= 75 ? 'ELIGIBLE' : 'SHORTAGE'})
                              </span>
                            </td>
                            <td style={{ display: 'flex', gap: '0.4rem' }}>
                              <button
                                className="btn btn-outline btn-sm"
                                onClick={() => setSelectedStudent(s)}
                              >
                                Transcript &amp; Marks
                              </button>
                              <button
                                className="btn btn-danger btn-sm"
                                onClick={() => handleDeleteStudent(s)}
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW 3: COURSE CATALOG */}
          {activeTab === 'courses' && (
            <div>
              <div className="page-header">
                <div>
                  <h1>Engineering Course Catalog</h1>
                  <p>
                    Showing {filteredCourses.length} of {termCourses.length} courses • Reassign within matching department
                  </p>
                </div>
              </div>

              <div className="panel">
                <div className="panel-title">Add New Syllabus Course</div>
                <form onSubmit={handleAddCourse}>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Course Code (e.g. 22CS51)</label>
                      <input
                        required
                        value={courseForm.courseCode}
                        onChange={(e) => setCourseForm({ ...courseForm, courseCode: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>Course Name</label>
                      <input
                        required
                        value={courseForm.courseName}
                        onChange={(e) => setCourseForm({ ...courseForm, courseName: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>Credits (1–6)</label>
                      <input
                        type="number"
                        min="1"
                        max="6"
                        required
                        value={courseForm.credits}
                        onChange={(e) => setCourseForm({ ...courseForm, credits: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>Department</label>
                      <select
                        value={courseForm.department}
                        onChange={(e) => setCourseForm({ ...courseForm, department: e.target.value })}
                      >
                        <option value="COMMON">COMMON (1st Year)</option>
                        <option value="CSE">CSE</option>
                        <option value="ISE">ISE</option>
                        <option value="ECE">ECE</option>
                        <option value="AIML">AIML</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Semester (1–8)</label>
                      <input
                        type="number"
                        min="1"
                        max="8"
                        required
                        value={courseForm.semester}
                        onChange={(e) => setCourseForm({ ...courseForm, semester: e.target.value })}
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary">
                    + Add Course to Catalog
                  </button>
                </form>
              </div>

              <div className="panel">
                <div className="filter-bar">
                  <div className="filter-group" style={{ minWidth: '260px' }}>
                    <label>Search Course Code or Title</label>
                    <input
                      type="text"
                      placeholder="e.g., 22CS31 or Engineering Mathematics..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <div className="filter-group">
                    <label>Filter by Department</label>
                    <select
                      value={courseDeptFilter}
                      onChange={(e) => setCourseDeptFilter(e.target.value)}
                    >
                      <option value="ALL">All Departments</option>
                      <option value="COMMON">COMMON (1st Year)</option>
                      <option value="CSE">CSE</option>
                      <option value="ISE">ISE</option>
                      <option value="ECE">ECE</option>
                      <option value="AIML">AIML</option>
                    </select>
                  </div>
                  {(searchQuery !== '' || courseDeptFilter !== 'ALL') && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setSearchQuery('');
                        setCourseDeptFilter('ALL');
                      }}
                    >
                      Clear Search
                    </button>
                  )}
                </div>

                <table>
                  <thead>
                    <tr>
                      <th>Course Code</th>
                      <th>Course Title</th>
                      <th>Department</th>
                      <th>Semester</th>
                      <th>Credits</th>
                      <th>Course Coordinator ({`Dept-Locked`})</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody className="tabular-nums">
                    {filteredCourses.length === 0 ? (
                      <tr>
                        <td colSpan="7" style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
                          No courses match "{searchQuery}".
                        </td>
                      </tr>
                    ) : (
                      filteredCourses.map((c, idx) => {
                        const assigned = getAssignedFacultyForCourse(c, idx);
                        const eligibleFaculty = getEligibleFacultyForCourse(c);
                        return (
                          <tr key={c.id}>
                            <td><strong>{c.courseCode}</strong></td>
                            <td style={{ fontWeight: 600 }}>{c.courseName}</td>
                            <td>{c.department}</td>
                            <td>Sem {c.semester}</td>
                            <td>{c.credits}</td>
                            <td>
                              <select
                                value={assigned ? getFacKey(assigned) : ''}
                                onChange={(e) => handleReassignCourse(c, e.target.value)}
                                style={{ minWidth: '215px', padding: '0.35rem 0.5rem', fontSize: '0.82rem' }}
                              >
                                {eligibleFaculty.map((f) => (
                                  <option key={getFacKey(f)} value={getFacKey(f)}>
                                    {f.name} ({f.department})
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td>
                              <button
                                className="btn btn-danger btn-sm"
                                onClick={() => handleDeleteCourse(c)}
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW 4: FACULTY ASSIGNMENTS */}
          {activeTab === 'faculty' && (
            <div>
              <div className="page-header">
                <div>
                  <h1>Faculty Roster &amp; Course Assignments</h1>
                  <p>Transfer faculty departments or reassign courses within matching branches</p>
                </div>
                <button
                  className="btn btn-primary"
                  onClick={() => setShowFacultyForm((prev) => !prev)}
                >
                  {showFacultyForm ? 'Close Faculty Form' : '+ Add Faculty Member'}
                </button>
              </div>

              {showFacultyForm && (
                <div className="panel">
                  <div className="panel-title">Add New Faculty Member</div>
                  <form onSubmit={handleAddFaculty}>
                    <div className="form-grid">
                      <div className="form-group">
                        <label>Faculty Code (e.g. FAC-CS-5)</label>
                        <input
                          required
                          value={facultyForm.facultyCode}
                          onChange={(e) => setFacultyForm({ ...facultyForm, facultyCode: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label>Full Name</label>
                        <input
                          required
                          value={facultyForm.name}
                          onChange={(e) => setFacultyForm({ ...facultyForm, name: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label>Designation</label>
                        <select
                          value={facultyForm.designation}
                          onChange={(e) => setFacultyForm({ ...facultyForm, designation: e.target.value })}
                        >
                          <option value="Assistant Professor">Assistant Professor</option>
                          <option value="Associate Professor">Associate Professor</option>
                          <option value="Professor">Professor</option>
                          <option value="Professor & Head of Department (HoD)">
                            Professor &amp; Head of Department (HoD)
                          </option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Department</label>
                        <select
                          value={facultyForm.department}
                          onChange={(e) => setFacultyForm({ ...facultyForm, department: e.target.value })}
                        >
                          <option value="CSE">CSE</option>
                          <option value="ISE">ISE</option>
                          <option value="ECE">ECE</option>
                          <option value="AIML">AIML</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Experience (Years)</label>
                        <input
                          type="number"
                          min="0"
                          max="45"
                          required
                          value={facultyForm.experienceYears}
                          onChange={(e) =>
                            setFacultyForm({ ...facultyForm, experienceYears: e.target.value })
                          }
                        />
                      </div>
                      <div className="form-group">
                        <label>Semester Band</label>
                        <input
                          required
                          value={facultyForm.semesterBand}
                          onChange={(e) => setFacultyForm({ ...facultyForm, semesterBand: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label>Email</label>
                        <input
                          type="email"
                          required
                          value={facultyForm.email}
                          onChange={(e) => setFacultyForm({ ...facultyForm, email: e.target.value })}
                        />
                      </div>
                    </div>
                    <button type="submit" className="btn btn-primary">
                      Save Faculty Record
                    </button>
                  </form>
                </div>
              )}

              <div className="panel">
                <div className="filter-bar">
                  <div className="filter-group" style={{ minWidth: '240px' }}>
                    <label>Search Faculty</label>
                    <input
                      type="text"
                      placeholder="Name, Code, or Department..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <div className="filter-group">
                    <label>Filter Roster</label>
                    <select
                      value={facultyDeptFilter}
                      onChange={(e) => setFacultyDeptFilter(e.target.value)}
                    >
                      <option value="ALL">All Faculty ({effectiveFacultyList.length})</option>
                      <option value="HOD">Heads of Department (HoDs)</option>
                      <option value="CSE">CSE</option>
                      <option value="ISE">ISE</option>
                      <option value="ECE">ECE</option>
                      <option value="AIML">AIML</option>
                    </select>
                  </div>
                </div>

                <table>
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Faculty Name</th>
                      <th>Department (Transfer)</th>
                      <th>Designation</th>
                      <th>Experience</th>
                      <th>Assigned Courses &amp; Dept-Locked Reassign</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody className="tabular-nums">
                    {filteredFaculty.map((fac) => {
                      const facKey = getFacKey(fac);
                      const assignedCoursesList = termCourses.filter((c, idx) => {
                        const assigned = getAssignedFacultyForCourse(c, idx);
                        return assigned && getFacKey(assigned) === facKey;
                      });

                      return (
                        <tr key={facKey}>
                          <td><strong>{facKey}</strong></td>
                          <td>
                            <div style={{ fontWeight: 600 }}>{fac.name}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{fac.email}</div>
                          </td>
                          <td>
                            <select
                              title="Transfer faculty member to another department"
                              value={fac.department}
                              onChange={(e) => handleChangeFacultyDepartment(fac, e.target.value)}
                              style={{ fontWeight: 700, padding: '0.28rem 0.45rem', fontSize: '0.8rem' }}
                            >
                              <option value="CSE">CSE</option>
                              <option value="ISE">ISE</option>
                              <option value="ECE">ECE</option>
                              <option value="AIML">AIML</option>
                            </select>
                          </td>
                          <td>
                            {isHod(fac) ? (
                              <span className="badge badge-eligible">Head of Department (HoD)</span>
                            ) : (
                              fac.designation
                            )}
                          </td>
                          <td>{fac.experienceYears ?? 0} yrs</td>
                          <td>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                              {fac.semesterBand || 'Core Curriculum'}
                            </div>
                            {assignedCoursesList.length === 0 ? (
                              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                {fac.assignedCourses || `No active ${fac.department} courses assigned`}
                              </span>
                            ) : (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                                {assignedCoursesList.map((c) => {
                                  const eligibleTargets = getEligibleFacultyForCourse(c);
                                  return (
                                    <div
                                      key={c.courseCode}
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.45rem',
                                        flexWrap: 'wrap',
                                        fontSize: '0.8rem',
                                      }}
                                    >
                                      <span>
                                        <strong>{c.courseCode}</strong> ({c.courseName})
                                      </span>
                                      <select
                                        title={`Reassign within ${c.department}`}
                                        value={facKey}
                                        onChange={(e) => handleReassignCourse(c, e.target.value)}
                                        style={{ padding: '0.2rem 0.4rem', fontSize: '0.76rem' }}
                                      >
                                        {eligibleTargets.map((targetFac) => (
                                          <option key={getFacKey(targetFac)} value={getFacKey(targetFac)}>
                                            {getFacKey(targetFac) === facKey
                                              ? `Keep: ${targetFac.name}`
                                              : `Transfer → ${targetFac.name} (${targetFac.department})`}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </td>
                          <td>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDeleteFaculty(fac)}
                            >
                              Retire / Remove
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW 5: ATTENDANCE TRACKER */}
          {activeTab === 'attendance' && (
            <div>
              <div className="page-header">
                <div>
                  <h1>Attendance Eligibility Tracker</h1>
                  <p>Minimum 75.0% attendance required for Semester End Examination (SEE) eligibility</p>
                </div>
              </div>

              <div className="panel">
                <table>
                  <thead>
                    <tr>
                      <th>USN</th>
                      <th>Student Name</th>
                      <th>Dept / Sem</th>
                      <th>Current Attendance</th>
                      <th>Status</th>
                      <th>Update Attendance %</th>
                    </tr>
                  </thead>
                  <tbody className="tabular-nums">
                    {termStudents.map((s) => {
                      const pct = Number(s.attendancePercentage || 0);
                      return (
                        <tr key={s.id}>
                          <td><strong>{s.usn}</strong></td>
                          <td style={{ fontWeight: 600 }}>{s.name}</td>
                          <td>{s.department} • Sem {s.semester}</td>
                          <td><strong>{pct.toFixed(1)}%</strong></td>
                          <td>
                            <span className={`badge ${pct >= 75 ? 'badge-eligible' : 'badge-shortage'}`}>
                              {pct >= 75 ? 'ELIGIBLE' : 'SHORTAGE'}
                            </span>
                          </td>
                          <td style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                            <input
                              type="number"
                              min="0"
                              max="100"
                              step="0.5"
                              style={{ width: '90px' }}
                              placeholder={pct.toFixed(1)}
                              value={attendanceDrafts[s.id] ?? ''}
                              onChange={(e) =>
                                setAttendanceDrafts({ ...attendanceDrafts, [s.id]: e.target.value })
                              }
                            />
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => handleUpdateAttendance(s)}
                            >
                              Update
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW 6: REPORTS & ANALYTICS */}
          {activeTab === 'reports' && (
            <div>
              <div className="page-header">
                <div>
                  <h1>Institutional Reports &amp; Analytics</h1>
                  <p>Department-level academic audit and downloadable CSV transcripts</p>
                </div>
                <button className="btn btn-primary" onClick={handleExportCsv}>
                  ↓ Download Full Term CSV
                </button>
              </div>

              <div className="panel">
                <div className="panel-title">Branch-Wise Academic Audit</div>
                <table>
                  <thead>
                    <tr>
                      <th>Department</th>
                      <th>Total Students</th>
                      <th>Mean CGPA</th>
                      <th>Distinction (&ge;8.5)</th>
                      <th>Probation (&lt;5.0)</th>
                      <th>Attendance Shortage (&lt;75%)</th>
                    </tr>
                  </thead>
                  <tbody className="tabular-nums">
                    {branches.map((branch) => {
                      const list = termStudents.filter((s) => s.department === branch);
                      const mean =
                        list.length > 0
                          ? (list.reduce((sum, s) => sum + Number(s.cgpa || 0), 0) / list.length).toFixed(2)
                          : '0.00';
                      const dist = list.filter((s) => Number(s.cgpa) >= 8.5).length;
                      const prob = list.filter((s) => Number(s.cgpa) < 5.0).length;
                      const short = list.filter((s) => Number(s.attendancePercentage) < 75).length;
                      return (
                        <tr key={branch}>
                          <td><strong>{branch}</strong></td>
                          <td>{list.length}</td>
                          <td><strong>{mean}</strong></td>
                          <td>{dist}</td>
                          <td>{prob}</td>
                          <td>{short}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Student Transcript & Marks Modal */}
      {selectedStudent && (
        <StudentTranscriptModal
          student={selectedStudent}
          courses={courses}
          onClose={() => setSelectedStudent(null)}
          onSaved={loadAll}
        />
      )}
    </div>
  );
}