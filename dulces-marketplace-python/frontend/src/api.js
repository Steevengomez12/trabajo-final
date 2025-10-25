const API_URL = (import.meta.env.VITE_API_URL) || 'http://localhost:8000'

export async function api(path, { method='GET', body, token } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  })
  if (!res.ok) {
    let msg = res.statusText
    try { msg = (await res.json()).detail || msg } catch {}
    throw new Error(msg)
  }
  if (res.status === 204) return null
  try { return await res.json() } catch { return null }
}
