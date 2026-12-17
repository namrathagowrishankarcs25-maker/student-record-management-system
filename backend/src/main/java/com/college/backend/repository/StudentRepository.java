
package com.college.backend.repository;

import com.college.backend.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Long> {
    List<Student> findByNameContainingIgnoreCaseOrUsnContainingIgnoreCase(String name, String usn);
    List<Student> findByDepartmentIgnoreCase(String department);
    long countByAttendanceStatus(String attendanceStatus);
}