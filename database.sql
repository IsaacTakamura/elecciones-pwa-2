-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.actividad_candidato (
  actividad_candidato_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  titulo character varying,
  descripcion character varying,
  fecha timestamp without time zone,
  fuente_url character varying,
  candidato_id bigint,
  CONSTRAINT actividad_candidato_pkey PRIMARY KEY (actividad_candidato_id),
  CONSTRAINT actividad_candidato_candidato_id_fkey FOREIGN KEY (candidato_id) REFERENCES public.candidato(candidato_id)
);
CREATE TABLE public.calendario_electoral (
  calendario_electoral_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  titulo character varying,
  descripcion character varying,
  categoria character varying,
  CONSTRAINT calendario_electoral_pkey PRIMARY KEY (calendario_electoral_id)
);
CREATE TABLE public.calendario_miembro_mesa (
  calendario_miembro_mesa_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  notas character varying,
  tarea_id bigint,
  CONSTRAINT calendario_miembro_mesa_pkey PRIMARY KEY (calendario_miembro_mesa_id),
  CONSTRAINT calendario_miembro_mesa_tarea_id_fkey FOREIGN KEY (tarea_id) REFERENCES public.tarea_miembro_mesa(tarea_miembro_mesa_id)
);
CREATE TABLE public.candidato (
  candidato_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  nombre_completo character varying,
  biografia character varying,
  foto_url character varying,
  hoja_vida_url character varying,
  profesion character varying,
  region character varying,
  antecedentes_flag character varying,
  educacion character varying,
  partido_politico_id bigint,
  fecha_nacimiento date,
  CONSTRAINT candidato_pkey PRIMARY KEY (candidato_id),
  CONSTRAINT candidato_partido_politico_id_fkey FOREIGN KEY (partido_politico_id) REFERENCES public.partido_politico(partido_politico_id)
);
CREATE TABLE public.candidatura (
  candidatura_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  tipo_eleccion character varying,
  region character varying,
  cargo character varying,
  numero_lista integer,
  candidato_id bigint,
  anio date,
  CONSTRAINT candidatura_pkey PRIMARY KEY (candidatura_id),
  CONSTRAINT candidatura_candidato_id_fkey FOREIGN KEY (candidato_id) REFERENCES public.candidato(candidato_id)
);
CREATE TABLE public.instruccion_elector (
  instruccion_elector_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  titulo character varying,
  descripcion character varying,
  categoria character varying,
  contenido character varying,
  media_url character varying,
  CONSTRAINT instruccion_elector_pkey PRIMARY KEY (instruccion_elector_id)
);
CREATE TABLE public.local_votacion (
  local_votacion_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  nombre character varying,
  direccion character varying,
  region character varying,
  provincia character varying,
  distrito character varying,
  latitud character varying,
  longitud character varying,
  CONSTRAINT local_votacion_pkey PRIMARY KEY (local_votacion_id)
);
CREATE TABLE public.log_medallas (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  usuario_jugador_id bigint NOT NULL,
  medalla_codigo character varying NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT log_medallas_pkey PRIMARY KEY (id),
  CONSTRAINT log_medallas_usuario_jugador_id_fkey FOREIGN KEY (usuario_jugador_id) REFERENCES public.usuario_jugador(id)
);
CREATE TABLE public.log_puntos (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  usuario_jugador_id bigint NOT NULL,
  puntos_ganados integer NOT NULL,
  motivo_codigo text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT log_puntos_pkey PRIMARY KEY (id),
  CONSTRAINT log_puntos_usuario_jugador_id_fkey FOREIGN KEY (usuario_jugador_id) REFERENCES public.usuario_jugador(id)
);
CREATE TABLE public.mesa_votacion (
  mesa_votation_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  local_votacion_id bigint,
  numero_mesa character varying,
  pabellon character varying,
  aula character varying,
  piso character varying,
  votante_id bigint,
  CONSTRAINT mesa_votacion_pkey PRIMARY KEY (mesa_votation_id),
  CONSTRAINT mesa_votacion_local_votacion_id_fkey FOREIGN KEY (local_votacion_id) REFERENCES public.local_votacion(local_votacion_id),
  CONSTRAINT mesa_votacion_votante_id_fkey FOREIGN KEY (votante_id) REFERENCES public.votante(id)
);
CREATE TABLE public.messages (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  wa_id text,
  role text,
  content text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  message_type text,
  metadata jsonb,
  CONSTRAINT messages_pkey PRIMARY KEY (id)
);
CREATE TABLE public.miembro_mesa (
  miembro_mesa_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  mesa_votacion_id bigint,
  tipo text,
  rol text,
  orden smallint,
  estado text,
  votante_id bigint,
  CONSTRAINT miembro_mesa_pkey PRIMARY KEY (miembro_mesa_id),
  CONSTRAINT miembro_mesa_mesa_votacion_id_fkey FOREIGN KEY (mesa_votacion_id) REFERENCES public.mesa_votacion(mesa_votation_id),
  CONSTRAINT miembro_mesa_votante_id_fkey FOREIGN KEY (votante_id) REFERENCES public.votante(id)
);
CREATE TABLE public.noticia_candidato (
  noticia_candidato_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  fecha_publicacion timestamp with time zone NOT NULL DEFAULT now(),
  titulo character varying,
  contenido character varying,
  fuente_url character varying,
  candidato_id bigint,
  CONSTRAINT noticia_candidato_pkey PRIMARY KEY (noticia_candidato_id),
  CONSTRAINT noticia_candidato_candidato_id_fkey FOREIGN KEY (candidato_id) REFERENCES public.candidato(candidato_id)
);
CREATE TABLE public.partido_politico (
  partido_politico_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  nombre character varying,
  logo_url character varying,
  resumen character varying,
  ideologia character varying,
  anio_fundacion time without time zone,
  sitio_web character varying,
  CONSTRAINT partido_politico_pkey PRIMARY KEY (partido_politico_id)
);
CREATE TABLE public.plan_gobierno (
  plan_gobierno_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  sector character varying,
  contenido character varying,
  fuente_url character varying,
  partido_politico_id bigint,
  CONSTRAINT plan_gobierno_pkey PRIMARY KEY (plan_gobierno_id),
  CONSTRAINT plan_gobierno_partido_politico_id_fkey FOREIGN KEY (partido_politico_id) REFERENCES public.partido_politico(partido_politico_id)
);
CREATE TABLE public.plancha_presidencial (
  plancha_presidencial_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  partido_politico_id bigint,
  presidente_id bigint,
  vicepresidente1_id bigint,
  vicepresidente2_id bigint,
  plan_gobierno_url text,
  CONSTRAINT plancha_presidencial_pkey PRIMARY KEY (plancha_presidencial_id),
  CONSTRAINT plancha_presidencial_partido_politico_id_fkey FOREIGN KEY (partido_politico_id) REFERENCES public.partido_politico(partido_politico_id),
  CONSTRAINT plancha_presidencial_presidente_id_fkey FOREIGN KEY (presidente_id) REFERENCES public.candidato(candidato_id),
  CONSTRAINT plancha_presidencial_vicepresidente1_id_fkey FOREIGN KEY (vicepresidente1_id) REFERENCES public.candidato(candidato_id),
  CONSTRAINT plancha_presidencial_vicepresidente2_id_fkey FOREIGN KEY (vicepresidente2_id) REFERENCES public.candidato(candidato_id)
);
CREATE TABLE public.propuesta_candidato (
  propuesta_candidato_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  sector character varying,
  descripcion character varying,
  fuente_url character varying,
  candidato_id bigint,
  CONSTRAINT propuesta_candidato_pkey PRIMARY KEY (propuesta_candidato_id),
  CONSTRAINT propuesta_candidato_candidato_id_fkey FOREIGN KEY (candidato_id) REFERENCES public.candidato(candidato_id)
);
CREATE TABLE public.tarea_miembro_mesa (
  tarea_miembro_mesa_id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  titulo character varying,
  descripcion character varying,
  categoria character varying,
  CONSTRAINT tarea_miembro_mesa_pkey PRIMARY KEY (tarea_miembro_mesa_id)
);
CREATE TABLE public.quiz (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  titulo text NOT NULL,
  descripcion text,
  puntos_recompensa integer NOT NULL DEFAULT 0,
  motivo_codigo_recompensa text,
  medalla_codigo_recompensa text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT quiz_pkey PRIMARY KEY (id)
);
CREATE TABLE public.quiz_pregunta (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  quiz_id bigint NOT NULL,
  texto_pregunta text NOT NULL,
  orden integer NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT quiz_pregunta_pkey PRIMARY KEY (id),
  CONSTRAINT quiz_pregunta_quiz_id_fkey FOREIGN KEY (quiz_id) REFERENCES public.quiz(id) ON DELETE CASCADE
);
CREATE TABLE public.quiz_opcion (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  pregunta_id bigint NOT NULL,
  texto_opcion text NOT NULL,
  es_correcta boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT quiz_opcion_pkey PRIMARY KEY (id),
  CONSTRAINT quiz_opcion_pregunta_id_fkey FOREIGN KEY (pregunta_id) REFERENCES public.quiz_pregunta(id) ON DELETE CASCADE
);
CREATE TABLE public.usuario_jugador (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  dni text NOT NULL UNIQUE,
  nombre_jugador text NOT NULL,
  verificador_hash text NOT NULL,
  votante_id bigint,
  puntos_totales integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT usuario_jugador_pkey PRIMARY KEY (id),
  CONSTRAINT usuario_jugador_votante_id_fkey FOREIGN KEY (votante_id) REFERENCES public.votante(id)
);
CREATE TABLE public.votante (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  dni character varying,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  mesa_votacion_id bigint,
  CONSTRAINT votante_pkey PRIMARY KEY (id),
  CONSTRAINT votante_mesa_votacion_id_fkey FOREIGN KEY (mesa_votacion_id) REFERENCES public.mesa_votacion(mesa_votation_id)
);