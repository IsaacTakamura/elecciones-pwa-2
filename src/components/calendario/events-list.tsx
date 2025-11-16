'use client';

import { useMemo } from 'react';
import { CalendarioEvent } from '../../features/calendario/types';
import EventCard from './event-card';

interface EventsListProps {
  events: CalendarioEvent[];
  selectedFilter: string | null;
  onEventClick?: (event: CalendarioEvent) => void;
}

export default function EventsList({ events, selectedFilter, onEventClick }: EventsListProps) {
  const filteredEvents = useMemo(() => {
    const filtered = selectedFilter
      ? events.filter(event => event.tipo === selectedFilter)
      : events;
    
    // Ordena por fecha y luego por título
    return filtered.sort((a, b) => {
      const dateA = new Date(a.fecha).getTime();
      const dateB = new Date(b.fecha).getTime();
      if (dateA !== dateB) {
        return dateA - dateB;
      }
      return a.titulo.localeCompare(b.titulo);
    });
  }, [events, selectedFilter]);

  return (
    <div className="bg-white rounded-lg border-2 border-gray-100 p-6 shadow-lg">
      <h2 className="text-2xl font-bold mb-6" style={{ color: '#15376a' }}>
        {selectedFilter ? 'Eventos Filtrados' : 'Próximos Eventos'}
      </h2>

      <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
        {filteredEvents.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            No hay eventos para el filtro seleccionado.
          </p>
        ) : (
          filteredEvents.map((event) => (
            <EventCard 
              key={`${event.tipo}-${event.id}`} 
              event={event} 
              onClick={onEventClick ? () => onEventClick(event) : undefined}
            />
          ))
        )}
      </div>
    </div>
  );
}
