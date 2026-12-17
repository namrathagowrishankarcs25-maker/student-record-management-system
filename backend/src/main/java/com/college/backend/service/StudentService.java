package com.college.backend.service;

import com.college.backend.model.Student;
import com.college.backend.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository repository;

    public List<Student> getAllStudents() {
        return repository.findAll();
    }

    public Student getStudentById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found with id: " + id));
    }

    public Student saveStudent(Student student) {
        return repository.save(student);
    }

    public Student updateStudent(Long id, Student updated) {
        Student existing = getStudentById(id);
        existing.setUsn(updated.getUsn());
        existing.setName(updated.getName());
        existing.setEmail(updated.getEmail());
        existing.setDepartment(updated.getDepartment());
        existing.setSemester(updated.getSemester());
        existing.setCgpa(updated.getCgpa());
        existing.setAttendancePercentage(updated.getAttendancePercentage());
        return repository.save(existing);
    }

    public void deleteStudent(Long id) {
        repository.deleteById(id);
    }

    public List<Student> searchStudents(String query) {
        return repository.findByNameContainingIgnoreCaseOrUsnContainingIgnoreCase(query, query);
    }

    public Map<String, Object> getDashboardStats() {
        List<Student> all = repository.findAll();
        double avgCgpa = all.stream().mapToDouble(Student::getCgpa).average().orElse(0.0);
        long shortageCount = repository.countByAttendanceStatus("SHORTAGE");
        long distinctionCount = all.stream().filter(s -> "DISTINCTION".equals(s.getAcademicStatus())).count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalStudents", all.size());
        stats.put("averageCgpa", Math.round(avgCgpa * 100.0) / 100.0);
        stats.put("shortageCount", shortageCount);
        stats.put("distinctionCount", distinctionCount);
        return stats;
    }
}