import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import API from "../api/AxiosConfig";
import { useNavigate } from "react-router-dom";
import ThemeToggle from "../components/ThemeToggle";

const RegisterPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const submitHandler = (e) => {
    e.preventDefault();

    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
    if (!data.email || !data.firstname || !data.lastname || !data.password) {
      toast.error("Please fill in all required fields.");
      return;
    }

    if (data.password !== data.confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    const formattedData = {
      email: data.email,
      fullName: {
        firstName: data.firstname,
        lastName: data.lastname,
      },
      password: data.password,
    };

    handelAuth(formattedData);
  };

  const handelAuth = async (formattedData) => {
    setIsSubmitting(true);
    try {
      await API.post("/auth/register", formattedData);
      toast.success("Account created successfully!");
      navigate("/login");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          (error.request
            ? "Could not reach the server. Please try again."
            : "Registration failed. Please try again."),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <ThemeToggle />
      <div className="auth-shell">
        <aside className="auth-visual" aria-label="Recall AI overview">
          <div className="auth-visual__content">
            <span className="brand-badge">Recall AI</span>
            <div>
              <span className="auth-kicker">Start fresh</span>
              <h1>Build your second brain.</h1>
            </div>
            <p>
              Create your account to save notes, keep track of ideas, and
              revisit important information anytime.
            </p>
            <ul className="feature-list">
              <li>Organized thought capture</li>
              <li>Useful AI-powered recall</li>
              <li>Secure knowledge workspace</li>
            </ul>
          </div>
        </aside>

        <section className="auth-card">
          <div className="auth-card__header">
            <span className="brand-badge">Recall AI</span>
            <span className="auth-kicker">Create account</span>
            <h1>Register</h1>
            <p>
              Set up your profile to start capturing and retrieving what
              matters.
            </p>
          </div>

          <form onSubmit={submitHandler} className="auth-form">
            <div className="field-group">
              <label htmlFor="register-email">Email</label>
              <input
                id="register-email"
                type="email"
                name="email"
                placeholder="you@example.com"
                autoComplete="email"
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="auth-name-row">
              <div className="field-group">
                <label htmlFor="register-firstname">First name</label>
                <input
                  id="register-firstname"
                  type="text"
                  name="firstname"
                  placeholder="Jane"
                  autoComplete="given-name"
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div className="field-group">
                <label htmlFor="register-lastname">Last name</label>
                <input
                  id="register-lastname"
                  type="text"
                  name="lastname"
                  placeholder="Doe"
                  autoComplete="family-name"
                  required
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="register-password">Password</label>
              <div className="password-field">
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a strong password"
                  autoComplete="new-password"
                  required
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  className="password-toggle"
                  aria-label={showPassword ? "Hide password" : "Show password"}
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

            <div className="field-group">
              <label htmlFor="register-confirm-password">Confirm password</label>
              <input
                id="register-confirm-password"
                type={showPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Enter your password again"
                autoComplete="new-password"
                required
                disabled={isSubmitting}
              />
            </div>

            <button type="submit" className="primary-button" disabled={isSubmitting}>
              {isSubmitting ? "Creating account..." : "Create account"}
            </button>
          </form>

          <div className="auth-footer">
            Already have an account? <Link to="/login">Log in</Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default RegisterPage;
