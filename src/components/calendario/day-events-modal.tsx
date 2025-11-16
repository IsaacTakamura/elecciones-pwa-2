'use client';

import { useMemo } from 'react';
import { CalendarioEvent } from '../../features/calendario/types';
import { X } from 'lucide-react';
import EventCard from './event-card';

interface DayEventsModalProps {
  day: { year: number; month: number; day: number };
  events: CalendarioEvent[];
  onClose: () => void;
  onEventClick?: (event: CalendarioEvent) => void;
}

export default function DayEventsModal({ day, events, onClose, onEventClick }: DayEventsModalProps) {
  const { year, month, day: dayNum } = day;

  const dateFormatted = new Date(year, month, dayNum).toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });

  const dayEvents = useMemo(() => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    return events.filter(event => event.fecha === dateStr);
  }, [day, events]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-2xl max-w-md w-full p-6" style={{ backgroundImage: 'linear-gradient(135deg, #ffffff 0%, #fafafa 100%)' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold" style={{ color: '#15376a' }}>
            {dateFormatted}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg transition-all hover:bg-gray-100 active:scale-90"
          >
            <X size={24} style={{ color: '#bf0909' }} />
          </button>
        </div>

        <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-2">
          {dayEvents.length > 0 ? (
            dayEvents.map((event) => (
              <EventCard 
                key={`${event.tipo}-${event.id}`}
                event={event} 
                onClick={onEventClick ? () => onEventClick(event) : undefined}
              />
            ))
          ) : (
            <p className="text-gray-500 text-center py-4">
              No hay actividades programadas para este día.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
