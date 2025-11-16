import { getSupabaseClient } from './supabase-singleton'
import {
  registrarPuntos,
  registrarMedalla,
  yaGanoPuntosPorMotivo,
} from './points.service'

export interface Quiz {
  id: number
  titulo: string
  descripcion: string | null
  puntos_recompensa: number
  motivo_codigo_recompensa: string | null
  medalla_codigo_recompensa: string | null
  created_at: string
}

export interface QuizPregunta {
  id: number
  quiz_id: number
  texto_pregunta: string
  orden: number
  created_at: string
}

export interface QuizOpcion {
  id: number
  pregunta_id: number
  texto_opcion: string
  es_correcta: boolean
  created_at: string
}

export interface QuizCompleto extends Quiz {
  preguntas: (QuizPregunta & { opciones: QuizOpcion[] })[]
}

export interface RespuestaQuiz {
  preguntaId: number
  opcionId: number
}

export interface ResultadoQuiz {
  totalPreguntas: number
  respuestasCorrectas: number
  porcentaje: number
  puntosGanados: number
  medallaGanada: string | null
}

/**
 * Obtiene todos los quizzes disponibles
 */
export async function obtenerQuizzes(): Promise<Quiz[]> {
  const supabase = getSupabaseClient()
  if (!supabase) {
    throw new Error('Supabase no está configurado')
  }

  try {
    const { data, error } = await supabase
      .from('quiz')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      throw error
    }

    return (data || []) as Quiz[]
  } catch (error) {
    console.error('Error obteniendo quizzes:', error)
    throw error
  }
}

/**
 * Obtiene un quiz completo con sus preguntas y opciones
 */
export async function obtenerQuizCompleto(quizId: number): Promise<QuizCompleto | null> {
  const supabase = getSupabaseClient()
  if (!supabase) {
    throw new Error('Supabase no está configurado')
  }

  try {
    // Obtener el quiz
    const { data: quizData, error: quizError } = await supabase
      .from('quiz')
      .select('*')
      .eq('id', quizId)
      .single()

    if (quizError) {
      if (quizError.code === 'PGRST116') {
        return null
      }
      throw quizError
    }

    // Obtener preguntas ordenadas
    const { data: preguntasData, error: preguntasError } = await supabase
      .from('quiz_pregunta')
      .select('*')
      .eq('quiz_id', quizId)
      .order('orden', { ascending: true })

    if (preguntasError) {
      throw preguntasError
    }

    // Obtener opciones para cada pregunta
    const preguntasConOpciones = await Promise.all(
      (preguntasData || []).map(async (pregunta) => {
        const { data: opcionesData, error: opcionesError } = await supabase
          .from('quiz_opcion')
          .select('*')
          .eq('pregunta_id', pregunta.id)
          .order('id', { ascending: true })

        if (opcionesError) {
          throw opcionesError
        }

        return {
          ...pregunta,
          opciones: (opcionesData || []) as QuizOpcion[],
        }
      })
    )

    return {
      ...(quizData as Quiz),
      preguntas: preguntasConOpciones,
    }
  } catch (error) {
    console.error('Error obteniendo quiz completo:', error)
    throw error
  }
}

/**
 * Valida las respuestas de un quiz y otorga recompensas si corresponde
 */
export async function validarQuiz(
  quizId: number,
  usuarioJugadorId: number,
  respuestas: RespuestaQuiz[]
): Promise<ResultadoQuiz> {
  const supabase = getSupabaseClient()
  if (!supabase) {
    throw new Error('Supabase no está configurado')
  }

  try {
    // Obtener el quiz completo
    const quiz = await obtenerQuizCompleto(quizId)
    if (!quiz) {
      throw new Error('Quiz no encontrado')
    }

    // Validar respuestas
    let respuestasCorrectas = 0
    const totalPreguntas = quiz.preguntas.length

    for (const respuesta of respuestas) {
      const pregunta = quiz.preguntas.find((p) => p.id === respuesta.preguntaId)
      if (!pregunta) continue

      const opcionSeleccionada = pregunta.opciones.find((o) => o.id === respuesta.opcionId)
      if (opcionSeleccionada && opcionSeleccionada.es_correcta) {
        respuestasCorrectas++
      }
    }

    const porcentaje = Math.round((respuestasCorrectas / totalPreguntas) * 100)

    // Si el usuario ya ganó puntos por este quiz, no otorgar recompensas nuevamente
    const motivoCodigo = quiz.motivo_codigo_recompensa
    let puntosGanados = 0
    let medallaGanada: string | null = null

    if (motivoCodigo && respuestasCorrectas > 0) {
      // Verificar si ya ganó puntos por este motivo
      const yaGano = await yaGanoPuntosPorMotivo(usuarioJugadorId, motivoCodigo)
      
      if (!yaGano) {
        try {
          // Otorgar puntos
          if (quiz.puntos_recompensa > 0) {
            await registrarPuntos(usuarioJugadorId, quiz.puntos_recompensa, motivoCodigo)
            puntosGanados = quiz.puntos_recompensa
          }

          // Otorgar medalla si existe
          if (quiz.medalla_codigo_recompensa) {
            await registrarMedalla(usuarioJugadorId, quiz.medalla_codigo_recompensa)
            medallaGanada = quiz.medalla_codigo_recompensa
          }
        } catch (error) {
          // Si hay un error al registrar puntos (como 409), verificar si ya se otorgaron
          // y continuar sin lanzar el error para mostrar el resultado del quiz
          console.warn('Error al otorgar recompensas (puede que ya se hayan otorgado):', error)
          // Verificar si finalmente se otorgaron los puntos
          const verificarPuntos = await yaGanoPuntosPorMotivo(usuarioJugadorId, motivoCodigo)
          if (verificarPuntos && quiz.puntos_recompensa > 0) {
            puntosGanados = quiz.puntos_recompensa
          }
        }
      }
    }

    return {
      totalPreguntas,
      respuestasCorrectas,
      porcentaje,
      puntosGanados,
      medallaGanada,
    }
  } catch (error) {
    console.error('Error validando quiz:', error)
    throw error
  }
}
