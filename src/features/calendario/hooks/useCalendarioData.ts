// src/features/calendario/hooks/useCalendarioData.ts

import { useState, useEffect } from 'react';
import { getAllCalendarioEvents } from '../../../services/supabase/calendar.service';
import { CalendarioEvent } from '../types';

export function useCalendarioData() {
  const [events, setEvents] = useState<CalendarioEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const allEvents = await getAllCalendarioEvents();
        setEvents(allEvents);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('An unknown error occurred'));
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  return { events, loading, error };
}
