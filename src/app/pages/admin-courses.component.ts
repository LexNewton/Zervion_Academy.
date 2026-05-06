import { Component, inject, signal } from '@angular/core';
import { CourseService } from '../services/course.service';
import { CertificateService } from '../services/certificate.service';
import { Course } from '../models/types';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { SweetAlertService } from '../services/sweet-alert.service';

@Component({
  selector: 'app-admin-courses',
  standalone: true,
  imports: [MatIconModule, FormsModule],
  template: `
    <div class="mb-8 flex justify-between items-end">
      <div>
        <h1 class="text-3xl font-bold text-zinc-900">Cursos</h1>
        <p class="text-zinc-500 mt-1">Gestión de cursos y currículo</p>
      </div>
      <button (click)="openAddModal()" class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl font-bold transition-colors flex items-center gap-2">
        <mat-icon>add</mat-icon> Nuevo Curso
      </button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      @for (course of courseService.courses(); track course.id) {
        <div class="bg-white rounded-3xl shadow-sm border border-zinc-100 overflow-hidden flex flex-col group">
          <div class="h-40 overflow-hidden relative">
            <img [src]="course.imageUrl" [alt]="course.title" (error)="handleImageError($event)" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
            <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
            <div class="absolute bottom-4 left-4">
              <span class="px-2 py-1 bg-white/20 backdrop-blur-md rounded border border-white/10 text-xs font-bold text-white uppercase tracking-wider">
                {{ course.level }}
              </span>
            </div>
          </div>
          <div class="p-6 flex-1 flex flex-col">
            <h3 class="text-xl font-bold text-zinc-900 mb-2">{{ course.title }}</h3>
            <p class="text-sm text-zinc-500 line-clamp-2 mb-4 flex-1">{{ course.shortDescription }}</p>
            <div class="flex items-center justify-between pt-4 border-t border-zinc-100">
              <span class="text-sm font-medium text-zinc-500 flex items-center gap-1"><mat-icon class="text-[18px] w-[18px] h-[18px]">schedule</mat-icon> {{ course.duration }}</span>
              <div class="flex space-x-2">
                <button (click)="openEditModal(course)" class="text-blue-500 hover:bg-blue-50 p-2 rounded-lg transition-colors"><mat-icon>edit</mat-icon></button>
                <button (click)="confirmDelete(course)" class="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors"><mat-icon>delete</mat-icon></button>
              </div>
            </div>
          </div>
        </div>
      }
    </div>

    <!-- Add/Edit Modal -->
    @if (showModal()) {
      <div class="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
        <div class="bg-white rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95 duration-200">
          <div class="flex justify-between items-center mb-6">
            <h3 class="text-2xl font-bold text-zinc-900">{{ isEditing() ? 'Editar Curso' : 'Nuevo Curso' }}</h3>
            <button (click)="showModal.set(false)" class="text-zinc-400 hover:text-zinc-700 p-2"><mat-icon>close</mat-icon></button>
          </div>
          
          <form class="space-y-6" (submit)="saveCourse($event)">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="space-y-2">
                <label class="block text-sm font-semibold text-zinc-700">Título del Curso</label>
                <input type="text" [(ngModel)]="currentCourse.title" name="title" required class="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-zinc-50">
              </div>
              <div class="space-y-2">
                <label class="block text-sm font-semibold text-zinc-700">Duración</label>
                <input type="text" [(ngModel)]="currentCourse.duration" name="duration" placeholder="ej: 3 meses" required class="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-zinc-50">
              </div>
            </div>

            <div class="space-y-2">
              <label class="block text-sm font-semibold text-zinc-700">Plantilla de Certificado (Opcional)</label>
              <select [(ngModel)]="currentCourse.certificateTemplateId" name="certificateTemplateId" class="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-zinc-50">
                <option [ngValue]="undefined">Ninguno</option>
                @for (template of certService.templates(); track template.id) {
                  <option [value]="template.id">{{ template.name }}</option>
                }
              </select>
            </div>

            <div class="space-y-2">
              <label class="block text-sm font-semibold text-zinc-700">URL de Imagen</label>
              <input type="url" [(ngModel)]="currentCourse.imageUrl" name="imageUrl" required class="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-zinc-50">
            </div>

            <div class="space-y-2">
              <label class="block text-sm font-semibold text-zinc-700">Descripción Corta</label>
              <input type="text" [(ngModel)]="currentCourse.shortDescription" name="shortDescription" required class="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-zinc-50">
            </div>

            <div class="space-y-2">
              <label class="block text-sm font-semibold text-zinc-700">Descripción Larga</label>
              <textarea [(ngModel)]="currentCourse.fullDescription" name="fullDescription" rows="4" required class="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-zinc-50"></textarea>
            </div>

            <div class="flex gap-4 pt-4 border-t border-zinc-100">
              <button type="button" (click)="showModal.set(false)" class="flex-1 px-4 py-3 rounded-xl font-bold text-zinc-700 bg-zinc-100 hover:bg-zinc-200 transition-colors">Cancelar</button>
              <button type="submit" class="flex-1 px-4 py-3 rounded-xl font-bold text-white bg-purple-600 hover:bg-purple-700 transition-colors shadow-lg shadow-purple-600/20">Guardar Curso</button>
            </div>
          </form>
        </div>
      </div>
    }
  `
})
export class AdminCoursesComponent {
  courseService = inject(CourseService);
  certService = inject(CertificateService);
  swal = inject(SweetAlertService);
  
  showModal = signal(false);
  isEditing = signal(false);
  
  currentCourse: Partial<Course> = {};

  openAddModal() {
    this.isEditing.set(false);
    this.currentCourse = {
      title: '',
      shortDescription: '',
      fullDescription: '',
      imageUrl: '',
      duration: '',
      level: 'Básico',
      learningObjectives: [],
      modules: []
    };
    this.showModal.set(true);
  }

  openEditModal(course: Course) {
    this.isEditing.set(true);
    this.currentCourse = JSON.parse(JSON.stringify(course));
    this.showModal.set(true);
  }

  async saveCourse(event: Event) {
    event.preventDefault();
    if (!this.currentCourse.title || !this.currentCourse.shortDescription) return;

    const confirm = await this.swal.confirm('¿Guardar curso?', `¿Estás seguro de que deseas guardar los cambios para "${this.currentCourse.title}"?`);
    if (!confirm) return;

    if (this.isEditing() && this.currentCourse.id) {
      const success = await this.courseService.updateCourse(this.currentCourse.id, this.currentCourse);
      if (success) {
        this.swal.toast('Curso actualizado');
      } else {
        this.swal.error('Error', 'No se pudo actualizar el curso.');
      }
    } else {
      const success = await this.courseService.addCourse(this.currentCourse as Omit<Course, 'id'>);
      if (success) {
        this.swal.toast('Curso creado');
      } else {
        this.swal.error('Error', 'No se pudo crear el curso.');
      }
    }
    this.showModal.set(false);
  }

  async confirmDelete(course: Course) {
    const confirm = await this.swal.confirm('¿Eliminar curso?', `¿Estás seguro de que deseas eliminar este curso de forma permanente? Esta acción no se puede deshacer.`);
    if (confirm) {
      const success = await this.courseService.deleteCourse(course.id);
      if (success !== false) {
        this.swal.toast('Curso eliminado');
      } else {
        this.swal.error('Error', 'No se pudo eliminar el curso.');
      }
    }
  }

  handleImageError(event: Event) {
    const img = event.target as HTMLImageElement;
    img.src = 'https://placehold.co/800x600/f4f4f5/909090.png?text=Curso';
  }
}

