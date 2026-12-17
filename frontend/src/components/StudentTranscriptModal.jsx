import { useEffect, useState } from 'react';
import {
  getStudentEnrollments,
  enrollAndSaveMarks,
  deleteEnrollment,
} from '../api/academicApi';

export default function StudentTranscriptModal({ student, courses, onClose, onDataChanged }) {
  const [enrollments, setEnrollments] = useState([]);
  const [courseId, setCourseId] = useState('');
  const [iaMarks, setIaMarks] = useState(40);
  const [seeMarks, setSeeMarks] = useState(40);
  const [classesAttended, setClassesAttended] = useState(34);
  const [totalClasses, setTotalClasses] = useState(40);
  const [error, setError] = useState('');

  // Sem 1 & 2 include COMMON subjects + student's branch intro subject.
  // Sem 3-6 include only that student's branch-specific subjects for their semester.
  const eligibleCourses = courses.filter((c) => {
    const sameSemester = Number(c.semester) === Number(student.semester);
    if (!sameSemester) return false;
    if (Number(student.semester) <= 2) {
      return c.department === 'COMMON' || c.department === student.department;
    }
    return c.department === student.department;
  });

  const loadEnrollments = async () => {
    try {
      const res = await getStudentEnrollments(student.id);
      setEnrollments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadEnrollments();
    if (eligibleCourses.length > 0) {
      setCourseId(eligibleCourses[0].id);
    } else {
      setCourseId('');
    }
  }, [student.id, student.department, student.semester, courses]);

  const handleEnroll = async (e) => {
    e.preventDefault();
    setError('');
    if (!courseId) {
      return setError(`No courses configured for ${student.department} Semester ${student.semester}.`);
    }
    try {
      await enrollAndSaveMarks(student.id, courseId, {
        iaMarks: Number(iaMarks),
        seeMarks: Number(seeMarks),
        classesAttended: Number(classesAttended),
        totalClasses: Number(totalClasses),
      });
      await loadEnrollments();
      onDataChanged();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not record marks for this subject.');
    }
  };

  const handleRemove = async (enrollmentId) => {
    await deleteEnrollment(enrollmentId);
    await loadEnrollments();
    onDataChanged();
  };

  const totalCredits = enrollments.reduce((sum, en) => sum + (en.course?.credits || 0), 0);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        {/* Formal Letterhead Shown Only When Printing / Exporting PDF */}
        <div className="print-only-header">
          <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#475569' }}>
            Autonomous Institution • Affiliated & Accredited
          </div>
          <h1>Alderbrook Institute of Technology</h1>
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#1B365D' }}>
            PROVISIONAL SEMESTER GRADE CARD — ACADEMIC YEAR 2026–27
          </div>
        </div>

        {/* Screen Header */}
        <div className="panel-header" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
          <div>
            <span
              className="no-print"
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                color: 'var(--amber-gold)',
                letterSpacing: '0.05em',
              }}
            >
              Official Academic Record • Alderbrook Institute of Technology
            </span>
            <h2 style={{ fontSize: '1.25rem', marginTop: '0.2rem' }}>
              {student.name} ({student.usn})
            </h2>
            <p className="tabular-nums" style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
              Department: <strong>{student.department}</strong> • Semester: <strong>{student.semester}</strong> • Cumulative GPA:{' '}
              <strong>{Number(student.cgpa).toFixed(2)}</strong> • Attendance:{' '}
              <strong>{Number(student.attendancePercentage).toFixed(1)}%</strong> • Standing:{' '}
              <strong>{student.academicStatus}</strong>
            </p>
          </div>
          <div className="no-print" style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-primary btn-sm" onClick={() => window.print()}>
              Print / Save PDF
            </button>
            <button className="btn btn-outline btn-sm" onClick={onClose}>
              Close
            </button>
          </div>
        </div>

        {error && <div className="alert-error no-print">{error}</div>}

        <h3 style={{ fontSize: '0.95rem', marginTop: '1rem', marginBottom: '0.6rem' }}>
          Registered Courses & Evaluation Summary
        </h3>
        {enrollments.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
            No course evaluations recorded for Semester {student.semester} yet. Use the form below to post IA/SEE marks.
          </p>
        ) : (
          <table style={{ marginBottom: '1.5rem' }}>
            <thead>
              <tr>
                <th>Code</th>
                <th>Subject Title</th>
                <th>Credits</th>
                <th>IA (50)</th>
                <th>SEE (50)</th>
                <th>Total</th>
                <th>Grade</th>
                <th>Attendance</th>
                <th className="no-print"></th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {enrollments.map((en) => (
                <tr key={en.id}>
                  <td><strong>{en.course.courseCode}</strong></td>
                  <td>{en.course.courseName}</td>
                  <td>{en.course.credits}</td>
                  <td>{en.iaMarks}</td>
                  <td>{en.seeMarks}</td>
                  <td><strong>{en.totalMarks}</strong></td>
                  <td><span className="badge badge-distinction">{en.grade}</span></td>
                  <td>{en.classesAttended} / {en.totalClasses}</td>
                  <td className="no-print">
                    <button className="btn btn-danger btn-sm" onClick={() => handleRemove(en.id)}>
                      Drop
                    </button>
                  </td>
                </tr>
              ))}
              <tr style={{ background: '#F8FAFC', fontWeight: 600 }}>
                <td colSpan="2">Semester Summary</td>
                <td>{totalCredits}</td>
                <td colSpan="3">Exam Eligibility: {student.attendanceStatus}</td>
                <td colSpan="3">CGPA: {Number(student.cgpa).toFixed(2)} / 10.00</td>
              </tr>
            </tbody>
          </table>
        )}

        {/* Marks Entry Form */}
        <div
          className="no-print"
          style={{ background: '#F8FAFC', border: '1px solid var(--border)', borderRadius: '6px', padding: '1.15rem' }}
        >
          <h3 style={{ fontSize: '0.95rem', color: 'var(--navy-primary)' }}>
            Post {student.department} Semester {student.semester} Marks & Attendance
          </h3>
          <form onSubmit={handleEnroll}>
            <div className="form-grid">
              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label>
                  Eligible Curriculum Subject ({Number(student.semester) <= 2 ? 'Common + Branch Intro' : `${student.department} Core`})
                </label>
                <select value={courseId} onChange={(e) => setCourseId(e.target.value)}>
                  {eligibleCourses.length === 0 ? (
                    <option value="">No courses found for {student.department} Sem {student.semester}</option>
                  ) : (
                    eligibleCourses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.courseCode} — {c.courseName} ({c.credits} Credits • {c.department})
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div className="form-group">
                <label>Internal Assessment (IA / 50)</label>
                <input type="number" min="0" max="50" value={iaMarks} onChange={(e) => setIaMarks(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Semester End Exam (SEE / 50)</label>
                <input type="number" min="0" max="50" value={seeMarks} onChange={(e) => setSeeMarks(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Classes Attended</label>
                <input type="number" min="0" value={classesAttended} onChange={(e) => setClassesAttended(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Total Classes Conducted</label>
                <input type="number" min="1" value={totalClasses} onChange={(e) => setTotalClasses(e.target.value)} required />
              </div>
            </div>
            <button type="submit" className="btn btn-primary">
              Save Evaluation & Recalculate CGPA
            </button>
          </form>
        </div>

        {/* Official Signature Footer Shown Only When Printing */}
        <div className="print-only-footer">
          <div className="sig-block">Faculty Proctor / Advisor</div>
          <div className="sig-block">Head of Department ({student.department})</div>
          <div className="sig-block">Controller of Examinations</div>
        </div>
      </div>
    </div>
  );
}