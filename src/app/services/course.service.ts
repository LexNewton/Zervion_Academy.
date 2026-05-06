import { Injectable, signal, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Course } from '../models/types';
// IMPORTANTE PARA MYSQL: Descomentar la siguiente línea para usar HttpClient
// import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private platformId = inject(PLATFORM_ID);
  
  // IMPORTANTE PARA MYSQL: Inyectar HttpClient en el constructor
  // constructor(private http: HttpClient) {}

  // Datos de prueba (Mock). Cuando conectes con MySQL, estos datos vendrán de tu base de datos.
  private readonly defaultMockCourses: Course[] = [
    {
      id: 'c1',
      title: 'Belleza y Cuidado Personal',
      shortDescription: 'Aprende las técnicas fundamentales de belleza y cuidado personal.',
      fullDescription: 'Este curso te capacitará en las últimas tendencias de belleza, cuidado de la piel, y técnicas de salón profesional. Ideal para quienes buscan emprender en el mundo de la estética.',
      imageUrl: 'https://images.pexels.com/photos/3373736/pexels-photo-3373736.jpeg?auto=compress&cs=tinysrgb&w=800',
      duration: '3 meses',
      level: 'Básico a Intermedio',
      learningObjectives: [
        'Identificar los diferentes tipos de piel y sus cuidados específicos.',
        'Dominar técnicas de limpieza facial profunda.',
        'Aplicar tratamientos estéticos básicos de salón.',
        'Manejar protocolos de higiene y seguridad en el entorno de trabajo.'
      ],
      certificateTemplateId: 'blue',
      modules: [
        {
          id: 'm1',
          title: 'Cuidado de la piel',
          lessons: [
            { id: 'l1', title: 'Introducción a la Belleza', type: 'video', duration: '15 min', url: 'https://www.youtube.com/watch?v=Fj-yZ7P_3H4' },
            { id: 'l2', title: 'Tipos de cutis', type: 'document', duration: '10 min', documentUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' },
            { id: 'l3', title: 'Cuidado de la piel paso a paso', type: 'video', duration: '25 min', url: 'https://www.youtube.com/watch?v=a3mSXXcKqTo' }
          ],
          quizData: {
            'q_c1_m1': {
              examType: 'manual',
              questions: [
                { id: 'q1', question: '¿Cuál es el primer paso en la limpieza facial?', options: ['Maquillar', 'Exfoliar', 'Desmaquillar', 'Tonificar'], correctOptionIndex: 2 },
                { id: 'q2', question: '¿Qué tipo de piel requiere más hidratación?', options: ['Grasa', 'Mixta', 'Seca', 'Normal'], correctOptionIndex: 2 },
                { id: 'q3', question: 'La exfoliación debe realizarse:', options: ['Todos los días', 'Una o dos veces por semana', 'Una vez al año', 'Nunca'], correctOptionIndex: 1 }
              ]
            }
          }
        },
        {
          id: 'm2',
          title: 'Técnicas de salón',
          lessons: [
            { id: 'l4', title: 'Herramientas básicas', type: 'video', duration: '20 min', url: 'https://www.youtube.com/watch?v=1F_U74P1-fQ' },
            { id: 'l5', title: 'Evaluación del módulo', type: 'quiz', duration: '15 min' }
          ],
          quizData: {
            'l5': {
              examType: 'manual',
              questions: [
                { id: 'q1', question: '¿Cómo se debe esterilizar el instrumental?', options: ['Con agua fría', 'Con jabón neutro', 'En autoclave u horno', 'Con alcohol suave'], correctOptionIndex: 2 },
                { id: 'q2', question: '¿Qué es lo más importante en el trato al cliente?', options: ['Vender productos caros', 'Escuchar sus necesidades y ser cordial', 'Trabajar en silencio total', 'Hacer el trabajo muy rápido'], correctOptionIndex: 1 },
                { id: 'q3', question: '¿Qué herramienta se usa para el corte base?', options: ['Navaja', 'Tijera microdentada', 'Tijera de esculpir', 'Máquina al ras'], correctOptionIndex: 1 }
              ]
            }
          }
        }
      ]
    },
    {
      id: 'c2',
      title: 'Uñas Acrílicas',
      shortDescription: 'Domina el arte de las uñas acrílicas, esculpidas y diseño.',
      fullDescription: 'Conviértete en un profesional del Nail Art. Aprenderás preparación de la uña, aplicación de acrílico, limado perfecto y diseños en tendencia.',
      imageUrl: 'https://images.unsplash.com/photo-1519014816548-bf5fe459e366?auto=format&fit=crop&w=800&q=80',
      duration: '2 meses',
      level: 'Básico',
      learningObjectives: [
        'Conocer la anatomía de la uña natural.',
        'Realizar una correcta preparación y limpieza.',
        'Aplicar acrílico con técnica de perlas.',
        'Crear diseños básicos y en tendencia.'
      ],
      modules: [
        {
          id: 'm1',
          title: 'Anatomía y Preparación',
          lessons: [
            { id: 'l1', title: 'Anatomía de la uña', type: 'document', duration: '15 min', documentUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' },
            { id: 'l2', title: 'Preparación de la uña', type: 'video', duration: '30 min', url: 'https://www.youtube.com/watch?v=yW6FmS30jEM' }
          ]
        }
      ]
    },
    {
      id: 'c3',
      title: 'Auxiliar de Farmacia',
      shortDescription: 'Fórmate para asistir en la dispensación de medicamentos y atención en farmacias.',
      fullDescription: 'Adquiere los conocimientos necesarios sobre farmacología básica, atención al cliente, lectura de recetas y gestión de inventario en establecimientos farmacéuticos.',
      imageUrl: 'https://images.pexels.com/photos/5998499/pexels-photo-5998499.jpeg?auto=compress&cs=tinysrgb&w=800',
      duration: '6 meses',
      level: 'Intermedio',
      learningObjectives: [
        'Comprender conceptos básicos de farmacología.',
        'Asistir en la dispensación correcta de medicamentos.',
        'Interpretar recetas médicas.',
        'Manejar inventario y atención al cliente.'
      ],
      modules: [
        {
          id: 'm1',
          title: 'Fundamentos',
          lessons: [
            { id: 'l1', title: 'Farmacología básica', type: 'video', duration: '45 min', url: 'https://www.youtube.com/watch?v=-q32kmbSjJk' }
          ]
        }
      ]
    },
    {
      id: 'c4',
      title: 'Informática Básica',
      shortDescription: 'Aprende a manejar la computadora, ofimática e internet desde cero.',
      fullDescription: 'Curso esencial para dominar Windows, Microsoft Office (Word, Excel, PowerPoint) y navegación segura por internet. Imprescindible para cualquier trabajo hoy en día.',
      imageUrl: 'https://images.pexels.com/photos/1714208/pexels-photo-1714208.jpeg?auto=compress&cs=tinysrgb&w=800',
      duration: '2 meses',
      level: 'Básico',
      learningObjectives: [
        'Manejar el sistema operativo Windows.',
        'Crear documentos en Microsoft Word.',
        'Elaborar hojas de cálculo en Excel.',
        'Navegar por internet de forma segura.'
      ],
      modules: [
        {
          id: 'm1',
          title: 'Sistema Operativo y Ofimática',
          lessons: [
            { id: 'l1', title: 'Introducción a Windows', type: 'video', duration: '30 min', url: 'https://www.youtube.com/watch?v=GjMqQ_mX4vM' },
            { id: 'l2', title: 'Conceptos básicos de Word', type: 'document', duration: '20 min', documentUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' }
          ]
        }
      ]
    },
    {
      id: 'c5',
      title: 'Inglés Básico',
      shortDescription: 'Inicia tu aprendizaje del idioma inglés con bases sólidas.',
      fullDescription: 'Aprende vocabulario, gramática básica y pronunciación para comunicarte en situaciones cotidianas. El primer paso para ser bilingüe.',
      imageUrl: 'https://images.pexels.com/photos/256417/pexels-photo-256417.jpeg?auto=compress&cs=tinysrgb&w=800',
      duration: '4 meses',
      level: 'Básico',
      learningObjectives: [
        'Saludar y presentarse en inglés.',
        'Usar el verbo To Be correctamente.',
        'Adquirir vocabulario cotidiano.',
        'Mantener conversaciones básicas.'
      ],
      modules: [
        {
          id: 'm1',
          title: 'Bases del Idioma',
          lessons: [
            { id: 'l1', title: 'Saludos y presentaciones', type: 'video', duration: '25 min', url: 'https://www.youtube.com/watch?v=MhYcDI1a7f0' }
          ]
        }
      ]
    },
    {
      id: 'c6',
      title: 'Masaje Profesional',
      shortDescription: 'Técnicas de masaje relajante, descontracturante y terapéutico.',
      fullDescription: 'Descubre el arte de la masoterapia. Aprenderás anatomía básica y diferentes técnicas de masaje para aliviar el estrés y dolores musculares.',
      imageUrl: 'https://images.pexels.com/photos/3997989/pexels-photo-3997989.jpeg?auto=compress&cs=tinysrgb&w=800',
      duration: '3 meses',
      level: 'Intermedio',
      learningObjectives: [
        'Conocer la anatomía muscular básica.',
        'Aplicar técnicas de masaje relajante.',
        'Realizar masajes descontracturantes.',
        'Mantener la ética profesional.'
      ],
      modules: [
        {
          id: 'm1',
          title: 'Introducción a la Masoterapia',
          lessons: [
            { id: 'l1', title: 'Anatomía y fisiología', type: 'reading', duration: '30 min', documentUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' },
            { id: 'l2', title: 'Técnicas básicas', type: 'video', duration: '40 min', url: 'https://www.youtube.com/watch?v=D-aZ_3Z92cI' }
          ]
        }
      ]
    },
    {
      id: 'c7',
      title: 'Corte y Peinado',
      shortDescription: 'Técnicas modernas de corte de cabello y estilismo.',
      fullDescription: 'Aprende a realizar cortes de cabello para damas, caballeros y niños, así como técnicas de secado, planchado y peinados para eventos.',
      imageUrl: 'https://images.pexels.com/photos/1319460/pexels-photo-1319460.jpeg?auto=compress&cs=tinysrgb&w=800',
      duration: '4 meses',
      level: 'Básico a Intermedio',
      learningObjectives: [
        'Aplicar técnicas de visagismo.',
        'Realizar cortes de cabello modernos.',
        'Dominar el secado y planchado.',
        'Crear peinados de gala.'
      ],
      modules: [
        {
          id: 'm1',
          title: 'Fundamentos del Estilismo',
          lessons: [
            { id: 'l1', title: 'Visagismo', type: 'video', duration: '20 min', url: 'https://www.youtube.com/watch?v=G8h3lB4s6dI' }
          ]
        }
      ]
    },
    {
      id: 'c8',
      title: 'Maquillaje Profesional',
      shortDescription: 'Conviértete en un Make-up Artist profesional.',
      fullDescription: 'Desde maquillaje social hasta técnicas avanzadas para fotografía y eventos. Aprende sobre colorimetría, tipos de piel y contornos.',
      imageUrl: 'https://images.pexels.com/photos/3373746/pexels-photo-3373746.jpeg?auto=compress&cs=tinysrgb&w=800',
      duration: '3 meses',
      level: 'Intermedio',
      learningObjectives: [
        'Preparar la piel correctamente.',
        'Aplicar teoría de colorimetría.',
        'Realizar maquillaje social.',
        'Crear looks para novias.'
      ],
      modules: [
        {
          id: 'm1',
          title: 'Bases del Maquillaje',
          lessons: [
            { id: 'l1', title: 'Preparación de la piel', type: 'video', duration: '35 min', url: 'https://www.youtube.com/watch?v=R954zQoQ85Q' }
          ]
        }
      ]
    },
    {
      id: 'c9',
      title: 'Barbería Moderna',
      shortDescription: 'El arte del corte masculino y arreglo de barba.',
      fullDescription: 'Domina el uso de la máquina, tijera y navaja. Aprenderás los cortes clásicos y las últimas tendencias en barbería urbana.',
      imageUrl: 'https://images.pexels.com/photos/2080074/pexels-photo-2080074.jpeg?auto=compress&cs=tinysrgb&w=800',
      duration: '3 meses',
      level: 'Básico',
      learningObjectives: [
        'Manejar herramientas de barbería.',
        'Realizar cortes clásicos.',
        'Crear fades y degradados.',
        'Arreglar y perfilar barbas.'
      ],
      modules: [
        {
          id: 'm1',
          title: 'Iniciación a la Barbería',
          lessons: [
            { id: 'l1', title: 'Manejo de herramientas', type: 'video', duration: '25 min', url: 'https://www.youtube.com/watch?v=UqQ3Z1Nn8Jc' }
          ]
        }
      ]
    },
    {
      id: 'c10',
      title: 'Repostería Creativa',
      shortDescription: 'Aprende a hornear y decorar pasteles y postres deliciosos.',
      fullDescription: 'Curso práctico donde aprenderás a elaborar bizcochos, galletas, postres fríos y técnicas de decoración con fondant y buttercream.',
      imageUrl: 'https://images.pexels.com/photos/2144111/pexels-photo-2144111.jpeg?auto=compress&cs=tinysrgb&w=800',
      duration: '4 meses',
      level: 'Básico a Intermedio',
      learningObjectives: [
        'Elaborar masas básicas.',
        'Preparar cremas y rellenos.',
        'Decorar con boquillas.',
        'Manejar el fondant.'
      ],
      modules: [
        {
          id: 'm1',
          title: 'Masas y Horneado',
          lessons: [
            { id: 'l1', title: 'Masas básicas', type: 'video', duration: '40 min', url: 'https://www.youtube.com/watch?v=sTJ7OmsRKTs' }
          ]
        }
      ]
    },
    {
      id: 'c11',
      title: 'Decoración de Eventos',
      shortDescription: 'Crea ambientes mágicos para fiestas y celebraciones.',
      fullDescription: 'Aprende sobre teoría del color, arreglos florales, decoración con globos y montaje de mesas de postres para todo tipo de eventos.',
      imageUrl: 'https://images.pexels.com/photos/50675/banquet-wedding-reception-50675.jpeg?auto=compress&cs=tinysrgb&w=800',
      duration: '3 meses',
      level: 'Básico',
      learningObjectives: [
        'Aplicar teoría del color y diseño.',
        'Crear arte con globos.',
        'Elaborar arreglos florales.',
        'Realizar montaje de eventos.'
      ],
      modules: [
        {
          id: 'm1',
          title: 'Diseño y Decoración',
          lessons: [
            { id: 'l1', title: 'Teoría del color', type: 'document', duration: '20 min', documentUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' }
          ]
        }
      ]
    },
    {
      id: 'c12',
      title: 'Contabilidad Básica',
      shortDescription: 'Fundamentos contables para negocios y finanzas personales.',
      fullDescription: 'Entiende los principios de la contabilidad, manejo de libros, ingresos, egresos y elaboración de estados financieros básicos.',
      imageUrl: 'https://images.pexels.com/photos/53621/calculator-calculation-insurance-finance-53621.jpeg?auto=compress&cs=tinysrgb&w=800',
      duration: '3 meses',
      level: 'Intermedio',
      learningObjectives: [
        'Entender principios de contabilidad.',
        'Manejar libro diario y mayor.',
        'Realizar conciliación bancaria.',
        'Elaborar estados financieros.'
      ],
      modules: [
        {
          id: 'm1',
          title: 'Principios Contables',
          lessons: [
            { id: 'l1', title: 'Introducción a la contabilidad', type: 'video', duration: '35 min', url: 'https://www.youtube.com/watch?v=1F_U74P1-fQ' }
          ]
        }
      ]
    }
  ];

  courses = signal<Course[]>([]);

  constructor() {
    this.loadCourses();
  }
  
  private loadCourses() {
    let stored = null;
    let storedVersion = null;
    if (isPlatformBrowser(this.platformId)) {
       stored = localStorage.getItem('app_courses');
       storedVersion = localStorage.getItem('app_courses_version');
    }
    const CURRENT_VERSION = '1.1';
    let loadedCourses = this.defaultMockCourses;
    
    if (stored && storedVersion === CURRENT_VERSION) {
      try {
        loadedCourses = JSON.parse(stored);
      } catch (e) {
        console.error('Error parsing stored courses');
      }
    } else {
        loadedCourses = this.defaultMockCourses.map(course => {
          const updatedCourse = { ...course };
          updatedCourse.modules = updatedCourse.modules?.map((module, mIndex) => {
            const lessons = module.lessons || [];
            const hasQuiz = lessons.some(l => l.type === 'quiz');
            const newModule = { ...module };
            
            const quizId = `q_${course.id}_${module.id}`;
            
            if (!hasQuiz) {
              newModule.lessons = [
                ...newModule.lessons,
                {
                  id: quizId,
                  title: `Evaluación del módulo ${mIndex + 1}`,
                  type: 'quiz',
                  duration: '15 min'
                }
              ];
            }
            
            // Si el módulo no tiene quizData, inyectamos una por defecto
            if (!newModule.quizData || Object.keys(newModule.quizData).length === 0) {
              const targetQuizId = newModule.lessons.find(l => l.type === 'quiz')?.id || quizId;
              newModule.quizData = newModule.quizData || {};
              newModule.quizData[targetQuizId] = {
                examType: 'manual',
                questions: [
                  { id: 'q1', question: `¿Qué concepto principal se explora en el módulo "${module.title}"?`, options: ['Fundamentos básicos', 'Prácticas incorrectas', 'Conceptos irrelevantes', 'Ninguna de las opciones'], correctOptionIndex: 0 },
                  { id: 'q2', question: 'Según el material de estudio, ¿cuál es el paso más importante?', options: ['Saltarse la teoría', 'Preparación adecuada y revisión', 'Hacer todo rápido', 'Evitar usar herramientas'], correctOptionIndex: 1 },
                  { id: 'q3', question: 'Para aprobar este módulo debes:', options: ['No hacer nada', 'Ver el contenido superficialmente', 'Aprender y aplicar correctamente los conocimientos presentados', 'Sólo asistir a la primera lección'], correctOptionIndex: 2 }
                ]
              };
            }
            return newModule;
          });
          return updatedCourse;
        });
      // Save initial loaded courses
      this.saveCoursesToStorage(loadedCourses);
    }
    this.courses.set(loadedCourses);
  }

  private saveCoursesToStorage(coursesToSave: Course[]) {
    if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem('app_courses', JSON.stringify(coursesToSave));
        localStorage.setItem('app_courses_version', '1.1');
    }
  }

  getCourseById(id: string): Course | undefined {
    return this.courses().find(c => c.id === id);
  }

  addCourse(course: Omit<Course, 'id'>) {
    try {
      const newCourse: Course = {
        ...course,
        id: 'c_' + Date.now() + Math.random().toString(36).substr(2, 5),
      };
      const updated = [...this.courses(), newCourse];
      this.courses.set(updated);
      this.saveCoursesToStorage(updated);
      return true;
    } catch (e) {
      console.error('Error adding course', e);
      return false;
    }
  }

  updateCourse(id: string, partialCourse: Partial<Course>) {
    try {
      const updated = this.courses().map(c => 
        c.id === id ? { ...c, ...partialCourse } : c
      );
      this.courses.set(updated);
      this.saveCoursesToStorage(updated);
      return true;
    } catch (e) {
      console.error('Error updating course', e);
      return false;
    }
  }

  deleteCourse(id: string) {
    try {
      const updated = this.courses().filter(c => c.id !== id);
      this.courses.set(updated);
      this.saveCoursesToStorage(updated);
      return true;
    } catch (e) {
      console.error('Error deleting course', e);
      return false;
    }
  }
}
