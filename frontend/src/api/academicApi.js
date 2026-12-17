import axios from 'axios';

const api = axios.create({
  baseURL: 'https://striking-possibility-production-847e2ad1.up.railway.app/api',
});

// Students
export const getStudents = () => api.get('/students');
export const createStudent = (data) => api.post('/students', data);
export const updateStudent = (id, data) => api.put(`/students/${id}`, data);
export const deleteStudent = (id) => api.delete(`/students/${id}`);

// Courses
export const getCourses = () => api.get('/courses');
export const createCourse = (data) => api.post('/courses', data);
export const updateCourse = (id, data) => api.put(`/courses/${id}`, data);
export const deleteCourse = (id) => api.delete(`/courses/${id}`);

// Enrollments & Marks
export const getStudentEnrollments = (studentId) => api.get(`/enrollments/student/${studentId}`);
export const enrollStudentCourse = (studentId, courseId, data) =>
  api.post(`/enrollments/student/${studentId}/course/${courseId}`, data);
export const enrollAndSaveMarks = (studentId, courseId, data) =>
  api.post(`/enrollments/student/${studentId}/course/${courseId}`, data);
export const deleteEnrollment = (enrollmentId) => api.delete(`/enrollments/${enrollmentId}`);

// Faculty
export const getFaculty = () => api.get('/faculty');
export const createFaculty = (data) => api.post('/faculty', data);
export const deleteFaculty = (id) => api.delete(`/faculty/${id}`);

export default api;
