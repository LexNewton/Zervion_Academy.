  import { Component, inject, signal, Renderer2, OnDestroy } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { CourseService } from '../services/course.service';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { User, Course } from '../models/types';
import { CertificateComponent } from './certificate.component';
import { SweetAlertService } from '../services/sweet-alert.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [RouterLink, MatIconModule, FormsModule, CertificateComponent],
  template: `
    <div class="bg-zinc-50 min-h-screen py-16">
      <div class="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        
        <!-- Header Profile -->
        <div class="bg-zinc-900 rounded-[2.5rem] p-10 shadow-2xl shadow-zinc-900/20 mb-10 flex flex-col md:flex-row items-center gap-10 relative overflow-hidden animate-in slide-in-from-bottom-4 duration-700">
          <div class="absolute top-0 right-0 w-64 h-64 bg-blue-500 rounded-full blur-[100px] opacity-20 pointer-events-none"></div>
          
          <div class="relative group cursor-pointer z-10 shrink-0" (click)="fileInput.click()" (keydown.enter)="fileInput.click()" tabindex="0">
            <img [src]="user()?.avatarUrl || 'https://api.dicebear.com/9.x/fun-emoji/svg?seed=' + user()?.email" alt="Avatar" (error)="handleAvatarError($event)" class="w-32 h-32 rounded-full object-cover border-4 border-white shadow-xl shadow-black/20 bg-zinc-100 transition-transform group-hover:scale-105 duration-300">
            <div class="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md">
              <mat-icon class="text-white">photo_camera</mat-icon>
            </div>
            <input type="file" #fileInput class="hidden" accept="image/*" (change)="onFileSelected($event)">
          </div>
          
          <div class="text-center md:text-left flex-1 z-10">
            <h1 class="text-4xl font-extrabold text-white mb-2 tracking-tight">{{ user()?.name }}</h1>
            <p class="text-zinc-400 text-lg mb-1">{{ user()?.email }}</p>
            @if (user()?.phone) {
              <p class="text-zinc-500 font-medium flex items-center justify-center md:justify-start gap-1">
                <mat-icon class="text-[18px] w-[18px] h-[18px]">phone</mat-icon> {{ user()?.phone }}
              </p>
            }
            <div class="mt-4 inline-flex items-center gap-1.5 px-4 py-1.5 bg-blue-500/20 border border-blue-500/30 text-blue-300 rounded-full text-sm font-bold tracking-wide shadow-sm backdrop-blur-sm">
              <mat-icon class="text-[16px] w-[16px] h-[16px]">school</mat-icon> Estudiante
            </div>
          </div>
          
          <div class="flex flex-col gap-3 z-10 w-full md:w-auto">
            <button (click)="openEditModal()" class="w-full md:w-auto bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 border border-white/10 shadow-sm backdrop-blur-sm">
              <mat-icon>edit</mat-icon> Editar Perfil
            </button>
            <button (click)="logout()" class="w-full md:w-auto bg-red-500/10 hover:bg-red-500/20 text-red-400 px-6 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 border border-red-500/20 shadow-sm backdrop-blur-sm">
               Cerrar Sesión
            </button>
          </div>
        </div>

        <!-- Dashboard Content -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          <!-- Main Area -->
          <div class="lg:col-span-2 space-y-8">
            <div class="flex items-center gap-8 border-b border-zinc-200">
              <button (click)="activeTab.set('courses')" 
                 [class.border-blue-600]="activeTab() === 'courses'" [class.text-blue-600]="activeTab() === 'courses'"
                 [class.border-transparent]="activeTab() !== 'courses'" [class.text-zinc-500]="activeTab() !== 'courses'"
                 class="pb-4 font-bold text-lg border-b-2 hover:text-blue-600 transition-colors flex items-center gap-2 px-2">
                <mat-icon>menu_book</mat-icon> Mis Cursos
              </button>
              <button (click)="activeTab.set('certificates')" 
                 [class.border-blue-600]="activeTab() === 'certificates'" [class.text-blue-600]="activeTab() === 'certificates'"
                 [class.border-transparent]="activeTab() !== 'certificates'" [class.text-zinc-500]="activeTab() !== 'certificates'"
                 class="pb-4 font-bold text-lg border-b-2 hover:text-blue-600 transition-colors flex items-center gap-2 px-2">
                <mat-icon>workspace_premium</mat-icon> Mis Certificados
              </button>
            </div>

            @if (activeTab() === 'courses') {
              @if (user()?.enrolledCourses?.length === 0) {
                <div class="bg-white p-16 rounded-[2rem] shadow-xl shadow-zinc-200/50 border border-zinc-100 text-center animate-in fade-in duration-500">
                  <div class="w-24 h-24 bg-zinc-50 text-zinc-300 rounded-full flex items-center justify-center mx-auto mb-6 border border-zinc-100">
                    <mat-icon class="text-6xl w-14 h-14">inbox</mat-icon>
                  </div>
                  <h3 class="text-2xl font-extrabold text-zinc-900 mb-3 tracking-tight">Aún no tienes cursos</h3>
                  <p class="text-zinc-500 mb-8 text-lg">Explora nuestro catálogo y comienza tu aprendizaje hoy mismo.</p>
                  <a routerLink="/courses" class="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-bold transition-all shadow-md hover:shadow-lg shadow-blue-600/20">
                    <mat-icon>search</mat-icon> Explorar Cursos
                  </a>
                </div>
              } @else {
                <div class="space-y-6 animate-in fade-in duration-500">
                  @for (enrollment of user()?.enrolledCourses; track enrollment.courseId) {
                    @if (getCourseDetails(enrollment.courseId); as course) {
                      <div class="bg-white rounded-3xl p-6 shadow-xl shadow-zinc-200/40 border border-zinc-100 flex flex-col sm:flex-row gap-6 group hover:-translate-y-1 transition-transform">
                        <div class="w-full sm:w-56 h-36 lg:h-full relative overflow-hidden rounded-2xl shrink-0">
                          <img [src]="course.imageUrl" [alt]="course.title" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" (error)="handleImageError($event)" referrerpolicy="no-referrer">
                          <div class="absolute inset-0 bg-black/10"></div>
                        </div>
                        
                        <div class="flex-1 flex flex-col justify-between">
                          <div>
                            <div class="flex justify-between items-start mb-3">
                              <h3 class="text-2xl font-bold text-zinc-900 leading-tight group-hover:text-blue-600 transition-colors">{{ course.title }}</h3>
                              <span class="px-2.5 py-1 bg-zinc-100 text-zinc-600 rounded bg-white shadow-sm border border-zinc-200 text-[11px] font-bold uppercase tracking-wider">
                                {{ course.level }}
                              </span>
                            </div>
                            
                            <!-- Progress Bar -->
                            <div class="mt-4 bg-zinc-50 rounded-xl p-4 border border-zinc-100">
                              <div class="flex justify-between text-sm mb-2 items-center">
                                <span class="text-zinc-600 font-bold flex items-center gap-2"><mat-icon class="text-[18px]">trending_up</mat-icon> Tu Progreso</span>
                                <span class="font-extrabold text-blue-600 text-lg">{{ enrollment.progress }}%</span>
                              </div>
                              <div class="w-full bg-zinc-200 rounded-full h-2.5 overflow-hidden">
                                <div class="bg-blue-600 h-full rounded-full transition-all duration-1000 ease-out relative" [style.width.%]="enrollment.progress">
                                  <div class="absolute inset-0 bg-white/20 animate-[pulse_2s_ease-in-out_infinite]"></div>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div class="mt-6 flex flex-col sm:flex-row gap-3">
                            <a [routerLink]="['/courses', course.id]" class="flex-1 bg-zinc-900 text-white hover:bg-blue-600 px-6 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 shadow-sm">
                              <mat-icon>play_arrow</mat-icon> Continuar aprendiendo
                            </a>
                            @if (enrollment.progress === 100 && (enrollment.grade || 0) >= 70) {
                              <button (click)="viewCertificate(course)" class="flex-1 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-amber-950 shadow-md shadow-amber-500/20 px-6 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2">
                                <mat-icon>workspace_premium</mat-icon> Ver Diploma
                              </button>
                            }
                          </div>
                        </div>
                      </div>
                    }
                  }
                </div>
              }
            } @else {
              <div class="space-y-6 animate-in fade-in duration-500">
                @if (user()?.enrolledCourses?.length === 0) {
                  <div class="bg-white p-16 rounded-[2rem] shadow-xl shadow-zinc-200/50 border border-zinc-100 text-center">
                    <div class="w-24 h-24 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-amber-100">
                      <mat-icon class="text-6xl w-14 h-14">workspace_premium</mat-icon>
                    </div>
                    <h3 class="text-2xl font-extrabold text-zinc-900 mb-3 tracking-tight">Sin certificados aún</h3>
                    <p class="text-zinc-500 text-lg">Completa tus cursos para desbloquear tus certificados.</p>
                  </div>
                } @else {
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    @for (enrollment of user()?.enrolledCourses; track enrollment.courseId) {
                      @if (getCourseDetails(enrollment.courseId); as course) {
                        <div class="bg-white rounded-3xl p-8 shadow-xl shadow-zinc-200/40 border flex flex-col relative overflow-hidden transition-all hover:-translate-y-1"
                             [class.border-zinc-200]="enrollment.progress === 100 && (enrollment.grade || 0) >= 70"
                             [class.border-zinc-100]="enrollment.progress < 100 || (enrollment.grade || 0) < 70">
                          
                          <div class="w-20 h-20 rounded-2xl flex items-center justify-center mb-6 text-4xl shadow-inner"
                               [class.bg-gradient-to-br]="enrollment.progress === 100 && (enrollment.grade || 0) >= 70"
                               [class.from-amber-100]="enrollment.progress === 100 && (enrollment.grade || 0) >= 70"
                               [class.to-yellow-50]="enrollment.progress === 100 && (enrollment.grade || 0) >= 70"
                               [class.text-amber-600]="enrollment.progress === 100 && (enrollment.grade || 0) >= 70"
                               [class.bg-zinc-50]="enrollment.progress < 100 || (enrollment.grade || 0) < 70"
                               [class.text-zinc-300]="enrollment.progress < 100 || (enrollment.grade || 0) < 70"
                               [class.border]="true"
                               [class.border-amber-200]="enrollment.progress === 100 && (enrollment.grade || 0) >= 70"
                               [class.border-zinc-100]="enrollment.progress < 100 || (enrollment.grade || 0) < 70">
                            <mat-icon class="w-10 h-10 text-[40px]">{{ (enrollment.progress === 100 && (enrollment.grade || 0) >= 70) ? 'workspace_premium' : 'lock' }}</mat-icon>
                          </div>

                          <h4 class="font-extrabold text-zinc-900 text-xl mb-2 leading-tight">{{ course.title }}</h4>
                          <p class="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-8">{{ course.level }}</p>

                          @if (enrollment.progress === 100 && (enrollment.grade || 0) >= 70) {
                            <div class="mt-auto">
                              <p class="text-sm font-bold text-green-600 flex items-center gap-2 mb-4 bg-green-50 w-fit px-3 py-1.5 rounded-lg border border-green-100">
                                <mat-icon class="text-[18px]">check_circle</mat-icon> Obtenido con éxito
                              </p>
                              <button (click)="viewCertificate(course)" class="w-full bg-zinc-900 hover:bg-zinc-800 text-white shadow-md px-4 py-3.5 rounded-xl font-bold transition-colors flex items-center justify-center gap-2">
                                <mat-icon>visibility</mat-icon> Ver Diploma Visual
                              </button>
                            </div>
                          } @else {
                            <div class="mt-auto">
                              <div class="bg-zinc-50 p-5 rounded-xl border border-zinc-100">
                                <div class="flex justify-between text-xs mb-2">
                                  <span class="text-zinc-500 font-bold tracking-wide">FALTAN REQUISITOS</span>
                                  <span class="font-extrabold text-zinc-700">{{ enrollment.progress }}%</span>
                                </div>
                                <div class="w-full bg-zinc-200 rounded-full h-2 mb-3">
                                  <div class="bg-zinc-400 h-2 rounded-full" [style.width.%]="enrollment.progress"></div>
                                </div>
                                <p class="text-xs text-zinc-500 leading-relaxed font-medium">Completa el 100% del curso y aprueba para desbloquear.</p>
                              </div>
                            </div>
                          }
                        </div>
                      }
                    }
                  </div>
                }
              </div>
            }
          </div>

          <!-- Sidebar: Stats & Info -->
          <div class="space-y-8 animate-in slide-in-from-bottom-8 duration-700 delay-100">
            <div class="bg-white rounded-[2rem] p-8 shadow-xl shadow-zinc-200/40 border border-zinc-100">
              <h3 class="text-xl font-extrabold text-zinc-900 mb-6 flex items-center gap-2">
                <mat-icon class="text-blue-600">analytics</mat-icon> Resumen Académico
              </h3>
              <ul class="space-y-5">
                <li class="flex justify-between items-center pb-5 border-b border-zinc-100">
                  <span class="text-zinc-600 font-medium flex items-center gap-3">
                    <div class="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center"><mat-icon class="text-[18px]">book</mat-icon></div>
                    Cursos Inscritos
                  </span>
                  <span class="font-extrabold text-2xl text-zinc-900">{{ user()?.enrolledCourses?.length || 0 }}</span>
                </li>
                <li class="flex justify-between items-center pb-5 border-b border-zinc-100">
                  <span class="text-zinc-600 font-medium flex items-center gap-3">
                    <div class="w-8 h-8 rounded-lg bg-green-50 text-green-600 flex items-center justify-center"><mat-icon class="text-[18px]">task_alt</mat-icon></div>
                    Completados
                  </span>
                  <span class="font-extrabold text-2xl text-green-600">{{ completedCoursesCount() }}</span>
                </li>
                <li class="flex justify-between items-center">
                  <span class="text-zinc-600 font-medium flex items-center gap-3">
                    <div class="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center"><mat-icon class="text-[18px]">star</mat-icon></div>
                    Promedio General
                  </span>
                  <span class="font-extrabold text-2xl text-amber-500">95<span class="text-sm text-zinc-400">/100</span></span>
                </li>
              </ul>
            </div>

            <div class="bg-blue-600 rounded-[2rem] p-8 text-white shadow-xl shadow-blue-600/20 relative overflow-hidden">
              <div class="absolute top-0 right-0 w-32 h-32 bg-white rounded-full blur-[60px] opacity-20"></div>
              <div class="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mb-6 backdrop-blur-sm border border-white/20">
                <mat-icon class="text-white text-3xl">support_agent</mat-icon>
              </div>
              <h3 class="text-2xl font-extrabold mb-3 relative z-10">¿Necesitas ayuda?</h3>
              <p class="text-blue-100 mb-8 relative z-10 leading-relaxed font-medium">Contacta a tu tutor asignado o soporte técnico para resolver dudas.</p>
              <a routerLink="/contact" class="block text-center bg-white text-blue-900 hover:bg-blue-50 px-6 py-4 rounded-xl font-bold transition-colors shadow-lg relative z-10 active:scale-95">
                Ir a Soporte Técnico
              </a>
            </div>
          </div>

        </div>
      </div>
    </div>

    <!-- Edit Profile Modal -->
    @if (isEditModalOpen) {
      <div class="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-zinc-900/40 backdrop-blur-md animate-in fade-in duration-200">
        <div class="bg-white rounded-[2rem] w-full max-w-2xl shadow-2xl flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-300">
          <div class="p-8 border-b border-zinc-100 flex justify-between items-center shrink-0">
            <h2 class="text-2xl font-extrabold text-zinc-900 flex items-center gap-3">
              <div class="w-10 h-10 bg-zinc-100 rounded-xl flex items-center justify-center"><mat-icon class="text-zinc-600">edit</mat-icon></div>
              Editar Perfil
            </h2>
            <button (click)="closeEditModal()" class="w-10 h-10 rounded-full hover:bg-zinc-100 flex items-center justify-center text-zinc-400 hover:text-zinc-900 transition-colors focus:outline-none">
              <mat-icon>close</mat-icon>
            </button>
          </div>
          
          <div class="p-8 overflow-y-auto flex-1">
            <div class="space-y-6">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label for="nameInput" class="block text-sm font-bold text-zinc-700 mb-2">Nombre Completo</label>
                  <input id="nameInput" type="text" [(ngModel)]="editData.name" class="w-full px-4 py-3.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:bg-white outline-none transition-colors text-zinc-900 font-medium">
                </div>
                <div>
                  <label for="phoneInput" class="block text-sm font-bold text-zinc-700 mb-2">Teléfono</label>
                  <input id="phoneInput" type="text" [(ngModel)]="editData.phone" placeholder="+1 (809) 000-0000" class="w-full px-4 py-3.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:bg-white outline-none transition-colors text-zinc-900 font-medium">
                </div>
              </div>

              <div>
                <label for="addressInput" class="block text-sm font-bold text-zinc-700 mb-2">Dirección</label>
                <input id="addressInput" type="text" [(ngModel)]="editData.address" placeholder="Ej. Calle 1, Santo Domingo" class="w-full px-4 py-3.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:bg-white outline-none transition-colors text-zinc-900 font-medium">
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label for="dobInput" class="block text-sm font-bold text-zinc-700 mb-2">Fecha de Nacimiento</label>
                  <input id="dobInput" type="date" [(ngModel)]="editData.dob" class="w-full px-4 py-3.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:bg-white outline-none transition-colors text-zinc-900 font-medium">
                </div>
                <div>
                  <label for="prefsInput" class="block text-sm font-bold text-zinc-700 mb-2">Preferencias de Aprendizaje</label>
                  <select id="prefsInput" [(ngModel)]="editData.learningPreferences" class="w-full px-4 py-3.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:bg-white outline-none transition-colors text-zinc-900 font-medium">
                    <option value="">Seleccionar...</option>
                    <option value="visual">Visual (Videos e Imágenes)</option>
                    <option value="audiotory">Auditivo (Podcasts, Conferencias)</option>
                    <option value="reading">Lectoescritura (Textos, Cuestionarios)</option>
                    <option value="kinesthetic">Kinestésico (Práctica paralela)</option>
                  </select>
                </div>
              </div>

              <div>
                <label for="bioInput" class="block text-sm font-bold text-zinc-700 mb-2">Biografía / Información Adicional</label>
                <textarea id="bioInput" [(ngModel)]="editData.bio" rows="4" placeholder="Cuéntanos un poco sobre ti..." class="w-full px-4 py-3.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:bg-white outline-none resize-none transition-colors text-zinc-900 font-medium"></textarea>
              </div>
            </div>
          </div>

          <div class="p-8 border-t border-zinc-100 flex justify-end gap-4 shrink-0 bg-zinc-50 rounded-b-[2rem]">
            <button (click)="closeEditModal()" class="px-6 py-3 rounded-xl text-zinc-600 font-bold hover:bg-zinc-200 transition-colors focus:outline-none">
              Cancelar
            </button>
            <button (click)="saveProfileInfo()" class="px-6 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg shadow-blue-600/20 active:scale-95 focus:outline-none">
              Guardar Cambios
            </button>
          </div>
        </div>
      </div>
    }

    <!-- Certificate Modal -->
    @if (showingCertificate()) {
      <div class="fixed inset-0 z-[200] flex flex-col p-4 sm:p-8 bg-zinc-900/60 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
        <div class="max-w-5xl w-full mx-auto flex justify-between items-center mb-6 shrink-0 no-print">
           <h2 class="text-2xl font-extrabold text-white drop-shadow-md">Tu Certificado</h2>
           <button (click)="closeCertificate()" class="bg-white/10 hover:bg-white/20 border border-white/20 text-white px-5 py-2.5 rounded-xl transition-all font-bold flex items-center gap-2 backdrop-blur-sm shadow-lg">
             <mat-icon>close</mat-icon> Cerrar vista
           </button>
        </div>
        <div class="max-w-5xl w-full mx-auto flex-1 mb-12 shadow-2xl rounded" style="min-height: min-content;">
          <app-certificate #certInstanceProfile
             [templateId]="currentCertCourse?.certificateTemplateId"
             [studentName]="user()?.name || 'Estudiante'"
             [courseName]="currentCertCourse?.title || ''"
             [courseDuration]="currentCertCourse?.duration || ''"
             [showControls]="true">
          </app-certificate>
        </div>
      </div>
    }
  `
})
export class ProfileComponent implements OnDestroy {
  auth = inject(AuthService);
  courseService = inject(CourseService);
  renderer = inject(Renderer2);
  document = inject(DOCUMENT);
  swal = inject(SweetAlertService);
  
  user = this.auth.currentUser;

  activeTab = signal<'courses' | 'certificates'>('courses');

  // Edit Modal State
  isEditModalOpen = false;
  editData: Partial<User> = {};

  showingCertificate = signal(false);
  currentCertCourse: Course | null = null;

  openEditModal() {
    const currentUser = this.user();
    if (currentUser) {
      this.editData = { ...currentUser };
      this.isEditModalOpen = true;
    }
  }

  closeEditModal() {
    this.isEditModalOpen = false;
  }

  async saveProfileInfo() {
    const confirm = await this.swal.confirm('¿Guardar cambios?', '¿Estás seguro de que deseas actualizar tu información de perfil?');
    if (confirm) {
      this.auth.updateUserInfo(this.editData);
      this.closeEditModal();
      this.swal.toast('Perfil actualizado');
    }
  }

  getCourseDetails(courseId: string) {
    return this.courseService.getCourseById(courseId);
  }

  completedCoursesCount() {
    const enrolledCourses = this.user()?.enrolledCourses || [];
    return enrolledCourses.filter(c => c.progress === 100).length || 0;
  }

  async logout() {
    const confirm = await this.swal.confirm('¿Cerrar sesión?', '¿Estás seguro de que deseas salir de tu cuenta?');
    if (confirm) {
      this.auth.logout();
    }
  }

  viewCertificate(course: Course) {
    const enrollments = this.user()?.enrolledCourses || [];
    const enroll = enrollments.find(c => c.courseId === course.id);
    const templateIdToUse = course.certificateTemplateId || enroll?.certificateTemplateId || 'blue';
    
    this.currentCertCourse = { ...course, certificateTemplateId: templateIdToUse } as Course;
    this.showingCertificate.set(true);
    this.renderer.addClass(this.document.body, 'overflow-hidden');
  }

  closeCertificate() {
    this.showingCertificate.set(false);
    this.currentCertCourse = null;
    this.renderer.removeClass(this.document.body, 'overflow-hidden');
  }

  ngOnDestroy() {
    this.renderer.removeClass(this.document.body, 'overflow-hidden');
  }

  onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        this.auth.updateAvatar(result);
      };
      reader.readAsDataURL(file);
    }
  }

  handleImageError(event: Event) {
    const img = event.target as HTMLImageElement;
    img.src = 'https://placehold.co/800x600/f4f4f5/909090.png?text=Curso';
  }

  handleAvatarError(event: Event) {
    const img = event.target as HTMLImageElement;
    const email = this.user()?.email || 'user';
    img.src = 'https://api.dicebear.com/9.x/fun-emoji/svg?seed=' + email;
  }
}
