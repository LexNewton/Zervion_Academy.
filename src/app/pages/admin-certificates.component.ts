import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { CertificateService } from '../services/certificate.service';
import { CertificateTemplate } from '../models/types';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { SweetAlertService } from '../services/sweet-alert.service';

@Component({
  selector: 'app-admin-certificates',
  standalone: true,
  imports: [MatIconModule, FormsModule],
  template: `
    <div class="mb-8 flex justify-between items-end">
      <div>
        <h1 class="text-3xl font-bold text-zinc-900">Plantillas de Certificados</h1>
        <p class="text-zinc-500 mt-1">Sube y edita HTML y CSS para certificados</p>
      </div>
      <button (click)="openAddModal()" class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl font-bold transition-colors flex items-center gap-2 shadow-lg shadow-purple-600/20">
        <mat-icon>add</mat-icon> Nueva Plantilla
      </button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      @for (template of certService.templates(); track template.id) {
        <div class="bg-white rounded-3xl p-6 shadow-sm border border-zinc-100 flex flex-col relative group">
           <div class="flex justify-between items-start mb-4">
             <div class="flex items-center gap-3">
               <div class="w-10 h-10 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center">
                 <mat-icon>workspace_premium</mat-icon>
               </div>
               <div>
                 <h3 class="font-bold text-zinc-900">{{ template.name }}</h3>
                 <p class="text-xs text-zinc-500">{{ ['red', 'blue', 'green'].includes(template.id) ? 'Plantilla Base' : 'Personalizada' }}</p>
               </div>
             </div>
           </div>
           
           <div class="mt-auto pt-4 border-t border-zinc-100 flex justify-between gap-2">
             <button (click)="previewTemplate(template)" class="flex-1 text-zinc-600 hover:text-purple-600 hover:bg-purple-50 py-2 rounded-lg transition-colors font-medium text-sm flex items-center justify-center gap-1">
               <mat-icon class="text-[18px]">preview</mat-icon> Vista Previa
             </button>
             <button (click)="openEditModal(template)" class="flex-1 text-zinc-600 hover:text-blue-600 hover:bg-blue-50 py-2 rounded-lg transition-colors font-medium text-sm flex items-center justify-center gap-1" title="Editar">
               <mat-icon class="text-[18px]">edit</mat-icon> Editar
             </button>
             @if (!['red', 'blue', 'green'].includes(template.id)) {
               <button (click)="deleteTemplate(template.id, template.name)" class="text-zinc-600 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors" title="Eliminar">
                 <mat-icon class="text-[18px]">delete</mat-icon>
               </button>
             }
           </div>
        </div>
      }
    </div>

    <!-- Edit Modal -->
    @if (showModal()) {
      <div class="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
        <div class="bg-white rounded-3xl p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col">
          <div class="flex justify-between items-center mb-6">
            <h3 class="text-2xl font-bold text-zinc-900">{{ isEditing() ? 'Editar Plantilla' : 'Nueva Plantilla' }}</h3>
            <button (click)="showModal.set(false)" class="text-zinc-400 hover:text-zinc-700 p-2"><mat-icon>close</mat-icon></button>
          </div>
          
          <form class="space-y-6 flex-1 flex flex-col" (submit)="saveTemplate($event)">
            <div>
               <label class="block text-sm font-semibold text-zinc-700 mb-1">Nombre de la Plantilla</label>
               <input type="text" [(ngModel)]="currentTemplate.name" name="name" required class="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-zinc-50">
            </div>

            <div class="grid md:grid-cols-2 gap-4 flex-1 min-h-[300px]">
              <div class="flex flex-col">
                 <label class="block text-sm font-semibold text-zinc-700 mb-1">HTML</label>
                 <textarea [(ngModel)]="currentTemplate.html" name="html" required class="flex-1 w-full px-4 py-3 font-mono text-sm leading-relaxed rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-zinc-900 text-zinc-100" placeholder="<div>...</div>"></textarea>
              </div>
              <div class="flex flex-col">
                 <label class="block text-sm font-semibold text-zinc-700 mb-1">CSS</label>
                 <textarea [(ngModel)]="currentTemplate.css" name="css" required class="flex-1 w-full px-4 py-3 font-mono text-sm leading-relaxed rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-zinc-900 text-zinc-100" placeholder=".title { color: red; }"></textarea>
              </div>
            </div>

            <div class="bg-blue-50 p-4 rounded-xl border border-blue-100">
               <h4 class="font-bold text-blue-800 text-sm mb-2 flex items-center gap-2"><mat-icon class="text-[18px]">info</mat-icon> Variables Disponibles</h4>
               <p class="text-xs text-blue-600 font-mono">
                 {{ '{' + '{' }}logoUrl{{ '}' + '}' }}, {{ '{' + '{' }}studentName{{ '}' + '}' }}, {{ '{' + '{' }}courseName{{ '}' + '}' }}, {{ '{' + '{' }}courseDuration{{ '}' + '}' }}, {{ '{' + '{' }}issueDate{{ '}' + '}' }}, {{ '{' + '{' }}qrCode{{ '}' + '}' }}, {{ '{' + '{' }}certificateId{{ '}' + '}' }}, {{ '{' + '{' }}address{{ '}' + '}' }}, {{ '{' + '{' }}additionalInfo{{ '}' + '}' }}
               </p>
            </div>

            <div class="flex gap-4 pt-4 border-t border-zinc-100">
              <button type="button" (click)="showModal.set(false)" class="flex-1 px-4 py-3 rounded-xl font-bold text-zinc-700 bg-zinc-100 hover:bg-zinc-200 transition-colors">Cancelar</button>
              <button type="submit" class="flex-1 px-4 py-3 rounded-xl font-bold text-white bg-purple-600 hover:bg-purple-700 transition-colors shadow-lg shadow-purple-600/20">Guardar Plantilla</button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- Preview Modal -->
    @if (showPreview()) {
      <div class="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto" (click)="showPreview.set(false)">
        <div class="bg-white rounded shadow-2xl relative" style="width: 1056px; height: 816px; margin: auto; transform: scale(0.85); transform-origin: top center;" (click)="$event.stopPropagation()">
           <button (click)="showPreview.set(false)" class="absolute -top-12 right-0 text-white hover:text-zinc-300 p-2"><mat-icon>close</mat-icon></button>
           <div class="w-full h-full relative overflow-hidden" [innerHTML]="safePreviewHtml()"></div>
        </div>
      </div>
    }
  `
})
export class AdminCertificatesComponent {
  certService = inject(CertificateService);
  sanitizer = inject(DomSanitizer);
  swal = inject(SweetAlertService);

  showModal = signal(false);
  isEditing = signal(false);
  currentTemplate: Partial<CertificateTemplate> = {};

  showPreview = signal(false);
  safePreviewHtml = signal<SafeHtml>('');

  openAddModal() {
    this.isEditing.set(false);
    this.currentTemplate = {
      id: 'template_' + Date.now(),
      name: 'Nueva Plantilla',
      html: '',
      css: ''
    };
    this.showModal.set(true);
  }

  openEditModal(template: CertificateTemplate) {
    this.isEditing.set(true);
    this.currentTemplate = { ...template };
    this.showModal.set(true);
  }

  async saveTemplate(event: Event) {
    event.preventDefault();
    if (this.currentTemplate.name && this.currentTemplate.html && this.currentTemplate.css) {
      const confirm = await this.swal.confirm('¿Guardar plantilla?', '¿Deseas guardar los cambios en esta plantilla de certificado?');
      if (!confirm) return;

      this.certService.saveTemplate(this.currentTemplate as CertificateTemplate);
      this.showModal.set(false);
      this.swal.toast('Plantilla guardada');
    }
  }

  async deleteTemplate(id: string, name: string) {
    const confirm = await this.swal.confirm('¿Eliminar plantilla?', `¿Estás seguro de que deseas eliminar la plantilla "${name}"?`);
    if (confirm) {
      this.certService.deleteTemplate(id);
      this.swal.toast('Plantilla eliminada');
    }
  }

  previewTemplate(template: CertificateTemplate) {
    let html = template.html;
    html = html.replace(/\{\{logoUrl\}\}/g, 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=2670&auto=format&fit=crop');
    html = html.replace(/\{\{studentName\}\}/g, 'Juan Pérez');
    html = html.replace(/\{\{courseName\}\}/g, 'Desarrollo Web Full Stack');
    html = html.replace(/\{\{courseDuration\}\}/g, '120 horas');
    html = html.replace(/\{\{issueDate\}\}/g, new Date().toLocaleDateString());
    html = html.replace(/\{\{certificateId\}\}/g, 'CERT-123456789');
    html = html.replace(/\{\{qrCode\}\}/g, 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2NjYyIvPjwvc3ZnPg==');
    html = html.replace(/\{\{address\}\}/g, 'Av. Ejemplo #123, Ciudad');
    html = html.replace(/\{\{additionalInfo\}\}/g, 'Este documento no requiere firma física.');

    const finalStr = `<style>${template.css}</style>${html}`;
    this.safePreviewHtml.set(this.sanitizer.bypassSecurityTrustHtml(finalStr));
    this.showPreview.set(true);
  }
}

