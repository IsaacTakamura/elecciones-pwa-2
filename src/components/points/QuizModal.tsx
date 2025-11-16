'use client'

import React, { useState, useEffect } from 'react'
import { X, Trophy, Star, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import { obtenerQuizCompleto, validarQuiz, type QuizCompleto, type RespuestaQuiz, type ResultadoQuiz } from '../../services/supabase/quiz.service'
import { usePoints } from '../../hooks/usePoints'

interface QuizModalProps {
  isOpen: boolean
  onClose: () => void
  quizId: number
}

type QuizStep = 'loading' | 'quiz' | 'result'

export default function QuizModal({ isOpen, onClose, quizId }: QuizModalProps) {
  const { usuario, refreshPuntos } = usePoints()
  const [step, setStep] = useState<QuizStep>('loading')
  const [quiz, setQuiz] = useState<QuizCompleto | null>(null)
  const [respuestas, setRespuestas] = useState<Record<number, number>>({})
  const [resultado, setResultado] = useState<ResultadoQuiz | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen && quizId) {
      loadQuiz()
    }
  }, [isOpen, quizId])

  const loadQuiz = async () => {
    try {
      setStep('loading')
      setError(null)
      const quizData = await obtenerQuizCompleto(quizId)
      if (quizData) {
        setQuiz(quizData)
        setStep('quiz')
        setRespuestas({})
      } else {
        setError('Quiz no encontrado')
      }
    } catch (err) {
      console.error('Error cargando quiz:', err)
      setError(err instanceof Error ? err.message : 'Error al cargar el quiz')
    }
  }

  const handleSelectOpcion = (preguntaId: number, opcionId: number) => {
    setRespuestas((prev) => ({
      ...prev,
      [preguntaId]: opcionId,
    }))
  }

  const handleSubmit = async () => {
    if (!quiz || !usuario) return

    // Verificar que todas las preguntas tengan respuesta
    const todasRespondidas = quiz.preguntas.every((p) => respuestas[p.id] !== undefined)
    if (!todasRespondidas) {
      setError('Por favor, responde todas las preguntas')
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      const respuestasArray: RespuestaQuiz[] = Object.entries(respuestas).map(([preguntaId, opcionId]) => ({
        preguntaId: parseInt(preguntaId),
        opcionId,
      }))

      const resultadoData = await validarQuiz(quizId, usuario.id, respuestasArray)
      setResultado(resultadoData)
      setStep('result')

      // Refrescar puntos del usuario
      await refreshPuntos()
    } catch (err) {
      console.error('Error validando quiz:', err)
      setError(err instanceof Error ? err.message : 'Error al validar el quiz')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    setStep('loading')
    setQuiz(null)
    setRespuestas({})
    setResultado(null)
    setError(null)
    onClose()
  }

  if (!isOpen) return null

  if (!usuario) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
        <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 neomorph-shadow">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold" style={{ color: '#15376a' }}>
              Quiz
            </h2>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="text-center py-8">
            <AlertCircle className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
            <p className="text-neutral-600">
              Debes iniciar sesión para participar en los quizzes
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto neomorph-shadow">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold" style={{ color: '#15376a' }}>
            {quiz?.titulo || 'Quiz'}
          </h2>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {step === 'loading' && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-neutral-600">Cargando quiz...</p>
          </div>
        )}

        {step === 'quiz' && quiz && (
          <div className="space-y-6">
            {quiz.descripcion && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">{quiz.descripcion}</p>
              </div>
            )}

            <div className="space-y-6">
              {quiz.preguntas.map((pregunta, index) => (
                <div key={pregunta.id} className="border-2 border-neutral-200 rounded-lg p-4">
                  <div className="flex items-start gap-3 mb-4">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold shrink-0"
                      style={{ background: 'linear-gradient(135deg, #bf0909 0%, #15376a 100%)' }}
                    >
                      {index + 1}
                    </div>
                    <h3 className="font-semibold text-lg flex-1" style={{ color: '#15376a' }}>
                      {pregunta.texto_pregunta}
                    </h3>
                  </div>

                  <div className="space-y-2 ml-11">
                    {pregunta.opciones.map((opcion) => {
                      const isSelected = respuestas[pregunta.id] === opcion.id
                      return (
                        <button
                          key={opcion.id}
                          onClick={() => handleSelectOpcion(pregunta.id, opcion.id)}
                          disabled={isSubmitting}
                          className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                            isSelected
                              ? 'border-primary bg-primary/10'
                              : 'border-neutral-200 hover:border-primary/50'
                          } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                        >
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                isSelected
                                  ? 'border-primary bg-primary'
                                  : 'border-neutral-300'
                              }`}
                            >
                              {isSelected && (
                                <div className="w-2 h-2 rounded-full bg-white"></div>
                              )}
                            </div>
                            <span className="text-neutral-700">{opcion.texto_opcion}</span>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2 pt-4">
              <button
                onClick={handleClose}
                className="flex-1 py-2 px-4 bg-neutral-100 hover:bg-neutral-200 rounded-lg font-medium transition-colors"
                disabled={isSubmitting}
              >
                Cancelar
              </button>
              <button
                onClick={handleSubmit}
                disabled={
                  isSubmitting ||
                  quiz.preguntas.some((p) => respuestas[p.id] === undefined)
                }
                className="flex-1 py-2 px-4 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Validando...' : 'Enviar Respuestas'}
              </button>
            </div>
          </div>
        )}

        {step === 'result' && resultado && (
          <div className="space-y-6">
            <div className="text-center py-6">
              <div
                className={`w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center ${
                  resultado.porcentaje >= 50
                    ? 'bg-green-100'
                    : resultado.porcentaje > 0
                    ? 'bg-yellow-100'
                    : 'bg-red-100'
                }`}
              >
                {resultado.porcentaje >= 50 ? (
                  <CheckCircle className="w-12 h-12 text-green-600" />
                ) : (
                  <XCircle className="w-12 h-12 text-red-600" />
                )}
              </div>
              <h3 className="text-2xl font-bold mb-2" style={{ color: '#15376a' }}>
                {resultado.porcentaje >= 50 ? '¡Felicitaciones!' : 'Sigue intentando'}
              </h3>
              <p className="text-neutral-600 mb-4">
                Respondiste correctamente {resultado.respuestasCorrectas} de{' '}
                {resultado.totalPreguntas} preguntas
              </p>
              <div className="text-4xl font-bold mb-2" style={{ color: '#15376a' }}>
                {resultado.porcentaje}%
              </div>
            </div>

            {resultado.puntosGanados > 0 && (
              <div className="bg-gradient-to-r from-primary to-secondary rounded-lg p-4 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm opacity-90">Puntos Ganados</p>
                    <p className="text-3xl font-bold text-black">+{resultado.puntosGanados}</p>
                  </div>
                  <Trophy className="w-12 h-12 opacity-80" />
                </div>
              </div>
            )}

            {resultado.medallaGanada && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <Star className="w-8 h-8 text-yellow-500" />
                  <div>
                    <p className="font-semibold text-yellow-800">¡Nueva Medalla!</p>
                    <p className="text-sm text-yellow-700">{resultado.medallaGanada}</p>
                  </div>
                </div>
              </div>
            )}

            <button
              onClick={handleClose}
              className="w-full py-3 px-4 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors"
            >
              Cerrar
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

