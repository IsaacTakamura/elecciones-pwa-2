import { CalendarioEvent } from '../../features/calendario/types';

/**
 * Genera un enlace de Google Calendar para agregar un evento
 * @param event - El evento del calendario electoral
 * @returns URL de Google Calendar para agregar el evento
 */
export function generateGoogleCalendarLink(event: CalendarioEvent): string {
  // La fecha viene en formato YYYY-MM-DD
  // Parseamos la fecha manualmente para evitar problemas de timezone
  const [year, month, day] = event.fecha.split('-').map(Number);
  
  // Google Calendar espera el formato YYYYMMDDTHHmmssZ (UTC)
  // Usamos las 9:00 AM como hora por defecto (en hora local de Panamá, que es UTC-5)
  // Para eventos de día completo, usamos 9:00 AM UTC-5 = 14:00 UTC
  const startDateTime = `${year}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}T140000Z`;
  
  // Hora de fin: 10:00 AM hora local = 15:00 UTC (1 hora después)
  const endDateTime = `${year}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}T150000Z`;
  
  // Construir la descripción completa
  let details = event.descripcion;
  if (event.tipo === 'miembro_mesa' && event.notas) {
    details += `\n\nNotas: ${event.notas}`;
  }
  
  // Codificar los parámetros para la URL
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.titulo,
    dates: `${startDateTime}/${endDateTime}`,
    details: details,
    location: 'Panamá',
  });
  
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Abre el enlace de Google Calendar en una nueva pestaña
 * @param event - El evento del calendario electoral
 */
export function openGoogleCalendar(event: CalendarioEvent): void {
  const url = generateGoogleCalendarLink(event);
  window.open(url, '_blank', 'noopener,noreferrer');
}

