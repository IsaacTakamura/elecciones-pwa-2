// src/features/calendario/types.ts

export interface CalendarioElectoralEvent {
  id: number;
  fecha: string;
  titulo: string;
  descripcion: string;
  categoria: string;
  tipo: 'electoral';
}

export interface TareaMiembroMesa {
    id: number;
    fecha: string;
    titulo: string;
    descripcion: string;
    categoria: string;
    tipo: 'miembro_mesa';
    notas?: string;
}

export type CalendarioEvent = CalendarioElectoralEvent | TareaMiembroMesa;
