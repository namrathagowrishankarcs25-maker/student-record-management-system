package com.college.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "students")
@Data
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "USN / Roll Number is required")
    @Column(unique = true, nullable = false)
    private String usn;

    @NotBlank(message = "Full name is required")
    private String name;

    @Email(message = "Invalid email format")
    @NotBlank(message = "Email is required")
    @Column(unique = true, nullable = false)
    private String email;

    @NotBlank(message = "Department is required")
    private String department;

    @Min(value = 1, message = "Semester must be between 1 and 8")
    @Max(value = 8, message = "Semester must be between 1 and 8")
    private int semester;

    @DecimalMin(value = "0.0", message = "CGPA cannot be negative")
    @DecimalMax(value = "10.0", message = "CGPA cannot exceed 10.0")
    private double cgpa;

    @Min(value = 0, message = "Attendance cannot be below 0%")
    @Max(value = 100, message = "Attendance cannot exceed 100%")
    private double attendancePercentage;

    private String academicStatus;
    private String attendanceStatus;

    @OneToMany(mappedBy = "student", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    private List<Enrollment> enrollments = new ArrayList<>();

    @PrePersist
    @PreUpdate
    public void calculateStatuses() {
        this.attendanceStatus = (this.attendancePercentage < 75.0) ? "SHORTAGE" : "ELIGIBLE";

        if (this.cgpa >= 7.75) {
            this.academicStatus = "DISTINCTION";
        } else if (this.cgpa >= 5.0) {
            this.academicStatus = "GOOD STANDING";
        } else {
            this.academicStatus = "PROBATION";
        }
    }
}