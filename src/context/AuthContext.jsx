import { createContext, useContext } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'

const AuthContext = createContext(null)

// Comptes de démonstration. Dans une vraie application, ceci viendrait d'un serveur.
const USERS = [
  { username: 'admin', password: 'admin123', role: 'admin', nom: 'Administrateur' },
  { username: 'secretaire', password: 'secret123', role: 'secretaire', nom: 'Secrétariat' },
]

export function AuthProvider({ children }) {
  const [user, setUser] = useLocalStorage('clinic_user', null)

  const login = (username, password) => {
    const found = USERS.find((u) => u.username === username && u.password === password)
    if (found) {
      const { password: _pw, ...safeUser } = found
      setUser(safeUser)
      return { success: true }
    }
    return { success: false, message: 'Identifiant ou mot de passe incorrect.' }
  }

  const logout = () => setUser(null)

  const isAdmin = user?.role === 'admin'

  return (
    <AuthContext.Provider value={{ user, login, logout, isAdmin }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth doit être utilisé dans AuthProvider')
  return ctx
}
