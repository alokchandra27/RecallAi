import React from "react";
import "../styles/homePage.css";

const HomePage = () => {
  return (
    <div className="main-container">
      <div className="content-wrapper">
        <h1 className="main-heading">Welcome to RecallAI</h1>
        <p className="main-description">This is the home page placeholder.</p>

        <div className="button-group">
          <a href="/login" className="login-button">
            Login
          </a>
          <a href="/register" className="register-button">
            Register
          </a>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
