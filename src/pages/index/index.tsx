'use client'

import { useEffect, useState } from 'react'
import MainLayout from '../../components/layout/main-layout'
import TutorialModal from '../../components/tutorial/tutorial-nodal'
import HomePage from '../home/HomePage'
import Calendario from '../calendario/Calendario'
import PoliticalPartiesPage from '../political-parties/PoliticalPartiesPage'
import CandidatesPage from '../candidates/CandidatesPage'
import NewsPage from '../news/NewsPage'
import ComparisonPage from '../comparison/ComparisonPage'
import InfoPage from '../info/InfoPage'
import { DataCache } from '../../libs/index/data-cache'


type PageType = 'home' | 'calendar' | 'parties' | 'candidates' | 'news' | 'comparison' | 'info'

export default function index() {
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
            case 'info':
                return <InfoPage />
            default:
                return <HomePage onNavigate={(page) => setCurrentPage(page as PageType)} />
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

