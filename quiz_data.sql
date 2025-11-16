-- Datos de ejemplo para el Quiz del Parlamento Andino
-- Ejecutar este script en Supabase SQL Editor después de crear las tablas

-- Insertar el Quiz
INSERT INTO public.quiz (id, titulo, descripcion, puntos_recompensa, motivo_codigo_recompensa, medalla_codigo_recompensa)
VALUES (1, 'Quiz: 5 cosas que no sabías del Parlamento Andino', 'Pon a prueba tu conocimiento cívico sobre nuestros representantes internacionales.', 50, 'QUIZ_PARLAMENTO_01', 'ELECTOR_INFORMADO')
ON CONFLICT (id) DO UPDATE SET
  titulo = EXCLUDED.titulo,
  descripcion = EXCLUDED.descripcion,
  puntos_recompensa = EXCLUDED.puntos_recompensa,
  motivo_codigo_recompensa = EXCLUDED.motivo_codigo_recompensa,
  medalla_codigo_recompensa = EXCLUDED.medalla_codigo_recompensa;

-- Insertar las preguntas
INSERT INTO public.quiz_pregunta (id, quiz_id, texto_pregunta, orden)
VALUES
  (1, 1, '¿Cada cuánto tiempo elegimos a nuestros representantes del Parlamento Andino?', 1),
  (2, 1, '¿Cuántos representantes envía Perú al Parlamento Andino?', 2),
  (3, 1, '¿Cuál es la sede principal y permanente del Parlamento Andino?', 3),
  (4, 1, '¿Los parlamentarios andinos legislan (crean leyes) para el Perú?', 4),
  (5, 1, '¿Qué países, además de Perú, son miembros plenos del Parlamento Andino?', 5)
ON CONFLICT (id) DO UPDATE SET
  quiz_id = EXCLUDED.quiz_id,
  texto_pregunta = EXCLUDED.texto_pregunta,
  orden = EXCLUDED.orden;

-- Insertar las opciones
INSERT INTO public.quiz_opcion (id, pregunta_id, texto_opcion, es_correcta)
VALUES
  -- Opciones para pregunta 1
  (1, 1, 'Cada 4 años, en las elecciones regionales.', false),
  (2, 1, 'Cada 5 años, junto con las Elecciones Generales (Presidente y Congreso).', true),
  (3, 1, 'Cada 2 años, es una elección separada.', false),
  
  -- Opciones para pregunta 2
  (4, 2, '130 (igual que el Congreso)', false),
  (5, 2, '25 (5 por cada país)', false),
  (6, 2, '5 (Cinco)', true),
  
  -- Opciones para pregunta 3
  (7, 3, 'Lima, Perú', false),
  (8, 3, 'Bogotá, Colombia', true),
  (9, 3, 'Quito, Ecuador', false),
  (10, 3, 'La Paz, Bolivia', false),
  
  -- Opciones para pregunta 4
  (11, 4, 'Sí, sus leyes se aplican directamente en el Perú.', false),
  (12, 4, 'No, tienen un rol de recomendación, fiscalización supranacional y promoción de la integración.', true),
  
  -- Opciones para pregunta 5
  (13, 5, 'Argentina, Brasil, Paraguay, Uruguay', false),
  (14, 5, 'Bolivia, Colombia, Ecuador y Chile.', true),
  (15, 5, 'Venezuela, Guyana, Surinam', false)
ON CONFLICT (id) DO UPDATE SET
  pregunta_id = EXCLUDED.pregunta_id,
  texto_opcion = EXCLUDED.texto_opcion,
  es_correcta = EXCLUDED.es_correcta;

