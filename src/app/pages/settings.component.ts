import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { AppSettingsService, AppSettings } from '../services/app-settings.service';
import { NavbarComponent } from '../layout/navbar.component';
import { FooterComponent } from '../layout/footer.component';
import { HomeComponent } from './home.component';
import { Subscription } from 'rxjs';
import { SweetAlertService } from '../services/sweet-alert.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [ReactiveFormsModule, MatIconModule, NavbarComponent, FooterComponent, HomeComponent],
  template: `
    <div class="bg-zinc-50 min-h-screen py-12">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div class="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 class="text-3xl font-bold text-zinc-900">Configuración de la Plataforma</h1>
            <p class="text-zinc-500 mt-1">Administra los ajustes globales de {{ settingsService.siteName() }}</p>
          </div>
          <button type="button" (click)="openLiveEditor()" class="flex items-center gap-2 px-6 py-3 bg-zinc-900 text-white font-bold rounded-xl shadow-lg hover:bg-zinc-800 transition-colors animate-pulse hover:animate-none">
            <mat-icon>preview</mat-icon> Modo Edición en Vivo
          </button>
        </div>

        <div class="bg-white rounded-3xl shadow-xl border border-zinc-100 p-8">
          
          <form [formGroup]="settingsForm" (ngSubmit)="confirmSave()" class="space-y-10">
            
            <!-- Global Settings -->
            <div>
               <h2 class="text-xl font-bold text-zinc-900 border-b pb-2 mb-6">Ajustes Generales</h2>
               <div class="space-y-6">
                  <!-- Site Name -->
                  <div>
                    <label for="siteName" class="block text-sm font-bold text-zinc-900 mb-2">Nombre del Sitio</label>
                    <div class="relative">
                      <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <mat-icon class="text-zinc-400">title</mat-icon>
                      </div>
                      <input 
                        type="text" 
                        id="siteName" 
                        formControlName="siteName" 
                        class="w-full pl-12 pr-4 py-3 bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all"
                        placeholder="Ej. Zervion Learning"
                      >
                    </div>
                  </div>

                  <!-- Logo Upload -->
                  <div>
                    <label for="logoUpload" class="block text-sm font-bold text-zinc-900 mb-2">Logo de la Institución</label>
                    <div class="flex items-center gap-6">
                      <div class="w-24 h-24 rounded-2xl bg-zinc-100 border-2 border-dashed border-zinc-300 flex items-center justify-center p-2 overflow-hidden relative group">
                        @if (logoPreview()) {
                          <img [src]="logoPreview()" alt="Logo" class="max-w-full max-h-full object-contain">
                        } @else {
                          <mat-icon class="text-zinc-400 text-3xl">image</mat-icon>
                        }
                      </div>
                      <div class="flex-1">
                        <input type="file" id="logoUpload" accept="image/*" class="hidden" #fileInput (change)="onFileSelected($event)">
                        <button type="button" (click)="fileInput.click()" class="bg-white border border-zinc-300 text-zinc-700 hover:bg-zinc-50 px-4 py-2 rounded-lg font-medium transition-colors mb-2">
                          Seleccionar Archivo
                        </button>
                        <p class="text-xs text-zinc-500">Formato recomendado: PNG transparente o SVG.</p>
                      </div>
                    </div>
                  </div>

                  <!-- Theme -->
                  <div>
                    <label for="theme" class="block text-sm font-bold text-zinc-900 mb-2">Tema de la Plataforma</label>
                    <div class="relative">
                      <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <mat-icon class="text-zinc-400">palette</mat-icon>
                      </div>
                      <select 
                        id="theme" 
                        formControlName="theme" 
                        class="w-full pl-12 pr-4 py-3 bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all appearance-none"
                      >
                        <option value="light">Tema Claro</option>
                        <option value="dark">Tema Oscuro</option>
                      </select>
                      <div class="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                        <mat-icon class="text-zinc-400">expand_more</mat-icon>
                      </div>
                    </div>
                  </div>

               </div>
            </div>

            <!-- About Us -->
            <div>
               <h2 class="text-xl font-bold text-zinc-900 border-b pb-2 mb-6">Sección "Sobre Nosotros"</h2>
               <div class="space-y-6">
                  <div>
                    <label for="aboutUsText" class="block text-sm font-bold text-zinc-900 mb-2">Texto de la sección</label>
                    <textarea 
                      id="aboutUsText" 
                      formControlName="aboutUsText" 
                      rows="4"
                      class="w-full px-4 py-3 bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all resize-none"
                    ></textarea>
                  </div>
                  <div>
                    <label for="aboutUsImageUrl" class="block text-sm font-bold text-zinc-900 mb-2">URL de la Imagen</label>
                    <input 
                      type="text" 
                      id="aboutUsImageUrl" 
                      formControlName="aboutUsImageUrl" 
                      class="w-full px-4 py-3 bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all"
                    >
                  </div>
               </div>
            </div>

            <!-- Contact Information -->
            <div>
               <h2 class="text-xl font-bold text-zinc-900 border-b pb-2 mb-6">Información de Contacto</h2>
               <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label for="contactEmail" class="block text-sm font-bold text-zinc-700 mb-2">Email</label>
                    <input type="email" id="contactEmail" formControlName="contactEmail" class="w-full px-4 py-3 bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all">
                  </div>
                  <div>
                    <label for="contactPhone" class="block text-sm font-bold text-zinc-700 mb-2">Teléfono</label>
                    <input type="text" id="contactPhone" formControlName="contactPhone" class="w-full px-4 py-3 bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all">
                  </div>
                  <div class="md:col-span-2">
                    <label for="contactAddress" class="block text-sm font-bold text-zinc-700 mb-2">Dirección Física</label>
                    <input type="text" id="contactAddress" formControlName="contactAddress" class="w-full px-4 py-3 bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all">
                  </div>
               </div>
            </div>

            <!-- Footer settings -->
            <div>
               <h2 class="text-xl font-bold text-zinc-900 border-b pb-2 mb-6">Pie de Página (Footer)</h2>
               <div>
                  <label for="footerDescription" class="block text-sm font-bold text-zinc-900 mb-2">Descripción del Footer</label>
                  <textarea 
                    id="footerDescription" 
                    formControlName="footerDescription" 
                    rows="3"
                    class="w-full px-4 py-3 bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all resize-none"
                  ></textarea>
               </div>
            </div>

            <!-- Certificate settings -->
            <div>
               <h2 class="text-xl font-bold text-zinc-900 border-b pb-2 mb-6">Configuración de Certificados</h2>
               <div class="space-y-6">
                  <div>
                    <label for="certificateAddress" class="block text-sm font-bold text-zinc-900 mb-2">Dirección a mostrar en el Certificado</label>
                    <input type="text" id="certificateAddress" formControlName="certificateAddress" class="w-full px-4 py-3 bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all">
                  </div>
                  <div>
                    <label for="certificateAdditionalInfo" class="block text-sm font-bold text-zinc-900 mb-2">Información Adicional (Texto Libre)</label>
                    <textarea 
                      id="certificateAdditionalInfo" 
                      formControlName="certificateAdditionalInfo" 
                      rows="3"
                      class="w-full px-4 py-3 bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all resize-none"
                    ></textarea>
                  </div>
               </div>
            </div>

            <!-- Social Networks settings -->
            <div>
               <h2 class="text-xl font-bold text-zinc-900 border-b pb-2 mb-6">Redes Sociales</h2>
               <div class="space-y-6">
                  <div>
                    <label for="socialInstagram" class="block text-sm font-bold text-zinc-900 mb-2">Instagram URL</label>
                    <input type="url" id="socialInstagram" formControlName="socialInstagram" class="w-full px-4 py-3 bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all" placeholder="Ej. https://instagram.com/tuPerfil">
                  </div>
                  <div>
                    <label for="socialYoutube" class="block text-sm font-bold text-zinc-900 mb-2">YouTube URL</label>
                    <input type="url" id="socialYoutube" formControlName="socialYoutube" class="w-full px-4 py-3 bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all" placeholder="Ej. https://youtube.com/@tuCanal">
                  </div>
                  <div>
                    <label for="socialFacebook" class="block text-sm font-bold text-zinc-900 mb-2">Facebook URL</label>
                    <input type="url" id="socialFacebook" formControlName="socialFacebook" class="w-full px-4 py-3 bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all" placeholder="Ej. https://facebook.com/tuPagina">
                  </div>
               </div>
            </div>

            <div class="pt-6 mt-8 border-t border-zinc-100 flex justify-end gap-3">
              <button 
                type="button" 
                (click)="resetForm()"
                class="px-6 py-3 rounded-xl font-bold text-zinc-700 bg-zinc-100 hover:bg-zinc-200 transition-colors"
              >
                Cancelar
              </button>
              <button 
                type="submit" 
                [disabled]="settingsForm.pristine && !logoChanged()"
                class="px-6 py-3 rounded-xl font-bold text-white bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300 disabled:cursor-not-allowed transition-colors shadow-lg"
              >
                Guardar Cambios
              </button>
            </div>
            
            @if (showSuccessMsg()) {
              <div class="fixed bottom-8 right-8 p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2 shadow-xl z-[150]">
                <mat-icon>check_circle</mat-icon>
                <span class="font-medium">Configuración guardada exitosamente.</span>
              </div>
            }

          </form>
        </div>

      </div>
    </div>

    <!-- Live Editor Overlay -->
    @if (isLiveEditorOpen()) {
      <div class="fixed inset-0 z-[300] bg-zinc-900 flex animate-in fade-in duration-200">
        <!-- Sidebar Form -->
        <div class="w-full md:w-[450px] bg-white flex flex-col shadow-2xl h-full border-r border-zinc-200 shrink-0">
          <div class="p-6 border-b border-zinc-100 flex items-center justify-between">
            <div>
              <h2 class="text-xl font-bold text-zinc-900">Editor en Vivo</h2>
              <p class="text-xs text-zinc-500">Los cambios se aplican enseguida</p>
            </div>
            <button (click)="closeLiveEditor()" class="p-2 hover:bg-zinc-100 rounded-lg text-zinc-500 hover:text-zinc-900 transition-colors">
              <mat-icon>close</mat-icon>
            </button>
          </div>
          <div class="flex-1 overflow-y-auto p-6">
            <form [formGroup]="settingsForm" class="space-y-6">
              <div>
                <label class="block text-sm font-bold text-zinc-900 mb-1">Nombre del Sitio</label>
                <input type="text" formControlName="siteName" class="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm">
              </div>
              <div>
                <label class="block text-sm font-bold text-zinc-900 mb-1">Tema (Claro/Oscuro)</label>
                <select formControlName="theme" class="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm">
                  <option value="light">Claro</option>
                  <option value="dark">Oscuro</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-bold text-zinc-900 mb-1">Texto "Sobre Nosotros"</label>
                <textarea formControlName="aboutUsText" rows="3" class="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none resize-none text-sm"></textarea>
              </div>
              <div>
                <label class="block text-sm font-bold text-zinc-900 mb-1">URL Imagen "Sobre Nosotros"</label>
                <input type="text" formControlName="aboutUsImageUrl" class="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm">
              </div>
              <div>
                <label class="block text-sm font-bold text-zinc-900 mb-1">Pie de página</label>
                <textarea formControlName="footerDescription" rows="2" class="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none resize-none text-sm"></textarea>
              </div>
              <div class="pt-4 border-t border-zinc-100">
                <h3 class="font-bold text-zinc-900 mb-3 text-sm">Información de Contacto</h3>
                <div class="space-y-3">
                  <div>
                    <label class="block text-xs font-bold text-zinc-700 mb-1">Email</label>
                    <input type="text" formControlName="contactEmail" class="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm">
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-zinc-700 mb-1">Teléfono</label>
                    <input type="text" formControlName="contactPhone" class="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm">
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-zinc-700 mb-1">Dirección</label>
                    <input type="text" formControlName="contactAddress" class="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm">
                  </div>
                </div>
              </div>
              <div class="pt-4 border-t border-zinc-100">
                <h3 class="font-bold text-zinc-900 mb-3 text-sm">Redes Sociales</h3>
                <div class="space-y-3">
                  <div>
                    <label class="block text-xs font-bold text-zinc-700 mb-1">Instagram</label>
                    <input type="url" formControlName="socialInstagram" class="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm">
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-zinc-700 mb-1">YouTube</label>
                    <input type="url" formControlName="socialYoutube" class="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm">
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-zinc-700 mb-1">Facebook</label>
                    <input type="url" formControlName="socialFacebook" class="w-full px-3 py-2 bg-zinc-50 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm">
                  </div>
                </div>
              </div>
            </form>
          </div>
          <div class="p-6 border-t border-zinc-100 bg-zinc-50 flex gap-3">
            <button (click)="cancelLiveEditor()" class="flex-1 py-2 rounded-xl font-bold border border-zinc-300 text-zinc-700 bg-white hover:bg-zinc-100 transition-colors text-sm">
              Cancelar
            </button>
            <button (click)="saveLiveEditor()" class="flex-1 py-2 rounded-xl font-bold text-white bg-purple-600 hover:bg-purple-700 shadow-md transition-colors text-sm">
              Guardar
            </button>
          </div>
        </div>

        <!-- Live Preview Area -->
        <div class="flex-1 bg-zinc-200 relative overflow-hidden flex flex-col">
          <!-- Frame controls -->
          <div class="absolute top-0 inset-x-0 h-10 bg-zinc-800 flex items-center justify-center gap-2 z-20">
             <div class="w-2 h-2 rounded-full bg-red-400"></div>
             <div class="w-2 h-2 rounded-full bg-yellow-400"></div>
             <div class="w-2 h-2 rounded-full bg-green-400"></div>
             <span class="ml-4 text-xs font-mono text-zinc-400">Vista Previa (Resolución de Escritorio)</span>
          </div>
          <div class="mt-10 flex-1 overflow-y-auto bg-white" [class.theme-dark]="settingsForm.value.theme === 'dark'">
            <div class="pointer-events-none min-h-full flex flex-col">
              <app-navbar></app-navbar>
              <main class="flex-grow">
                <app-home></app-home>
              </main>
              <app-footer></app-footer>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class SettingsComponent implements OnInit, OnDestroy {
  fb = inject(FormBuilder);
  settingsService = inject(AppSettingsService);
  swal = inject(SweetAlertService);
  
  settingsForm = this.fb.group({
    siteName: ['', Validators.required],
    aboutUsText: [''],
    aboutUsImageUrl: [''],
    contactEmail: [''],
    contactPhone: [''],
    contactAddress: [''],
    footerDescription: [''],
    theme: ['light'],
    certificateAddress: [''],
    certificateAdditionalInfo: [''],
    socialInstagram: [''],
    socialYoutube: [''],
    socialFacebook: ['']
  });

  logoPreview = signal<string | null>(null);
  logoChanged = signal(false);
  showSuccessMsg = signal(false);
  isLiveEditorOpen = signal(false);

  private valChangesSub?: Subscription;
  private originalVals: any = null;

  ngOnInit() {
    this.populateForm();
  }

  ngOnDestroy() {
    if (this.valChangesSub) {
      this.valChangesSub.unsubscribe();
    }
    if (this.originalVals) {
      this.cancelLiveEditor();
    }
  }

  openLiveEditor() {
    this.originalVals = this.settingsForm.value;
    this.isLiveEditorOpen.set(true);
    
    this.valChangesSub = this.settingsForm.valueChanges.subscribe(vals => {
      this.settingsService.settings.set({
        ...this.settingsService.settings(),
        siteName: vals.siteName || '',
        aboutUsText: vals.aboutUsText || '',
        aboutUsImageUrl: vals.aboutUsImageUrl || '',
        footerDescription: vals.footerDescription || '',
        theme: (vals.theme as 'light'|'dark') || 'light',
        contactEmail: vals.contactEmail || '',
        contactPhone: vals.contactPhone || '',
        contactAddress: vals.contactAddress || '',
        certificateAddress: vals.certificateAddress || '',
        certificateAdditionalInfo: vals.certificateAdditionalInfo || '',
        socialInstagram: vals.socialInstagram || '',
        socialYoutube: vals.socialYoutube || '',
        socialFacebook: vals.socialFacebook || ''
      });
    });
  }

  closeLiveEditor() {
    this.cancelLiveEditor();
  }

  cancelLiveEditor() {
    if (this.valChangesSub) {
      this.valChangesSub.unsubscribe();
      this.valChangesSub = undefined;
    }
    if (this.originalVals) {
      this.settingsForm.patchValue(this.originalVals);
      this.settingsService.settings.set({
        ...this.settingsService.settings(),
        siteName: this.originalVals.siteName || '',
        aboutUsText: this.originalVals.aboutUsText || '',
        aboutUsImageUrl: this.originalVals.aboutUsImageUrl || '',
        footerDescription: this.originalVals.footerDescription || '',
        theme: (this.originalVals.theme as 'light'|'dark') || 'light',
        contactEmail: this.originalVals.contactEmail || '',
        contactPhone: this.originalVals.contactPhone || '',
        contactAddress: this.originalVals.contactAddress || '',
        certificateAddress: this.originalVals.certificateAddress || '',
        certificateAdditionalInfo: this.originalVals.certificateAdditionalInfo || '',
        socialInstagram: this.originalVals.socialInstagram || '',
        socialYoutube: this.originalVals.socialYoutube || '',
        socialFacebook: this.originalVals.socialFacebook || ''
      });
      this.originalVals = null;
    }
    this.isLiveEditorOpen.set(false);
  }

  async saveLiveEditor() {
    const confirm = await this.swal.confirm('¿Guardar cambios?', '¿Deseas aplicar estos ajustes globales a la plataforma?');
    if (confirm) {
      this.saveSettings();
      if (this.valChangesSub) {
        this.valChangesSub.unsubscribe();
        this.valChangesSub = undefined;
      }
      this.originalVals = null;
      this.isLiveEditorOpen.set(false);
    }
  }

  populateForm() {
    this.settingsForm.patchValue({
      siteName: this.settingsService.siteName(),
      aboutUsText: this.settingsService.aboutUsText(),
      aboutUsImageUrl: this.settingsService.aboutUsImageUrl(),
      contactEmail: this.settingsService.contactEmail(),
      contactPhone: this.settingsService.contactPhone(),
      contactAddress: this.settingsService.contactAddress(),
      footerDescription: this.settingsService.footerDescription(),
      theme: this.settingsService.theme(),
      certificateAddress: this.settingsService.certificateAddress(),
      certificateAdditionalInfo: this.settingsService.certificateAdditionalInfo(),
      socialInstagram: this.settingsService.socialInstagram(),
      socialYoutube: this.settingsService.socialYoutube(),
      socialFacebook: this.settingsService.socialFacebook()
    });
    this.logoPreview.set(this.settingsService.siteLogo());
  }

  onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.logoPreview.set(reader.result as string);
        this.logoChanged.set(true);
      };
      reader.readAsDataURL(file);
    }
  }

  resetForm() {
    this.populateForm();
    this.logoChanged.set(false);
  }

  async confirmSave() {
    const confirm = await this.swal.confirm('¿Guardar configuración?', '¿Estás seguro de que deseas actualizar los ajustes globales del sitio?');
    if (confirm) {
      this.saveSettings();
    }
  }

  saveSettings() {
    if (this.settingsForm.valid) {
      const vals = this.settingsForm.value;
      const newSettings: Partial<AppSettings> = {
        siteName: vals.siteName || '',
        aboutUsText: vals.aboutUsText || '',
        aboutUsImageUrl: vals.aboutUsImageUrl || '',
        contactEmail: vals.contactEmail || '',
        contactPhone: vals.contactPhone || '',
        contactAddress: vals.contactAddress || '',
        footerDescription: vals.footerDescription || '',
        theme: (vals.theme as 'light'|'dark') || 'light',
        certificateAddress: vals.certificateAddress || '',
        certificateAdditionalInfo: vals.certificateAdditionalInfo || '',
        socialInstagram: vals.socialInstagram || '',
        socialYoutube: vals.socialYoutube || '',
        socialFacebook: vals.socialFacebook || '',
        siteLogo: this.logoPreview()
      };
      
      this.settingsService.updateSettings(newSettings);
      
      this.logoChanged.set(false);
      this.settingsForm.markAsPristine();
      
      this.swal.toast('Configuración guardada exitosamente');
    }
  }
}
