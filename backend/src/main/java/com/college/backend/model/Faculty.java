package com.college.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

@Entity
@Table(name = "faculty")
public class Faculty {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String facultyCode;

    @NotBlank(message = "Faculty name is required")
    @Column(nullable = false)
    private String name;

    @Email(message = "Valid email is required")
    @Column(unique = true)
    private String email;

    @NotBlank(message = "Department is required")
    @Column(nullable = false)
    private String department; // "CSE", "ISE", "ECE", "AIML"

    @NotBlank(message = "Designation is required")
    @Column(nullable = false)
    private String designation; // e.g., "Head of Department (HoD)", "Professor", "Associate Professor", "Assistant Professor"

    private String semesterBand;

    @Min(value = 0, message = "Experience years cannot be negative")
    @Column(nullable = false)
    private Integer experienceYears = 0;

    @Column(length = 500)
    private String assignedCourses;

    @Column(nullable = false)
    private boolean hod = false;

    public Faculty() {}

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFacultyCode() {
        return facultyCode;
    }

    public void setFacultyCode(String facultyCode) {
        this.facultyCode = facultyCode;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getDesignation() {
        return designation;
    }

    public void setDesignation(String designation) {
        this.designation = designation;
    }

    public String getSemesterBand() {
        return semesterBand;
    }

    public void setSemesterBand(String semesterBand) {
        this.semesterBand = semesterBand;
    }

    public Integer getExperienceYears() {
        return experienceYears;
    }

    public void setExperienceYears(Integer experienceYears) {
        this.experienceYears = experienceYears;
    }

    public String getAssignedCourses() {
        return assignedCourses;
    }

    public void setAssignedCourses(String assignedCourses) {
        this.assignedCourses = assignedCourses;
    }

    public boolean isHod() {
        return hod;
    }

    public void setHod(boolean hod) {
        this.hod = hod;
    }
}