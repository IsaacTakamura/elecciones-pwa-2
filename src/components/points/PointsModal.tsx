'use client'

import React, { useState, useEffect } from 'react'
import { X, Trophy, Star, AlertCircle, CheckCircle, BookOpen, Minimize2, HelpCircle, Eye, EyeOff } from 'lucide-react'
import { usePoints } from '../../hooks/usePoints'
import { useOfflineSync } from '../../hooks/use-offline-sync'
import QuizModal from './QuizModal'
import { obtenerQuizzes, type Quiz } from '../../services/supabase/quiz.service'

interface PointsModalProps {
  isOpen: boolean
  onClose: () => void
  onMinimize?: () => void
}

type Step = 'check' | 'login' | 'register'

export default function PointsModal({ isOpen, onClose, onMinimize }: PointsModalProps) {
  const { isOnline } = useOfflineSync()
  const { usuario, puntos, medallas, isLoading, error, checkUser, login, register, logout } = usePoints()
  const [step, setStep] = useState<Step>('check')
  const [dni, setDni] = useState('')
  const [verificadorHash, setVerificadorHash] = useState('')
  const [nombre, setNombre] = useState('')
  const [apellidoPaterno, setApellidoPaterno] = useState('')
  const [isChecking, setIsChecking] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [loadingQuizzes, setLoadingQuizzes] = useState(false)
  const [selectedQuizId, setSelectedQuizId] = useState<number | null>(null)
  const [showThankYouMessage, setShowThankYouMessage] = useState(false)
  const [showVerificadorImage, setShowVerificadorImage] = useState(false)

  // Resetear formulario cuando se abre el modal
  useEffect(() => {
    if (isOpen) {
      if (usuario) {
        setStep('check')
        loadQuizzes()
      } else {
        setStep('check')
        setDni('')
        setVerificadorHash('')
        setNombre('')
        setApellidoPaterno('')
        setShowVerificadorImage(false)
      }
    }
  }, [isOpen, usuario])

  const loadQuizzes = async () => {
    if (!isOnline) return
    setLoadingQuizzes(true)
    try {
      const quizzesData = await obtenerQuizzes()
      setQuizzes(quizzesData)
    } catch (err) {
      console.error('Error cargando quizzes:', err)
    } finally {
      setLoadingQuizzes(false)
    }
  }

  const handleCheckDNI = async () => {
    if (!dni.trim()) {
      return
    }

    setIsChecking(true)
    const exists = await checkUser(dni)
    setIsChecking(false)

    if (exists) {
      // Usuario existe y ya está logueado automáticamente por checkUser
      // No necesitamos hacer nada más, el hook ya lo manejó
    } else {
      // Usuario no existe, ir a registro
      setStep('register')
    }
  }

  const handleLogin = async () => {
    if (!dni.trim() || !verificadorHash.trim()) {
      return
    }

    setIsSubmitting(true)
    const success = await login(dni, verificadorHash)
    setIsSubmitting(false)

    if (success) {
      setStep('check')
    }
  }

  const handleRegister = async () => {
    if (!dni.trim() || !nombre.trim() || !apellidoPaterno.trim() || !verificadorHash.trim()) {
      return
    }

    // Concatenar nombre y apellido paterno (eliminar espacios extra al final del nombre)
    const nombreLimpio = nombre.trim().replace(/\s+$/, '')
    const apellidoLimpio = apellidoPaterno.trim()
    const nombreCompleto = `${nombreLimpio} ${apellidoLimpio}`.trim()

    setIsSubmitting(true)
    const success = await register(dni, nombreCompleto, verificadorHash)
    setIsSubmitting(false)

    if (success) {
      setStep('check')
    } else {
      // Si el error indica que el DNI ya está registrado, redirigir a login
      if (error && error.includes('ya está registrado')) {
        setStep('login')
        setVerificadorHash('')
      }
    }
  }

  const handleLogout = () => {
    logout()
    setStep('check')
    setDni('')
    setVerificadorHash('')
    setNombre('')
    setApellidoPaterno('')
    
    // Mostrar mensaje de agradecimiento
    setShowThankYouMessage(true)
    setTimeout(() => {
      setShowThankYouMessage(false)
      onClose()
    }, 3000)
  }

  if (!isOpen) return null

  // Si no está online, mostrar mensaje
  if (!isOnline) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
        <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 neomorph-shadow">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold" style={{ color: '#15376a' }}>
              Sistema de Puntos
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex flex-col items-center text-center py-8">
            <AlertCircle className="w-16 h-16 text-yellow-500 mb-4" />
            <h3 className="text-xl font-semibold mb-2" style={{ color: '#15376a' }}>
              Conexión Requerida
            </h3>
            <p className="text-neutral-600 mb-4">
              Para usar el sistema de puntos, necesitas estar conectado a internet.
            </p>
            <p className="text-sm text-neutral-500">
              Por favor, verifica tu conexión e intenta nuevamente.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className={`bg-white rounded-xl p-6 w-full mx-4 max-h-[90vh] overflow-y-auto neomorph-shadow animate-in fade-in zoom-in-95 ${
        usuario ? 'max-w-5xl' : 'max-w-2xl'
      }`}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold" style={{ color: '#15376a' }}>
            Sistema de Puntos
          </h2>
          <div className="flex items-center gap-2">
            {usuario && onMinimize && (
              <button
                onClick={onMinimize}
                className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
                title="Minimizar"
                aria-label="Minimizar"
              >
                <Minimize2 className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
              title="Cerrar"
              aria-label="Cerrar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Mensaje de agradecimiento al cerrar sesión */}
        {showThankYouMessage && (
          <div className="mb-4 p-4 bg-gradient-to-r from-primary to-secondary rounded-lg flex items-center gap-3 text-white">
            <CheckCircle className="w-6 h-6 shrink-0" />
            <div>
              <p className="font-semibold">¡Gracias por sumarte a la iniciativa por un mejor país!</p>
              <p className="text-sm opacity-90">Tu participación hace la diferencia.</p>
            </div>
          </div>
        )}

        {/* Usuario logueado - Mostrar perfil */}
        {usuario && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Columna Izquierda - Información del Perfil */}
            <div className="space-y-4">
              {/* Header con bienvenida */}
              <div className="text-center py-6 bg-gradient-to-br from-primary/10 via-secondary/5 to-primary/10 rounded-xl p-4 border border-primary/20">
                <div className="w-24 h-24 mx-auto mb-4 rounded-full flex items-center justify-center text-5xl font-bold text-white shadow-lg transform transition-transform hover:scale-105"
                  style={{ background: 'linear-gradient(135deg, #bf0909 0%, #15376a 100%)' }}>
                  {usuario.nombre_jugador.charAt(0).toUpperCase()}
                </div>
                <h3 className="text-2xl font-bold mb-2" style={{ color: '#15376a' }}>
                  ¡Hola, {usuario.nombre_jugador}!
                </h3>
                <p className="text-sm text-neutral-600">DNI: {usuario.dni}</p>
                <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 bg-green-50 border border-green-200 rounded-full">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-xs font-medium text-green-700">Sesión activa</span>
                </div>
              </div>

              {/* Tarjeta de puntos mejorada */}
              <div className="bg-gradient-to-r from-primary to-secondary rounded-xl p-5 text-white shadow-lg transform transition-all hover:shadow-xl hover:scale-[1.02]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium mb-1 text-black">Puntos Totales</p>
                    <p className="text-4xl font-bold drop-shadow-sm" style={{ color: '#15376a' }}>{puntos}</p>
                    <p className="text-xs opacity-75 mt-1 text-black">Sigue participando para ganar más</p>
                  </div>
                  <div className="relative">
                    <Trophy className="w-16 h-16 drop-shadow-lg" style={{ color: '#22c55e' }} />
                    {puntos > 0 && (
                      <div className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                        <Star className="w-4 h-4 text-yellow-800 fill-current" />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {medallas.length > 0 && (
                <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-xl p-4 border border-yellow-200">
                  <h4 className="font-semibold mb-3 flex items-center gap-2" style={{ color: '#15376a' }}>
                    <Star className="w-5 h-5 text-yellow-500 fill-current" />
                    Medallas Obtenidas ({medallas.length})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {medallas.map((medalla, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 px-3 py-2 bg-white border-2 border-yellow-300 rounded-lg shadow-sm hover:shadow-md transition-shadow"
                      >
                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        <span className="text-sm font-medium text-yellow-900">
                          {medalla}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={handleLogout}
                className="w-full py-2 px-4 bg-neutral-100 hover:bg-neutral-200 rounded-lg font-medium transition-colors"
              >
                Cerrar Sesión
              </button>
            </div>

            {/* Columna Derecha - Quizzes Disponibles */}
            {isOnline && (
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200 h-full">
                  <h4 className="font-semibold mb-4 flex items-center gap-2 text-lg" style={{ color: '#15376a' }}>
                    <BookOpen className="w-6 h-6 text-primary" />
                    Quizzes Disponibles
                  </h4>
                  {loadingQuizzes ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                    </div>
                  ) : quizzes.length > 0 ? (
                    <div className="space-y-3">
                      {quizzes.map((quiz) => (
                        <button
                          key={quiz.id}
                          onClick={() => setSelectedQuizId(quiz.id)}
                          className="w-full text-left p-4 bg-white border-2 border-neutral-200 rounded-lg hover:border-primary hover:bg-primary/5 hover:shadow-md transition-all transform hover:scale-[1.02]"
                        >
                          <div className="flex items-start gap-3">
                            <BookOpen className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                            <div className="flex-1">
                              <h5 className="font-semibold mb-1" style={{ color: '#15376a' }}>
                                {quiz.titulo}
                              </h5>
                              {quiz.descripcion && (
                                <p className="text-sm text-neutral-600 mb-2">{quiz.descripcion}</p>
                              )}
                              <div className="flex items-center gap-4 text-xs">
                                <span className="flex items-center gap-1 text-primary font-medium">
                                  <Trophy className="w-4 h-4" />
                                  {quiz.puntos_recompensa} puntos
                                </span>
                                {quiz.medalla_codigo_recompensa && (
                                  <span className="flex items-center gap-1 text-yellow-600 font-medium">
                                    <Star className="w-4 h-4" />
                                    {quiz.medalla_codigo_recompensa}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-neutral-500 text-center py-8">
                      No hay quizzes disponibles en este momento
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Modal de Quiz */}
        {selectedQuizId && (
          <QuizModal
            isOpen={!!selectedQuizId}
            onClose={() => {
              setSelectedQuizId(null)
              loadQuizzes() // Recargar quizzes para actualizar estado
            }}
            quizId={selectedQuizId}
          />
        )}

        {/* Verificar DNI */}
        {!usuario && step === 'check' && (
          <div className="space-y-4">
            <div className="text-center py-4">
              <Trophy className="w-16 h-16 mx-auto mb-4 text-primary" />
              <h3 className="text-xl font-bold mb-2" style={{ color: '#15376a' }}>
                Únete al Reto de Puntos
              </h3>
              <p className="text-sm text-neutral-600">
                Ingresa tu DNI para comenzar a ganar puntos
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#15376a' }}>
                Número de DNI
              </label>
              <input
                type="text"
                value={dni}
                onChange={(e) => setDni(e.target.value.replace(/\D/g, ''))}
                placeholder="Ej: 74088948"
                maxLength={8}
                className="w-full px-4 py-2 border-2 border-neutral-200 rounded-lg focus:border-primary focus:outline-none transition-colors"
                disabled={isChecking}
              />
            </div>

            <button
              onClick={handleCheckDNI}
              disabled={!dni.trim() || isChecking}
              className="w-full py-3 px-4 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isChecking ? 'Verificando...' : 'Continuar'}
            </button>
          </div>
        )}

        {/* Registro de nuevo usuario */}
        {!usuario && step === 'register' && (
          <div className="space-y-5">
            <div className="text-center py-4 bg-gradient-to-br from-primary/10 via-secondary/5 to-primary/10 rounded-xl p-4 border border-primary/20">
              <div className="w-16 h-16 mx-auto mb-3 rounded-full flex items-center justify-center text-3xl font-bold text-white shadow-lg"
                style={{ background: 'linear-gradient(135deg, #bf0909 0%, #15376a 100%)' }}>
                <Trophy className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold mb-2" style={{ color: '#15376a' }}>
                ¡Únete al Juego!
              </h3>
              <p className="text-sm text-neutral-600">
                Completa tus datos para comenzar a ganar puntos y medallas
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#15376a' }}>
                Número de DNI
              </label>
              <input
                type="text"
                value={dni}
                onChange={(e) => setDni(e.target.value.replace(/\D/g, ''))}
                placeholder="Ej: 74088948"
                maxLength={8}
                className="w-full px-4 py-2 border-2 border-neutral-200 rounded-lg focus:border-primary focus:outline-none transition-colors"
                disabled
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium" style={{ color: '#15376a' }}>
                  Código Verificador (0-9)
                </label>
                <button
                  type="button"
                  onClick={() => setShowVerificadorImage(!showVerificadorImage)}
                  className="flex items-center gap-1 px-2 py-1 text-xs text-primary hover:text-primary/80 hover:bg-primary/10 rounded transition-colors"
                  title={showVerificadorImage ? 'Ocultar ayuda' : 'Ver dónde encontrarlo'}
                >
                  {showVerificadorImage ? (
                    <>
                      <EyeOff className="w-4 h-4" />
                      <span>Ocultar</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-4 h-4" />
                      <span>¿Dónde encontrarlo?</span>
                    </>
                  )}
                </button>
              </div>
              <input
                type="text"
                value={verificadorHash}
                onChange={(e) => setVerificadorHash(e.target.value.replace(/\D/g, '').slice(0, 1))}
                placeholder="Ej: 5"
                maxLength={1}
                className="w-full px-4 py-2 border-2 border-neutral-200 rounded-lg focus:border-primary focus:outline-none transition-colors"
                disabled={isSubmitting}
              />
              {showVerificadorImage && (
                <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg animate-in fade-in slide-in-from-top-2">
                  <p className="text-xs font-medium text-blue-900 mb-2">
                    ¿Dónde encuentro mi código verificador?
                  </p>
                  <div className="flex items-start gap-3">
                    <img
                      src="/codigo_verificador_dni.jpg"
                      alt="Código verificador del DNI"
                      className="w-40 h-auto rounded border border-blue-300 shadow-sm"
                      onError={(e) => {
                        // Si la imagen no se encuentra, mostrar mensaje alternativo
                        const container = e.currentTarget.parentElement
                        if (container) {
                          container.innerHTML = '<p class="text-xs text-blue-800">Imagen no disponible. El código verificador es el último dígito después del guion en tu DNI (ej: 01234567-9, el código es 9)</p>'
                        }
                      }}
                    />
                    <div className="flex-1">
                      <p className="text-xs text-blue-800 mb-1">
                        El código verificador es el último dígito que aparece después del guion en tu DNI.
                      </p>
                      <p className="text-xs text-blue-700">
                        Ejemplo: Si tu DNI es <strong>01234567-9</strong>, tu código verificador es <strong>9</strong>
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#15376a' }}>
                  Nombre(s) <span className="text-xs text-neutral-500 font-normal">(puede tener más de uno)</span>
                </label>
                <input
                  type="text"
                  value={nombre}
                  onChange={(e) => {
                    // Permitir espacios pero eliminar espacios múltiples consecutivos
                    // No eliminar espacios al inicio mientras escribe, solo al final
                    const value = e.target.value.replace(/\s{2,}/g, ' ')
                    setNombre(value)
                  }}
                  placeholder="Ej: Juan Carlos, María José"
                  maxLength={50}
                  className="w-full px-4 py-2 border-2 border-neutral-200 rounded-lg focus:border-primary focus:outline-none transition-colors"
                  disabled={isSubmitting}
                />
                <p className="text-xs text-neutral-500 mt-1">
                  Puedes ingresar uno o más nombres separados por espacios
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#15376a' }}>
                  Apellido Paterno
                </label>
                <input
                  type="text"
                  value={apellidoPaterno}
                  onChange={(e) => {
                    // Eliminar espacios múltiples y espacios al inicio/final
                    const value = e.target.value.trim().replace(/\s+/g, ' ')
                    setApellidoPaterno(value)
                  }}
                  placeholder="Ej: García, López, Martínez"
                  maxLength={30}
                  className="w-full px-4 py-2 border-2 border-neutral-200 rounded-lg focus:border-primary focus:outline-none transition-colors"
                  disabled={isSubmitting}
                />
                <p className="text-xs text-neutral-500 mt-1">
                  Ingresa tu primer apellido
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  setStep('check')
                  setVerificadorHash('')
                  setNombre('')
                  setApellidoPaterno('')
                  setShowVerificadorImage(false)
                }}
                className="flex-1 py-2 px-4 bg-neutral-100 hover:bg-neutral-200 rounded-lg font-medium transition-colors"
                disabled={isSubmitting}
              >
                Cancelar
              </button>
              <button
                onClick={handleRegister}
                disabled={!dni.trim() || !nombre.trim() || !apellidoPaterno.trim() || !verificadorHash.trim() || isSubmitting}
                className="flex-1 py-2 px-4 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Registrando...' : 'Registrarse'}
              </button>
            </div>
          </div>
        )}

        {/* Login (si el usuario existe pero necesita verificar) */}
        {!usuario && step === 'login' && (
          <div className="space-y-4">
            <div className="text-center py-2">
              <h3 className="text-xl font-bold mb-2" style={{ color: '#15376a' }}>
                Verificar Identidad
              </h3>
              <p className="text-sm text-neutral-600">
                Ingresa tu código verificador
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#15376a' }}>
                Número de DNI
              </label>
              <input
                type="text"
                value={dni}
                onChange={(e) => setDni(e.target.value.replace(/\D/g, ''))}
                placeholder="Ej: 74088948"
                maxLength={8}
                className="w-full px-4 py-2 border-2 border-neutral-200 rounded-lg focus:border-primary focus:outline-none transition-colors"
                disabled={isSubmitting}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium" style={{ color: '#15376a' }}>
                  Código Verificador
                </label>
                <button
                  type="button"
                  onClick={() => setShowVerificadorImage(!showVerificadorImage)}
                  className="flex items-center gap-1 px-2 py-1 text-xs text-primary hover:text-primary/80 hover:bg-primary/10 rounded transition-colors"
                  title={showVerificadorImage ? 'Ocultar ayuda' : 'Ver dónde encontrarlo'}
                >
                  {showVerificadorImage ? (
                    <>
                      <EyeOff className="w-4 h-4" />
                      <span>Ocultar</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-4 h-4" />
                      <span>¿Dónde encontrarlo?</span>
                    </>
                  )}
                </button>
              </div>
              <input
                type="text"
                value={verificadorHash}
                onChange={(e) => setVerificadorHash(e.target.value.replace(/\D/g, '').slice(0, 1))}
                placeholder="Ej: 5"
                maxLength={1}
                className="w-full px-4 py-2 border-2 border-neutral-200 rounded-lg focus:border-primary focus:outline-none transition-colors"
                disabled={isSubmitting}
              />
              {showVerificadorImage && (
                <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg animate-in fade-in slide-in-from-top-2">
                  <p className="text-xs font-medium text-blue-900 mb-2">
                    ¿Dónde encuentro mi código verificador?
                  </p>
                  <div className="flex items-start gap-3">
                    <img
                      src="/codigo_verificador_dni.jpg"
                      alt="Código verificador del DNI"
                      className="w-40 h-auto rounded border border-blue-300 shadow-sm"
                      onError={(e) => {
                        // Si la imagen no se encuentra, mostrar mensaje alternativo
                        const container = e.currentTarget.parentElement
                        if (container) {
                          container.innerHTML = '<p class="text-xs text-blue-800">Imagen no disponible. El código verificador es el último dígito después del guion en tu DNI (ej: 01234567-9, el código es 9)</p>'
                        }
                      }}
                    />
                    <div className="flex-1">
                      <p className="text-xs text-blue-800 mb-1">
                        El código verificador es el último dígito que aparece después del guion en tu DNI.
                      </p>
                      <p className="text-xs text-blue-700">
                        Ejemplo: Si tu DNI es <strong>01234567-9</strong>, tu código verificador es <strong>9</strong>
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  setStep('check')
                  setVerificadorHash('')
                  setShowVerificadorImage(false)
                }}
                className="flex-1 py-2 px-4 bg-neutral-100 hover:bg-neutral-200 rounded-lg font-medium transition-colors"
                disabled={isSubmitting}
              >
                Cancelar
              </button>
              <button
                onClick={handleLogin}
                disabled={!dni.trim() || !verificadorHash.trim() || isSubmitting}
                className="flex-1 py-2 px-4 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Verificando...' : 'Ingresar'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

