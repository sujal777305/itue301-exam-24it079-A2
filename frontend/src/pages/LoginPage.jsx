import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { token, role, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [selectedRole, setSelectedRole] = useState('patient')
  const [error, setError] = useState('')

  if (token) {
    return <Navigate to={role === 'doctor' ? '/doctor' : '/book'} replace />
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setError('')

    if (!email.trim() || !password.trim()) {
      setError('Email and password are required.')
      return
    }

    const name = email.split('@')[0]
    login(
      { name, email: email.trim(), role: selectedRole },
      `temp-token-${Date.now()}`,
      selectedRole,
    )
    navigate(selectedRole === 'doctor' ? '/doctor' : '/book')
  }

  return (
    <main className="page page-narrow">
      <h1>Login</h1>
      <p className="muted">
        Temporary local sign-in for Task 1. API login is not wired yet.
      </p>
      <form className="card form" onSubmit={handleSubmit}>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />
        </label>
        <label>
          Role
          <select
            value={selectedRole}
            onChange={(event) => setSelectedRole(event.target.value)}
          >
            <option value="patient">Patient</option>
            <option value="doctor">Doctor</option>
          </select>
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" className="btn btn-primary">
          Sign in
        </button>
      </form>
    </main>
  )
}
