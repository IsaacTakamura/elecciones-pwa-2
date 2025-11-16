'use client'

import { memo } from 'react'
import { MessageCircle } from 'lucide-react'

interface FloatingWhatsAppButtonProps {
  phoneNumber: string
  message?: string
}

const FloatingWhatsAppButton = memo(({ 
  phoneNumber, 
  message = '¡Hola! Me gustaría obtener más información.' 
}: FloatingWhatsAppButtonProps) => {
  const handleClick = () => {
    const encodedMessage = encodeURIComponent(message)
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="fixed bottom-6 right-6 z-[9999] pointer-events-auto">
      <button
        onClick={handleClick}
        className="flex items-center justify-center w-16 h-16 bg-[#25D366] text-white rounded-full shadow-lg hover:bg-[#20BA5A] transition-all duration-300 hover:scale-110 animate-pulse hover:animate-none group"
        aria-label="Contactar por WhatsApp"
      >
        <MessageCircle className="w-8 h-8" />
        
        {/* Tooltip */}
        <span className="absolute right-full mr-3 px-4 py-2 bg-neutral-900 text-white text-sm rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
          Chatea con nosotros
        </span>
        
        {/* Pulse ring animation */}
        <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-75 animate-ping"></span>
      </button>
    </div>
  )
})

FloatingWhatsAppButton.displayName = 'FloatingWhatsAppButton'

export default FloatingWhatsAppButton

