'use client';

import { CalendarioEvent } from '../../features/calendario/types';
import EventIndicator from './event-indicator';

interface EventCardProps {
  event: CalendarioEvent;
  onClick?: () => void;
}

export default function EventCard({ event, onClick }: EventCardProps) {
  const formattedDate = new Date(event.fecha).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC', // Asegura que la fecha no se desfase por el timezone
  });

  const getGradientStyle = () => {
    switch (event.categoria) {
      case 'elecciones':
        return 'linear-gradient(135deg, #bf0909 0%, #a00707 100%)';
      case 'plazos':
        return 'linear-gradient(135deg, #15376a 0%, #0f244a 100%)';
      case 'miembros':
        return 'linear-gradient(135deg, #7c8fb0 0%, #5a6d8f 100%)';
      default:
        // Un degradado sutil para otras categorías
        return 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)';
    }
  };

  return (
    <div 
      className={`rounded-lg p-4 transition-all hover:shadow-lg ${onClick ? 'cursor-pointer' : ''}`}
      style={{ backgroundImage: getGradientStyle(), color: '#ffffff' }}
      onClick={onClick}
    >
      <div className="flex items-start gap-3">
        <EventIndicator type={event.categoria} size="md" />
        <div className="flex-1">
          <div className="font-semibold text-white">
            {event.titulo}
          </div>
          <div className="text-sm text-gray-100 mt-1">{event.descripcion}</div>
          <div className="text-xs text-gray-200 mt-2">{formattedDate}</div>
        </div>
      </div>
    </div>
  );
}
