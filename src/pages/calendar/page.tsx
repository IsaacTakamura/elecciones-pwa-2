'use client';

import { useState } from 'react';
import ElectoralCalendar from '../../components/calendario/electoral-calendar';
import FilterButtons from '../../components/calendario/filter-buttons';
import EventsList from '../../components/calendario/events-list';
import DayEventsModal from '../../components/calendario/day-events-modal';
import EventDetailModal from '../../components/calendario/event-detail-modal';
import { ElectoralEvent } from '../../libs/calendario/election-data';

export default function CalendarPage() {
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<{ year: number; month: number; day: number } | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<ElectoralEvent | null>(null);

  return (
    <main className="min-h-screen bg-white p-8" style={{ backgroundImage: 'linear-gradient(135deg, #ffffff 0%, #f8f8f8 100%)' }}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2" style={{ color: '#15376a' }}>
            Calendario Electoral 2025
          </h1>
          <p className="text-gray-600">
            Conoce las fechas clave del proceso electoral
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold mb-4" style={{ color: '#15376a' }}>
            Filtrar por tipo de actividad
          </h2>
          <FilterButtons 
            selectedFilter={selectedFilter} 
            onFilterChange={setSelectedFilter} 
          />
        </div>

        <div className="flex gap-8">
          {/* Calendar - 70% */}
          <div className="flex-[0.7] min-w-0">
            <ElectoralCalendar 
              selectedFilter={selectedFilter}
              onDayClick={setSelectedDay}
            />
          </div>

          {/* Events List - 30% */}
          <div className="flex-[0.3] min-w-0">
            <EventsList 
              selectedFilter={selectedFilter}
              onEventClick={setSelectedEvent}
            />
          </div>
        </div>
      </div>

      {selectedDay && (
        <DayEventsModal 
          day={selectedDay}
          onClose={() => setSelectedDay(null)}
          onEventClick={(event) => {
            setSelectedDay(null);
            setSelectedEvent(event);
          }}
        />
      )}

      {selectedEvent && (
        <EventDetailModal 
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </main>
  );
}
