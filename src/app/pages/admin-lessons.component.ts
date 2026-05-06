import { Component, inject, signal, computed } from '@angular/core';
import { CourseService } from '../services/course.service';
import { Course, CourseModule, Lesson, QuizData } from '../models/types';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { SweetAlertService } from '../services/sweet-alert.service';

@Component({
  selector: 'app-admin-lessons',
  standalone: true,
  imports: [MatIconModule, FormsModule],
  template: `
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-zinc-900">Lecciones y Módulos</h1>
      <p class="text-zinc-500 mt-1">Gestión de contenido de los cursos</p>
    </div>

    <!-- Selección de Curso -->
    <div class="bg-white rounded-3xl shadow-sm border border-zinc-100 p-6 mb-6">
      <label class="block text-sm font-semibold text-zinc-700 mb-2">Selecciona un Curso</label>
      <select [(ngModel)]="selectedCourseId" (change)="onCourseSelect()" class="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-zinc-50">
        <option value="" disabled>Elige un curso...</option>
        @for (course of courseService.courses(); track course.id) {
          <option [value]="course.id">{{ course.title }}</option>
        }
      </select>
    </div>

    @if (selectedCourse()) {
      <div class="space-y-6">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-xl font-bold text-zinc-900">Módulos del Curso</h2>
          <button (click)="openModuleModal()" class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl font-bold transition-colors flex items-center gap-2 text-sm">
            <mat-icon class="w-5 h-5 text-[20px]">add</mat-icon> Nuevo Módulo
          </button>
        </div>

        @for (module of selectedCourse()?.modules; track module.id; let mIndex = $index) {
          <div class="bg-white rounded-2xl shadow-sm border border-zinc-100 overflow-hidden">
            <div class="bg-zinc-50 p-4 border-b border-zinc-200 flex justify-between items-center">
              <div class="flex items-center gap-3">
                <span class="w-8 h-8 rounded-full bg-zinc-200 text-zinc-600 flex items-center justify-center font-bold text-sm">{{ mIndex + 1 }}</span>
                <h3 class="font-bold text-zinc-900">{{ module.title }}</h3>
              </div>
              <div class="flex gap-2">
                <button (click)="openModuleModal(module)" class="text-zinc-400 hover:text-blue-600 transition-colors" title="Editar Módulo"><mat-icon>edit</mat-icon></button>
                <button (click)="deleteModule(module)" class="text-zinc-400 hover:text-red-600 transition-colors" title="Eliminar Módulo"><mat-icon>delete</mat-icon></button>
              </div>
            </div>

            <div class="p-4">
              <div class="flex justify-end mb-4">
                <button (click)="openLessonModal(module.id)" class="text-purple-600 hover:text-purple-700 font-semibold text-sm flex items-center gap-1">
                  <mat-icon class="w-4 h-4 text-[16px]">add</mat-icon> Añadir Lección
                </button>
              </div>

              @if (module.lessons.length > 0) {
                <ul class="space-y-3">
                  @for (lesson of module.lessons; track lesson.id; let lIndex = $index) {
                    <li class="flex items-center justify-between p-3 rounded-xl border border-zinc-100 hover:border-purple-200 hover:bg-purple-50/30 transition-colors group">
                      <div class="flex items-center gap-4">
                        <mat-icon class="text-zinc-300">drag_indicator</mat-icon>
                        <div class="w-10 h-10 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                          <mat-icon>{{ getIconForType(lesson.type) }}</mat-icon>
                        </div>
                        <div>
                          <p class="font-semibold text-zinc-900">{{ lesson.title }}</p>
                          <div class="flex items-center gap-3 mt-1">
                            <span class="text-xs text-zinc-500 uppercase tracking-wider font-medium">{{ getTypeName(lesson.type) }}</span>
                            <span class="text-xs text-zinc-400 flex items-center gap-1"><mat-icon class="w-3 h-3 text-[12px]">schedule</mat-icon> {{ lesson.duration }}</span>
                          </div>
                        </div>
                      </div>
                      <div class="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button (click)="moveLessonUp(module, lIndex)" [disabled]="lIndex === 0" class="text-zinc-400 hover:text-zinc-700 disabled:opacity-30 disabled:hover:text-zinc-400"><mat-icon>arrow_upward</mat-icon></button>
                        <button (click)="moveLessonDown(module, lIndex)" [disabled]="lIndex === module.lessons.length - 1" class="text-zinc-400 hover:text-zinc-700 disabled:opacity-30 disabled:hover:text-zinc-400"><mat-icon>arrow_downward</mat-icon></button>
                        <button (click)="openLessonModal(module.id, lesson)" class="text-zinc-400 hover:text-blue-600"><mat-icon>edit</mat-icon></button>
                        <button (click)="deleteLesson(module, lesson.id)" class="text-zinc-400 hover:text-red-600"><mat-icon>delete</mat-icon></button>
                      </div>
                    </li>
                  }
                </ul>
              } @else {
                <p class="text-center text-zinc-500 text-sm py-4 italic">No hay lecciones en este módulo.</p>
              }
            </div>
          </div>
        }
      </div>
    }

    <!-- Module Modal -->
    @if (showModuleModal()) {
      <div class="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
        <div class="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-200">
          <h3 class="text-xl font-bold text-zinc-900 mb-4">{{ isEditingModule() ? 'Editar Módulo' : 'Nuevo Módulo' }}</h3>
          <div class="space-y-4 mb-6">
            <div>
              <label class="block text-sm font-semibold text-zinc-700 mb-1">Título del Módulo</label>
              <input type="text" [(ngModel)]="currentModule.title" class="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-zinc-50">
            </div>
          </div>
          <div class="flex gap-4">
            <button (click)="showModuleModal.set(false)" class="flex-1 px-4 py-3 rounded-xl font-bold text-zinc-700 bg-zinc-100 hover:bg-zinc-200 transition-colors">Cancelar</button>
            <button (click)="saveModule()" class="flex-1 px-4 py-3 rounded-xl font-bold text-white bg-purple-600 hover:bg-purple-700 transition-colors">Guardar</button>
          </div>
        </div>
      </div>
    }

    <!-- Lesson Modal -->
    @if (showLessonModal()) {
      <div class="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
        <div class="bg-white rounded-3xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95 duration-200">
          <h3 class="text-xl font-bold text-zinc-900 mb-6">{{ isEditingLesson() ? 'Editar Lección' : 'Nueva Lección' }}</h3>
          
          <div class="space-y-4 mb-8">
            <div>
              <label class="block text-sm font-semibold text-zinc-700 mb-1">Título de la Lección</label>
              <input type="text" [(ngModel)]="currentLesson.title" class="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-zinc-50">
            </div>
            
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-semibold text-zinc-700 mb-1">Tipo de Contenido</label>
                <select [(ngModel)]="currentLesson.type" class="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-zinc-50">
                  <option value="video">Video</option>
                  <option value="reading">Lectura</option>
                  <option value="document">Documento (PDF/Word)</option>
                  <option value="quiz">Examen / Quiz</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-semibold text-zinc-700 mb-1">Duración Estimada</label>
                <input type="text" [(ngModel)]="currentLesson.duration" placeholder="ej: 15 min" class="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-zinc-50">
              </div>
            </div>

            @if (currentLesson.type === 'video' || currentLesson.type === 'reading') {
              <div>
                <label class="block text-sm font-semibold text-zinc-700 mb-1">URL del Contenido</label>
                <input type="url" [(ngModel)]="currentLesson.url" placeholder="https://" class="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-zinc-50">
                <p class="text-xs text-zinc-500 mt-1">Enlace a YouTube, Vimeo, Google Drive, etc.</p>
              </div>
            }

            @if (currentLesson.type === 'document') {
              <div>
                <label class="block text-sm font-semibold text-zinc-700 mb-1">Archivo de Documento (PDF o Word)</label>
                <div class="flex items-center gap-4">
                  <input type="file" (change)="onDocumentUpload($event)" accept=".pdf,.doc,.docx" class="text-sm">
                </div>
                @if (currentLesson.documentUrl) {
                  <p class="text-xs text-green-600 font-bold mt-2 flex items-center gap-1"><mat-icon class="text-[14px] w-[14px] h-[14px] leading-none">check_circle</mat-icon> Documento adjunto</p>
                }
              </div>
            }

            @if (currentLesson.type === 'quiz') {
              <div class="border-t border-zinc-200 pt-6 mt-6">
                 <h4 class="font-bold text-zinc-900 mb-4">Configuración del Examen</h4>
                 
                 <div class="space-y-4">
                   <div class="flex justify-between items-center">
                     <h5 class="text-sm font-bold text-zinc-800">Preguntas ({{ currentQuizData.questions?.length || 0 }})</h5>
                     <button type="button" (click)="addQuizQuestion()" class="text-purple-600 text-xs font-bold flex items-center hover:underline"><mat-icon class="text-[16px] w-[16px] h-[16px] mr-1">add</mat-icon> Añadir Pregunta</button>
                   </div>
                   @for (q of currentQuizData.questions; track q.id; let qIndex = $index) {
                     <div class="p-4 bg-zinc-50 border border-zinc-200 rounded-xl relative">
                        <button (click)="removeQuizQuestion(qIndex)" class="absolute top-2 right-2 text-red-500 hover:text-red-700"><mat-icon class="text-[18px]">close</mat-icon></button>
                        <label class="block text-xs font-semibold text-zinc-700 mb-1">Pregunta {{ qIndex + 1 }}</label>
                        <input type="text" [(ngModel)]="q.question" class="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm mb-3">
                        
                        <label class="block text-xs font-semibold text-zinc-700 mb-1">Opciones</label>
                        @for (opt of q.options; track $index; let optIndex = $index) {
                          <div class="flex items-center gap-2 mb-2">
                            <input type="radio" [name]="'correct_' + q.id" [value]="optIndex" [(ngModel)]="q.correctOptionIndex" title="Marcar como correcta">
                            <input type="text" [(ngModel)]="q.options[optIndex]" [placeholder]="'Opción ' + (optIndex + 1)" class="flex-1 px-3 py-1 rounded border border-zinc-300 text-sm">
                          </div>
                        }
                     </div>
                   }
                 </div>
              </div>
            }
          </div>

          <div class="flex gap-4">
            <button (click)="showLessonModal.set(false)" class="flex-1 px-4 py-3 rounded-xl font-bold text-zinc-700 bg-zinc-100 hover:bg-zinc-200 transition-colors">Cancelar</button>
            <button (click)="saveLesson()" class="flex-1 px-4 py-3 rounded-xl font-bold text-white bg-purple-600 hover:bg-purple-700 transition-colors shadow-lg shadow-purple-600/20">Guardar Lección</button>
          </div>
        </div>
      </div>
    }
  `
})
export class AdminLessonsComponent {
  courseService = inject(CourseService);
  swal = inject(SweetAlertService);
  
  selectedCourseId = '';
  selectedCourse = signal<Course | null>(null);

  // Module state
  showModuleModal = signal(false);
  isEditingModule = signal(false);
  currentModule: Partial<CourseModule> = {};

  // Lesson state
  showLessonModal = signal(false);
  isEditingLesson = signal(false);
  targetModuleId = '';
  currentLesson: Partial<Lesson> = {};
  currentQuizData: Partial<QuizData> = { examType: 'manual', questions: [] };

  onDocumentUpload(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.currentLesson.documentUrl = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  addQuizQuestion() {
    if (!this.currentQuizData.questions) this.currentQuizData.questions = [];
    this.currentQuizData.questions.push({
      id: 'q_' + Date.now() + Math.random(),
      question: '',
      options: ['', '', '', ''],
      correctOptionIndex: 0
    });
  }

  removeQuizQuestion(index: number) {
    if (this.currentQuizData.questions) {
      this.currentQuizData.questions.splice(index, 1);
    }
  }

  onCourseSelect() {
    const course = this.courseService.getCourseById(this.selectedCourseId);
    this.selectedCourse.set(course || null);
  }

  // --- Módulos ---
  openModuleModal(module?: CourseModule) {
    if (module) {
      this.isEditingModule.set(true);
      this.currentModule = { ...module };
    } else {
      this.isEditingModule.set(false);
      this.currentModule = { title: '' };
    }
    this.showModuleModal.set(true);
  }

  async saveModule() {
    const course = this.selectedCourse();
    if (!course || !this.currentModule.title) return;
    
    // clone course deeply to avoid direct mutation
    const updatedCourse = JSON.parse(JSON.stringify(course));

    if (!updatedCourse.modules) {
      updatedCourse.modules = [];
    }

    if (this.isEditingModule() && this.currentModule.id) {
       const idx = updatedCourse.modules.findIndex((m: any) => m.id === this.currentModule.id);
       if (idx !== -1) updatedCourse.modules[idx].title = this.currentModule.title;
    } else {
       updatedCourse.modules.push({
         id: 'm_' + Date.now(),
         title: this.currentModule.title,
         lessons: []
       });
    }

    await this.courseService.updateCourse(course.id, updatedCourse);
    this.selectedCourse.set(updatedCourse);
    this.showModuleModal.set(false);
    this.swal.toast('Módulo guardado');
  }

  async deleteModule(module: CourseModule) {
    const confirm = await this.swal.confirm('¿Eliminar módulo?', `¿Estás seguro de que deseas eliminar el módulo "${module.title}" y todas sus lecciones?`);
    if (!confirm) return;
    
    const course = this.selectedCourse();
    if (!course) return;

    const updatedCourse = JSON.parse(JSON.stringify(course));
    updatedCourse.modules = updatedCourse.modules.filter((m: any) => m.id !== module.id);
    
    await this.courseService.updateCourse(course.id, updatedCourse);
    this.selectedCourse.set(updatedCourse);
    this.swal.toast('Módulo eliminado');
  }

  // --- Lecciones ---
  openLessonModal(moduleId: string, lesson?: Lesson) {
    this.targetModuleId = moduleId;
    if (lesson) {
      this.isEditingLesson.set(true);
      this.currentLesson = { ...lesson };
      const course = this.selectedCourse();
      if (course) {
        const mod = course.modules.find(m => m.id === moduleId);
        this.currentQuizData = mod?.quizData?.[lesson.id] 
             ? JSON.parse(JSON.stringify(mod.quizData[lesson.id])) 
             : { examType: 'manual', questions: [] };
      }
    } else {
      this.isEditingLesson.set(false);
      this.currentLesson = { title: '', type: 'video', duration: '' };
      this.currentQuizData = { examType: 'manual', questions: [] };
    }
    this.showLessonModal.set(true);
  }

  async saveLesson() {
    const course = this.selectedCourse();
    if (!course || !this.currentLesson.title || !this.targetModuleId) return;

    if (this.currentLesson.type === 'quiz') {
      if (!this.currentQuizData.questions || this.currentQuizData.questions.length === 0) {
        this.swal.error('Error', 'Debes agregar al menos una pregunta al examen.');
        return;
      }
      
      let isValid = true;
      for (const q of this.currentQuizData.questions) {
        if (!q.question.trim()) {
          this.swal.error('Error', 'Todas las preguntas deben tener un texto.');
          isValid = false;
          break;
        }
        if (q.correctOptionIndex === undefined || q.correctOptionIndex === null || q.correctOptionIndex < 0 || !q.options[q.correctOptionIndex].trim()) {
          this.swal.error('Error', 'Cada pregunta debe tener una respuesta correcta válida.');
          isValid = false;
          break;
        }
      }
      if (!isValid) return;
    }

    const updatedCourse = JSON.parse(JSON.stringify(course));
    const modIdx = updatedCourse.modules.findIndex((m: any) => m.id === this.targetModuleId);
    if (modIdx === -1) return;

    const mod = updatedCourse.modules[modIdx];
    let finalLessonId = this.currentLesson.id;

    if (this.isEditingLesson() && finalLessonId) {
      const lessIdx = mod.lessons.findIndex((l: any) => l.id === finalLessonId);
      if (lessIdx !== -1) mod.lessons[lessIdx] = { ...this.currentLesson };
    } else {
      finalLessonId = 'l_' + Date.now();
      this.currentLesson.id = finalLessonId;
      mod.lessons.push({
        ...this.currentLesson
      });
    }

    if (this.currentLesson.type === 'quiz') {
      if (!mod.quizData) mod.quizData = {};
      mod.quizData[finalLessonId!] = { ...this.currentQuizData };
    }

    await this.courseService.updateCourse(course.id, updatedCourse);
    this.selectedCourse.set(updatedCourse);
    this.showLessonModal.set(false);
    this.swal.toast('Lección guardada');
  }

  async deleteLesson(module: CourseModule, lessonId: string) {
    const confirm = await this.swal.confirm('¿Eliminar lección?', '¿Estás seguro de que deseas eliminar esta lección?');
    if (!confirm) return;

    const course = this.selectedCourse();
    if (!course) return;

    const updatedCourse = JSON.parse(JSON.stringify(course));
    const modIdx = updatedCourse.modules.findIndex((m: any) => m.id === module.id);
    if (modIdx === -1) return;

    updatedCourse.modules[modIdx].lessons = updatedCourse.modules[modIdx].lessons.filter((l: any) => l.id !== lessonId);

    await this.courseService.updateCourse(course.id, updatedCourse);
    this.selectedCourse.set(updatedCourse);
    this.swal.toast('Lección eliminada');
  }

  moveLessonUp(module: CourseModule, index: number) {
     if (index <= 0) return;
     const course = this.selectedCourse();
     if (!course) return;

     const updatedCourse = JSON.parse(JSON.stringify(course));
     const modIdx = updatedCourse.modules.findIndex((m: any) => m.id === module.id);
     if (modIdx === -1) return;

     const lessons = updatedCourse.modules[modIdx].lessons;
     [lessons[index - 1], lessons[index]] = [lessons[index], lessons[index - 1]];

     this.courseService.updateCourse(course.id, updatedCourse);
     this.selectedCourse.set(updatedCourse);
  }

  moveLessonDown(module: CourseModule, index: number) {
     const course = this.selectedCourse();
     if (!course) return;
     
     const updatedCourse = JSON.parse(JSON.stringify(course));
     const modIdx = updatedCourse.modules.findIndex((m: any) => m.id === module.id);
     if (modIdx === -1) return;

     const lessons = updatedCourse.modules[modIdx].lessons;
     if (index >= lessons.length - 1) return;

     [lessons[index], lessons[index + 1]] = [lessons[index + 1], lessons[index]];

     this.courseService.updateCourse(course.id, updatedCourse);
     this.selectedCourse.set(updatedCourse);
  }

  getIconForType(type?: 'video'|'reading'|'quiz'|'document'): string {
    switch (type) {
      case 'video': return 'play_circle';
      case 'reading': return 'article';
      case 'document': return 'description';
      case 'quiz': return 'quiz';
      default: return 'menu_book';
    }
  }

  getTypeName(type?: 'video'|'reading'|'quiz'|'document'): string {
    switch (type) {
      case 'video': return 'Video';
      case 'reading': return 'Lectura';
      case 'document': return 'Documento';
      case 'quiz': return 'Examen';
      default: return 'Lección';
    }
  }
}
