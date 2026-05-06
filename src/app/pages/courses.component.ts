import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { CourseService } from '../services/course.service';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [RouterLink, MatIconModule, FormsModule],
  template: `
    <div class="bg-zinc-50 min-h-screen py-12">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div class="mb-12 text-center max-w-3xl mx-auto">
          <h1 class="text-4xl font-extrabold text-zinc-900 mb-4 tracking-tight">Catálogo de Cursos Técnicos</h1>
          <p class="text-lg text-zinc-600 mb-8">
            Explora nuestra oferta educativa diseñada para brindarte habilidades prácticas y prepararte para el mundo laboral.
          </p>

          <!-- Search Bar Locally -->
          <div class="relative max-w-xl mx-auto">
            <input type="text" [(ngModel)]="localSearchQuery" (input)="updateSearch()" placeholder="Buscar cursos por nombre, descripción..." class="w-full bg-white border border-zinc-200 text-zinc-900 rounded-2xl pl-12 pr-4 py-4 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 shadow-sm transition-all text-lg">
            <mat-icon class="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 text-[24px] w-[24px] h-[24px]">search</mat-icon>
          </div>
        </div>

        @if (filteredCourses().length === 0) {
          <div class="text-center py-20 bg-white rounded-3xl border border-zinc-200">
            <mat-icon class="text-6xl text-zinc-300 mb-4">search_off</mat-icon>
            <h2 class="text-2xl font-bold text-zinc-700">No encontramos resultados</h2>
            <p class="text-zinc-500 mt-2">Intenta buscar con otras palabras o revisar la ortografía.</p>
          </div>
        } @else {
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            @for (course of filteredCourses(); track course.id) {
              <div class="group bg-white rounded-3xl overflow-hidden border border-zinc-200 shadow-sm hover:shadow-2xl hover:border-blue-200 transition-all duration-300 flex flex-col">
                <div class="relative h-56 overflow-hidden">
                  <img [src]="course.imageUrl" [alt]="course.title" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" (error)="handleImageError($event)" referrerpolicy="no-referrer">
                  <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
                  <div class="absolute bottom-5 left-5 right-5 text-white transform transition-transform duration-300">
                    <span class="inline-block px-3 py-1 bg-blue-600/90 backdrop-blur-sm rounded-full text-xs font-bold mb-3 tracking-wide">{{ course.level }}</span>
                    <h3 class="text-2xl font-bold leading-tight drop-shadow-md">{{ course.title }}</h3>
                  </div>
                </div>
                
                <div class="p-6 flex flex-col flex-grow">
                  <p class="text-zinc-600 mb-6 flex-grow leading-relaxed">{{ course.shortDescription }}</p>
                  
                  <div class="flex items-center gap-4 text-sm text-zinc-500 mb-6">
                    <div class="flex items-center gap-1.5 bg-zinc-50 border border-zinc-100 px-3 py-1.5 rounded-lg group-hover:bg-blue-50 group-hover:text-blue-700 transition-colors">
                      <mat-icon class="text-[18px] w-[18px] h-[18px]">schedule</mat-icon>
                      <span class="font-medium">{{ course.duration }}</span>
                    </div>
                    <div class="flex items-center gap-1.5 bg-zinc-50 border border-zinc-100 px-3 py-1.5 rounded-lg group-hover:bg-blue-50 group-hover:text-blue-700 transition-colors">
                      <mat-icon class="text-[18px] w-[18px] h-[18px]">menu_book</mat-icon>
                      <span class="font-medium">{{ course.modules.length }} Módulos</span>
                    </div>
                  </div>

                  <a [routerLink]="['/courses', course.id]" class="w-full block text-center bg-zinc-900 hover:bg-blue-600 text-white px-4 py-3.5 rounded-xl font-bold transition-all shadow-md hover:shadow-lg shadow-zinc-900/20 active:scale-95">
                    Ver Detalles del Curso
                  </a>
                </div>
              </div>
            }
          </div>
        }

      </div>
    </div>
  `
})
export class CoursesComponent implements OnInit {
  courseService = inject(CourseService);
  route = inject(ActivatedRoute);
  
  allCourses = this.courseService.courses;
  localSearchQuery = '';
  searchQuerySignal = signal('');

  filteredCourses = computed(() => {
    const q = this.searchQuerySignal().toLowerCase();
    if (!q) return this.allCourses();

    return this.allCourses().filter(c => 
      c.title.toLowerCase().includes(q) || 
      c.shortDescription.toLowerCase().includes(q)
    );
  });

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['q']) {
        this.localSearchQuery = params['q'];
        this.searchQuerySignal.set(params['q']);
      }
    });
  }

  updateSearch() {
    this.searchQuerySignal.set(this.localSearchQuery);
  }

  handleImageError(event: Event) {
    const img = event.target as HTMLImageElement;
    img.src = 'https://placehold.co/800x600/f4f4f5/909090.png?text=Curso';
  }
}
