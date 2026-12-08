import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { getApiUrl } from '../api/config'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { token, role, login } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (token) {
    return <Navigate to={role === 'doctor' ? '/doctor' : '/book'} replace />
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (mode === 'register' && !name.trim()) {
      setError('Name is required.')
      return
    }

    if (!email.trim() || !password.trim()) {
      setError('Email and password are required.')
      return
    }

    setSubmitting(true)
    try {
      const endpoint =
        mode === 'register' ? '/api/v1/auth/register' : '/api/v1/auth/login'
      const body =
        mode === 'register'
          ? {
              name: name.trim(),
              email: email.trim(),
              password,
              ...(phone.trim() ? { phone: phone.trim() } : {}),
            }
          : {
              email: email.trim(),
              password,
            }

      const response = await fetch(getApiUrl(endpoint), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      })

      const payload = await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(
          payload?.message ||
            payload?.error ||
            (mode === 'register' ? 'Registration failed.' : 'Login failed.'),
        )
      }

      const resolvedUser = payload?.data?.user ?? payload?.user ?? null
      const resolvedToken = payload?.data?.token ?? payload?.token ?? null
      const resolvedRole = resolvedUser?.role ?? null

      if (!resolvedToken) {
        throw new Error('Authentication token was not returned by the server.')
      }

      login(resolvedUser, resolvedToken, resolvedRole)
      navigate(resolvedRole === 'doctor' ? '/doctor' : '/book')
    } catch (err) {
      setError(err.message || 'Authentication failed.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="page page-narrow">
      <h1>{mode === 'register' ? 'Register' : 'Login'}</h1>
      <p className="muted">
        {mode === 'register'
          ? 'Create a MediSlot patient account.'
          : 'Sign in with your MediSlot account.'}
      </p>
      <form className="card form" onSubmit={handleSubmit}>
        {mode === 'register' && (
          <>
            <label>
              Name
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                disabled={submitting}
                required
              />
            </label>
            <label>
              Phone (optional, 10 digits)
              <input
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                autoComplete="tel"
                placeholder="9876543210"
                disabled={submitting}
              />
            </label>
          </>
        )}
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            disabled={submitting}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete={
              mode === 'register' ? 'new-password' : 'current-password'
            }
            disabled={submitting}
            required
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting
            ? mode === 'register'
              ? 'Creating account…'
              : 'Signing in…'
            : mode === 'register'
              ? 'Register'
              : 'Sign in'}
        </button>
        <button
          type="button"
          className="btn"
          disabled={submitting}
          onClick={() => {
            setError('')
            setMode((prev) => (prev === 'login' ? 'register' : 'login'))
          }}
        >
          {mode === 'login'
            ? 'Need an account? Register'
            : 'Already have an account? Sign in'}
        </button>
      </form>
    </main>
  )
}
