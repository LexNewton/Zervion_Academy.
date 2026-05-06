import { Injectable, signal, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CertificateTemplate } from '../models/types';

@Injectable({
  providedIn: 'root'
})
export class CertificateService {
  private platformId = inject(PLATFORM_ID);

  private readonly sharedHtml = `<div class="cert-wrapper">
  <div class="cert-border">
     <div class="corner-polygon corner-left-dark"></div>
     <div class="corner-polygon corner-left-light"></div>
     <div class="corner-polygon corner-right-dark"></div>
     <div class="corner-polygon corner-right-light"></div>
     
     <div class="cert-content">
       <div class="cert-header">
         <div class="cert-logo">
            <img src="{{logoUrl}}" alt="Logo" />
         </div>
         <h1 class="cert-title">CERTIFICADO</h1>
         <p class="cert-subtitle">DE APROBACIÓN</p>
       </div>
       
       <div class="cert-presented-banner">
          <span>ESTE CERTIFICADO SE OTORGA CON ORGULLO A</span>
       </div>
       
       <h2 class="cert-name">{{studentName}}</h2>
       
       <div class="cert-text">
         Por haber completado satisfactoriamente los requisitos académicos y prácticos exigidos en el programa de formación profesional:
         <br><br>
         <strong style="color: #333; font-size: 1.2rem; display: block; margin-bottom: 5px;">{{courseName}}</strong>
         <span class="duration-text">Duración total: {{courseDuration}}</span>
       </div>
       
       <div class="cert-footer">
         <div class="sig-box">
            <div class="line"></div>
            <p>FECHA: {{issueDate}}</p>
         </div>
         
         <div class="seal-container">
           <div class="seal-ribbon-left"></div>
           <div class="seal-ribbon-right"></div>
           <div class="seal-circle">
             <span class="seal-text-top">Zervion</span>
             <span class="seal-text-bottom">ÉXITO</span>
           </div>
         </div>
         
         <div class="sig-box">
            <div class="line"></div>
            <p>FIRMA AUTORIZADA</p>
         </div>
       </div>

       <div class="cert-qr-container">
          <img src="{{qrCode}}" alt="Verificación QR" />
          <p class="cert-id-tag">ID: {{certificateId}}</p>
       </div>
     </div>
  </div>
</div>`;

  private generateCss(mainColor: string, accentColor: string): string {
    return `:root {
  --main-color: ${mainColor};
  --accent-color: ${accentColor};
}

.cert-wrapper {
  width: 100%;
  height: 100%;
  padding: 30px;
  background: #f8fafc;
  box-sizing: border-box;
  font-family: 'Inter', sans-serif;
  color: #333;
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
}

.cert-border {
  position: relative;
  width: 100%;
  height: 100%;
  background: white;
  box-shadow: 0 10px 30px rgba(0,0,0,0.1);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 1;
  overflow: hidden;
  border: 1px solid #e2e8f0;
}

.corner-polygon {
  position: absolute;
  top: 0;
  bottom: 0;
  z-index: 0;
}

.corner-left-dark {
  left: 0;
  width: 25%;
  background: #1e293b;
  clip-path: polygon(0 0, 30% 0, 70% 100%, 0 100%);
}

.corner-left-light {
  left: 0;
  width: 20%;
  background: var(--main-color);
  clip-path: polygon(0 0, 100% 0, 40% 100%, 0 100%);
}

.corner-right-dark {
  right: 0;
  width: 25%;
  background: #1e293b;
  clip-path: polygon(70% 0, 100% 0, 100% 100%, 30% 100%);
}

.corner-right-light {
  right: 0;
  width: 20%;
  background: var(--main-color);
  clip-path: polygon(60% 0, 100% 0, 100% 100%, 0 100%);
}

.cert-content {
  position: relative;
  z-index: 10;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 100%;
  padding: 40px 100px;
  text-align: center;
}

.cert-logo {
  margin-bottom: 15px;
}

.cert-logo img {
  height: 60px;
  object-fit: contain;
}

.cert-header {
  margin-bottom: 20px;
}

.cert-title {
  font-family: 'Inter', sans-serif;
  font-size: 3.5rem;
  font-weight: 800;
  color: #111;
  letter-spacing: 5px;
  margin: 0;
  line-height: 1;
  text-transform: uppercase;
}

.cert-subtitle {
  font-size: 0.9rem;
  letter-spacing: 8px;
  color: var(--main-color);
  margin: 5px 0 0 0;
  text-transform: uppercase;
  font-weight: 600;
}

.cert-presented-banner {
  background: var(--main-color);
  color: white;
  padding: 6px 40px;
  font-size: 0.8rem;
  letter-spacing: 2px;
  font-weight: 600;
  margin-bottom: 25px;
  text-transform: uppercase;
  border-radius: 4px;
}

.cert-name {
  font-family: 'Playfair Display', serif;
  font-size: 4.5rem;
  color: #111;
  font-weight: 700;
  margin: 0 0 20px;
  border-bottom: 2px solid #e2e8f0;
  padding: 0 40px 5px;
  min-width: 60%;
  display: inline-block;
}

.cert-text {
  font-size: 0.95rem;
  color: #4b5563;
  max-width: 700px;
  line-height: 1.6;
  margin-bottom: 30px;
}

.duration-text {
  font-size: 0.9rem;
  font-weight: 600;
  color: #6b7280;
}

.cert-footer {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  width: 100%;
  position: relative;
  margin-top: 20px;
}

.sig-box {
  width: 180px;
  text-align: center;
}

.sig-box .line {
  border-bottom: 1px solid #111;
  margin-bottom: 8px;
}

.sig-box p {
  font-size: 0.75rem;
  color: #111;
  font-weight: 700;
  margin: 0;
  letter-spacing: 1px;
}

.seal-container {
  position: relative;
  width: 110px;
  height: 110px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.seal-circle {
  width: 90px;
  height: 90px;
  background: linear-gradient(135deg, #fbbf24, #d97706);
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 4px double white;
  box-shadow: 0 4px 10px rgba(0,0,0,0.15);
  z-index: 10;
  color: white;
}

.seal-text-top {
  font-size: 1.2rem;
  font-weight: 800;
  line-height: 1;
}

.seal-text-bottom {
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 2px;
}

.seal-ribbon-left, .seal-ribbon-right {
  position: absolute;
  bottom: -20px;
  width: 25px;
  height: 50px;
  background: #d97706;
  z-index: 5;
}

.seal-ribbon-left {
  left: 20px;
  transform: rotate(15deg);
  clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%);
}

.seal-ribbon-right {
  right: 20px;
  transform: rotate(-15deg);
  clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%);
}

.cert-qr-container {
  position: absolute;
  bottom: 30px;
  right: 30px;
  text-align: center;
}

.cert-qr-container img {
  width: 70px;
  height: 70px;
  margin-bottom: 4px;
  border: 1px solid #f1f5f9;
  padding: 2px;
  background: white;
}

.cert-id-tag {
  font-size: 0.55rem;
  color: #94a3b8;
  margin: 0;
  font-family: monospace;
}`;
  }

  private defaultTemplates: CertificateTemplate[] = [
    {
      id: 'blue',
      name: 'Certificado Elegante (Azul)',
      html: this.sharedHtml,
      css: this.generateCss('#003366', '#001A33')
    },
    {
      id: 'red',
      name: 'Certificado Elegante (Rojo)',
      html: this.sharedHtml,
      css: this.generateCss('#8B0000', '#5C0000')
    },
    {
      id: 'green',
      name: 'Certificado Elegante (Verde)',
      html: this.sharedHtml,
      css: this.generateCss('#004D26', '#002613')
    }
  ];

  templates = signal<CertificateTemplate[]>(this.defaultTemplates);

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const stored = localStorage.getItem('zervion_templates');
      if (stored) {
        // Merge stored with defaults if any are missing.
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
           this.templates.set(parsed);
        } else {
           this.templates.set(this.defaultTemplates);
           localStorage.setItem('zervion_templates', JSON.stringify(this.defaultTemplates));
        }
      } else {
        localStorage.setItem('zervion_templates', JSON.stringify(this.defaultTemplates));
      }
    }
  }

  saveTemplate(template: CertificateTemplate) {
    const current = this.templates();
    const idx = current.findIndex(t => t.id === template.id);
    let updated;
    if (idx >= 0) {
      updated = [...current];
      updated[idx] = template;
    } else {
      updated = [...current, template];
    }
    this.templates.set(updated);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('zervion_templates', JSON.stringify(updated));
    }
  }

  deleteTemplate(id: string) {
    if (['red', 'blue', 'green'].includes(id)) return; // Cannot delete defaults
    const updated = this.templates().filter(t => t.id !== id);
    this.templates.set(updated);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('zervion_templates', JSON.stringify(updated));
    }
  }

  getTemplate(id: string): CertificateTemplate {
    return this.templates().find(t => t.id === id) || this.templates()[0];
  }
}
