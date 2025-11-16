'use client';

import { X, Calendar } from 'lucide-react';
import { CalendarioEvent } from '../../features/calendario/types';
import EventIndicator from './event-indicator';
import { openGoogleCalendar } from '../../libs/calendario/google-calendar';

interface EventDetailModalProps {
  event: CalendarioEvent;
  onClose: () => void;
}

export default function EventDetailModal({ event, onClose }: EventDetailModalProps) {
  const formattedDate = new Date(event.fecha).toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  const getTypeLabel = (cat: string) => {
    return cat.charAt(0).toUpperCase() + cat.slice(1);
  };

  const getGradientStyle = (cat: string) => {
    switch (cat) {
      case 'elecciones':
        return 'linear-gradient(135deg, #bf0909 0%, #a00707 100%)';
      case 'plazos':
        return 'linear-gradient(135deg, #15376a 0%, #0f244a 100%)';
      case 'miembros':
        return 'linear-gradient(135deg, #7c8fb0 0%, #5a6d8f 100%)';
      default:
        return 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)';
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-lg shadow-2xl max-w-2xl w-full p-8"
        style={{ backgroundImage: 'linear-gradient(135deg, #ffffff 0%, #fafafa 100%)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <EventIndicator type={event.categoria} size="lg" />
            <h2 className="text-2xl font-bold" style={{ color: '#15376a' }}>
              {event.titulo}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg transition-all hover:bg-gray-100 active:scale-90"
            aria-label="Cerrar"
          >
            <X size={24} style={{ color: '#bf0909' }} />
          </button>
        </div>

        <div className="space-y-6">
          <div 
            className="inline-block px-4 py-2 rounded-full text-white font-semibold text-sm"
            style={{ backgroundImage: getGradientStyle(event.categoria) }}
          >
            {getTypeLabel(event.categoria)}
          </div>

          <div className="border-l-4 pl-4" style={{ borderColor: '#15376a' }}>
            <p className="text-sm font-semibold text-gray-600 mb-1">Fecha</p>
            <p className="text-lg text-gray-800">{formattedDate}</p>
          </div>

          <div className="border-l-4 pl-4" style={{ borderColor: '#15376a' }}>
            <p className="text-sm font-semibold text-gray-600 mb-1">Descripción</p>
            <p className="text-base text-gray-700 leading-relaxed">{event.descripcion}</p>
          </div>
          
          {event.tipo === 'miembro_mesa' && event.notas && (
            <div className="border-l-4 pl-4" style={{ borderColor: '#7c8fb0' }}>
              <p className="text-sm font-semibold text-gray-600 mb-1">Notas Adicionales</p>
              <p className="text-base text-gray-700 leading-relaxed">{event.notas}</p>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={() => openGoogleCalendar(event)}
              className="px-6 py-2 rounded-lg font-semibold text-white transition-all hover:opacity-90 active:scale-95 flex items-center gap-2"
              style={{ backgroundImage: 'linear-gradient(135deg, #4285f4 0%, #1a73e8 100%)' }}
              aria-label="Guardar en Google Calendar"
            >
              <Calendar size={18} />
              Guardar en Calendario
            </button>
            <button
              onClick={onClose}
              className="px-6 py-2 rounded-lg font-semibold text-white transition-all hover:opacity-90 active:scale-95"
              style={{ backgroundImage: 'linear-gradient(135deg, #15376a 0%, #0f244a 100%)' }}
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

