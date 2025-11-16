'use client'

import { useEffect, useState } from 'react'
import MainLayout from '../components/layout/main-layout'
import TutorialModal from '../components/tutorial/tutorial-nodal'
import HomePage from '../pages/home/HomePage'
import Calendario from '../pages/calendario/Calendario'
import PoliticalPartiesPage from '../pages/political-parties/PoliticalPartiesPage'
import CandidatesPage from '../pages/candidates/CandidatesPage'
import NewsPage from '../pages/news/NewsPage'
import ComparisonPage from '../pages/comparison/ComparisonPage'
import { DataCache } from '../libs/index/data-cache'

type PageType = 'home' | 'calendar' | 'parties' | 'candidates' | 'news' | 'comparison'

export default function Page() {
  const [showTutorial, setShowTutorial] = useState(false)
  const [isFirstVisit, setIsFirstVisit] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState<PageType>('home')

  useEffect(() => {
    // Initialize data cache
    DataCache.initializeCache()

    // Check first visit
    const hasVisited = localStorage.getItem('electoral-app-visited')
    if (!hasVisited) {
      setShowTutorial(true)
      setIsFirstVisit(true)
      localStorage.setItem('electoral-app-visited', 'true')
    }
    setIsLoading(false)
  }, [])

  const handleCloseTutorial = () => {
    setShowTutorial(false)
  }

  const handleOpenTutorial = () => {
    setShowTutorial(true)
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'calendar':
        return <Calendario />
      case 'parties':
        return <PoliticalPartiesPage />
      case 'candidates':
        return <CandidatesPage />
      case 'news':
        return <NewsPage />
      case 'comparison':
        return <ComparisonPage />
      default:
        return <HomePage />
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-neutral-200 border-t-primary"></div>
      </div>
    )
  }

  return (
    <>
      <MainLayout onTutorialClick={handleOpenTutorial} onNavigate={(page) => setCurrentPage(page as PageType)}>
        {renderPage()}
      </MainLayout>
      <TutorialModal isOpen={showTutorial} onClose={handleCloseTutorial} isFirstVisit={isFirstVisit} />
    </>
  )
}