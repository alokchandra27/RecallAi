import React, { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import API from "../api/AxiosConfig";
import { useNavigate } from "react-router-dom";

const RegisterPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const submitHandler = (e) => {
    e.preventDefault();

    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
    console.log("Form data submitted:", data);

    if (!data.email || !data.firstname || !data.lastname || !data.password) {
      toast.error("Please fill in all required fields.");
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
    try {
      console.log("Sending data...", formattedData);

      const response = await API.post("/auth/register", formattedData);

      console.log("API response full:", response);
      console.log("API response data:", response?.data);

      toast.success("Account created successfully!");
      navigate("/login");
    } catch (error) {
      console.error("Complete Error Object:", error);

      if (error.response) {
        console.log("Server Error Data:", error.response.data);
        console.log("Server Error Status:", error.response.status);
        toast.error(error.response.data?.message || "Registration failed!");
      } else if (error.request) {
        console.log("No response received:", error.request);
        toast.error(
          "Backend server is not responding. Check your backend port!",
        );
      } else {
        console.log("Axios setup error:", error.message);
      }
    }
  };

  return (
    <div className="auth-page">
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
              />
            </div>

            <div className="field-group">
              <label htmlFor="register-firstname">First name</label>
              <input
                id="register-firstname"
                type="text"
                name="firstname"
                placeholder="Jane"
                autoComplete="given-name"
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
              />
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

            <button type="submit" className="primary-button">
              Create account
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
