import { Injectable, signal, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { User } from '../models/types';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);
  
  currentUser = signal<User | null>(null);
  allUsers = signal<User[]>([]); 
  private apiUrl = '/api/auth';

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const storedUser = localStorage.getItem('proeduca_user');
      const storedToken = localStorage.getItem('proeduca_token');
      
      if (storedUser && storedToken) {
        this.currentUser.set(JSON.parse(storedUser));
        this.checkSession();
      }
    }
  }

  async checkSession() {
    if (!isPlatformBrowser(this.platformId)) return;
    const token = localStorage.getItem('proeduca_token');
    if (!token) return;

    try {
      let user = await firstValueFrom(
        this.http.get<User>(`${this.apiUrl}/me`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      );
      user = this.ensureEnrolledCourses(user);
      this.currentUser.set(user);
      localStorage.setItem('proeduca_user', JSON.stringify(user));
    } catch (error) {
      console.error('Session expired or invalid', error);
      this.logout();
    }
  }

  async login(email: string, pass: string): Promise<{success: boolean, message?: string, lockoutRemainingSeconds?: number, remainingAttempts?: number}> {
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const response = await firstValueFrom(
        this.http.post<{token: string, user: User, lockoutRemainingSeconds?: number, remainingAttempts?: number}>(`${this.apiUrl}/login`, { email: normalizedEmail, password: pass })
      );

      if (response && response.token) {
        let user = response.user;
        user = this.ensureEnrolledCourses(user);
        if (isPlatformBrowser(this.platformId)) {
          localStorage.setItem('proeduca_token', response.token);
          localStorage.setItem('proeduca_user', JSON.stringify(user));
        }
        this.currentUser.set(user);
        return { success: true };
      }
      return { success: false, message: 'Credenciales inválidas' };
    } catch (error: any) {
      console.error('Login error:', error);
      const message = error.error?.error || 'Error al iniciar sesión';
      const lockoutRemainingSeconds = error.error?.lockoutRemainingSeconds;
      const remainingAttempts = error.error?.remainingAttempts;
      return { success: false, message, lockoutRemainingSeconds, remainingAttempts };
    }
  }

  async forgotPassword(email: string): Promise<{success: boolean, message?: string}> {
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const response: any = await firstValueFrom(
        this.http.post(`${this.apiUrl}/forgot-password`, { email: normalizedEmail })
      );
      return { success: true, message: response.message };
    } catch (error: any) {
      console.error('Forgot password error:', error);
      return { success: false, message: error.error?.error || 'Error al procesar la solicitud' };
    }
  }

  async resetPassword(token: string, newPassword: string): Promise<{success: boolean, message?: string}> {
    try {
      const response: any = await firstValueFrom(
        this.http.post(`${this.apiUrl}/reset-password`, { token, newPassword })
      );
      return { success: true, message: response.message };
    } catch (error: any) {
      console.error('Reset password error:', error);
      return { success: false, message: error.error?.error || 'Error al restablecer la contraseña' };
    }
  }

  async register(name: string, email: string, pass: string): Promise<{success: boolean, message?: string}> {
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const trimmedName = name.trim();
      await firstValueFrom(
        this.http.post(`${this.apiUrl}/register`, { name: trimmedName, email: normalizedEmail, password: pass })
      );
      return await this.login(normalizedEmail, pass);
    } catch (error: any) {
      console.error('Register error:', error);
      return { success: false, message: error.error?.error || 'Error al registrar usuario' };
    }
  }

  async getAllUsers(): Promise<User[]> {
    if (!isPlatformBrowser(this.platformId)) return [];
    const token = localStorage.getItem('proeduca_token');
    try {
      const users = await firstValueFrom(
        this.http.get<User[]>(`${this.apiUrl}/users`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      );
      this.allUsers.set(users);
      return users;
    } catch (error) {
      console.error('Error fetching all users:', error);
      return [];
    }
  }

  async getAdmins(): Promise<User[]> {
    if (!isPlatformBrowser(this.platformId)) return [];
    const token = localStorage.getItem('proeduca_token');
    try {
      const admins = await firstValueFrom(
        this.http.get<User[]>(`${this.apiUrl}/admins`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      );
      return admins;
    } catch (error) {
      console.error('Error fetching admins:', error);
      return [];
    }
  }

  async deleteUser(id: string): Promise<boolean> {
    if (!isPlatformBrowser(this.platformId)) return false;
    const token = localStorage.getItem('proeduca_token');
    try {
      await firstValueFrom(
        this.http.delete(`${this.apiUrl}/users/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      );
      this.getAllUsers();
      return true;
    } catch (error) {
      console.error('Error deleting user:', error);
      return false;
    }
  }

  async createUser(data: any): Promise<boolean> {
    if (!isPlatformBrowser(this.platformId)) return false;
    const token = localStorage.getItem('proeduca_token');
    try {
      if (data.email) data.email = data.email.trim().toLowerCase();
      if (data.name) data.name = data.name.trim();

      await firstValueFrom(
        this.http.post(`${this.apiUrl}/users`, data, {
          headers: { Authorization: `Bearer ${token}` }
        })
      );
      this.getAllUsers();
      return true;
    } catch (error) {
      console.error('Error creating user/admin:', error);
      return false;
    }
  }

  async updateUserAdmin(id: string, data: Partial<User>): Promise<boolean> {
    if (!isPlatformBrowser(this.platformId)) return false;
    const token = localStorage.getItem('proeduca_token');
    try {
      await firstValueFrom(
        this.http.patch(`${this.apiUrl}/users/${id}`, data, {
          headers: { Authorization: `Bearer ${token}` }
        })
      );
      this.getAllUsers();
      return true;
    } catch (error) {
      console.error('Error updating user:', error);
      return false;
    }
  }

  logout() {
    this.currentUser.set(null);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('proeduca_user');
      localStorage.removeItem('proeduca_token');
    }
  }

  private ensureEnrolledCourses(user: User): User {
    if (!user) return user;
    if (!user.enrolledCourses) {
        user.enrolledCourses = [];
    }
    return user;
  }

  // Preserve other methods but make them aware of current status if needed
  // ...

  async enroll(courseId: string) {
    const user = this.currentUser();
    if (!user) return;

    if (isPlatformBrowser(this.platformId)) {
      const token = localStorage.getItem('proeduca_token');
      try {
        await firstValueFrom(
          this.http.post(`/api/enrollments/enroll`, { courseId }, {
            headers: { Authorization: `Bearer ${token}` }
          })
        );
        // Refresh session to get latest data (Live Update)
        await this.checkSession();
      } catch (error) {
        console.error('Error enrolling:', error);
      }
    }
  }

  async updateProgress(courseId: string, progress: number, grade: number) {
    const user = this.currentUser();
    if (!user) return;

    if (isPlatformBrowser(this.platformId)) {
      const token = localStorage.getItem('proeduca_token');
      const enrollment = user.enrolledCourses?.find(c => c.courseId === courseId);
      const quizGrades = enrollment?.quizGrades || {};

      try {
        await firstValueFrom(
          this.http.post(`/api/enrollments/update-progress`, { courseId, progress, grade, quizGrades }, {
            headers: { Authorization: `Bearer ${token}` }
          })
        );
        // Refresh session to get latest data (Live Update)
        await this.checkSession();
      } catch (error) {
        console.error('Error updating progress:', error);
      }
    }
  }

  updateAvatar(newAvatarUrl: string) {
    const user = this.currentUser();
    if (!user) return;
    this.updateUser({ ...user, avatarUrl: newAvatarUrl });
  }

  async toggleLessonCompletion(courseId: string, lessonId: string) {
    const user = this.currentUser();
    if (!user) return;

    if (isPlatformBrowser(this.platformId)) {
      const token = localStorage.getItem('proeduca_token');
      const isCompleted = user.enrolledCourses?.find(c => c.courseId === courseId)?.completedLessons?.includes(lessonId);
      
      try {
        await firstValueFrom(
          this.http.post(`/api/enrollments/toggle-lesson`, { lessonId, courseId, completed: !isCompleted }, {
            headers: { Authorization: `Bearer ${token}` }
          })
        );
        // Live Update!
        await this.checkSession();
      } catch (error) {
        console.error('Error toggling lesson:', error);
      }
    }
  }

  saveQuizGrade(courseId: string, lessonId: string, grade: number) {
    const user = this.currentUser();
    if (!user) return;

    const enrolledCourses = user.enrolledCourses || [];

    const updatedCourses = enrolledCourses.map(c => {
      if (c.courseId === courseId) {
        const quizGrades = { ...(c.quizGrades || {}) };
        quizGrades[lessonId] = grade;
        
        const completed = new Set(c.completedLessons || []);
        completed.add(lessonId);

        return { ...c, quizGrades, completedLessons: Array.from(completed) };
      }
      return c;
    });

    this.updateUser({ ...user, enrolledCourses: updatedCourses });
  }

  deleteQuizGrade(courseId: string, lessonId: string) {
    const user = this.currentUser();
    if (!user) return;

    const enrolledCourses = user.enrolledCourses || [];

    const updatedCourses = enrolledCourses.map(c => {
      if (c.courseId === courseId) {
        const quizGrades = { ...(c.quizGrades || {}) };
        delete quizGrades[lessonId];
        
        const completed = new Set(c.completedLessons || []);
        completed.delete(lessonId);

        return { ...c, quizGrades, completedLessons: Array.from(completed) };
      }
      return c;
    });

    this.updateUser({ ...user, enrolledCourses: updatedCourses });
  }

  async saveCertificateTemplate(courseId: string, templateId: string) {
    const user = this.currentUser();
    if (!user) return;
    this.updateProgress(courseId, 100, 100); 
  }

  async claimCertificate(courseId: string): Promise<{success: boolean, id?: string, message?: string}> {
    if (isPlatformBrowser(this.platformId)) {
      const token = localStorage.getItem('proeduca_token');
      try {
        const response: any = await firstValueFrom(
          this.http.post(`/api/enrollments/claim-certificate`, { courseId }, {
            headers: { Authorization: `Bearer ${token}` }
          })
        );
        return { success: true, id: response.id };
      } catch (error: any) {
        console.error('Error claiming certificate:', error);
        return { success: false, message: error.error?.message || 'Error al emitir certificado' };
      }
    }
    return { success: false };
  }

  private updateUser(updatedUser: User) {
    this.currentUser.set(updatedUser);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('proeduca_user', JSON.stringify(updatedUser));
    }

    const users = this.allUsers().map(u => u.id === updatedUser.id ? updatedUser : u);
    this.allUsers.set(users);
    this.saveAllUsers(users);
  }

  updateUserInfo(updates: Partial<User>) {
    const user = this.currentUser();
    if (!user) return;
    const updatedUser = { ...user, ...updates };
    this.updateUser(updatedUser);
  }

  private saveAllUsers(users: User[]) {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('proeduca_all_users', JSON.stringify(users));
    }
  }
}
