import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatIconModule } from '@angular/material/icon';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-verify-certificate',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule],
  template: `
    <div class="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
      <div class="max-w-md w-full bg-white rounded-3xl shadow-2xl border border-zinc-100 overflow-hidden">
        
        <!-- Header con Logo (Simulado) -->
        <div class="bg-purple-600 p-8 text-center">
          <div class="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-2xl mb-4 backdrop-blur-sm">
            <mat-icon class="text-white text-3xl">verified</mat-icon>
          </div>
          <h1 class="text-2xl font-bold text-white tracking-tight">Verificación de Certificado</h1>
        </div>

        <div class="p-8">
          @if (loading()) {
            <div class="flex flex-col items-center justify-center py-12">
              <div class="w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mb-4"></div>
              <p class="text-zinc-500 font-medium">Validando con el servidor...</p>
            </div>
          } @else if (certificateData()) {
            <div class="text-center mb-8">
               <div class="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full text-sm font-bold border border-emerald-100 mb-6">
                 <mat-icon class="text-base h-4 w-4">check_circle</mat-icon>
                 Certificado Válido
               </div>
               
               <div class="space-y-1">
                 <p class="text-sm font-medium text-zinc-500 uppercase tracking-wider">Estudiante</p>
                 <h2 class="text-2xl font-bold text-zinc-900">{{ certificateData()?.student }}</h2>
               </div>
            </div>

            <div class="space-y-6 bg-zinc-50 rounded-2xl p-6 border border-zinc-100">
               <div class="flex items-start gap-4">
                  <div class="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-zinc-200">
                    <mat-icon class="text-purple-600">school</mat-icon>
                  </div>
                  <div>
                    <p class="text-xs font-bold text-zinc-400 uppercase tracking-widest">Curso</p>
                    <p class="font-bold text-zinc-800">{{ certificateData()?.course }}</p>
                  </div>
               </div>

               <div class="grid grid-cols-2 gap-4">
                 <div class="flex items-start gap-4">
                    <div class="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-zinc-200">
                      <mat-icon class="text-blue-600">trending_up</mat-icon>
                    </div>
                    <div>
                      <p class="text-xs font-bold text-zinc-400 uppercase tracking-widest">Progreso</p>
                      <p class="font-bold text-zinc-800">{{ certificateData()?.progress }}%</p>
                    </div>
                 </div>
                 <div class="flex items-start gap-4">
                    <div class="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-zinc-200">
                      <mat-icon class="text-amber-600">stars</mat-icon>
                    </div>
                    <div>
                      <p class="text-xs font-bold text-zinc-400 uppercase tracking-widest">Nota</p>
                      <p class="font-bold text-zinc-800">{{ certificateData()?.grade }}/100</p>
                    </div>
                 </div>
               </div>

               <div class="flex items-start gap-4">
                  <div class="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-zinc-200">
                    <mat-icon class="text-zinc-600">calendar_today</mat-icon>
                  </div>
                  <div>
                    <p class="text-xs font-bold text-zinc-400 uppercase tracking-widest">Fecha</p>
                    <p class="font-bold text-zinc-800">{{ certificateData()?.date | date:'longDate' }}</p>
                  </div>
               </div>
            </div>

            <div class="mt-8 pt-8 border-t border-zinc-100 text-center">
              <p class="text-xs text-zinc-400 mb-2">ID de Certificado: {{ certificateData()?.id }}</p>
              <a routerLink="/" class="text-purple-600 font-bold hover:underline text-sm flex items-center justify-center gap-2">
                <mat-icon class="text-base h-4 w-4">arrow_back</mat-icon>
                Volver a la Academia
              </a>
            </div>
          } @else {
            <div class="text-center py-8">
               <div class="inline-flex items-center justify-center w-16 h-16 bg-red-50 rounded-full mb-6">
                 <mat-icon class="text-red-500 text-3xl">error_outline</mat-icon>
               </div>
               <h2 class="text-xl font-bold text-zinc-900 mb-2">Certificado no encontrado</h2>
               <p class="text-zinc-500 text-sm mb-8">El link de verificación que has seguido es inválido o el certificado no ha sido emitido aún.</p>
               
               <a routerLink="/" class="w-full inline-flex items-center justify-center py-3 bg-zinc-900 text-white rounded-xl font-bold hover:bg-zinc-800 transition-colors">
                 Ir al Inicio
               </a>
            </div>
          }
        </div>
      </div>
    </div>
  `
})
export class VerifyCertificateComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private http = inject(HttpClient);

  certificateData = signal<any>(null);
  loading = signal(true);

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      try {
        const response: any = await firstValueFrom(this.http.get(`/api/certificates/verify/${id}`));
        if (response.success) {
          this.certificateData.set(response.data);
        }
      } catch (error) {
        console.error('Error verifying certificate', error);
      } finally {
        this.loading.set(false);
      }
    } else {
      this.loading.set(false);
    }
  }
}
