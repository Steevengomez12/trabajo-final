import React, { useEffect, useState } from 'react'
import { api } from '../api'

export default function AdminPanel({ token }) {
  const [products, setProducts] = useState([])
  const [users, setUsers] = useState([])
  const [form, setForm] = useState({ name:'', description:'', price:0, stock:0, image_url:'' })
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)

  const load = async()=>{
    setLoading(true); setErr('')
    try {
      const [p, u] = await Promise.all([ api('/products'), api('/admin/users', { token }) ])
      setProducts(p); setUsers(u)
    } catch (e) { setErr('No se pudo cargar panel admin') }
    finally { setLoading(false) }
  }
  useEffect(()=>{ load() },[])

  const createProduct = async()=>{
    try {
      await api('/products', { method:'POST', body:form, token })
      setForm({ name:'', description:'', price:0, stock:0, image_url:'' })
      load()
    } catch (e) { setErr('Error creando producto') }
  }

  const del = async(id)=>{
    if(!confirm('¿Eliminar este producto?')) return
    try { await api(`/products/${id}`, { method:'DELETE', token }); load() }
    catch(e){ setErr('No se pudo eliminar') }
  }

  return (
    <div className="grid">
      <div className="col-span-12 col-span-6">
        <div className="card">
          <h3 className="card-title">Crear producto</h3>
          <div className="grid">
            <div className="col-span-12 col-span-6">
              <input className="input" placeholder="Nombre" value={form.name} onChange={e=>setForm({...form, name:e.target.value})} />
            </div>
            <div className="col-span-12">
              <input className="input" placeholder="Descripción" value={form.description} onChange={e=>setForm({...form, description:e.target.value})} />
            </div>
            <div className="col-span-12 col-span-6">
              <input className="input" type="number" placeholder="Precio" value={form.price} onChange={e=>setForm({...form, price:parseFloat(e.target.value||0)})} />
            </div>
            <div className="col-span-12 col-span-6">
              <input className="input" type="number" placeholder="Stock" value={form.stock} onChange={e=>setForm({...form, stock:parseInt(e.target.value||0)})} />
            </div>
            <div className="col-span-12">
              <input className="input" placeholder="Imagen URL (opcional)" value={form.image_url} onChange={e=>setForm({...form, image_url:e.target.value})} />
            </div>
          </div>
          <div className="mt-2">
            <button className="btn primary" onClick={createProduct}>Guardar</button>
          </div>
        </div>
      </div>

      <div className="col-span-12 col-span-6">
        <div className="card">
          <h3 className="card-title">Usuarios</h3>
          {users.length===0 ? <div className="empty">No hay usuarios aún</div> :
            <ul style={{margin:0, paddingLeft:'1rem'}}>
              {users.map(u=>(<li key={u.id}>{u.email} — <span className="badge">{u.role}</span></li>))}
            </ul>}
        </div>
      </div>

      <div className="col-span-12">
        <div className="card">
          <h3 className="card-title">Productos</h3>
          {loading ? <div className="skel"/> :
          products.length===0 ? <div className="empty">Sin productos</div> :
          <div className="grid">
            {products.map(p=>(
              <div key={p.id} className="col-span-12 col-span-3">
                <div className="card product">
                  <div className="title">{p.name}</div>
                  <div className="row">
                    <span className="price">${Number(p.price).toFixed(2)}</span>
                    <span className="stock">Stock {p.stock}</span>
                  </div>
                  <div className="mt-1">
                    <button className="btn ghost" onClick={()=>del(p.id)}>Eliminar</button>
                  </div>
                </div>
              </div>
            ))}
          </div>}
        </div>
      </div>

      {err && <div className="col-span-12"><div className="card" style={{background:'rgba(127,29,29,.25)', borderColor:'#7f1d1d'}}>{err}</div></div>}
    </div>
  )
}
