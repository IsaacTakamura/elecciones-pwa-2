'use client'

import { useState } from 'react'
import { ChevronRight, ChevronLeft, X } from 'lucide-react'

interface TutorialModalProps {
  isOpen: boolean
  onClose: () => void
  isFirstVisit: boolean
}

const TUTORIAL_STEPS = [
  {
    title: '¡Bienvenido a Campaña Electoral!',
    description: 'Plataforma ciudadana para explorar información sobre candidatos, programas electorales y el proceso electoral de forma clara y accesible.',
    icon: '🎯',
  },
  {
    title: 'Barra de Navegación',
    description: 'Accede rápidamente a todas las funciones desde la barra de navegación superior. Busca candidatos, visualiza información electoral y consulta detalles de la campaña.',
    icon: '📍',
  },
  {
    title: 'Búsqueda Interna',
    description: 'Utiliza la búsqueda para localizar entidades políticas, candidatos específicos o información sobre temas electorales. Disponible en línea y offline.',
    icon: '🔍',
  },
  {
    title: 'Modo Offline',
    description: 'La aplicación funciona incluso sin conexión a internet. Tus datos esenciales se guardan localmente y se sincronizan automáticamente cuando recuperes conexión.',
    icon: '📱',
  },
  {
    title: 'Menú Lateral',
    description: 'Explora diferentes secciones desde el menú lateral. Accede a candidatos, información electoral, y vuelve a este tutorial cuando lo necesites.',
    icon: '📂',
  },
  {
    title: '¡Estás listo!',
    description: 'Ahora puedes explorar toda la información electoral. Si necesitas ayuda, abre este tutorial desde el menú en cualquier momento.',
    icon: '✅',
  },
]

export default function TutorialModal({ isOpen, onClose, isFirstVisit }: TutorialModalProps) {
  const [currentStep, setCurrentStep] = useState(0)

  const handleNext = () => {
    if (currentStep < TUTORIAL_STEPS.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      onClose()
    }
  }

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleClose = () => {
    setCurrentStep(0)
    onClose()
  }

  if (!isOpen) return null

  const step = TUTORIAL_STEPS[currentStep]

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
        {/* Modal */}
        <div className="bg-white rounded-2xl max-w-md w-full shadow-lg neomorph-card animate-in fade-in zoom-in-95">
          {/* Header */}
          <div className="relative h-32 rounded-t-2xl flex items-center justify-center overflow-hidden" style={{ background: 'linear-gradient(135deg, #bf0909 0%, #d0d0d0 100%)' }}>
            <div className="absolute inset-0 opacity-10">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.3),transparent_1px)] bg-[size:20px_20px]" />
            </div>
            <span className="text-6xl">{step.icon}</span>
            <button
              onClick={handleClose}
              className="absolute top-3 right-3 p-1.5 hover:bg-white/20 rounded-lg transition-colors"
              aria-label="Cerrar"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-4">
            <div>
              <h3 className="text-xl font-bold text-secondary mb-2">{step.title}</h3>
              <p className="text-neutral-600 leading-relaxed">{step.description}</p>
            </div>

            {/* Progress */}
            <div className="flex gap-1">
              {TUTORIAL_STEPS.map((_, index) => (
                <div
                  key={index}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    index <= currentStep ? 'bg-primary' : 'bg-neutral-200'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-neutral-200 flex items-center justify-between">
            <span className="text-sm text-neutral-500 font-medium">
              {currentStep + 1} de {TUTORIAL_STEPS.length}
            </span>
            <div className="flex gap-2">
              <button
                onClick={handlePrev}
                disabled={currentStep === 0}
                className="p-2 rounded-lg hover:bg-neutral-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors neomorph-button"
                aria-label="Anterior"
              >
                <ChevronLeft className="w-5 h-5 text-secondary" />
              </button>
              <button
                onClick={handleNext}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-white font-medium hover:shadow-md transition-shadow neomorph-button"
                style={{ background: 'linear-gradient(to right, #bf0909 0%, #d0d0d0 100%)' }}
              >
                {currentStep === TUTORIAL_STEPS.length - 1 ? 'Finalizar' : 'Siguiente'}
                {currentStep < TUTORIAL_STEPS.length - 1 && <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}