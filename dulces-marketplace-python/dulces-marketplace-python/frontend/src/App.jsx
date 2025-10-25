import React, { useState } from 'react'
import { api } from './api'
import Login from './components/Login'
import Register from './components/Register'
import ProductList from './components/ProductList'
import AdminPanel from './components/AdminPanel'
import UserPanel from './components/UserPanel'

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [user, setUser] = useState(() => token ? JSON.parse(localStorage.getItem('user') || 'null') : null)
  const [tab, setTab] = useState('home')

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(''); setUser(null); setTab('home')
  }

  return (
    <>
      <div className="navbar">
        <div className="container nav">
          <div className="brand">
            <div className="logo">🍬</div>
            <span>Candy Marketplace</span>
          </div>

          <button className={`btn ghost ${tab==='home'?'active':''}`} onClick={() => setTab('home')}>Productos</button>
          {user?.role === 'ADMIN' && <button className="btn ghost" onClick={() => setTab('admin')}>Panel Admin</button>}
          {user && <button className="btn ghost" onClick={() => setTab('user')}>Mis Órdenes</button>}

          <div className="spacer" />

          {!user && <button className="btn primary" onClick={() => setTab('login')}>Login</button>}
          {!user && <button className="btn ghost" onClick={() => setTab('register')}>Registro</button>}
          {user && <span className="badge">{user.email} · {user.role}</span>}
          {user && <button className="btn warn" onClick={logout}>Salir</button>}
        </div>
      </div>

      <div className="container">
        {tab === 'home' && <ProductList token={token} user={user} />}
        {tab === 'login' && <Login onAuth={(t,u)=>{setToken(t);setUser(u);localStorage.setItem('token',t);localStorage.setItem('user',JSON.stringify(u)); setTab('home')}} />}
        {tab === 'register' && <Register onDone={()=>setTab('login')} />}
        {tab === 'admin' && user?.role === 'ADMIN' && <AdminPanel token={token} />}
        {tab === 'user' && user && <UserPanel token={token} />}
      </div>
    </>
  )
}
