'use client';

import { useState, useMemo } from 'react';
import { CalendarioEvent } from '../../features/calendario/types';
import EventIndicator from './event-indicator';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ElectoralCalendarProps {
  events: CalendarioEvent[];
  selectedFilter: string | null;
  onDayClick: (day: { year: number; month: number; day: number }) => void;
}

export default function ElectoralCalendar({ events, selectedFilter, onDayClick }: ElectoralCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const filteredEvents = useMemo(() => {
    if (!selectedFilter) return events;
    // Filtra por 'tipo' (electoral o miembro_mesa)
    return events.filter(event => event.tipo === selectedFilter);
  }, [events, selectedFilter]);

  const monthName = currentDate.toLocaleDateString('es-ES', {
    month: 'long',
    year: 'numeric',
  });

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: firstDayOfWeek }, (_, i) => i);
  const dayNames = ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá'];

  const handlePrevMonth = () => setCurrentDate(new Date(year, month - 1));
  const handleNextMonth = () => setCurrentDate(new Date(year, month + 1));

  const essentialDays = useMemo(() => {
    return events
      .filter(e => e.categoria === 'elecciones')
      .map(e => e.fecha);
  }, [events]);

  const getEventsForDay = (dateStr: string) => {
    return filteredEvents.filter(event => event.fecha === dateStr);
  };

  return (
    <div 
      className="rounded-2xl p-4 shadow-xl backdrop-blur-sm border border-opacity-20"
      style={{
        backgroundColor: '#ffffff',
        backgroundImage: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(245,245,245,0.5) 100%)',
        borderColor: '#15376a',
        boxShadow: '0 8px 32px rgba(21, 55, 106, 0.08), inset 0 1px 0 rgba(255,255,255,0.6), inset 0 -1px 0 rgba(0,0,0,0.05)'
      }}
    >
      <div className="flex items-center justify-between mb-3 px-1">
        <button
          onClick={handlePrevMonth}
          className="p-1.5 rounded-lg transition-all hover:shadow-md active:scale-95"
          style={{
            backgroundColor: '#bf0909',
            color: '#ffffff',
            boxShadow: '0 4px 12px rgba(191, 9, 9, 0.2), inset 0 1px 0 rgba(255,255,255,0.3)'
          }}
        >
          <ChevronLeft size={18} strokeWidth={3} />
        </button>
        
        <h2 className="text-lg font-bold capitalize flex-1 text-center" style={{ color: '#15376a' }}>
          {monthName}
        </h2>
        
        <button
          onClick={handleNextMonth}
          className="p-1.5 rounded-lg transition-all hover:shadow-md active:scale-95"
          style={{
            backgroundColor: '#bf0909',
            color: '#ffffff',
            boxShadow: '0 4px 12px rgba(191, 9, 9, 0.2), inset 0 1px 0 rgba(255,255,255,0.3)'
          }}
        >
          <ChevronRight size={18} strokeWidth={3} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {dayNames.map(day => (
          <div key={day} className="text-center font-bold text-xs py-1" style={{ color: '#15376a' }}>
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {emptyDays.map(i => <div key={`empty-${i}`} className="aspect-square" />)}

        {days.map(day => {
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const dayEvents = getEventsForDay(dateStr);
          const hasEvent = dayEvents.length > 0;
          const isEssential = essentialDays.includes(dateStr);

          return (
            <button
              key={day}
              onClick={() => onDayClick({ year, month, day })}
              className="aspect-square rounded-lg font-bold text-xs flex flex-col items-center justify-center cursor-pointer transition-all active:scale-95 border border-opacity-30"
              style={{
                backgroundImage: isEssential 
                  ? 'linear-gradient(135deg, #bf0909 0%, #a00707 100%)'
                  : hasEvent 
                  ? 'linear-gradient(135deg, #15376a 0%, #0f244a 100%)'
                  : 'linear-gradient(135deg, #ffffff 0%, #f9f9f9 100%)',
                borderColor: isEssential ? '#8b0505' : hasEvent ? '#0f244a' : '#e0e0e0',
                color: isEssential || hasEvent ? '#ffffff' : '#15376a',
                boxShadow: isEssential || hasEvent
                  ? '0 4px 12px rgba(191, 9, 9, 0.2), inset 0 1px 0 rgba(255,255,255,0.2), inset 0 -1px 0 rgba(0,0,0,0.1)'
                  : '0 2px 6px rgba(21, 55, 106, 0.05), inset 0 1px 0 rgba(255,255,255,0.8), inset 0 -1px 0 rgba(0,0,0,0.03)'
              }}
            >
              <span>{day}</span>
              {hasEvent && (
                <div className="flex gap-0.5 mt-0.5">
                  {dayEvents.slice(0, 2).map((evt, idx) => (
                    <EventIndicator key={idx} type={evt.categoria} size="sm" />
                  ))}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
