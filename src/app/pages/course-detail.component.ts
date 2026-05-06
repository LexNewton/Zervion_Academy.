import { Component, inject, OnInit, signal, computed, effect, Renderer2, OnDestroy } from '@angular/core';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { Location, DOCUMENT } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CourseService } from '../services/course.service';
import { AuthService } from '../services/auth.service';
import { SweetAlertService } from '../services/sweet-alert.service';
import { Course, Lesson, QuizData } from '../models/types';
import { MatIconModule } from '@angular/material/icon';
import { CertificateComponent } from './certificate.component';

@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [RouterLink, MatIconModule, CertificateComponent],
  template: `
    @if (course()) {
      <div class="bg-white min-h-screen" [class.print:hidden]="showCertificate()">
        <!-- Header -->
        <div class="bg-black text-white py-16 md:py-24 relative overflow-hidden">
          <div class="absolute inset-0 opacity-20">
            <img [src]="course()?.imageUrl" alt="Background" class="w-full h-full object-cover blur-sm" (error)="handleImageError($event)" referrerpolicy="no-referrer">
          </div>
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div class="flex flex-col md:flex-row gap-8 items-center">
              <div class="w-full md:w-2/3">
                <!-- Botón para volver atrás dinámicamente -->
                <button (click)="goBack()" class="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-full mb-6 transition-all text-sm font-medium backdrop-blur-sm border border-white/10 cursor-pointer shadow-lg hover:shadow-xl">
                  <mat-icon class="text-[18px] w-[18px] h-[18px]">arrow_back</mat-icon> Volver atrás
                </button>
                
                <div class="flex gap-3 mb-4">
                  <span class="px-3 py-1 bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-full text-xs font-bold uppercase tracking-wider">
                    {{ course()?.level }}
                  </span>
                  <span class="px-3 py-1 bg-white/10 text-white border border-white/20 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                    <mat-icon class="text-[14px] w-[14px] h-[14px]">schedule</mat-icon> {{ course()?.duration }}
                  </span>
                </div>
                <h1 class="text-4xl md:text-5xl font-extrabold mb-4">{{ course()?.title }}</h1>
                <p class="text-xl text-gray-300 leading-relaxed">{{ course()?.shortDescription }}</p>
              </div>
              
              <div class="w-full md:w-1/3">
                <div class="bg-white rounded-2xl p-6 shadow-2xl text-zinc-900">
                  <img [src]="course()?.imageUrl" [alt]="course()?.title" class="w-full h-48 object-cover rounded-xl mb-6" (error)="handleImageError($event)" referrerpolicy="no-referrer">
                  
                  @if (!isEnrolled()) {
                    <button (click)="enroll()" class="w-full bg-blue-600 hover:bg-blue-500 text-white px-4 py-4 rounded-xl font-bold text-lg transition-colors shadow-lg mb-3 flex items-center justify-center gap-2">
                      <mat-icon>school</mat-icon> Inscribirme Ahora
                    </button>
                    <p class="text-xs text-center text-zinc-500">Inscripción gratuita para estudiantes de Zervion Learning.</p>
                  } @else {
                    <button disabled class="w-full bg-zinc-200 text-zinc-500 px-4 py-4 rounded-xl font-bold text-lg cursor-not-allowed mb-4 flex items-center justify-center gap-2">
                      <mat-icon>school</mat-icon> Ya estás inscrito
                    </button>
                    <!-- Header Progress Bar -->
                    <div class="px-2">
                      <div class="flex justify-between text-sm mb-1">
                        <span class="text-zinc-600 font-bold">Progreso</span>
                        <span class="font-bold text-purple-600">{{ getEvaluationState()?.enrollment?.progress || 0 }}%</span>
                      </div>
                      <div class="w-full bg-zinc-100 rounded-full h-2">
                        <div class="bg-purple-600 h-2 rounded-full transition-all duration-500" [style.width.%]="getEvaluationState()?.enrollment?.progress || 0"></div>
                      </div>
                    </div>
                  }
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Content -->
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-12">
            
            <div class="md:col-span-2">
              @if (!isEnrolled()) {
                <!-- Tabs Header -->
                <div class="flex gap-8 border-b border-zinc-200 mb-8">
                  <button 
                    (click)="activeTab.set('overview')"
                    [class.border-purple-600]="activeTab() === 'overview'"
                    [class.text-purple-600]="activeTab() === 'overview'"
                    [class.border-transparent]="activeTab() !== 'overview'"
                    [class.text-zinc-500]="activeTab() !== 'overview'"
                    class="pb-4 font-bold text-lg border-b-2 hover:text-purple-600 transition-colors">
                    Descripción general
                  </button>
                  <button 
                    (click)="activeTab.set('curriculum')"
                    [class.border-purple-600]="activeTab() === 'curriculum'"
                    [class.text-purple-600]="activeTab() === 'curriculum'"
                    [class.border-transparent]="activeTab() !== 'curriculum'"
                    [class.text-zinc-500]="activeTab() !== 'curriculum'"
                    class="pb-4 font-bold text-lg border-b-2 hover:text-purple-600 transition-colors">
                    Plan de estudios
                  </button>
                </div>
              }

              <!-- Tab Content: Overview -->
              @if (activeTab() === 'overview' || isEnrolled()) {
                <div class="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 mb-12">
                  <section class="bg-white rounded-3xl p-8 border border-zinc-200 shadow-sm">
                    <h2 class="text-2xl font-bold text-zinc-900 mb-4">Acerca de este curso (Descripción)</h2>
                    <p class="text-zinc-600 leading-relaxed text-lg">{{ course()?.fullDescription }}</p>
                  </section>

                  @if (course()?.learningObjectives?.length) {
                    <section class="bg-white rounded-3xl p-8 border border-zinc-200 shadow-sm">
                      <h2 class="text-2xl font-bold text-zinc-900 mb-6">Esto es lo que aprenderá</h2>
                      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        @for (objective of course()?.learningObjectives; track $index) {
                          <div class="flex items-start gap-3">
                            <mat-icon class="text-green-500 shrink-0 bg-green-50 rounded-full p-1 w-8 h-8 flex items-center justify-center text-[18px]">check</mat-icon>
                            <span class="text-zinc-700 leading-relaxed">{{ objective }}</span>
                          </div>
                        }
                      </div>
                    </section>
                  }
                </div>
              }

              <!-- Tab Content: Curriculum -->
              @if (activeTab() === 'curriculum' || isEnrolled()) {
                <div class="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 bg-white rounded-3xl p-8 border border-zinc-200 shadow-sm">
                  
                  <h2 class="text-2xl font-bold text-zinc-900 mb-6">Plan de Estudios</h2>
                  


                  <div class="space-y-4">
                    @for (module of course()?.modules; track module.id; let i = $index) {
                      <div class="bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-sm transition-all">
                        <!-- Module Header -->
                        <button 
                          (click)="toggleModule(module.id, i)"
                          class="w-full flex items-center justify-between p-5 transition-colors text-left"
                          [class.opacity-50]="isModuleLocked(i)"
                          [class.cursor-not-allowed]="isModuleLocked(i)"
                          [class.hover:bg-zinc-50]="!isModuleLocked(i)">
                          <div class="flex items-center gap-4">
                            <div class="w-10 h-10 rounded-full flex items-center justify-center font-bold shrink-0"
                                 [class.bg-purple-100]="!isModuleLocked(i)" [class.text-purple-700]="!isModuleLocked(i)"
                                 [class.bg-zinc-200]="isModuleLocked(i)" [class.text-zinc-500]="isModuleLocked(i)">
                              {{ i + 1 }}
                            </div>
                            <div>
                              <h3 class="font-bold text-zinc-900 text-lg flex items-center gap-2">
                                {{ module.title }}
                                @if (isModuleLocked(i)) {
                                  <mat-icon class="text-zinc-400 text-[18px] w-[18px] h-[18px]">lock</mat-icon>
                                }
                              </h3>
                              <p class="text-zinc-500 text-sm">{{ module.lessons.length }} lecciones</p>
                            </div>
                          </div>
                          @if (!isModuleLocked(i)) {
                            <mat-icon class="text-zinc-400 transition-transform duration-300" 
                                      [class.rotate-180]="expandedModules().has(module.id)">
                              expand_more
                            </mat-icon>
                          }
                        </button>

                        <!-- Module Lessons -->
                        @if (expandedModules().has(module.id) && !isModuleLocked(i)) {
                          <div class="border-t border-zinc-100 bg-zinc-50/50">
                            @for (lesson of module.lessons; track lesson.id) {
                              <div 
                                (click)="playLesson(lesson, i)"
                                (keydown.enter)="playLesson(lesson, i)"
                                tabindex="0"
                                class="flex items-center justify-between p-4 pl-16 border-b border-zinc-100 last:border-0 hover:bg-zinc-100 transition-colors cursor-pointer group">
                                <div class="flex items-center gap-4">
                                  <!-- Completion Status Icon -->
                                  <div 
                                    class="w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors"
                                    [class.border-green-500]="isLessonCompleted(lesson.id)"
                                    [class.bg-green-500]="isLessonCompleted(lesson.id)"
                                    [class.border-zinc-300]="!isLessonCompleted(lesson.id)">
                                    @if (isLessonCompleted(lesson.id)) {
                                      <mat-icon class="text-white text-[16px] w-[16px] h-[16px]">check</mat-icon>
                                    }
                                  </div>
                                  
                                  <!-- Lesson Info -->
                                  <div>
                                    <p class="font-medium text-zinc-900 group-hover:text-purple-700 transition-colors">
                                      {{ lesson.title }}
                                    </p>
                                    <div class="flex items-center gap-2 text-xs text-zinc-500 mt-1">
                                      @if (lesson.type === 'video') {
                                        <mat-icon class="text-[14px] w-[14px] h-[14px]">play_circle</mat-icon> Videotutorial
                                      } @else if (lesson.type === 'reading') {
                                        <mat-icon class="text-[14px] w-[14px] h-[14px]">article</mat-icon> Lectura
                                      } @else if (lesson.type === 'document') {
                                        <mat-icon class="text-[14px] w-[14px] h-[14px]">description</mat-icon> Documento
                                      } @else {
                                        <mat-icon class="text-[14px] w-[14px] h-[14px]">quiz</mat-icon> Cuestionario
                                      }
                                      <span>•</span>
                                      <span>{{ lesson.duration }}</span>
                                    </div>
                                  </div>
                                </div>
                                
                                @if (lesson.type === 'video' && isEnrolled()) {
                                  <mat-icon class="text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity">play_arrow</mat-icon>
                                } @else if (!isEnrolled()) {
                                  <mat-icon class="text-zinc-300">lock</mat-icon>
                                }
                              </div>
                            }
                          </div>
                        }
                      </div>
                    }
                  </div>
                </div>
              }
            </div>

            <div class="md:col-span-1">
              <div class="sticky top-24 space-y-8">
                @if (isEnrolled()) {
                  <div class="bg-white rounded-3xl p-6 border border-zinc-200 shadow-sm">
                    <h3 class="text-lg font-bold text-zinc-900 mb-4 flex items-center gap-2">
                      <mat-icon class="text-purple-600">analytics</mat-icon> Evaluación Académica
                    </h3>
                    
                    @if (getEvaluationState(); as eval) {
                      <div class="space-y-6">
                      <!-- Promedio Final -->
                      <div class="text-center p-4 rounded-xl" 
                           [class.bg-green-50]="eval.isApproved" 
                           [class.bg-red-50]="!eval.isApproved && eval.examsTaken === eval.totalQuizzes"
                           [class.bg-zinc-50]="eval.examsTaken < eval.totalQuizzes">
                        <p class="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-1">Promedio Final</p>
                        <div class="text-4xl font-black mb-1"
                             [class.text-green-600]="eval.isApproved"
                             [class.text-red-600]="!eval.isApproved && eval.examsTaken === eval.totalQuizzes"
                             [class.text-zinc-900]="eval.examsTaken < eval.totalQuizzes">
                          {{ eval.finalAverage }}/100
                        </div>
                        <p class="font-bold text-sm"
                           [class.text-green-600]="eval.isApproved"
                           [class.text-red-600]="!eval.isApproved && eval.examsTaken === eval.totalQuizzes"
                           [class.text-zinc-500]="eval.examsTaken < eval.totalQuizzes">
                          @if (eval.examsTaken < eval.totalQuizzes) {
                            En curso
                          } @else if (eval.isApproved) {
                            ¡Aprobado!
                          } @else {
                            Reprobado
                          }
                        </p>
                      </div>

                      <!-- Progress Bar -->
                      <div class="space-y-2 py-2">
                        <div class="flex justify-between text-sm">
                          <span class="text-zinc-600 font-medium">Progreso del curso</span>
                          <span class="font-bold text-purple-600">{{ eval.completionScore }}%</span>
                        </div>
                        <div class="w-full bg-zinc-100 rounded-full h-2.5 overflow-hidden">
                          <div class="bg-purple-600 h-2.5 rounded-full transition-all duration-500" [style.width.%]="eval.completionScore"></div>
                        </div>
                        <p class="text-xs text-zinc-500 pt-1">
                          Completa el 100% y aprueba las evaluaciones para tu certificado.
                        </p>
                      </div>

                      <!-- Desglose -->
                      <div class="space-y-3 pt-3 border-t border-zinc-100">
                        <div class="flex justify-between text-sm">
                          <span class="text-zinc-600">Progreso de lecciones (30%)</span>
                          <span class="font-bold text-zinc-900">{{ eval.completionScore }}%</span>
                        </div>
                        <div class="flex justify-between text-sm">
                          <span class="text-zinc-600">Promedio exámenes (70%)</span>
                          <span class="font-bold text-zinc-900">{{ eval.examScore }}/100</span>
                        </div>
                      </div>

                      <!-- Lista de Exámenes -->
                      @if (eval.totalQuizzes > 0) {
                        <div class="border-t border-zinc-100 pt-4">
                          <h4 class="text-sm font-bold text-zinc-900 mb-3">Calificaciones de Exámenes</h4>
                          <ul class="space-y-2">
                            @for (exam of eval.examDetails; track exam.title) {
                              <li class="flex justify-between items-center text-sm">
                                <span class="text-zinc-600 truncate pr-2" [title]="exam.title">{{ exam.title }}</span>
                                @if (exam.grade !== null) {
                                  <span class="font-bold px-2 py-0.5 rounded text-xs"
                                        [class.bg-green-100]="exam.grade >= 70" [class.text-green-700]="exam.grade >= 70"
                                        [class.bg-red-100]="exam.grade < 70" [class.text-red-700]="exam.grade < 70">
                                    {{ exam.grade }}
                                  </span>
                                } @else {
                                  <span class="text-zinc-400 text-xs font-medium bg-zinc-100 px-2 py-0.5 rounded">Pdte.</span>
                                }
                              </li>
                            }
                          </ul>
                          @if (!eval.allExamsPassed && eval.examsTaken === eval.totalQuizzes) {
                            <p class="text-xs text-red-600 mt-3 bg-red-50 p-2 rounded border border-red-100">
                              * Debes obtener al menos 70 en todos los exámenes para aprobar.
                            </p>
                          }
                        </div>
                      }
                      
                      @if (eval.isApproved && eval.completionScore === 100) {
                        <div class="border-t border-zinc-100 pt-4">
                           <div class="bg-gradient-to-r from-amber-50 to-amber-100 rounded-xl p-4 border border-amber-200">
                             <div class="flex items-center gap-3 mb-3">
                               <div class="w-10 h-10 bg-amber-500 text-white rounded-full flex items-center justify-center shadow-inner">
                                 <mat-icon>workspace_premium</mat-icon>
                               </div>
                               <div>
                                 <h4 class="text-amber-900 font-bold leading-tight">¡Curso Completado!</h4>
                                 <p class="text-amber-700 text-xs">Felicidades por tu logro</p>
                               </div>
                             </div>
                             @if (!eval.enrollment.certificateTemplateId && !course()?.certificateTemplateId) {
                               <button (click)="showCertificateSelection.set(true)" class="w-full flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-bold py-2.5 px-4 rounded-lg transition-colors shadow-sm text-sm">
                                 <mat-icon class="text-[18px] w-[18px] h-[18px]">design_services</mat-icon> Elegir Diseño de Certificado
                               </button>
                             } @else {
                               <button (click)="showCertificate.set(true)" class="w-full flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-bold py-2.5 px-4 rounded-lg transition-colors shadow-sm text-sm mb-2">
                                 <mat-icon class="text-[18px] w-[18px] h-[18px]">visibility</mat-icon> Ver Mi Certificado
                               </button>
                             }
                           </div>
                        </div>
                      }
                    </div>
                  }
                </div>
              }

                <div class="bg-white rounded-3xl p-6 border border-zinc-200 shadow-sm">
                  <h3 class="text-lg font-bold text-zinc-900 mb-6 flex items-center gap-2">
                    <mat-icon class="text-purple-600">info</mat-icon> Detalles Técnicos
                  </h3>
                  
                  <ul class="space-y-4">
                    <li class="flex items-center gap-3 text-zinc-700">
                      <div class="w-10 h-10 rounded-lg bg-zinc-50 border border-zinc-100 flex items-center justify-center text-purple-600">
                        <mat-icon>schedule</mat-icon>
                      </div>
                      <div>
                        <p class="text-xs text-zinc-500 font-semibold uppercase">Duración</p>
                        <p class="font-medium">{{ course()?.duration }}</p>
                      </div>
                    </li>
                    <li class="flex items-center gap-3 text-zinc-700">
                      <div class="w-10 h-10 rounded-lg bg-zinc-50 border border-zinc-100 flex items-center justify-center text-purple-600">
                        <mat-icon>trending_up</mat-icon>
                      </div>
                      <div>
                        <p class="text-xs text-zinc-500 font-semibold uppercase">Nivel</p>
                        <p class="font-medium">{{ course()?.level }}</p>
                      </div>
                    </li>
                    <li class="flex items-center gap-3 text-zinc-700">
                      <div class="w-10 h-10 rounded-lg bg-zinc-50 border border-zinc-100 flex items-center justify-center text-purple-600">
                        <mat-icon>workspace_premium</mat-icon>
                      </div>
                      <div>
                        <p class="text-xs text-zinc-500 font-semibold uppercase">Certificación</p>
                        <p class="font-medium">Incluida al finalizar</p>
                      </div>
                    </li>
                    <li class="flex items-center gap-3 text-zinc-700">
                      <div class="w-10 h-10 rounded-lg bg-zinc-50 border border-zinc-100 flex items-center justify-center text-purple-600">
                        <mat-icon>devices</mat-icon>
                      </div>
                      <div>
                        <p class="text-xs text-zinc-500 font-semibold uppercase">Modalidad</p>
                        <p class="font-medium">100% Virtual</p>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      <!-- Content Overlay / Modal -->
      @if (selectedLesson()) {
        <div class="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <!-- Backdrop -->
          <div 
            class="absolute inset-0 bg-zinc-900/90 backdrop-blur-sm transition-opacity"
            tabindex="0"
            (keyup.enter)="closeModalIfAllowed()"
            (click)="closeModalIfAllowed()">
          </div>
          
          <!-- Modal Container -->
          <div class="relative w-full max-w-4xl max-h-[90vh] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            
            <!-- Header -->
            <div class="flex items-center justify-between p-4 border-b border-zinc-100 bg-zinc-50 shrink-0">
              <h3 class="font-bold text-lg text-zinc-900 flex items-center gap-2">
                @if (selectedLesson()?.type === 'video') {
                  <mat-icon class="text-blue-600">play_circle</mat-icon>
                } @else if (selectedLesson()?.type === 'reading') {
                  <mat-icon class="text-orange-600">article</mat-icon>
                } @else if (selectedLesson()?.type === 'document') {
                  <mat-icon class="text-blue-600">description</mat-icon>
                } @else {
                  <mat-icon class="text-purple-600">quiz</mat-icon>
                }
                {{ selectedLesson()?.title }}
              </h3>
              <div class="flex items-center gap-2">
                @if (selectedLesson()?.type !== 'quiz') {
                  <label class="flex items-center gap-2 mr-2 bg-white px-3 py-1.5 rounded-lg border border-zinc-200 cursor-pointer hover:bg-zinc-50 transition-colors">
                    <input type="checkbox" [checked]="isLessonCompleted(selectedLesson()!.id)" (change)="toggleManualCompletion(selectedLesson()!.id)" class="w-4 h-4 text-green-600 rounded border-zinc-300">
                    <span class="text-sm font-bold text-zinc-700">Completada</span>
                  </label>
                }
                <button (click)="closeLessonModal()" class="text-zinc-500 bg-zinc-100 hover:text-zinc-900 transition-colors w-10 h-10 flex items-center justify-center rounded-full hover:bg-zinc-200" title="Cerrar overlay">
                  <mat-icon>close</mat-icon>
                </button>
              </div>
            </div>
            
            <!-- Body -->
            <div class="flex-1 overflow-y-auto w-full">
              @for (lesson of [selectedLesson()]; track lesson?.id) {
                @if (lesson?.type === 'video') {
                  <div class="w-full aspect-video bg-black relative flex items-center justify-center">
                    @if (videoError()) {
                      <div class="text-white text-center p-6 bg-zinc-900/80 rounded-xl absolute inset-0 flex flex-col items-center justify-center z-10 backdrop-blur-sm">
                        <mat-icon class="text-red-500 text-5xl mb-3 w-12 h-12">error_outline</mat-icon>
                        <h3 class="text-xl font-bold mb-2">Error al cargar el video</h3>
                        <p class="text-zinc-400">Hubo un problema al reproducir este contenido.</p>
                        <button (click)="retryVideo()" class="mt-4 px-4 py-2 border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors">Reintentar</button>
                      </div>
                    }
                    @if (!videoError()) {
                      @if (isYouTubeVideo(lesson?.url)) {
                        <iframe class="w-full h-full border-0 absolute inset-0" 
                                [src]="safeSelectedVideoUrl()" 
                                allowfullscreen 
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                (load)="onVideoLoaded()"
                                (error)="onVideoError()">
                        </iframe>
                      } @else {
                        <video controls controlsList="nodownload" class="w-full h-full object-contain absolute inset-0" 
                               [src]="lesson?.url" 
                               (ended)="onVideoEnded()" 
                               (error)="onVideoError()"
                               preload="metadata">
                          Tu navegador no soporta el elemento de video.
                        </video>
                      }
                    }
                  </div>
                } @else if (lesson?.type === 'reading' || lesson?.type === 'document') {
                  @if (safeDocumentUrl()) {
                    <div class="w-full h-[60vh] md:h-[70vh] bg-zinc-100 relative">
                      <iframe [src]="safeDocumentUrl()" class="w-full h-full border-0 absolute inset-0" allowfullscreen></iframe>
                    </div>
                    <div class="px-6 py-4 border-t border-zinc-100 flex justify-between items-center bg-white shrink-0">
                       <p class="text-sm text-zinc-500 font-medium tracking-tight">Tu progreso ha sido guardado.</p>
                       @if (hasNextLesson()) {
                         <button (click)="goToNextLesson()" class="bg-zinc-900 text-white px-6 py-2 rounded-xl font-bold hover:bg-zinc-800 transition-colors shadow-sm flex items-center gap-2">
                           Siguiente <mat-icon class="text-[18px] w-[18px] h-[18px]">arrow_forward</mat-icon>
                         </button>
                       } @else {
                         <button (click)="closeLessonModal()" class="bg-zinc-900 text-white px-6 py-2 rounded-xl font-bold hover:bg-zinc-800 transition-colors shadow-sm flex items-center gap-2">
                           Finalizar <mat-icon class="text-[18px] w-[18px] h-[18px]">check</mat-icon>
                         </button>
                       }
                    </div>
                  } @else {
                    <div class="p-8 md:p-12 prose prose-zinc max-w-none text-center py-20 flex flex-col items-center justify-center h-full">
                      <div class="w-24 h-24 bg-orange-50 text-orange-600 rounded-full flex items-center justify-center mb-6 border border-orange-100 shadow-sm">
                        <mat-icon class="text-5xl w-12 h-12">{{ lesson?.type === 'document' ? 'description' : 'menu_book' }}</mat-icon>
                      </div>
                      <h2 class="text-2xl font-bold mb-3 text-zinc-900">{{ lesson?.type === 'document' ? 'Documento Adjunto' : 'Material de Lectura' }}</h2>
                      <p class="text-zinc-500 mb-8 max-w-md">
                        @if (lesson?.documentUrl && !isDocumentPreviewable()) {
                          <span class="block mb-4 text-orange-600 font-medium">Vista previa no disponible para este tipo de archivo.</span>
                        }
                        El material de "<b>{{ lesson?.title }}</b>" ha sido marcado como completado en tu progreso de clase.
                      </p>
                      
                      @if (lesson?.type === 'document' && lesson?.documentUrl) {
                        <a [href]="lesson?.documentUrl" download="documento" class="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-sm flex items-center gap-2 mb-8" target="_blank">
                          <mat-icon>download</mat-icon> Descargar Archivo
                        </a>
                      }
                      @if (hasNextLesson()) {
                        <button (click)="goToNextLesson()" class="bg-zinc-900 text-white px-8 py-3.5 rounded-xl font-bold hover:bg-zinc-800 transition-colors shadow-lg flex items-center gap-2">
                          Siguiente Lección <mat-icon>arrow_forward</mat-icon>
                        </button>
                      } @else {
                        <button (click)="closeLessonModal()" class="bg-zinc-900 text-white px-8 py-3.5 rounded-xl font-bold hover:bg-zinc-800 transition-colors shadow-lg flex items-center gap-2">
                          Volver al Curso <mat-icon>close</mat-icon>
                        </button>
                      }
                    </div>
                  }
                } @else if (lesson?.type === 'quiz') {
                 <!-- Quiz interface -->
                 <div class="p-6 md:p-10">
                   @if (getQuizGrade(selectedLesson()!.id) !== undefined) {
                      <!-- Results -->
                      <div class="text-center py-12 flex flex-col items-center justify-center">
                        <div class="w-20 h-20 rounded-full flex items-center justify-center mb-6"
                             [class.bg-green-50]="getQuizGrade(selectedLesson()!.id)! >= 70"
                             [class.bg-red-50]="getQuizGrade(selectedLesson()!.id)! < 70"
                             [class.border]="true"
                             [class.border-green-200]="getQuizGrade(selectedLesson()!.id)! >= 70"
                             [class.border-red-200]="getQuizGrade(selectedLesson()!.id)! < 70">
                          <mat-icon class="text-4xl w-10 h-10"
                                    [class.text-green-600]="getQuizGrade(selectedLesson()!.id)! >= 70" 
                                    [class.text-red-600]="getQuizGrade(selectedLesson()!.id)! < 70">
                            {{ getQuizGrade(selectedLesson()!.id)! >= 70 ? 'check_circle' : 'cancel' }}
                          </mat-icon>
                        </div>
                        <h4 class="text-3xl font-extrabold text-zinc-900 mb-2">Examen completado</h4>
                        <div class="text-7xl font-black tracking-tighter" [class.text-green-600]="getQuizGrade(selectedLesson()!.id)! >= 70" [class.text-red-600]="getQuizGrade(selectedLesson()!.id)! < 70">
                          {{ getQuizGrade(selectedLesson()!.id) }}<span class="text-4xl text-zinc-300">/100</span>
                        </div>
                        <p class="text-2xl font-bold mb-4" [class.text-green-600]="getQuizGrade(selectedLesson()!.id)! >= 70" [class.text-red-600]="getQuizGrade(selectedLesson()!.id)! < 70">
                          {{ getQuizGrade(selectedLesson()!.id)! >= 70 ? 'Aprobado' : 'No aprobado' }}
                        </p>
                        <p class="text-zinc-600 font-medium mb-10 text-lg">
                          Respuestas correctas: <span class="font-bold text-zinc-900">{{ getCorrectAnswersCount(selectedLesson()!.id) }} de {{ getQuizData(selectedLesson()!.id)?.questions?.length || 0 }}</span>
                        </p>
                        
                        <div class="flex gap-4 flex-col sm:flex-row w-full sm:w-auto justify-center">
                          <button (click)="retakeQuiz(selectedLesson()!.id)" class="bg-zinc-100 text-zinc-800 px-8 py-3.5 rounded-xl font-bold hover:bg-zinc-200 transition-colors shadow-sm flex items-center justify-center gap-2">
                            <mat-icon>refresh</mat-icon> Repetir examen
                          </button>
                          
                          @if (getQuizGrade(selectedLesson()!.id)! >= 70) {
                            @if (hasNextLesson()) {
                              <button (click)="goToNextLesson()" class="bg-purple-600 text-white px-8 py-3.5 rounded-xl font-bold hover:bg-purple-700 transition-colors shadow-lg flex items-center justify-center gap-2">
                                Siguiente Módulo <mat-icon>arrow_forward</mat-icon>
                              </button>
                            } @else {
                              <button (click)="closeLessonModal()" class="bg-purple-600 text-white px-8 py-3.5 rounded-xl font-bold hover:bg-purple-700 transition-colors shadow-lg flex items-center justify-center gap-2">
                                Volver al curso <mat-icon>check</mat-icon>
                              </button>
                            }
                          } @else {
                             <button (click)="closeLessonModal()" class="bg-zinc-900 text-white px-8 py-3.5 rounded-xl font-bold hover:bg-zinc-800 transition-colors shadow-lg flex items-center justify-center gap-2">
                               Volver al curso
                             </button>
                          }
                        </div>
                      </div>
                   } @else {
                     @if (getQuizData(selectedLesson()!.id); as qd) {
                       @if (qd.questions && qd.questions.length > 0) {
                         <div class="max-w-3xl mx-auto py-6">
                           <div class="mb-8">
                             <h4 class="text-2xl font-extrabold text-zinc-900 mb-2">Evaluación del Módulo</h4>
                             <p class="text-zinc-500">Responde las siguientes preguntas para completar la evaluación.</p>
                           </div>
                           
                           <div class="space-y-8 mb-10">
                             @for (q of qd.questions; track q.id; let qIndex = $index) {
                               <div class="bg-zinc-50 p-6 md:p-8 rounded-3xl border border-zinc-100">
                                 <p class="font-bold text-zinc-900 mb-5 text-lg">{{ qIndex + 1 }}. {{ q.question }}</p>
                                 <div class="space-y-3">
                                   @for (opt of q.options; track $index; let optIndex = $index) {
                                     <button (click)="setDynamicQuizAnswer(q.id, optIndex)"
                                             class="w-full flex items-center gap-4 p-4 bg-white border-2 rounded-2xl transition-all text-left group"
                                             [class.border-purple-600]="dynamicQuizAnswers()[q.id] === optIndex"
                                             [class.border-zinc-200]="dynamicQuizAnswers()[q.id] !== optIndex">
                                       <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center"
                                            [class.border-purple-600]="dynamicQuizAnswers()[q.id] === optIndex"
                                            [class.border-zinc-300]="dynamicQuizAnswers()[q.id] !== optIndex">
                                         @if (dynamicQuizAnswers()[q.id] === optIndex) { <div class="w-3 h-3 bg-purple-600 rounded-full"></div> }
                                       </div>
                                       <span class="font-medium text-zinc-700 group-hover:text-zinc-900">{{ opt }}</span>
                                     </button>
                                   }
                                 </div>
                               </div>
                             }
                           </div>
                           
                           <div class="flex justify-end gap-3 pt-4 border-t border-zinc-100">
                             <button (click)="closeLessonModal()" class="px-6 py-3.5 font-bold text-zinc-600 bg-zinc-100 hover:bg-zinc-200 rounded-xl transition-colors">
                               Cancelar
                             </button>
                             <button (click)="submitQuiz()" [disabled]="!isDynamicQuizComplete(qd.questions)" class="px-8 py-3.5 font-bold text-white bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300 disabled:cursor-not-allowed rounded-xl transition-all shadow-lg flex items-center gap-2">
                               Entregar Respuestas <mat-icon class="text-[20px] w-[20px] h-[20px]">send</mat-icon>
                             </button>
                           </div>
                         </div>
                       } @else {
                         <!-- Fallback simple quiz si no hay data -->
                         <div class="max-w-2xl mx-auto py-6">
                       <div class="mb-8">
                         <h4 class="text-2xl font-extrabold text-zinc-900 mb-2">Evaluación del Módulo</h4>
                         <p class="text-zinc-500">Responde las siguientes preguntas de repaso para poder avanzar.</p>
                       </div>
                       
                       <div class="space-y-6 mb-10">
                         <div class="bg-zinc-50 p-6 md:p-8 rounded-3xl border border-zinc-100">
                           <p class="font-bold text-zinc-900 mb-5 text-lg">1. ¿Has comprendido los conceptos principales explicados en las lecciones anteriores?</p>
                           <div class="space-y-3">
                             <button (click)="setQuizAnswer('q1', 'yes')"
                                     class="w-full flex items-center gap-4 p-4 bg-white border-2 rounded-2xl transition-all text-left group"
                                     [class.border-purple-600]="quizAnswers().q1 === 'yes'"
                                     [class.border-zinc-200]="quizAnswers().q1 !== 'yes'">
                               <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center"
                                    [class.border-purple-600]="quizAnswers().q1 === 'yes'"
                                    [class.border-zinc-300]="quizAnswers().q1 !== 'yes'">
                                 @if (quizAnswers().q1 === 'yes') { <div class="w-3 h-3 bg-purple-600 rounded-full"></div> }
                               </div>
                               <span class="font-medium text-zinc-700 group-hover:text-zinc-900">Sí, completamente.</span>
                             </button>
                             <button (click)="setQuizAnswer('q1', 'no')"
                                     class="w-full flex items-center gap-4 p-4 bg-white border-2 rounded-2xl transition-all text-left group"
                                     [class.border-purple-600]="quizAnswers().q1 === 'no'"
                                     [class.border-zinc-200]="quizAnswers().q1 !== 'no'">
                               <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center"
                                    [class.border-purple-600]="quizAnswers().q1 === 'no'"
                                    [class.border-zinc-300]="quizAnswers().q1 !== 'no'">
                                 @if (quizAnswers().q1 === 'no') { <div class="w-3 h-3 bg-purple-600 rounded-full"></div> }
                               </div>
                               <span class="font-medium text-zinc-700 group-hover:text-zinc-900">Aún tengo algunas dudas.</span>
                             </button>
                           </div>
                         </div>
                         
                         <div class="bg-zinc-50 p-6 md:p-8 rounded-3xl border border-zinc-100">
                           <p class="font-bold text-zinc-900 mb-5 text-lg">2. ¿Sientes que estás listo para avanzar al siguiente tema del curso?</p>
                           <div class="space-y-3">
                             <button (click)="setQuizAnswer('q2', 'yes')"
                                     class="w-full flex items-center gap-4 p-4 bg-white border-2 rounded-2xl transition-all text-left group"
                                     [class.border-purple-600]="quizAnswers().q2 === 'yes'"
                                     [class.border-zinc-200]="quizAnswers().q2 !== 'yes'">
                               <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center"
                                    [class.border-purple-600]="quizAnswers().q2 === 'yes'"
                                    [class.border-zinc-300]="quizAnswers().q2 !== 'yes'">
                                 @if (quizAnswers().q2 === 'yes') { <div class="w-3 h-3 bg-purple-600 rounded-full"></div> }
                               </div>
                               <span class="font-medium text-zinc-700 group-hover:text-zinc-900">Sí, estoy listo para avanzar.</span>
                             </button>
                             <button (click)="setQuizAnswer('q2', 'no')"
                                     class="w-full flex items-center gap-4 p-4 bg-white border-2 rounded-2xl transition-all text-left group"
                                     [class.border-purple-600]="quizAnswers().q2 === 'no'"
                                     [class.border-zinc-200]="quizAnswers().q2 !== 'no'">
                               <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center"
                                    [class.border-purple-600]="quizAnswers().q2 === 'no'"
                                    [class.border-zinc-300]="quizAnswers().q2 !== 'no'">
                                 @if (quizAnswers().q2 === 'no') { <div class="w-3 h-3 bg-purple-600 rounded-full"></div> }
                               </div>
                               <span class="font-medium text-zinc-700 group-hover:text-zinc-900">Necesito repasar el material.</span>
                             </button>
                           </div>
                         </div>
                       </div>
                       
                       <div class="flex justify-end gap-3 pt-4 border-t border-zinc-100">
                         <button (click)="closeLessonModal()" class="px-6 py-3.5 font-bold text-zinc-600 bg-zinc-100 hover:bg-zinc-200 rounded-xl transition-colors">
                           Cancelar
                         </button>
                         <button (click)="submitQuiz()" [disabled]="!quizAnswers().q1 || !quizAnswers().q2" class="px-8 py-3.5 font-bold text-white bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300 disabled:cursor-not-allowed rounded-xl transition-all shadow-lg flex items-center gap-2">
                           Entregar Respuestas <mat-icon class="text-[20px] w-[20px] h-[20px]">send</mat-icon>
                         </button>
                       </div>
                     </div>
                   }
                 }
               }
             </div>
               }
            }
          </div>
            
          <!-- Modal Navigation -->
            <div class="flex flex-col sm:flex-row items-center justify-between p-4 border-t border-zinc-100 bg-zinc-50 shrink-0 gap-4">
              <button 
                [disabled]="!hasPreviousLesson()"
                (click)="goToPreviousLesson()"
                class="flex items-center gap-2 px-6 py-2.5 font-bold text-zinc-700 bg-white border border-zinc-200 rounded-xl hover:bg-zinc-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors w-full sm:w-auto justify-center">
                <mat-icon>chevron_left</mat-icon> Anterior
              </button>
              
              <div class="text-sm font-medium text-zinc-500">
                Lección {{ currentLessonIndex() + 1 }} de {{ flatLessons().length }}
              </div>

              <button 
                [disabled]="!hasNextLesson()"
                (click)="goToNextLesson()"
                class="flex items-center gap-2 px-6 py-2.5 font-bold text-zinc-700 bg-white border border-zinc-200 rounded-xl hover:bg-zinc-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors w-full sm:w-auto justify-center">
                Siguiente <mat-icon>chevron_right</mat-icon>
              </button>
            </div>
          </div>
        </div>
      }

      <!-- Modals for Certificates -->
      @if (showCertificateSelection()) {
        <div class="fixed inset-0 z-[110] bg-zinc-900/90 backdrop-blur-sm print:hidden">
          <div class="fixed inset-0 overflow-y-auto" (click)="showCertificateSelection.set(false)">
            <div class="flex min-h-full items-start justify-center p-4">
              <div class="relative w-full max-w-6xl bg-white rounded-3xl shadow-2xl flex flex-col p-8 animate-in zoom-in-95 my-8 md:my-16" (click)="$event.stopPropagation()">
                 <div class="flex justify-between items-center mb-6">
                    <div>
                      <h3 class="text-2xl font-bold text-zinc-900">Selecciona el diseño de tu certificado</h3>
                      <p class="text-zinc-500 mt-1">Elige el estilo que más te guste para tu diploma. Esta elección es final.</p>
                    </div>
                    <button (click)="showCertificateSelection.set(false)" class="text-zinc-400 hover:text-zinc-900 rounded-full hover:bg-zinc-100 w-10 h-10 flex items-center justify-center transition-colors"><mat-icon>close</mat-icon></button>
                 </div>
                 
                 <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                   <div tabindex="0" (keyup.enter)="selectedTemplate.set('red')" (click)="selectedTemplate.set('red')"
                        class="rounded-xl cursor-pointer transition-all border-4 bg-zinc-50 overflow-hidden"
                        [class.border-rose-500]="selectedTemplate() === 'red'" 
                        [class.border-transparent]="selectedTemplate() !== 'red'"
                        [class.ring-4]="selectedTemplate() === 'red'"
                        [class.ring-rose-500/20]="selectedTemplate() === 'red'">
                       <div class="pointer-events-none">
                         <app-certificate templateId="red" [studentName]="authService.currentUser()?.name || ''" [courseName]="course()?.title || ''"></app-certificate>
                       </div>
                   </div>
                   <div tabindex="0" (keyup.enter)="selectedTemplate.set('blue')" (click)="selectedTemplate.set('blue')"
                        class="rounded-xl cursor-pointer transition-all border-4 bg-zinc-50 overflow-hidden"
                        [class.border-blue-500]="selectedTemplate() === 'blue'" 
                        [class.border-transparent]="selectedTemplate() !== 'blue'"
                        [class.ring-4]="selectedTemplate() === 'blue'"
                        [class.ring-blue-500/20]="selectedTemplate() === 'blue'">
                       <div class="pointer-events-none">
                         <app-certificate templateId="blue" [studentName]="authService.currentUser()?.name || ''" [courseName]="course()?.title || ''"></app-certificate>
                       </div>
                   </div>
                   <div tabindex="0" (keyup.enter)="selectedTemplate.set('green')" (click)="selectedTemplate.set('green')"
                        class="rounded-xl cursor-pointer transition-all border-4 bg-zinc-50 overflow-hidden"
                        [class.border-emerald-500]="selectedTemplate() === 'green'" 
                        [class.border-transparent]="selectedTemplate() !== 'green'"
                        [class.ring-4]="selectedTemplate() === 'green'"
                        [class.ring-emerald-500/20]="selectedTemplate() === 'green'">
                       <div class="pointer-events-none">
                         <app-certificate templateId="green" [studentName]="authService.currentUser()?.name || ''" [courseName]="course()?.title || ''"></app-certificate>
                       </div>
                   </div>
                 </div>
                 
                 <div class="flex justify-end gap-3 mt-auto pt-6 border-t border-zinc-100">
                    <button (click)="showCertificateSelection.set(false)" class="px-6 py-3 rounded-xl text-zinc-600 font-bold hover:bg-zinc-100 transition-colors">Cancelar</button>
                    <button (click)="saveCertificateDesign()" [disabled]="!selectedTemplate()" class="px-8 py-3 rounded-xl bg-amber-600 text-white font-bold hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all shadow-md">
                       <mat-icon>save</mat-icon> Guardar Elección
                    </button>
                 </div>
              </div>
            </div>
          </div>
        </div>
      }

      @if (showCertificate()) {
        <div class="fixed inset-0 z-[120] bg-zinc-900/90 backdrop-blur-sm transition-opacity no-print"></div>
        <div class="fixed inset-0 z-[120] overflow-y-auto" (click)="showCertificate.set(false)">
          <div class="flex min-h-full items-start justify-center p-4">
             <div class="relative w-full max-w-5xl bg-white shadow-2xl flex flex-col p-8 my-8 md:my-16 animate-in zoom-in-95" (click)="$event.stopPropagation()">
                <div class="flex justify-between items-center mb-6 no-print">
                   <h3 class="text-2xl font-bold text-zinc-900">Tu Certificado</h3>
                   <div class="flex gap-2">
                     <button (click)="showCertificate.set(false)" class="text-zinc-400 hover:text-zinc-900 bg-zinc-100 hover:bg-zinc-200 px-5 py-2.5 flex items-center justify-center rounded-xl font-bold transition-colors shadow-sm cursor-pointer"><mat-icon class="mr-2">close</mat-icon> Cerrar vista</button>
                   </div>
                </div>
                
                <div class="border border-zinc-200 shadow-sm overflow-hidden rounded">
                 <app-certificate [showControls]="true" [certificateId]="getEvaluationState()?.enrollment?.id || ''" [templateId]="course()?.certificateTemplateId || getEvaluationState()?.enrollment?.certificateTemplateId || 'blue'" [studentName]="authService.currentUser()?.name || ''" [courseName]="course()?.title || ''"></app-certificate>
                </div>
             </div>
          </div>
        </div>
      }

    } @else {
      <div class="min-h-screen flex items-center justify-center bg-zinc-50">
        <div class="text-center">
          <mat-icon class="text-6xl text-zinc-300 mb-4">error_outline</mat-icon>
          <h2 class="text-2xl font-bold text-zinc-700">Curso no encontrado</h2>
          <a routerLink="/courses" class="text-purple-600 hover:underline mt-4 inline-block">Volver al catálogo</a>
        </div>
      </div>
    }
  `
})
export class CourseDetailComponent implements OnInit, OnDestroy {
  // Inyección de dependencias (Servicios de Angular)
  route = inject(ActivatedRoute); // Para obtener parámetros de la URL
  router = inject(Router); // Para navegar entre páginas
  location = inject(Location); // Para navegar hacia atrás en el historial
  courseService = inject(CourseService); // Para obtener datos de los cursos
  authService = inject(AuthService); // Para manejar la sesión del usuario
  sanitizer = inject(DomSanitizer); // Para sanitizar URLs de videos
  swal = inject(SweetAlertService);
  renderer = inject(Renderer2);
  document = inject(DOCUMENT);
  
  // Estado del componente usando Signals (Reactividad de Angular)
  course = signal<Course | undefined>(undefined);
  isEnrolled = computed(() => {
    const user = this.authService.currentUser();
    const currentCourse = this.course();
    if (user && currentCourse) {
      return !!user.enrolledCourses?.find(c => c.courseId === currentCourse.id);
    }
    return false;
  });
  activeTab = signal<'overview' | 'curriculum'>('overview');
  expandedModules = signal<Set<string>>(new Set());
  selectedLesson = signal<Lesson | null>(null);

  showCertificateSelection = signal(false);
  showCertificate = signal(false);
  selectedTemplate = signal<'red' | 'blue' | 'green' | null>(null);
  videoError = signal(false);

  constructor() {
    effect((onCleanup) => {
      const isModalOpen = this.showCertificateSelection() || this.showCertificate() || this.selectedLesson() !== null;
      if (typeof document !== 'undefined') {
        if (isModalOpen) {
          document.body.style.overflow = 'hidden';
        } else {
          document.body.style.overflow = '';
        }
      }
      
      onCleanup(() => {
        if (typeof document !== 'undefined') {
          document.body.style.overflow = '';
        }
      });
    });
  }

  // Método que se ejecuta al iniciar el componente
  ngOnInit() {
    // Obtener el ID del curso desde la URL (ej. /courses/c1 -> id = 'c1')
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      // Buscar el curso en el servicio
      const found = this.courseService.getCourseById(id);
      this.course.set(found);
      
      // Expandir el primer módulo por defecto si existen
      if (found?.modules?.length) {
        this.expandedModules.set(new Set([found.modules[0].id]));
      }
    }
  }

  // Navegar a la página anterior
  goBack() {
    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigate(['/courses']);
    }
  }

  // Lógica para inscribirse en el curso
  async enroll() {
    if (!this.authService.currentUser()) {
      this.router.navigate(['/register'], { queryParams: { courseId: this.course()?.id } });
      return;
    }
    
    const confirm = await this.swal.confirm('Confirmar Inscripción', `¿Estás seguro de que deseas inscribirte en "${this.course()?.title}"?`);
    if (!confirm) return;

    if (this.course()) {
      try {
        await this.authService.enroll(this.course()!.id);
        this.swal.success('¡Inscrito exitosamente!', 'Ya puedes comenzar tus lecciones.');
      } catch (error) {
        this.swal.error('Error al inscribir', 'Hubo un problema procesando tu inscripción.');
      }
    }
  }

  // Alternar la expansión de un módulo en el acordeón
  toggleModule(moduleId: string, moduleIndex: number) {
    if (this.isModuleLocked(moduleIndex)) {
      return;
    }
    const current = new Set(this.expandedModules());
    if (current.has(moduleId)) {
      current.delete(moduleId);
    } else {
      current.add(moduleId);
    }
    this.expandedModules.set(current);
  }

  isModuleLocked(moduleIndex: number): boolean {
    if (!this.isEnrolled()) return false;
    if (moduleIndex === 0) return false;
    
    const previousModule = this.course()?.modules[moduleIndex - 1];
    if (!previousModule) return false;
    
    const previousQuiz = previousModule.lessons.find(l => l.type === 'quiz');
    if (!previousQuiz) return false;
    
    const grade = this.getQuizGrade(previousQuiz.id);
    return grade === undefined || grade < 70;
  }

  // Reproducir una lección (si es video y el usuario está inscrito)
  playLesson(lesson: Lesson, moduleIndex: number) {
    if (!this.isEnrolled() || this.isModuleLocked(moduleIndex)) {
      return;
    }
    this.videoError.set(false);
    this.selectedLesson.set(lesson);
    if (lesson.type === 'quiz') {
      this.quizAnswers.set({ q1: '', q2: '' });
      this.dynamicQuizAnswers.set({});
      this.uploadedAnswersFile.set(false);
    } else if (lesson.type === 'reading' || lesson.type === 'document') {
      this.markLessonComplete(lesson.id);
    }
  }

  onVideoError() {
    this.videoError.set(true);
  }

  retryVideo() {
    this.videoError.set(false);
    // Para forzar la recarga del video, podemos hacer un toggle de la lección
    const current = this.selectedLesson();
    if (current) {
      this.selectedLesson.set(null);
      setTimeout(() => this.selectedLesson.set(current), 50);
    }
  }

  isYouTubeVideo(url?: string): boolean {
    if (!url) return false;
    return url.includes('youtube.com') || url.includes('youtu.be');
  }

  handleImageError(event: Event) {
    const img = event.target as HTMLImageElement;
    img.src = 'https://placehold.co/800x600/f4f4f5/909090.png?text=Curso';
  }

  safeSelectedVideoUrl = computed(() => {
    const lesson = this.selectedLesson();
    if (!lesson || !lesson.url) return undefined;
    const url = lesson.url;
    
    if (this.isYouTubeVideo(url)) {
      let videoId = '';
      if (url.includes('youtube.com/watch')) {
        videoId = url.split('v=')[1].split('&')[0];
      } else if (url.includes('youtu.be/')) {
        videoId = url.split('youtu.be/')[1].split('?')[0];
      } else if (url.includes('youtube.com/embed/')) {
        return this.sanitizer.bypassSecurityTrustResourceUrl(url); // Ya está embebido
      }
      return this.sanitizer.bypassSecurityTrustResourceUrl(`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`);
    }
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  });

  safeDocumentUrl = computed(() => {
    const lesson = this.selectedLesson();
    if (!lesson || !lesson.documentUrl) return undefined;
    
    const url = lesson.documentUrl.toLowerCase();
    // Only preview PDFs and simple text/images natively
    if (url.endsWith('.pdf') || url.includes('.pdf?')) {
        return this.sanitizer.bypassSecurityTrustResourceUrl(lesson.documentUrl);
    }
    return undefined; // No preview for this type
  });

  isDocumentPreviewable = computed(() => {
     const lesson = this.selectedLesson();
     if (!lesson || !lesson.documentUrl) return false;
     const url = lesson.documentUrl.toLowerCase();
     return url.endsWith('.pdf') || url.includes('.pdf?');
  });

  onVideoLoaded() {
    // Si queremos marcar algo al cargar el iframe del video
  }

  // Navegación entre lecciones
  flatLessons = computed(() => {
    const course = this.course();
    if (!course) return [];
    
    // Forzamos reactividad ante cambios en el usuario (como progreso o calificaciones terminadas)
    this.authService.currentUser();
    
    const lessons: { lesson: Lesson; moduleIndex: number; isLocked: boolean }[] = [];
    course.modules.forEach((module, mIndex) => {
      const locked = this.isModuleLocked(mIndex);
      module.lessons.forEach(lesson => {
        lessons.push({ lesson, moduleIndex: mIndex, isLocked: locked });
      });
    });
    return lessons;
  });

  currentLessonIndex = computed(() => {
    const lesson = this.selectedLesson();
    if (!lesson) return -1;
    return this.flatLessons().findIndex((fl: { lesson: Lesson; moduleIndex: number; isLocked: boolean }) => fl.lesson.id === lesson.id);
  });

  hasPreviousLesson = computed(() => {
    return this.currentLessonIndex() > 0;
  });

  hasNextLesson = computed(() => {
    const idx = this.currentLessonIndex();
    if (idx === -1) return false;
    const next = this.flatLessons()[idx + 1];
    return !!next && !next.isLocked;
  });

  goToPreviousLesson() {
    if (this.hasPreviousLesson()) {
      const prev = this.flatLessons()[this.currentLessonIndex() - 1];
      this.playLesson(prev.lesson, prev.moduleIndex);
    }
  }

  goToNextLesson() {
    const currentLesson = this.selectedLesson();
    if (currentLesson && currentLesson.type !== 'quiz') {
      this.markLessonComplete(currentLesson.id);
    }
    
    if (this.hasNextLesson()) {
      const next = this.flatLessons()[this.currentLessonIndex() + 1];
      this.playLesson(next.lesson, next.moduleIndex);
    }
  }

  quizAnswers = signal({ q1: '', q2: '' });
  dynamicQuizAnswers = signal<Record<string, number>>({});
  uploadedAnswersFile = signal<boolean>(false);

  setQuizAnswer(q: 'q1'|'q2', val: string) {
    this.quizAnswers.update(a => ({ ...a, [q]: val }));
  }

  setDynamicQuizAnswer(questionId: string, optionIndex: number) {
    this.dynamicQuizAnswers.update(a => ({ ...a, [questionId]: optionIndex }));
  }

  uploadAnswersFile(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      this.uploadedAnswersFile.set(true);
    }
  }

  isDynamicQuizComplete(questions: any[]) {
    const answers = this.dynamicQuizAnswers();
    return questions && questions.length > 0 && questions.every(q => answers[q.id] !== undefined);
  }

  getQuizData(lessonId: string): QuizData | null {
    const course = this.course();
    if (!course) return null;
    let qData: QuizData | null = null;
    course.modules.forEach(m => {
       if (m.quizData && m.quizData[lessonId]) {
         qData = m.quizData[lessonId];
       }
    });
    return qData;
  }

  closeLessonModal() {
    this.selectedLesson.set(null);
  }

  closeModalIfAllowed() {
    if (this.selectedLesson()?.type !== 'quiz') {
      this.closeLessonModal();
    }
  }

  onVideoEnded() {
    const lesson = this.selectedLesson();
    if (lesson && lesson.type === 'video') {
      this.markLessonComplete(lesson.id);
    }
  }

  markLessonComplete(lessonId: string) {
    if (!this.isLessonCompleted(lessonId)) {
      this.authService.toggleLessonCompletion(this.course()!.id, lessonId);
      this.updateCourseProgress();
    }
  }

  toggleManualCompletion(lessonId: string) {
     this.authService.toggleLessonCompletion(this.course()!.id, lessonId);
     this.updateCourseProgress();
  }

  // Verificar si una lección está completada
  isLessonCompleted(lessonId: string): boolean {
    const user = this.authService.currentUser();
    if (!user || !this.course()) return false;
    
    const enrolledCourses = user.enrolledCourses || [];
    const enrollment = enrolledCourses.find(c => c.courseId === this.course()!.id);
    if (!enrollment || !enrollment.completedLessons) return false;
    
    return enrollment.completedLessons.includes(lessonId);
  }

  getEnrollment() {
    const user = this.authService.currentUser();
    if (!user || !this.course()) return null;
    const enrolledCourses = user.enrolledCourses || [];
    return enrolledCourses.find(c => c.courseId === this.course()!.id);
  }

  getQuizGrade(lessonId: string): number | undefined {
    const enrollment = this.getEnrollment();
    return enrollment?.quizGrades?.[lessonId];
  }

  retakeQuiz(lessonId: string) {
    this.authService.deleteQuizGrade(this.course()!.id, lessonId);
    this.dynamicQuizAnswers.set({});
    this.updateCourseProgress();
  }

  submitQuiz() {
    const lessonId = this.selectedLesson()?.id;
    if (!lessonId) return;

    const qd = this.getQuizData(lessonId);
    let score = 0;
    
    // Calcular nota basada en respuestas correctas
    if (qd && qd.questions && qd.questions.length > 0) {
      let correct = 0;
      const answers = this.dynamicQuizAnswers();
      qd.questions.forEach(q => {
        if (answers[q.id] === q.correctOptionIndex) {
          correct++;
        }
      });
      score = Math.round((correct / qd.questions.length) * 100);
    } else {
      score = 100; // Fallback
    }

    this.authService.saveQuizGrade(this.course()!.id, lessonId, score);
    this.updateCourseProgress();
  }

  updateCourseProgress() {
    const course = this.course();
    const user = this.authService.currentUser();
    if (!course || !user) return;

    const enrolledCourses = user.enrolledCourses || [];
    const enrollment = enrolledCourses.find(c => c.courseId === course.id);
    if (!enrollment) return;

    let totalLessons = 0;
    let totalQuizzes = 0;
    const quizIds: string[] = [];

    course.modules.forEach(m => {
      m.lessons.forEach(l => {
        totalLessons++;
        if (l.type === 'quiz') {
          totalQuizzes++;
          quizIds.push(l.id);
        }
      });
    });

    const completedCount = enrollment.completedLessons?.length || 0;
    const completionScore = totalLessons > 0 ? (completedCount / totalLessons) * 100 : 0;

    const quizGrades = enrollment.quizGrades || {};
    let sumGrades = 0;
    let examsTaken = 0;

    quizIds.forEach(qId => {
      if (quizGrades[qId] !== undefined) {
        examsTaken++;
        sumGrades += quizGrades[qId];
      }
    });

    const examScore = examsTaken > 0 ? sumGrades / examsTaken : 0;
    
    let finalAverage = 0;
    if (totalQuizzes > 0) {
      finalAverage = (examScore * 0.7) + (completionScore * 0.3);
    } else {
      finalAverage = completionScore;
    }

    const progress = Math.round(completionScore);
    const grade = Math.round(finalAverage);
    
    // Check old progress
    const wasAlreadyCompleted = enrollment.progress === 100 && (enrollment.grade || 0) >= 70;

    this.authService.updateProgress(course.id, progress, grade);
    
    // Check new progress
    const evalState = this.getEvaluationState();
    if (evalState?.isApproved && evalState?.completionScore === 100 && !wasAlreadyCompleted) {
        // Just unlocked
        if (!enrollment.certificateTemplateId) {
             this.showCertificateSelection.set(true);
        } else {
             this.showCertificate.set(true);
        }
    }
  }

  async saveCertificateDesign() {
    const tpl = this.selectedTemplate();
    const cId = this.course()?.id;
    if (tpl && cId) {
      const confirm = await this.swal.confirm('Confirmar Diseño', '¿Estás seguro de que deseas elegir este diseño de certificado? Esta acción no se puede deshacer.');
      if (!confirm) return;

      await this.authService.saveCertificateTemplate(cId, tpl);
      
      this.swal.loading('Generando tu certificado oficial...');
      const res = await this.authService.claimCertificate(cId);
      
      if (res.success) {
        this.swal.success('¡Certificado listo!', 'Tu certificado ha sido generado y ya puedes visualizarlo.');
        this.showCertificateSelection.set(false);
        this.showCertificate.set(true);
      } else {
        this.swal.error('Error al emitir certificado', res.message || 'Inténtalo de nuevo más tarde.');
      }
    }
  }

  ngOnDestroy() {
    this.renderer.removeClass(this.document.body, 'overflow-hidden');
  }

  printCertificate() {
    window.print();
  }

  getCorrectAnswersCount(lessonId: string): number {
    const qd = this.getQuizData(lessonId);
    if (!qd || !qd.questions || qd.questions.length === 0) return 0;
    const grade = this.getQuizGrade(lessonId) || 0;
    return Math.round((grade / 100) * qd.questions.length);
  }

  getEvaluationState() {
    const course = this.course();
    const user = this.authService.currentUser();
    if (!course || !user) return null;

    const enrolledCourses = user.enrolledCourses || [];
    const enrollment = enrolledCourses.find(c => c.courseId === course.id);
    if (!enrollment) return null;

    let totalLessons = 0;
    let totalQuizzes = 0;
    const quizIds: string[] = [];

    course.modules.forEach(m => {
      m.lessons.forEach(l => {
        totalLessons++;
        if (l.type === 'quiz') {
          totalQuizzes++;
          quizIds.push(l.id);
        }
      });
    });

    const completedCount = enrollment.completedLessons?.length || 0;
    const completionScore = totalLessons > 0 ? (completedCount / totalLessons) * 100 : 0;

    const quizGrades = enrollment.quizGrades || {};
    let sumGrades = 0;
    let allExamsPassed = true;
    let examsTaken = 0;
    const examDetails: {title: string, grade: number | null}[] = [];

    course.modules.forEach(m => {
      m.lessons.forEach(l => {
        if (l.type === 'quiz') {
          const grade = quizGrades[l.id];
          if (grade !== undefined) {
            examsTaken++;
            sumGrades += grade;
            if (grade < 70) allExamsPassed = false;
            examDetails.push({ title: l.title, grade });
          } else {
            allExamsPassed = false;
            examDetails.push({ title: l.title, grade: null });
          }
        }
      });
    });

    const examScore = examsTaken > 0 ? sumGrades / examsTaken : 0;
    
    let finalAverage = 0;
    if (totalQuizzes > 0) {
      finalAverage = (examScore * 0.7) + (completionScore * 0.3);
    } else {
      finalAverage = completionScore;
    }

    const isApproved = finalAverage >= 70 && allExamsPassed && examsTaken === totalQuizzes;

    return {
      completionScore: Math.round(completionScore),
      examScore: Math.round(examScore),
      finalAverage: Math.round(finalAverage),
      isApproved,
      allExamsPassed,
      examsTaken,
      totalQuizzes,
      examDetails,
      enrollment
    };
  }
}
