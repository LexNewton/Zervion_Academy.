import { Component, inject, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CourseService } from '../services/course.service';
import { AuthService } from '../services/auth.service';
import { AppSettingsService } from '../services/app-settings.service';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, MatIconModule, CommonModule],
  template: `
    <!-- Hero Section -->
    <section class="relative bg-zinc-900 text-white overflow-hidden min-h-[600px] flex items-center">
      <div class="absolute inset-0 z-0">
        <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1920&q=80" alt="Estudiantes" class="w-full h-full object-cover opacity-30 mix-blend-overlay" referrerpolicy="no-referrer">
        <div class="absolute inset-0 bg-gradient-to-r from-zinc-900 via-zinc-900/90 to-transparent"></div>
      </div>
      
      <div class="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-24 mb-10 w-full animate-in slide-in-from-bottom-8 duration-1000">
        <div class="max-w-2xl">
          <div class="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-blue-500/10 text-blue-400 text-sm font-bold tracking-wide mb-8 border border-blue-500/20 backdrop-blur-sm shadow-lg shadow-blue-500/10">
            <mat-icon class="text-[16px] w-[16px] h-[16px]">stars</mat-icon>
            Politécnico Virgen de la Altagracia
          </div>
          <h1 class="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-[1.1] text-transparent bg-clip-text bg-gradient-to-r from-white to-zinc-400">
            Aprende sin límites. <br/>
            <span class="text-blue-400">Transforma tu futuro.</span>
          </h1>
          <p class="text-xl md:text-2xl text-zinc-400 mb-10 leading-relaxed font-light">
            Desarrolla habilidades técnicas y profesionales desde cualquier lugar con nuestros programas especializados y certificados.
          </p>
          <div class="flex flex-col sm:flex-row gap-4">
            <a routerLink="/courses" class="bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-lg shadow-blue-600/30 hover:shadow-blue-600/50 flex items-center justify-center gap-3">
              Explorar Cursos
              <mat-icon>arrow_forward</mat-icon>
            </a>
            @if (!authService.currentUser()) {
              <a routerLink="/register" class="bg-white text-zinc-900 hover:bg-zinc-100 px-8 py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-3 shadow-lg">
                Regístrate gratis
                <mat-icon>person_add</mat-icon>
              </a>
            } @else {
               <a routerLink="/profile" class="bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/10 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-3">
                Ir a mis cursos
                <mat-icon>play_circle</mat-icon>
              </a>
            }
          </div>
        </div>
      </div>
      
      <!-- Bottom gradient fade -->
      <div class="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-zinc-50 to-transparent z-10"></div>
    </section>

    <!-- System Metrics Section -->
    <section class="py-16 bg-zinc-50 relative z-20 -mt-16">
      <div class="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in slide-in-from-bottom-8 duration-700 delay-200">
          
          <div class="bg-white p-8 rounded-3xl shadow-xl shadow-zinc-200/50 border border-zinc-100 flex items-center gap-6 group hover:-translate-y-1 transition-transform">
            <div class="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 shrink-0 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-inner">
              <mat-icon class="text-3xl">groups</mat-icon>
            </div>
            <div>
              <h3 class="text-3xl font-extrabold text-zinc-900 mb-1 tracking-tight">{{ totalStudents() | number }}</h3>
              <p class="text-zinc-500 font-bold text-sm">Estudiantes activos</p>
            </div>
          </div>

          <div class="bg-white p-8 rounded-3xl shadow-xl shadow-zinc-200/50 border border-zinc-100 flex items-center gap-6 group hover:-translate-y-1 transition-transform">
            <div class="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-600 shrink-0 group-hover:scale-110 group-hover:bg-purple-600 group-hover:text-white transition-all shadow-inner">
              <mat-icon class="text-3xl">library_books</mat-icon>
            </div>
            <div>
              <h3 class="text-3xl font-extrabold text-zinc-900 mb-1 tracking-tight">{{ totalCourses() }}</h3>
              <p class="text-zinc-500 font-bold text-sm">Cursos de calidad</p>
            </div>
          </div>

          <div class="bg-white p-8 rounded-3xl shadow-xl shadow-zinc-200/50 border border-zinc-100 flex items-center gap-6 group hover:-translate-y-1 transition-transform">
            <div class="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 shrink-0 group-hover:scale-110 group-hover:bg-amber-500 group-hover:text-white transition-all shadow-inner">
              <mat-icon class="text-3xl">play_lesson</mat-icon>
            </div>
            <div>
              <h3 class="text-3xl font-extrabold text-zinc-900 mb-1 tracking-tight">{{ totalLessons() }}+</h3>
              <p class="text-zinc-500 font-bold text-sm">Lecciones disponibles</p>
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- Featured Courses -->
    <section class="py-24 bg-zinc-50">
      <div class="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div class="max-w-2xl">
            <h2 class="text-4xl font-extrabold text-zinc-900 mb-4 tracking-tight">Capacítate en los mejores cursos</h2>
            <p class="text-xl text-zinc-500 leading-relaxed">Seleccionamos los programas técnicos más demandados por el mercado laboral para impulsar tu carrera.</p>
          </div>
          <a routerLink="/courses" class="hidden md:flex items-center gap-2 bg-white border border-zinc-200 text-zinc-900 px-6 py-3 rounded-xl font-bold hover:bg-zinc-100 transition-colors shadow-sm whitespace-nowrap">
            Ver catálogo completo <mat-icon>arrow_forward</mat-icon>
          </a>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          @for (course of featuredCourses; track course.id) {
            <a [routerLink]="['/courses', course.id]" class="group bg-white rounded-3xl overflow-hidden border border-zinc-200 shadow-sm hover:shadow-2xl hover:-translate-y-2 hover:border-blue-200 transition-all duration-300 flex flex-col">
              <div class="relative h-56 overflow-hidden">
                <img [src]="course.imageUrl" [alt]="course.title" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" (error)="handleImageError($event)" referrerpolicy="no-referrer">
                <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity"></div>
                <div class="absolute bottom-5 left-5 right-5 text-white">
                  <span class="inline-block px-3 py-1 bg-blue-600/90 backdrop-blur-sm rounded-full text-xs font-bold mb-3 tracking-wide shadow-sm">{{ course.level }}</span>
                </div>
              </div>
              <div class="p-6 flex flex-col flex-grow">
                <h3 class="text-xl font-extrabold text-zinc-900 mb-3 group-hover:text-blue-600 transition-colors leading-tight">{{ course.title }}</h3>
                <p class="text-sm text-zinc-600 mb-6 line-clamp-2 flex-grow leading-relaxed">{{ course.shortDescription }}</p>
                <div class="flex items-center justify-between pt-5 border-t border-zinc-100">
                  <div class="flex items-center gap-2 text-zinc-500 font-bold bg-zinc-50 px-3 py-1.5 rounded-lg group-hover:bg-blue-50 group-hover:text-blue-700 transition-colors">
                    <mat-icon class="text-[18px] w-[18px] h-[18px]">schedule</mat-icon>
                    <span class="text-sm">{{ course.duration }}</span>
                  </div>
                  <span class="text-blue-600 font-extrabold text-sm flex items-center gap-1 group-hover:gap-2 transition-all">Detalles <mat-icon class="text-[16px] w-[16px] h-[16px]">chevron_right</mat-icon></span>
                </div>
              </div>
            </a>
          }
        </div>
        
        <div class="mt-8 text-center md:hidden">
          <a routerLink="/courses" class="inline-flex items-center gap-2 bg-white border border-zinc-200 text-zinc-900 px-8 py-4 rounded-xl font-bold w-full justify-center shadow-sm">
            Ver catálogo completo <mat-icon>arrow_forward</mat-icon>
          </a>
        </div>
      </div>
    </section>

    <!-- About Us Section -->
    <section class="py-32 bg-white">
      <div class="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col lg:flex-row gap-16 items-center">
          <div class="flex-1 w-full relative">
            <div class="absolute -top-10 -left-10 w-40 h-40 bg-purple-100 rounded-full blur-3xl opacity-50 z-0"></div>
            <div class="absolute -bottom-10 -right-10 w-60 h-60 bg-blue-100 rounded-full blur-3xl opacity-50 z-0"></div>
            <div class="aspect-[4/3] w-full rounded-[40px] overflow-hidden shadow-2xl relative z-10 border border-zinc-100">
              <img [src]="settings.aboutUsImageUrl() || 'https://images.unsplash.com/photo-1571260899304-425070110588?w=1200&q=80'" alt="Sobre Nosotros" class="w-full h-full object-cover" (error)="handleImageError($event)">
            </div>
          </div>
          <div class="flex-1 space-y-8 lg:pl-10">
            <div class="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-purple-50 text-purple-700 font-bold text-sm tracking-wide border border-purple-100">
              Nuestra Misión
            </div>
            <h2 class="text-4xl md:text-5xl font-extrabold text-zinc-900 leading-tight tracking-tight">Formando a los profesionales del mañana</h2>
            <p class="text-xl text-zinc-600 leading-relaxed">{{ settings.aboutUsText() }}</p>
            <div class="pt-6">
               <a routerLink="/about" class="inline-flex items-center gap-3 bg-zinc-900 hover:bg-zinc-800 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-xl shadow-zinc-900/20 active:scale-95">
                Conócenos mejor
                <mat-icon>arrow_forward</mat-icon>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  `
})
export class HomeComponent {
  courseService = inject(CourseService);
  authService = inject(AuthService);
  settings = inject(AppSettingsService);
  
  featuredCourses = this.courseService.courses().slice(0, 4);

  totalCourses = computed(() => this.courseService.courses().length);
  totalLessons = computed(() => {
    let count = 0;
    this.courseService.courses().forEach(course => {
      course.modules?.forEach(module => {
        count += module.lessons?.length || 0;
      });
    });
    return count;
  });
  
  // Since we don't have a backend to fetch all students yet, we'll return a simulated number
  // combining the mock students and registered user base.
  // When a backend is connected, this should fetch the actual count from the users table.
  totalStudents = computed(() => {
    return 1500 + this.authService.allUsers().length; // Simulated value + real accounts
  });

  handleImageError(event: Event) {
    const img = event.target as HTMLImageElement;
    img.src = 'https://placehold.co/800x600/f4f4f5/909090.png?text=Imagen+Pronto';
  }
}
