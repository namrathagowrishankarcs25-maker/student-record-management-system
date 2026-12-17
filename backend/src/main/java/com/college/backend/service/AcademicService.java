package com.college.backend.service;

import com.college.backend.model.Course;
import com.college.backend.model.Enrollment;
import com.college.backend.model.Student;
import com.college.backend.repository.CourseRepository;
import com.college.backend.repository.EnrollmentRepository;
import com.college.backend.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AcademicService {

    private final CourseRepository courseRepo;
    private final EnrollmentRepository enrollmentRepo;
    private final StudentRepository studentRepo;

    public List<Course> getAllCourses() {
        return courseRepo.findAll();
    }

    public Course saveCourse(Course course) {
        return courseRepo.save(course);
    }

    public void deleteCourse(Long id) {
        courseRepo.deleteById(id);
    }

    public List<Enrollment> getEnrollmentsByStudent(Long studentId) {
        return enrollmentRepo.findByStudentId(studentId);
    }

    public Enrollment enrollAndSaveMarks(Long studentId, Long courseId, Enrollment data) {
        Student student = studentRepo.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Course course = courseRepo.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        data.setStudent(student);
        data.setCourse(course);
        Enrollment saved = enrollmentRepo.save(data);

        recalculateStudentMetrics(student);
        return saved;
    }

    public void deleteEnrollment(Long enrollmentId) {
        Enrollment e = enrollmentRepo.findById(enrollmentId)
                .orElseThrow(() -> new RuntimeException("Enrollment not found"));
        Student student = e.getStudent();
        enrollmentRepo.delete(e);
        recalculateStudentMetrics(student);
    }

    public void recalculateStudentMetrics(Student student) {
        // 1. Fetch all mandatory courses for the student's semester (Branch + COMMON)
        List<Course> mandatoryCourses = courseRepo.findAll().stream()
                .filter(c -> Objects.equals(c.getSemester(), student.getSemester()))
                .filter(c -> "COMMON".equalsIgnoreCase(c.getDepartment())
                        || student.getDepartment().equalsIgnoreCase(c.getDepartment()))
                .toList();

        int totalMandatoryCredits = mandatoryCourses.stream()
                .mapToInt(Course::getCredits)
                .sum();

        // 2. Map student's existing enrollments by courseId
        List<Enrollment> records = enrollmentRepo.findByStudentId(student.getId());
        Map<Long, Enrollment> enrollmentByCourseId = records.stream()
                .collect(Collectors.toMap(
                        r -> r.getCourse().getId(),
                        r -> r,
                        (existing, replacement) -> replacement
                ));

        double totalWeightedPoints = 0.0;
        int backlogs = 0;
        int attendedSum = 0;
        int totalClassesSum = 0;

        // 3. Evaluate across ALL mandatory courses (unentered courses contribute 0 points)
        for (Course course : mandatoryCourses) {
            int credits = course.getCredits();
            Enrollment r = enrollmentByCourseId.get(course.getId());

            if (r != null) {
                double gradePoint = Math.min(10.0, Math.ceil(r.getTotalMarks() / 10.0));
                if (r.getTotalMarks() < 40) {
                    gradePoint = 0.0;
                    backlogs++; // Failed only this subject; passed courses retain their points
                }
                totalWeightedPoints += gradePoint * credits;
                attendedSum += r.getClassesAttended();
                totalClassesSum += r.getTotalClasses();
            }
        }

        // 4. Calculate CGPA against total mandatory semester credits
        double cgpa = totalMandatoryCredits > 0
                ? Math.round((totalWeightedPoints / totalMandatoryCredits) * 100.0) / 100.0
                : 0.0;
        student.setCgpa(cgpa);

        // 5. Update attendance percentage if class counts exist
        if (totalClassesSum > 0) {
            double att = ((double) attendedSum / totalClassesSum) * 100.0;
            student.setAttendancePercentage(Math.round(att * 10.0) / 10.0);
        }

        // 6. Set CBCS Academic & Attendance Status
        if (cgpa < 5.0) {
            student.setAcademicStatus("PROBATION");
        } else if (backlogs > 0) {
            student.setAcademicStatus("BACKLOG (" + backlogs + ")");
        } else if (cgpa >= 8.5) {
            student.setAcademicStatus("DISTINCTION");
        } else {
            student.setAcademicStatus("PASS");
        }

        student.setAttendanceStatus(student.getAttendancePercentage() >= 75.0 ? "ELIGIBLE" : "SHORTAGE");

        studentRepo.save(student);
    }
}