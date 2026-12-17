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
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class AcademicController {

    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final StudentRepository studentRepository;
    private final AcademicService academicService;

    // ==================== COURSES ====================

    @GetMapping("/courses")
    public List<Course> getAllCourses() {
        return courseRepository.findAll();
    }

    @PostMapping("/courses")
    public Course createCourse(@RequestBody Course course) {
        return courseRepository.save(course);
    }

    @PutMapping("/courses/{id}")
    public ResponseEntity<Course> updateCourse(@PathVariable Long id, @RequestBody Course updated) {
        Course existing = courseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        existing.setCourseCode(updated.getCourseCode());
        existing.setCourseName(updated.getCourseName());
        existing.setDepartment(updated.getDepartment());
        existing.setSemester(updated.getSemester());
        existing.setCredits(updated.getCredits());

        return ResponseEntity.ok(courseRepository.save(existing));
    }

    @DeleteMapping("/courses/{id}")
    @Transactional
    public ResponseEntity<?> deleteCourse(@PathVariable Long id) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        enrollmentRepository.deleteByCourseId(id);
        courseRepository.delete(course);

        studentRepository.findAll().forEach(academicService::recalculateStudentMetrics);

        return ResponseEntity.ok(Map.of(
                "message", "Course deleted successfully",
                "deletedCourseCode", course.getCourseCode()
        ));
    }

    // ==================== ENROLLMENT CLEANUP ====================

    @DeleteMapping("/enrollments/{id}")
    @Transactional
    public ResponseEntity<?> removeEnrollment(@PathVariable Long id) {
        Enrollment enrollment = enrollmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Enrollment not found"));

        Student student = enrollment.getStudent();
        enrollmentRepository.delete(enrollment);

        if (student != null) {
            academicService.recalculateStudentMetrics(student);
        }

        return ResponseEntity.ok(Map.of("message", "Enrollment removed successfully"));
    }
}