'use client'

import { useState } from 'react'
import Navbar from '../../components/navigation/navbar'
import Sidebar from '../../components/navigation/sidebar'
import SyncNotification from '../../components/utils/sync-notification'

interface MainLayoutProps {
  children: React.ReactNode
  onTutorialClick: () => void
  onNavigate?: (page: string) => void
}

export default function MainLayout({ children, onTutorialClick, onNavigate }: MainLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex h-screen bg-white">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} onTutorialClick={onTutorialClick} onNavigate={onNavigate} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        <SyncNotification />

        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
