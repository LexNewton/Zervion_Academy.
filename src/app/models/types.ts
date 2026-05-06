export interface Lesson {
  id: string;
  title: string;
  type: 'video' | 'reading' | 'quiz' | 'document';
  duration: string;
  url?: string;
  documentUrl?: string; // For pdfs, docx
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctOptionIndex: number;
}

export interface QuizData {
  examType: 'manual' | 'file';
  questions?: QuizQuestion[];
  fileUrl?: string;
}

export interface CourseModule {
  id: string;
  title: string;
  lessons: Lesson[];
  quizData?: Record<string, QuizData>; // mapping lesson Id to quiz data
}

export interface CertificateTemplate {
  id: string;
  name: string;
  html: string;
  css: string;
}

export interface Course {
  id: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  imageUrl: string;
  duration: string;
  level: string;
  learningObjectives: string[];
  modules: CourseModule[];
  certificateTemplateId?: string; // Reference to custom CertificateTemplate ID
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin' | 'superadmin' | 'editor';
  status?: 'active' | 'blocked';
  createdAt?: string;
  avatarUrl: string;
  enrolledCourses: EnrolledCourse[];
  phone?: string;
  address?: string;
  dob?: string;
  bio?: string;
  learningPreferences?: string;
  ipAddress?: string;
  activityLog?: { date: string; action: string; details?: string }[];
}

export interface EnrolledCourse {
  id?: string;
  courseId: string;
  progress: number; // 0 to 100
  grade: number;
  enrollmentDate: string;
  completedLessons: string[];
  quizGrades?: Record<string, number>;
  certificateTemplateId?: string;
}
