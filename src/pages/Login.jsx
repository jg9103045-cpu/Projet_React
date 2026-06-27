import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  if (user) return <Navigate to="/" replace />

  const handleSubmit = (e) => {
    e.preventDefault()
    const result = login(username.trim(), password)
    if (result.success) {
      navigate('/')
    } else {
      setError(result.message)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="brand brand-center">
          <span className="brand-mark">+</span>
          <span className="brand-name">MediFlow</span>
        </div>
        <p className="auth-subtitle">Gestion de clinique — Connexion au tableau de bord</p>

        <form onSubmit={handleSubmit} className="form">
          <label className="field">
            <span>Identifiant</span>
            <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="admin" required />
          </label>
          <label className="field">
            <span>Mot de passe</span>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn btn-primary btn-block">Se connecter</button>
        </form>

        <div className="auth-hint">
          <p><strong>Comptes de démonstration</strong></p>
          <p>admin / admin123 — accès complet</p>
          <p>secretaire / secret123 — sans suppression</p>
        </div>
      </div>
    </div>
  )
}
