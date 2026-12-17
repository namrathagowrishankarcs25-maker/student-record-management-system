package com.college.backend.config;

import com.college.backend.model.Course;
import com.college.backend.model.Enrollment;
import com.college.backend.model.Faculty;
import com.college.backend.model.Student;
import com.college.backend.repository.CourseRepository;
import com.college.backend.repository.EnrollmentRepository;
import com.college.backend.repository.FacultyRepository;
import com.college.backend.repository.StudentRepository;
import com.college.backend.service.AcademicService;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final StudentRepository studentRepo;
    private final CourseRepository courseRepo;
    private final EnrollmentRepository enrollmentRepo;
    private final FacultyRepository facultyRepo;
    private final AcademicService academicService;

    @Override
    public void run(String... args) {
        if (facultyRepo.count() == 0) {
            seedFaculty();
        }
        if (courseRepo.count() == 0) {
            seedCourses();
        }
        if (studentRepo.count() == 0) {
            seedStudentsAndCompleteTranscripts();
        }
    }

    private Faculty buildFaculty(
            String code,
            String name,
            String designation,
            String dept,
            String semBand,
            String email,
            int experienceYears,
            boolean isHod
    ) {
        Faculty f = new Faculty();
        f.setFacultyCode(code);
        f.setName(name);
        f.setDesignation(designation);
        f.setDepartment(dept);
        f.setSemesterBand(semBand);
        f.setEmail(email);
        f.setExperienceYears(experienceYears);
        f.setHod(isHod);
        return f;
    }

    private void seedFaculty() {
        List<Faculty> roster = List.of(
            // CSE (4 — including 1 HoD)
            buildFaculty("FAC-CS-1", "Dr. Kavitha Subramanian", "Associate Professor", "CSE", "Sem 1 & 2 (Foundation)", "kavitha.s@alderbrook.edu", 5, false),
            buildFaculty("FAC-CS-2", "Prof. Arvind Deshpande", "Professor & Core Lead", "CSE", "Sem 3 – 5 (Core Systems)", "arvind.d@alderbrook.edu", 5, false),
            buildFaculty("FAC-CS-3", "Dr. Meenakshi Hegde", "Associate Professor", "CSE", "Sem 3 – 5 (Algorithms & DB)", "meenakshi.h@alderbrook.edu", 5, false),
            buildFaculty("FAC-CS-4", "Dr. Raghavendra Kulkarni", "Professor & Head of Department (HoD)", "CSE", "Sem 6+ (Distributed & Cloud)", "raghavendra.k@alderbrook.edu", 12, true),

            // ISE (4 — including 1 HoD)
            buildFaculty("FAC-IS-1", "Prof. Sunitha Narayanan", "Assistant Professor", "ISE", "Sem 1 & 2 (Foundation)", "sunitha.n@alderbrook.edu", 2, false),
            buildFaculty("FAC-IS-2", "Dr. Pradeep Shenoy", "Professor", "ISE", "Sem 3 – 5 (Software Engg)", "pradeep.s@alderbrook.edu", 5, false),
            buildFaculty("FAC-IS-3", "Prof. Deepika Bhat", "Associate Professor", "ISE", "Sem 3 – 5 (Web & Networks)", "deepika.b@alderbrook.edu", 5, false),
            buildFaculty("FAC-IS-4", "Dr. Harishankar Menon", "Professor & Head of Department (HoD)", "ISE", "Sem 6+ (Enterprise & InfoSec)", "harishankar.m@alderbrook.edu", 11, true),

            // ECE (4 — including 1 HoD)
            buildFaculty("FAC-EC-1", "Dr. Anandamurthy Rao", "Associate Professor", "ECE", "Sem 1 & 2 (Basic Electronics)", "anand.r@alderbrook.edu", 5, false),
            buildFaculty("FAC-EC-2", "Prof. Geetha Krishnamurthy", "Professor", "ECE", "Sem 3 – 5 (VLSI & Digital)", "geetha.k@alderbrook.edu", 5, false),
            buildFaculty("FAC-EC-3", "Dr. Siddharth Joshi", "Associate Professor", "ECE", "Sem 3 – 5 (Signals & Comm)", "siddharth.j@alderbrook.edu", 5, false),
            buildFaculty("FAC-EC-4", "Dr. Venkatachalam Iyer", "Professor & Head of Department (HoD)", "ECE", "Sem 6+ (Embedded & RF)", "venkat.i@alderbrook.edu", 14, true),

            // AIML (4 — including 1 HoD)
            buildFaculty("FAC-AI-1", "Prof. Nandini Chakravarty", "Assistant Professor", "AIML", "Sem 1 & 2 (Math & Python)", "nandini.c@alderbrook.edu", 2, false),
            buildFaculty("FAC-AI-2", "Dr. Vikramaditya Nair", "Professor & AI Lead", "AIML", "Sem 3 – 5 (ML & Neural Nets)", "vikram.n@alderbrook.edu", 5, false),
            buildFaculty("FAC-AI-3", "Dr. Shweta Prabhu", "Associate Professor", "AIML", "Sem 3 – 5 (Data Science & NLP)", "shweta.p@alderbrook.edu", 5, false),
            buildFaculty("FAC-AI-4", "Dr. Karthikeya Murthy", "Professor & Head of Department (HoD)", "AIML", "Sem 6+ (Deep Learning & Vision)", "karthikeya.m@alderbrook.edu", 10, true)
        );
        facultyRepo.saveAll(roster);
    }

    private Course buildCourse(String code, String name, int credits, String dept, int semester) {
        Course c = new Course();
        c.setCourseCode(code);
        c.setCourseName(name);
        c.setCredits(credits);
        c.setDepartment(dept);
        c.setSemester(semester);
        return c;
    }

    private void seedCourses() {
        List<Course> courses = List.of(
            // Semester 1 (COMMON + Intro)
            buildCourse("BMA101", "Engineering Mathematics - I", 4, "COMMON", 1),
            buildCourse("BPH102", "Applied Physics for Engineers", 4, "COMMON", 1),
            buildCourse("BEE103", "Basic Electrical Engineering", 3, "COMMON", 1),
            buildCourse("BME104", "Elements of Mechanical Engineering", 3, "COMMON", 1),
            buildCourse("BCP105", "Problem Solving through C Programming", 4, "COMMON", 1),
            buildCourse("ENG106", "Communicative English & Ethics", 2, "COMMON", 1),

            // Semester 2 (COMMON + Intro)
            buildCourse("BMA201", "Engineering Mathematics - II", 4, "COMMON", 2),
            buildCourse("BCH202", "Engineering Chemistry", 4, "COMMON", 2),
            buildCourse("BEC203", "Basic Electronics & Communication", 3, "COMMON", 2),
            buildCourse("BPY204", "Python Programming & Data Structures Intro", 4, "COMMON", 2),
            buildCourse("BCV205", "Engineering Mechanics & Drafting", 3, "COMMON", 2),
            buildCourse("IDT206", "Innovation & Design Thinking", 2, "COMMON", 2),

            // Semester 3 - CSE
            buildCourse("BCS301", "Discrete Mathematical Structures", 4, "CSE", 3),
            buildCourse("BCS302", "Data Structures & Applications", 4, "CSE", 3),
            buildCourse("BCS303", "Digital Design & Computer Organization", 4, "CSE", 3),
            buildCourse("BCS304", "Operating Systems", 4, "CSE", 3),
            buildCourse("BCS305", "Object Oriented Programming with Java", 3, "CSE", 3),

            // Semester 4 - CSE
            buildCourse("BCS401", "Analysis & Design of Algorithms", 4, "CSE", 4),
            buildCourse("BCS402", "Database Management Systems", 4, "CSE", 4),
            buildCourse("BCS403", "Microcontrollers & Embedded Systems", 4, "CSE", 4),
            buildCourse("BCS404", "Graph Theory & Combinatorics", 3, "CSE", 4),
            buildCourse("BCS405", "Software Engineering Principles", 3, "CSE", 4),

            // Semester 5 - CSE
            buildCourse("BCS501", "Computer Networks", 4, "CSE", 5),
            buildCourse("BCS502", "Automata Theory & Compiler Design", 4, "CSE", 5),
            buildCourse("BCS503", "Artificial Intelligence & Foundations", 4, "CSE", 5),
            buildCourse("BCS504", "Web Technologies & Full Stack Dev", 3, "CSE", 5),
            buildCourse("BCS505", "Research Methodology & IPR", 3, "CSE", 5),

            // Semester 6 - CSE
            buildCourse("BCS601", "Cloud Computing & Distributed Systems", 4, "CSE", 6),
            buildCourse("BCS602", "Machine Learning", 4, "CSE", 6),
            buildCourse("BCS603", "Cryptography & Network Security", 4, "CSE", 6),
            buildCourse("BCS604", "Big Data Analytics", 3, "CSE", 6),
            buildCourse("BCS605", "System Modeling & Simulation", 3, "CSE", 6),

            // Semester 3 - ISE
            buildCourse("BIS301", "Discrete Mathematics & Logic", 4, "ISE", 3),
            buildCourse("BIS302", "Data Structures & File Systems", 4, "ISE", 3),
            buildCourse("BIS303", "Computer Organization & Architecture", 4, "ISE", 3),
            buildCourse("BIS304", "Unix & Operating Systems", 4, "ISE", 3),
            buildCourse("BIS305", "Java & Enterprise OOP", 3, "ISE", 3),

            // Semester 4 - ISE
            buildCourse("BIS401", "Design & Analysis of Algorithms", 4, "ISE", 4),
            buildCourse("BIS402", "Relational & NoSQL Databases", 4, "ISE", 4),
            buildCourse("BIS403", "Software Architecture & Testing", 4, "ISE", 4),
            buildCourse("BIS404", "Probability & Queuing Theory", 3, "ISE", 4),
            buildCourse("BIS405", "Human Computer Interaction", 3, "ISE", 4),

            // Semester 5 - ISE
            buildCourse("BIS501", "Data Communication & Networks", 4, "ISE", 5),
            buildCourse("BIS502", "Information Systems & ERP", 4, "ISE", 5),
            buildCourse("BIS503", "Data Mining & Warehousing", 4, "ISE", 5),
            buildCourse("BIS504", "Full Stack Web Engineering", 3, "ISE", 5),
            buildCourse("BIS505", "IT Project Management", 3, "ISE", 5),

            // Semester 6 - ISE
            buildCourse("BIS601", "Information & Cyber Security", 4, "ISE", 6),
            buildCourse("BIS602", "Cloud Infrastructure & DevOps", 4, "ISE", 6),
            buildCourse("BIS603", "Applied Machine Learning", 4, "ISE", 6),
            buildCourse("BIS604", "Enterprise Application Integration", 3, "ISE", 6),
            buildCourse("BIS605", "Blockchain & Distributed Ledgers", 3, "ISE", 6),

            // Semester 3 - ECE
            buildCourse("BEC301", "Transform Calculus & Fourier Series", 4, "ECE", 3),
            buildCourse("BEC302", "Digital System Design using Verilog", 4, "ECE", 3),
            buildCourse("BEC303", "Electronic Devices & Circuits", 4, "ECE", 3),
            buildCourse("BEC304", "Network Analysis & Synthesis", 4, "ECE", 3),
            buildCourse("BEC305", "Signals & Systems", 3, "ECE", 3),

            // Semester 4 - ECE
            buildCourse("BEC401", "Analog Electronic Circuits", 4, "ECE", 4),
            buildCourse("BEC402", "Microcontrollers & ARM Architecture", 4, "ECE", 4),
            buildCourse("BEC403", "Control Systems Engineering", 4, "ECE", 4),
            buildCourse("BEC404", "Electromagnetic Field Theory", 3, "ECE", 4),
            buildCourse("BEC405", "Probability & Random Processes", 3, "ECE", 4),

            // Semester 5 - ECE
            buildCourse("BEC501", "Digital Signal Processing", 4, "ECE", 5),
            buildCourse("BEC502", "Analog & Digital Communication", 4, "ECE", 5),
            buildCourse("BEC503", "CMOS VLSI Design", 4, "ECE", 5),
            buildCourse("BEC504", "Microwave & Antenna Theory", 3, "ECE", 5),
            buildCourse("BEC505", "Embedded Real-Time OS", 3, "ECE", 5),

            // Semester 6 - ECE
            buildCourse("BEC601", "Wireless & 5G Communication", 4, "ECE", 6),
            buildCourse("BEC602", "Embedded System Design & IoT", 4, "ECE", 6),
            buildCourse("BEC603", "Optical Fiber Communication", 4, "ECE", 6),
            buildCourse("BEC604", "FPGA System Prototyping", 3, "ECE", 6),
            buildCourse("BEC605", "Satellite & Radar Systems", 3, "ECE", 6),

            // Semester 3 - AIML
            buildCourse("BAI301", "Linear Algebra & Optimization", 4, "AIML", 3),
            buildCourse("BAI302", "Data Structures & Algorithms", 4, "AIML", 3),
            buildCourse("BAI303", "Foundations of Artificial Intelligence", 4, "AIML", 3),
            buildCourse("BAI304", "Operating Systems & Concurrency", 4, "AIML", 3),
            buildCourse("BAI305", "Scientific Python & NumPy", 3, "AIML", 3),

            // Semester 4 - AIML
            buildCourse("BAI401", "Probability, Statistics & Stochastic Models", 4, "AIML", 4),
            buildCourse("BAI402", "Machine Learning Algorithms", 4, "AIML", 4),
            buildCourse("BAI403", "Database Systems & Data Engineering", 4, "AIML", 4),
            buildCourse("BAI404", "Design & Analysis of Algorithms", 3, "AIML", 4),
            buildCourse("BAI405", "Data Visualization & Exploratory Analytics", 3, "AIML", 4),

            // Semester 5 - AIML
            buildCourse("BAI501", "Deep Learning & Neural Architectures", 4, "AIML", 5),
            buildCourse("BAI502", "Natural Language Processing", 4, "AIML", 5),
            buildCourse("BAI503", "Computer Vision & Image Processing", 4, "AIML", 5),
            buildCourse("BAI504", "Cloud MLOps & Model Deployment", 3, "AIML", 5),
            buildCourse("BAI505", "AI Ethics & Responsible Governance", 3, "AIML", 5),

            // Semester 6 - AIML
            buildCourse("BAI601", "Reinforcement Learning & Autonomous Agents", 4, "AIML", 6),
            buildCourse("BAI602", "Generative AI & Large Language Models", 4, "AIML", 6),
            buildCourse("BAI603", "Big Data & Distributed ML", 4, "AIML", 6),
            buildCourse("BAI604", "Edge AI & TinyML Systems", 3, "AIML", 6),
            buildCourse("BAI605", "Time Series & Predictive Modeling", 3, "AIML", 6)
        );

        courseRepo.saveAll(courses);
    }

    private void seedStudentsAndCompleteTranscripts() {
        String[] firstNames = {
            "Glendon", "Annika", "Rohan", "Priya", "Amit", "Sanya", "Vikram", "Neha",
            "Karthik", "Divya", "Siddharth", "Ananya", "Nikhil", "Meera", "Arjun", "Kavya",
            "Pranav", "Shreya", "Varun", "Pooja", "Aditya", "Sneha", "Rahul", "Ishita",
            "Tarun", "Nandini", "Harsha", "Keerthi", "Manoj", "Deepa"
        };
        String[] lastNames = {
            "King", "Volkov", "Deshmukh", "Nair", "Kumar", "Mirza", "Rao", "Sharma",
            "Shetty", "Hegde", "Menon", "Iyer", "Joshi", "Kulkarni", "Bhat", "Reddy",
            "Patel", "Verma", "Pillai", "Chakravarty"
        };
        String[] branches = {"CSE", "ISE", "ECE", "AIML"};
        List<Course> allCourses = courseRepo.findAll();
        Random rand = new Random(42);

        int idx = 1;
        for (String branch : branches) {
            String branchCode = switch (branch) {
                case "CSE" -> "CS";
                case "ISE" -> "IS";
                case "ECE" -> "EC";
                default -> "AI";
            };

            for (int sem = 1; sem <= 6; sem++) {
                // 5 students per branch per semester = 120 students total
                for (int s = 1; s <= 5; s++) {
                    String first = firstNames[(idx + s) % firstNames.length];
                    String last = lastNames[(idx * 3 + s) % lastNames.length];
                    if (idx == 1) {
                        first = "Glendon";
                        last = "King";
                    }

                    String usn = String.format("1AI25%s%03d", branchCode, idx);
                    String email = (first + "." + last + "." + branchCode.toLowerCase() + idx + "@alderbrook.edu").toLowerCase();

                    Student student = new Student();
                    student.setUsn(usn);
                    student.setName(first + " " + last);
                    student.setEmail(email);
                    student.setDepartment(branch);
                    student.setSemester(sem);
                    student.setCgpa(0.0);
                    student.setAttendancePercentage(85.0);
                    student = studentRepo.save(student);

                    // Enroll student in EVERY mandatory course for their semester
                    final int currentSem = sem;
                    final String currentBranch = branch;
                    List<Course> mandatory = allCourses.stream()
                            .filter(c -> c.getSemester() == currentSem)
                            .filter(c -> "COMMON".equalsIgnoreCase(c.getDepartment())
                                    || currentBranch.equalsIgnoreCase(c.getDepartment()))
                            .toList();

                    List<Enrollment> studentEnrollments = new ArrayList<>();
                    int profile = idx % 10;

                    for (int cIdx = 0; cIdx < mandatory.size(); cIdx++) {
                        Course course = mandatory.get(cIdx);
                        int ia;
                        int see;
                        int totalClasses = 40;
                        int attended;

                        if (idx == 1 || profile == 0) {
                            // Topper: O grade (>= 90) in EVERY mandatory course -> 10.00 CGPA
                            ia = 47 + rand.nextInt(4);
                            see = 45 + rand.nextInt(6);
                            attended = 37 + rand.nextInt(4);
                        } else if (profile == 1 && cIdx == 0) {
                            // Single-subject backlog: fails 1st subject (< 40), passes rest
                            ia = 14;
                            see = 18;
                            attended = 32;
                        } else if (profile == 2) {
                            // Attendance shortage (< 75%)
                            ia = 34 + rand.nextInt(10);
                            see = 32 + rand.nextInt(12);
                            attended = 24 + rand.nextInt(5);
                        } else if (profile == 3) {
                            // Academic probation (< 5.0 CGPA)
                            ia = 18 + rand.nextInt(8);
                            see = 20 + rand.nextInt(8);
                            attended = 31 + rand.nextInt(5);
                        } else {
                            // Regular passing cohort
                            ia = 35 + rand.nextInt(13);
                            see = 34 + rand.nextInt(14);
                            attended = 32 + rand.nextInt(8);
                        }

                        Enrollment e = new Enrollment();
                        e.setStudent(student);
                        e.setCourse(course);
                        e.setIaMarks(ia);
                        e.setSeeMarks(see);
                        e.setTotalMarks(ia + see);
                        e.setGrade(computeLetterGrade(ia + see));
                        e.setClassesAttended(attended);
                        e.setTotalClasses(totalClasses);
                        studentEnrollments.add(e);
                    }

                    enrollmentRepo.saveAll(studentEnrollments);
                    academicService.recalculateStudentMetrics(student);
                    idx++;
                }
            }
        }
    }

    private String computeLetterGrade(int total) {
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