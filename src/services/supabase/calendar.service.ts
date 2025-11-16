// src/services/supabase/calendar.service.ts

import { supabase } from './client';
import { CalendarioElectoralEvent, TareaMiembroMesa, CalendarioEvent } from '../../features/calendario/types';
import type { ElectoralEvent } from '../../mockups/electoral-data';

// Formatea la fecha a YYYY-MM-DD
const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toISOString().split('T')[0];
};

// Obtiene eventos del calendario electoral
export async function getCalendarioElectoralEvents(): Promise<CalendarioElectoralEvent[]> {
  const { data, error } = await supabase
    .from('calendario_electoral')
    .select('calendario_electoral_id, created_at, titulo, descripcion, categoria');

  if (error) {
    console.error('Error fetching electoral calendar events:', error);
    throw error;
  }

  return data.map(event => ({
    id: event.calendario_electoral_id,
    fecha: formatDate(event.created_at),
    titulo: event.titulo,
    descripcion: event.descripcion,
    categoria: event.categoria,
    tipo: 'electoral',
  }));
}

// Obtiene tareas para miembros de mesa
export async function getTareasMiembroMesa(): Promise<TareaMiembroMesa[]> {
  const { data, error } = await supabase
    .from('tarea_miembro_mesa')
    .select('tarea_miembro_mesa_id, created_at, titulo, descripcion, categoria');

  if (error) {
    console.error('Error fetching member tasks:', error);
    throw error;
  }

  return data.map(task => ({
    id: task.tarea_miembro_mesa_id,
    fecha: formatDate(task.created_at),
    titulo: task.titulo,
    descripcion: task.descripcion,
    categoria: task.categoria,
    tipo: 'miembro_mesa',
  }));
}

// Obtiene y combina todos los eventos del calendario
export async function getAllCalendarioEvents(): Promise<CalendarioEvent[]> {
  try {
    const [electoralEvents, memberTasks] = await Promise.all([
      getCalendarioElectoralEvents(),
      getTareasMiembroMesa(),
    ]);

    const combinedEvents = [...electoralEvents, ...memberTasks];

    // Ordena los eventos por fecha
    return combinedEvents.sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());
  } catch (error) {
    console.error('Error fetching all calendar events:', error);
    // En caso de error, devuelve un array vacío para que la UI no se rompa
    return [];
  }
}

// Función de compatibilidad para el formato ElectoralEvent (usado por electoral-data.ts)
export async function getElectoralCalendar(): Promise<ElectoralEvent[]> {
  try {
    const events = await getCalendarioElectoralEvents();
    
    // Transforma CalendarioElectoralEvent[] a ElectoralEvent[]
    return events.map(event => {
      // Mapea la categoría a un tipo válido de ElectoralEvent
      const mapCategoryToType = (categoria: string): ElectoralEvent['type'] => {
        const categoriaLower = categoria.toLowerCase();
        if (categoriaLower.includes('elección') || categoriaLower.includes('election')) return 'election';
        if (categoriaLower.includes('plazo') || categoriaLower.includes('deadline')) return 'deadline';
        if (categoriaLower.includes('encuesta') || categoriaLower.includes('poll')) return 'poll';
        if (categoriaLower.includes('debate')) return 'debate';
        if (categoriaLower.includes('registro') || categoriaLower.includes('registration')) return 'registration';
        return 'election'; // Por defecto
      };

      return {
        id: event.id.toString(),
        date: event.fecha,
        title: event.titulo,
        description: event.descripcion,
        type: mapCategoryToType(event.categoria),
        region: undefined, // No disponible en CalendarioElectoralEvent
      };
    });
  } catch (error) {
    console.error('Error fetching electoral calendar:', error);
    throw error;
  }
}


