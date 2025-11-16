// Mock data for electoral calendar - Moved to mockups folder
export interface ElectoralEvent {
  date: string;
  title: string;
  description: string;
  type: 'elecciones' | 'plazos' | 'miembros';
}

export const getElectoralEvents = (): ElectoralEvent[] => {
  return [
    {
      date: '2025-02-15',
      title: 'Apertura de inscripciones',
      description: 'Comienza el período de inscripción de candidatos',
      type: 'plazos',
    },
    {
      date: '2025-03-20',
      title: 'Cierre de inscripciones',
      description: 'Finaliza el período para inscribir nuevos candidatos',
      type: 'plazos',
    },
    {
      date: '2025-04-10',
      title: 'Designación de miembros de mesa',
      description: 'Se publican los nombres de los miembros de mesa designados',
      type: 'miembros',
    },
    {
      date: '2025-04-25',
      title: 'Último día para cambios de miembros',
      description: 'Vencimiento del plazo para solicitar cambios de integrantes',
      type: 'miembros',
    },
    {
      date: '2025-05-10',
      title: 'Campaña electoral - Inicio',
      description: 'Comienza el período de campaña política activa',
      type: 'plazos',
    },
    {
      date: '2025-05-24',
      title: 'Campaña electoral - Cierre',
      description: 'Finaliza el período de campaña 48 horas antes de las elecciones',
      type: 'plazos',
    },
    {
      date: '2025-05-26',
      title: 'Día de las Elecciones',
      description: 'Jornada electoral - Se realizan las votaciones',
      type: 'elecciones',
    },
    {
      date: '2025-05-27',
      title: 'Escrutinio definitivo',
      description: 'Conteo oficial de votos y proclamación de resultados',
      type: 'elecciones',
    },
    {
      date: '2025-06-05',
      title: 'Asunción de autoridades',
      description: 'Los electos asumen sus cargos',
      type: 'elecciones',
    },
  ];
};

export const getMonthDays = (year: number, month: number) => {
  const days = [];
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  for (let i = 1; i <= daysInMonth; i++) {
    days.push({
      day: i,
      date: new Date(year, month, i),
    });
  }
  
  return days;
};

export const isEventDate = (
  dateStr: string,
  events: ElectoralEvent[]
): ElectoralEvent[] => {
  return events.filter(event => event.date === dateStr);
};





