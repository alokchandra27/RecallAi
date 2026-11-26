import { useState } from 'react'
import { Link } from 'react-router-dom'
import API from '../api/AxiosConfig'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import ThemeToggle from '../components/ThemeToggle'

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()

  const submitHandler = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const data = Object.fromEntries(formData.entries())
    data.remember = data.remember === 'true'
    handelAuth(data)
  }

  const handelAuth = async (data) => {
    setIsSubmitting(true)
    try {
      const response = await API.post("/auth/login", data);

      const storage = data.remember ? localStorage : sessionStorage;
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
      storage.setItem("token", response.data.token);
      storage.setItem("user", JSON.stringify(response.data.user));
      toast.success("Logged in successfully!");
      navigate("/"); 
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          (error.request
            ? 'Could not reach the server. Please try again.'
            : 'Login failed. Please try again.'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <ThemeToggle />
      <div className="auth-shell">
        <aside className="auth-visual" aria-label="Recall AI overview">
          <div className="auth-visual__content">
            <span className="brand-badge">Recall AI</span>
            <div>
              <span className="auth-kicker">Your memory, organized</span>
              <h1>Bring your ideas back in seconds.</h1>
            </div>
            <p>
              Capture important context, revisit conversations, and keep your work connected across every project.
            </p>
            <ul className="feature-list">
              <li>Smart session recall</li>
              <li>Shared team knowledge</li>
              <li>Fast, focused search</li>
            </ul>
          </div>
        </aside>

        <section className="auth-card">
          <div className="auth-card__header">
            <span className="brand-badge">Recall AI</span>
            <span className="auth-kicker">Welcome back</span>
            <h1>Log in</h1>
            <p>Access your workspace and your saved memory threads.</p>
          </div>

          <form
          onSubmit={submitHandler}
          className="auth-form">
            <div className="field-group">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                name="email"
                placeholder="you@example.com"
                autoComplete="email"
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="field-group">
              <label htmlFor="login-password">Password</label>
              <div className="password-field">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  className="password-toggle"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M3 3l18 18" />
                      <path d="M10.58 10.58A2 2 0 0013.42 13.42" />
                      <path d="M9.88 5.08A10.94 10.94 0 0112 5c4.97 0 9 4.03 9 7a11.1 11.1 0 01-3.14 4.86M6.61 6.61A10.97 10.97 0 003 12c0 2.97 4.03 7 9 7a10.9 10.9 0 005.39-1.61" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="auth-row">
              <label className="checkbox">
                <input type="checkbox" name="remember" value="true" disabled={isSubmitting} />
                <span>Remember me</span>
              </label>
              <span className="auth-security-note">Your account is kept secure</span>
            </div>

            <button type="submit" className="primary-button" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in…' : 'Log in'}
            </button>
          </form>

          <div className="auth-footer">
            Need an account? <Link to="/register">Create one</Link>
          </div>
        </section>
      </div>
    </div>
  )
}

export default LoginPage
