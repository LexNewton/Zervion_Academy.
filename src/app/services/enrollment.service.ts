import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { firstValueFrom } from 'rxjs';

export interface AdminEnrollment {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  user_role: string;
  course_id: string;
  course_title: string;
  progress: number;
  enrolled_at: string;
  last_accessed: string;
}

@Injectable({
  providedIn: 'root'
})
export class EnrollmentService {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);
  private apiUrl = '/api/enrollments';

  async getAllEnrollments(): Promise<AdminEnrollment[]> {
    if (!isPlatformBrowser(this.platformId)) return [];
    const token = localStorage.getItem('proeduca_token');
    try {
      return await firstValueFrom(
        this.http.get<AdminEnrollment[]>(this.apiUrl, {
          headers: { Authorization: `Bearer ${token}` }
        })
      );
    } catch (error) {
      console.error('Error fetching enrollments:', error);
      return [];
    }
  }

  async updateProgress(id: string, progress: number): Promise<boolean> {
    if (!isPlatformBrowser(this.platformId)) return false;
    const token = localStorage.getItem('proeduca_token');
    try {
      await firstValueFrom(
        this.http.patch(`${this.apiUrl}/${id}/progress`, { progress }, {
          headers: { Authorization: `Bearer ${token}` }
        })
      );
      return true;
    } catch (error) {
      console.error('Error updating progress:', error);
      return false;
    }
  }

  async deleteEnrollment(id: string): Promise<boolean> {
    if (!isPlatformBrowser(this.platformId)) return false;
    const token = localStorage.getItem('proeduca_token');
    try {
      await firstValueFrom(
        this.http.delete(`${this.apiUrl}/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      );
      return true;
    } catch (error) {
      console.error('Error deleting enrollment:', error);
      return false;
    }
  }
}
