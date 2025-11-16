'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  buscarUsuarioPorDNI,
  validarUsuario,
  crearUsuarioJugador,
  obtenerPuntosTotales,
  obtenerMedallas,
  type UsuarioJugador,
} from '../services/supabase/points.service'

interface UsePointsResult {
  usuario: UsuarioJugador | null
  puntos: number
  medallas: string[]
  isLoading: boolean
  error: string | null
  login: (dni: string, verificadorHash: string) => Promise<boolean>
  register: (dni: string, nombreJugador: string, verificadorHash: string) => Promise<boolean>
  checkUser: (dni: string) => Promise<boolean>
  logout: () => void
  refreshPuntos: () => Promise<void>
}

const STORAGE_KEY = 'points_user_data'

export function usePoints(): UsePointsResult {
  const [usuario, setUsuario] = useState<UsuarioJugador | null>(null)
  const [puntos, setPuntos] = useState(0)
  const [medallas, setMedallas] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Cargar usuario desde localStorage al iniciar
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const userData = JSON.parse(stored) as UsuarioJugador
        setUsuario(userData)
        // Cargar puntos y medallas
        loadUserData(userData.id)
      }
    } catch (err) {
      console.error('Error cargando usuario desde localStorage:', err)
    }
  }, [])

  const loadUserData = useCallback(async (usuarioId: number) => {
    try {
      const [puntosData, medallasData] = await Promise.all([
        obtenerPuntosTotales(usuarioId),
        obtenerMedallas(usuarioId),
      ])
      setPuntos(puntosData)
      setMedallas(medallasData.map((m) => m.medalla_codigo))
    } catch (err) {
      console.error('Error cargando datos del usuario:', err)
    }
  }, [])

  const checkUser = useCallback(async (dni: string): Promise<boolean> => {
    setIsLoading(true)
    setError(null)
    try {
      const usuarioEncontrado = await buscarUsuarioPorDNI(dni)
      if (usuarioEncontrado) {
        // Usuario existe, guardar y cargar datos
        setUsuario(usuarioEncontrado)
        localStorage.setItem(STORAGE_KEY, JSON.stringify(usuarioEncontrado))
        await loadUserData(usuarioEncontrado.id)
        return true
      }
      return false
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al verificar usuario')
      return false
    } finally {
      setIsLoading(false)
    }
  }, [loadUserData])

  const login = useCallback(
    async (dni: string, verificadorHash: string): Promise<boolean> => {
      setIsLoading(true)
      setError(null)
      try {
        const usuarioValidado = await validarUsuario(dni, verificadorHash)
        if (usuarioValidado) {
          setUsuario(usuarioValidado)
          localStorage.setItem(STORAGE_KEY, JSON.stringify(usuarioValidado))
          await loadUserData(usuarioValidado.id)
          return true
        }
        setError('DNI o código verificador incorrecto')
        return false
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al iniciar sesión')
        return false
      } finally {
        setIsLoading(false)
      }
    },
    [loadUserData]
  )

  const register = useCallback(
    async (dni: string, nombreJugador: string, verificadorHash: string): Promise<boolean> => {
      setIsLoading(true)
      setError(null)
      try {
        const nuevoUsuario = await crearUsuarioJugador(dni, nombreJugador, verificadorHash)
        setUsuario(nuevoUsuario)
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nuevoUsuario))
        setPuntos(0)
        setMedallas([])
        return true
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al registrar usuario')
        return false
      } finally {
        setIsLoading(false)
      }
    },
    []
  )

  const logout = useCallback(() => {
    setUsuario(null)
    setPuntos(0)
    setMedallas([])
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  const refreshPuntos = useCallback(async () => {
    if (!usuario) return
    try {
      await loadUserData(usuario.id)
    } catch (err) {
      console.error('Error refrescando puntos:', err)
    }
  }, [usuario, loadUserData])

  return {
    usuario,
    puntos,
    medallas,
    isLoading,
    error,
    login,
    register,
    checkUser,
    logout,
    refreshPuntos,
  }
}

