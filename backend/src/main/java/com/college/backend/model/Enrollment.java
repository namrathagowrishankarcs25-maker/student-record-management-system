package com.college.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.Data;

@Entity
@Table(name = "enrollments", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"student_id", "course_id"})
})
@Data
public class Enrollment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @Min(0) @Max(50)
    private int iaMarks;

    @Min(0) @Max(50)
    private int seeMarks;

    private int totalMarks;
    private String grade;

    @Min(0)
    private int classesAttended;

    @Min(1)
    private int totalClasses;

    @PrePersist
    @PreUpdate
    public void computeGradeAndTotal() {
        this.totalMarks = this.iaMarks + this.seeMarks;
        if (totalMarks >= 90) this.grade = "O";
        else if (totalMarks >= 80) this.grade = "A+";
        else if (totalMarks >= 70) this.grade = "A";
        else if (totalMarks >= 60) this.grade = "B+";
        else if (totalMarks >= 50) this.grade = "B";
        else if (totalMarks >= 40) this.grade = "C";
        else this.grade = "F";
    }
}