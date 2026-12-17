package com.college.backend.controller;

import com.college.backend.model.Course;
import com.college.backend.model.Enrollment;
import com.college.backend.model.Student;
import com.college.backend.repository.CourseRepository;
import com.college.backend.repository.EnrollmentRepository;
import com.college.backend.repository.StudentRepository;
import com.college.backend.service.AcademicService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/enrollments")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class EnrollmentController {

    private final EnrollmentRepository enrollmentRepo;
    private final StudentRepository studentRepo;
    private final CourseRepository courseRepo;
    private final AcademicService academicService;

    @GetMapping("/student/{studentId}")
    public List<Enrollment> getStudentEnrollments(@PathVariable Long studentId) {
        return enrollmentRepo.findByStudentId(studentId);
    }

    @PostMapping("/student/{studentId}/course/{courseId}")
    public ResponseEntity<?> enrollAndSaveMarks(
            @PathVariable Long studentId,
            @PathVariable Long courseId,
            @RequestBody Map<String, Object> payload) {

        Student student = studentRepo.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Course course = courseRepo.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        int ia = Number.class.cast(payload.getOrDefault("iaMarks", 0)).intValue();
        int see = Number.class.cast(payload.getOrDefault("seeMarks", 0)).intValue();
        int attended = Number.class.cast(payload.getOrDefault("classesAttended", 0)).intValue();
        int totalClasses = Number.class.cast(payload.getOrDefault("totalClasses", 40)).intValue();

        Enrollment enrollment = enrollmentRepo
                .findByStudentIdAndCourseId(studentId, courseId)
                .orElseGet(() -> {
                    Enrollment e = new Enrollment();
                    e.setStudent(student);
                    e.setCourse(course);
                    return e;
                });

        enrollment.setIaMarks(ia);
        enrollment.setSeeMarks(see);
        enrollment.setTotalMarks(ia + see);
        enrollment.setGrade(computeGrade(ia + see));
        enrollment.setClassesAttended(attended);
        enrollment.setTotalClasses(totalClasses);

        Enrollment saved = enrollmentRepo.save(enrollment);
        academicService.recalculateStudentMetrics(student);

        return ResponseEntity.ok(saved);
    }

    private String computeGrade(int total) {
        if (total >= 90) return "O";
        if (total >= 80) return "A+";
        if (total >= 70) return "A";
        if (total >= 60) return "B+";
        if (total >= 55) return "B";
        if (total >= 50) return "C";
        if (total >= 40) return "P";
        return "F";
    }
}