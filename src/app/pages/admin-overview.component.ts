import { Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../services/auth.service';
import { CourseService } from '../services/course.service';

@Component({
  selector: 'app-admin-overview',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-zinc-900">Resumen del Sistema</h1>
      <p class="text-zinc-500 mt-1">Estadísticas principales y estado de la plataforma</p>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <div class="bg-white p-6 rounded-3xl shadow-[0_2px_20px_-10px_rgba(0,0,0,0.1)] border border-zinc-100 flex items-center gap-5 transition-transform hover:-translate-y-1 duration-300">
        <div class="w-16 h-16 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center shrink-0">
          <mat-icon class="text-3xl">people</mat-icon>
        </div>
        <div>
          <p class="text-xs uppercase tracking-wider text-zinc-500 font-bold mb-1">Total Usuarios</p>
          <p class="text-4xl font-bold text-zinc-900 tracking-tight">{{ totalUsers }}</p>
        </div>
      </div>
      <div class="bg-white p-6 rounded-3xl shadow-[0_2px_20px_-10px_rgba(0,0,0,0.1)] border border-zinc-100 flex items-center gap-5 transition-transform hover:-translate-y-1 duration-300">
        <div class="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shrink-0">
          <mat-icon class="text-3xl">school</mat-icon>
        </div>
        <div>
          <p class="text-xs uppercase tracking-wider text-zinc-500 font-bold mb-1">Total Cursos</p>
          <p class="text-4xl font-bold text-zinc-900 tracking-tight">{{ totalCourses }}</p>
        </div>
      </div>
      <div class="bg-white p-6 rounded-3xl shadow-[0_2px_20px_-10px_rgba(0,0,0,0.1)] border border-zinc-100 flex items-center gap-5 transition-transform hover:-translate-y-1 duration-300">
        <div class="w-16 h-16 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center shrink-0">
          <mat-icon class="text-3xl">how_to_reg</mat-icon>
        </div>
        <div>
          <p class="text-xs uppercase tracking-wider text-zinc-500 font-bold mb-1">Inscripciones</p>
          <p class="text-4xl font-bold text-zinc-900 tracking-tight">{{ totalEnrollments }}</p>
        </div>
      </div>
      <div class="bg-white p-6 rounded-3xl shadow-[0_2px_20px_-10px_rgba(0,0,0,0.1)] border border-zinc-100 flex items-center gap-5 transition-transform hover:-translate-y-1 duration-300">
        <div class="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center shrink-0">
          <mat-icon class="text-3xl">workspace_premium</mat-icon>
        </div>
        <div>
          <p class="text-xs uppercase tracking-wider text-zinc-500 font-bold mb-1">Certificados</p>
          <p class="text-4xl font-bold text-zinc-900 tracking-tight">{{ totalCertificates }}</p>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
      <!-- Chart -->
      <div class="lg:col-span-2 bg-white rounded-3xl shadow-[0_2px_20px_-10px_rgba(0,0,0,0.1)] border border-zinc-100 overflow-hidden">
        <div class="p-6 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
          <h2 class="text-xl font-bold text-zinc-900">Visitas de Usuarios (Actividad)</h2>
          <div class="flex gap-2">
            <span class="px-3 py-1 bg-white border border-zinc-200 rounded-lg text-xs font-bold text-zinc-500 shadow-sm cursor-pointer hover:bg-zinc-50">Día</span>
            <span class="px-3 py-1 bg-zinc-100 text-zinc-400 rounded-lg text-xs font-bold cursor-pointer">Semana</span>
            <span class="px-3 py-1 bg-zinc-100 text-zinc-400 rounded-lg text-xs font-bold cursor-pointer">Mes</span>
          </div>
        </div>
        <div class="p-8">
            <div class="h-64 flex items-end gap-2 w-full pt-6">
              <!-- CSS Bar Chart Mockup -->
              <div class="flex-1 flex flex-col justify-end items-center group">
                <div class="w-full max-w-[40px] bg-purple-100 rounded-t-xl relative transition-all duration-300 group-hover:bg-purple-300" style="height: 30%">
                  <span class="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold text-transparent group-hover:text-purple-700 transition-colors">12</span>
                </div>
                <span class="text-xs text-zinc-500 mt-3 font-medium">Lun</span>
              </div>
              <div class="flex-1 flex flex-col justify-end items-center group">
                <div class="w-full max-w-[40px] bg-purple-200 rounded-t-xl relative transition-all duration-300 group-hover:bg-purple-300" style="height: 50%">
                  <span class="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold text-transparent group-hover:text-purple-700 transition-colors">24</span>
                </div>
                <span class="text-xs text-zinc-500 mt-3 font-medium">Mar</span>
              </div>
              <div class="flex-1 flex flex-col justify-end items-center group">
                <div class="w-full max-w-[40px] bg-purple-100 rounded-t-xl relative transition-all duration-300 group-hover:bg-purple-300" style="height: 40%">
                  <span class="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold text-transparent group-hover:text-purple-700 transition-colors">18</span>
                </div>
                <span class="text-xs text-zinc-500 mt-3 font-medium">Mié</span>
              </div>
              <div class="flex-1 flex flex-col justify-end items-center group">
                <div class="w-full max-w-[40px] bg-purple-600 rounded-t-xl relative shadow-[0_0_20px_rgba(147,51,234,0.3)] transition-all duration-300 group-hover:bg-purple-500" style="height: 90%">
                  <span class="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold text-purple-700">65</span>
                </div>
                <span class="text-xs text-zinc-900 mt-3 font-bold">Jue</span>
              </div>
              <div class="flex-1 flex flex-col justify-end items-center group">
                <div class="w-full max-w-[40px] bg-purple-300 rounded-t-xl relative transition-all duration-300 group-hover:bg-purple-400" style="height: 60%">
                  <span class="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold text-transparent group-hover:text-purple-700 transition-colors">32</span>
                </div>
                <span class="text-xs text-zinc-500 mt-3 font-medium">Vie</span>
              </div>
              <div class="flex-1 flex flex-col justify-end items-center group">
                <div class="w-full max-w-[40px] bg-purple-100 rounded-t-xl relative transition-all duration-300 group-hover:bg-purple-300" style="height: 20%">
                  <span class="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold text-transparent group-hover:text-purple-700 transition-colors">8</span>
                </div>
                <span class="text-xs text-zinc-500 mt-3 font-medium">Sáb</span>
              </div>
              <div class="flex-1 flex flex-col justify-end items-center group">
                <div class="w-full max-w-[40px] bg-purple-100 rounded-t-xl relative transition-all duration-300 group-hover:bg-purple-300" style="height: 15%">
                  <span class="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold text-transparent group-hover:text-purple-700 transition-colors">4</span>
                </div>
                <span class="text-xs text-zinc-500 mt-3 font-medium">Dom</span>
              </div>
            </div>
        </div>
      </div>

      <!-- System Status and Ranking -->
      <div class="flex flex-col gap-6">
        <!-- Status -->
        <div class="bg-white rounded-3xl shadow-[0_2px_20px_-10px_rgba(0,0,0,0.1)] border border-zinc-100 p-6">
          <h2 class="text-xl font-bold text-zinc-900 mb-4">Estado del Sistema</h2>
          <div class="space-y-4">
            <div class="flex items-center justify-between p-3 bg-zinc-50 rounded-xl border border-zinc-100">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                  <mat-icon>api</mat-icon>
                </div>
                <span class="font-bold text-zinc-700">API</span>
              </div>
              <span class="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-bold">Conectada</span>
            </div>
            <div class="flex items-center justify-between p-3 bg-zinc-50 rounded-xl border border-zinc-100">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                  <mat-icon>dns</mat-icon>
                </div>
                <span class="font-bold text-zinc-700">Base de Datos</span>
              </div>
              <span class="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-bold">Activa</span>
            </div>
          </div>
        </div>

        <!-- Admins Summary -->
        <div class="bg-white rounded-3xl shadow-[0_2px_20px_-10px_rgba(0,0,0,0.1)] border border-zinc-100 p-6">
          <div class="flex items-center gap-3 mb-2">
             <div class="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
               <mat-icon>admin_panel_settings</mat-icon>
             </div>
             <h2 class="text-xl font-bold text-zinc-900">Total Administradores</h2>
          </div>
          <p class="text-4xl font-bold text-zinc-900 mt-2">{{ totalAdmins }}</p>
        </div>
      </div>
    </div>
  `
})
export class AdminOverviewComponent {
  auth = inject(AuthService);
  courseService = inject(CourseService);

  get totalUsers() {
    return this.auth.allUsers().filter(u => u.role === 'student').length;
  }

  get totalCourses() {
    return this.courseService.courses().length;
  }

  get totalEnrollments() {
     return this.auth.allUsers().reduce((acc, u) => acc + u.enrolledCourses.length, 0);
  }

  get totalCertificates() {
     return this.auth.allUsers().reduce((acc, u) => acc + u.enrolledCourses.filter(c => c.progress === 100).length, 0);
  }

  get totalAdmins() {
     return this.auth.allUsers().filter(u => u.role === 'admin' || u.role === 'superadmin').length;
  }
}
