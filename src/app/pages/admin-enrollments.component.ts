import { Component, inject, signal, OnInit } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { CourseService } from '../services/course.service';
import { EnrollmentService, AdminEnrollment } from '../services/enrollment.service';
import { MatIconModule } from '@angular/material/icon';
import { UpperCasePipe, DatePipe } from '@angular/common';
import { SweetAlertService } from '../services/sweet-alert.service';

@Component({
  selector: 'app-admin-enrollments',
  standalone: true,
  imports: [MatIconModule, UpperCasePipe, DatePipe],
  template: `
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-zinc-900">Gestión de Inscripciones</h1>
      <p class="text-zinc-500 mt-1">Consulta y administra las inscripciones de los usuarios a los cursos</p>
    </div>

    <div class="bg-white rounded-3xl shadow-sm border border-zinc-100 overflow-hidden">
      <div class="p-6 border-b border-zinc-100">
        <h2 class="text-xl font-bold text-zinc-900">Inscripciones Recientes</h2>
      </div>
      
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr class="bg-zinc-50 text-zinc-500 text-xs uppercase tracking-wider">
              <th class="p-4 font-semibold">Candidato</th>
              <th class="p-4 font-semibold">Curso</th>
              <th class="p-4 font-semibold">Rol</th>
              <th class="p-4 font-semibold">Progreso</th>
              <th class="p-4 font-semibold">Fecha Inscripción</th>
              <th class="p-4 font-semibold text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-zinc-100 text-sm">
            @for (item of enrollments(); track item.id) {
              <tr class="hover:bg-zinc-50 transition-colors group">
                <td class="p-4">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
                      {{ item.user_name.charAt(0) | uppercase }}
                    </div>
                    <div>
                      <span class="font-bold text-zinc-900 block">{{ item.user_name }}</span>
                      <span class="text-zinc-500 text-xs">{{ item.user_email }}</span>
                    </div>
                  </div>
                </td>
                <td class="p-4">
                   <div class="font-bold text-zinc-800">{{ item.course_title }}</div>
                </td>
                <td class="p-4">
                   <span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"
                         [class]="item.user_role === 'student' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'">
                      {{ item.user_role }}
                   </span>
                </td>
                <td class="p-4">
                   <div class="flex items-center gap-2">
                     <div class="flex-1 max-w-[120px] h-2 bg-zinc-100 rounded-full overflow-hidden">
                       <div class="h-full bg-purple-500 rounded-full" [style.width.%]="item.progress"></div>
                     </div>
                     <span class="text-xs font-bold text-zinc-700 w-8">{{ item.progress }}%</span>
                   </div>
                </td>
                <td class="p-4 text-zinc-600">
                  {{ item.enrolled_at | date:'mediumDate' }}
                </td>
                <td class="p-4 text-right">
                  <button (click)="cancelEnrollment(item)" class="p-2 text-red-600 hover:bg-red-50 rounded-lg" title="Cancelar inscripción">
                    <mat-icon>cancel</mat-icon>
                  </button>
                </td>
              </tr>
            }
            @if (enrollments().length === 0) {
              <tr>
                <td colspan="6" class="p-8 text-center text-zinc-500">No hay inscripciones registradas.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class AdminEnrollmentsComponent implements OnInit {
  auth = inject(AuthService);
  courseService = inject(CourseService);
  enrollmentService = inject(EnrollmentService);
  swal = inject(SweetAlertService);

  enrollments = signal<AdminEnrollment[]>([]);

  async ngOnInit() {
    await this.loadEnrollments();
  }

  async loadEnrollments() {
    const data = await this.enrollmentService.getAllEnrollments();
    this.enrollments.set(data);
  }

  async cancelEnrollment(item: AdminEnrollment) {
    const confirm = await this.swal.confirm('¿Eliminar inscripción?', `¿Estás seguro de que deseas eliminar la inscripción de ${item.user_name} en ${item.course_title}?`);
    if (confirm) {
      const success = await this.enrollmentService.deleteEnrollment(item.id);
      if (success) {
        this.swal.toast('Inscripción eliminada');
        this.loadEnrollments();
      } else {
        this.swal.error('Error', 'No se pudo eliminar la inscripción.');
      }
    }
  }
}

