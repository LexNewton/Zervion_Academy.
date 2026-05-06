import { Component, Input, OnInit, inject, signal, ElementRef, OnDestroy } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { AppSettingsService } from '../services/app-settings.service';
import { CertificateService } from '../services/certificate.service';
import * as QRCode from 'qrcode';

@Component({
  selector: 'app-certificate',
  standalone: true,
  template: `
    <div class="certificate-wrapper" [class.print-mode]="isPrintMode">
      <div class="certificate-container">
        <div class="certificate-inner" [style.transform]="'scale(' + scale() + ')'" [innerHTML]="safeHtml()"></div>
      </div>
    </div>
    @if (showControls) {
      <div class="flex justify-end mt-4 w-full no-print">
        <button (click)="downloadPdf()" class="bg-amber-600 text-white px-5 py-2.5 rounded-xl font-bold shadow-md hover:bg-amber-700 transition flex items-center justify-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
          Imprimir / Guardar PDF
        </button>
      </div>
    }
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }
    
    .certificate-wrapper {
      position: relative;
      width: 100%;
      /* Usamos aspect-ratio para mantener la proporción ISO A4 (1.414) */
      aspect-ratio: 1.414 / 1;
      background: white;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }

    .certificate-container {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    
    .certificate-inner {
      width: 1123px;
      height: 794px;
      transform-origin: center center;
      flex-shrink: 0;
    }

    @media print {
      @page {
        size: landscape;
        margin: 0;
      }
      body {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      :host-context(body.printing-cert) * {
        /* Default everything hidden in body is handled globally, we just make sure OUR target is visible */
      }
    }
  `]
})
export class CertificateComponent implements OnInit, OnDestroy {
  settings = inject(AppSettingsService);
  certService = inject(CertificateService);
  sanitizer = inject(DomSanitizer);
  elRef = inject(ElementRef);
  
  @Input() templateId: string | undefined = undefined;
  @Input() studentName = 'Nombre Estudiante';
  @Input() courseName = 'Nombre del Curso';
  @Input() courseDuration = '100 horas';
  @Input() showControls = false;
  @Input() certificateId = '';
  
  currentDate = new Date();
  qrCodeDataUrl = '';
  isPrintMode = false;

  safeHtml = signal<SafeHtml>('');
  scale = signal<number>(1);
  private resizeObserver?: ResizeObserver;

  async ngOnInit() {
    if (!this.certificateId) {
      this.certificateId = Math.random().toString(36).substring(2, 10).toUpperCase() + '-' + this.currentDate.getFullYear();
    }
    await this.generateQr();
    this.renderTemplate();

    if (typeof window !== 'undefined' && 'ResizeObserver' in window) {
      this.resizeObserver = new ResizeObserver(entries => {
        for (const entry of entries) {
           // Dimensiones base del certificado A4: 1123x794
           const newScale = entry.contentRect.width / 1123;
           this.scale.set(newScale);
        }
      });
      // Observar cambios usando requestAnimationFrame para garantizar el dom element
      setTimeout(() => {
        const wrapper = this.elRef.nativeElement.querySelector('.certificate-wrapper');
        if (wrapper) {
          this.resizeObserver?.observe(wrapper);
        }
      }, 0);
    }
  }

  ngOnDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }

  async generateQr() {
    try {
      // we generate a QR with the certificate ID or a validation URL
      const validationUrl = window.location.origin + '/verify-certificate/' + this.certificateId;
      this.qrCodeDataUrl = await QRCode.toDataURL(validationUrl, { width: 150, margin: 1 });
    } catch (e) {
      console.error(e);
      // Fallback 1x1 transparent image
      this.qrCodeDataUrl = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    }
  }

  renderTemplate() {
    const template = this.certService.getTemplate(this.templateId || 'default_template');
    let html = template.html;
    
    // Replace variables
    html = html.replace(/\{\{logoUrl\}\}/g, this.settings.siteLogo() || 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=2670&auto=format&fit=crop');
    html = html.replace(/\{\{studentName\}\}/g, this.studentName);
    html = html.replace(/\{\{courseName\}\}/g, this.courseName);
    html = html.replace(/\{\{courseDuration\}\}/g, this.courseDuration);
    html = html.replace(/\{\{issueDate\}\}/g, this.currentDate.toLocaleDateString());
    html = html.replace(/\{\{certificateId\}\}/g, this.certificateId);
    html = html.replace(/\{\{qrCode\}\}/g, this.qrCodeDataUrl);
    html = html.replace(/\{\{address\}\}/g, this.settings.certificateAddress());
    html = html.replace(/\{\{additionalInfo\}\}/g, this.settings.certificateAdditionalInfo());

    const finalHtml = `<style>${template.css}</style>${html}`;
    this.safeHtml.set(this.sanitizer.bypassSecurityTrustHtml(finalHtml));
  }

  downloadPdf() {
    if (typeof window === 'undefined') return;
    
    // Get the HTML content of the certificate
    const certElement = this.elRef.nativeElement.querySelector('.certificate-container');
    if (!certElement) return;

    // Create a print container
    const printContainer = document.createElement('div');
    printContainer.className = 'print-container-global';
    printContainer.appendChild(certElement.cloneNode(true));

    document.body.appendChild(printContainer);
    
    // Hide original app root
    const rootNodes = document.querySelectorAll('app-root');
    rootNodes.forEach(node => (node as HTMLElement).style.display = 'none');
    
    // We give the browser a moment to apply the DOM changes
    setTimeout(() => {
      window.print();
      
      // Restore after print dialog closes
      rootNodes.forEach(node => (node as HTMLElement).style.display = '');
      document.body.removeChild(printContainer);
    }, 100);
  }
}
