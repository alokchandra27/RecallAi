import React from 'react'

const HomePage = () => {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#f3f4f6',
      fontFamily: 'Arial, sans-serif',
      padding: '24px'
    }}>
      <div style={{
        maxWidth: '700px',
        width: '100%',
        background: '#ffffff',
        borderRadius: '16px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
        padding: '40px',
        textAlign: 'center'
      }}>
        <h1 style={{ marginBottom: '12px', color: '#111827' }}>Welcome to RecallAI</h1>
        <p style={{ fontSize: '18px', color: '#4b5563', marginBottom: '28px' }}>
          This is the home page placeholder.
        </p>

        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <a href="/login" style={{
            textDecoration: 'none',
            background: '#2563eb',
            color: '#fff',
            padding: '12px 20px',
            borderRadius: '10px',
            fontWeight: '600'
          }}>Login</a>
          <a href="/register" style={{
            textDecoration: 'none',
            background: '#111827',
            color: '#fff',
            padding: '12px 20px',
            borderRadius: '10px',
            fontWeight: '600'
          }}>Register</a>
        </div>
      </div>
    </div>
  )
}

export default HomePage
