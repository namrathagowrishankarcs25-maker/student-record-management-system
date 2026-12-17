package com.college.backend.controller;

import com.college.backend.model.Faculty;
import com.college.backend.repository.FacultyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/faculty")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class FacultyController {

    private final FacultyRepository facultyRepo;

    @GetMapping
    public List<Faculty> getAllFaculty() {
        return facultyRepo.findAll();
    }

    @PostMapping
    public Faculty createFaculty(@RequestBody Faculty faculty) {
        List<Faculty> deptMembers = facultyRepo
                .findByDepartmentOrderByExperienceYearsDescIdAsc(faculty.getDepartment());

        if (deptMembers.isEmpty() || faculty.isHod()) {
            deptMembers.forEach(f -> {
                if (f.isHod()) {
                    f.setHod(false);
                    if ("Head of Department (HoD)".equalsIgnoreCase(f.getDesignation())) {
                        f.setDesignation("Professor");
                    }
                    facultyRepo.save(f);
                }
            });
            faculty.setHod(true);
            faculty.setDesignation("Head of Department (HoD)");
        }
        return facultyRepo.save(faculty);
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<?> retireAndDeleteFaculty(@PathVariable Long id) {
        Faculty retiring = facultyRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));

        String dept = retiring.getDepartment();
        boolean wasHod = retiring.isHod();
        String inheritedCourses = retiring.getAssignedCourses();

        List<Faculty> remainingDeptFaculty = facultyRepo
                .findByDepartmentOrderByExperienceYearsDescIdAsc(dept)
                .stream()
                .filter(f -> !f.getId().equals(id))
                .toList();

        Faculty successor = remainingDeptFaculty.isEmpty() ? null : remainingDeptFaculty.get(0);

        if (successor != null) {
            // 1. Promote next most experienced faculty member in the department to HoD
            if (wasHod) {
                successor.setHod(true);
                successor.setDesignation("Head of Department (HoD)");
            }

            // 2. Transfer retiring faculty member's assigned courses to the senior successor
            if (inheritedCourses != null && !inheritedCourses.isBlank()) {
                String currentCourses = successor.getAssignedCourses();
                if (currentCourses == null || currentCourses.isBlank()) {
                    successor.setAssignedCourses(inheritedCourses);
                } else {
                    successor.setAssignedCourses(currentCourses + ", " + inheritedCourses);
                }
            }

            facultyRepo.save(successor);
        }

        // 3. Remove retiring faculty
        facultyRepo.delete(retiring);

        return ResponseEntity.ok(Map.of(
                "message", "Faculty retired successfully",
                "promotedHod", (wasHod && successor != null) ? successor.getName() : "None",
                "reassignedTo", successor != null ? successor.getName() : "Unassigned"
        ));
    }
}