import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import API from '../services/api'

export default function CustomerListPage() {
  const [items, setItems] = useState([])
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 10 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()

  const q = searchParams.get('q') || ''
  const city = searchParams.get('city') || ''
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '10')
  const sortBy = searchParams.get('sortBy') || 'id'
  const sortOrder = searchParams.get('sortOrder') || 'asc'

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      setError('')
      try {
        const { data } = await API.get('/customers', { params: { q, city, page, limit, sortBy, sortOrder } })
        setItems(data.data)
        setMeta(data.meta)
      } catch (e) {
        setError(e?.response?.data?.error || 'Failed to fetch customers')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [q, city, page, limit, sortBy, sortOrder])

  const updateParam = (name, value) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(name, value); else next.delete(name)
    if (name !== 'page') next.set('page', '1')
    setSearchParams(next)
  }

  return (
    <div className="card">
      <div className="searchbar">
        <input className="input" placeholder="Search name or phone…" value={q} onChange={e=>updateParam('q', e.target.value)} />
        <input className="input" placeholder="Filter by city…" value={city} onChange={e=>updateParam('city', e.target.value)} />
        <select className="input" value={sortBy} onChange={e=>updateParam('sortBy', e.target.value)}>
          <option value="id">Sort by ID</option>
          <option value="first_name">First Name</option>
          <option value="last_name">Last Name</option>
          <option value="phone_number">Phone</option>
        </select>
        <select className="input" value={sortOrder} onChange={e=>updateParam('sortOrder', e.target.value)}>
          <option value="asc">Asc</option>
          <option value="desc">Desc</option>
        </select>
        <Link className="button primary" to="/customers/new">+ New</Link>
      </div>

      {loading ? <p>Loading…</p> : error ? <p style={{color:'crimson'}}>{error}</p> : (
        <>
          <table className="table">
            <thead>
              <tr>
                <th>#</th><th>Name</th><th>Phone</th><th></th>
              </tr>
            </thead>
            <tbody>
              {items.map(c => (
                <tr key={c.id}>
                  <td>{c.id}</td>
                  <td>{c.first_name} {c.last_name}</td>
                  <td><span className="badge">{c.phone_number}</span></td>
                  <td className="actions">
                    <Link className="button" to={`/customers/${c.id}`}>Open</Link>
                    <Link className="button" to={`/customers/${c.id}/edit`}>Edit</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="pagination">
            <button className="button" disabled={meta.page <= 1} onClick={()=>updateParam('page', String(meta.page - 1))}>Prev</button>
            <span className="small">Page {meta.page} of {Math.max(1, Math.ceil(meta.total / meta.limit))}</span>
            <button className="button" disabled={meta.page >= Math.ceil(meta.total / meta.limit)} onClick={()=>updateParam('page', String(meta.page + 1))}>Next</button>
            <select className="input" style={{width:100}} value={String(meta.limit)} onChange={e=>updateParam('limit', e.target.value)}>
              <option value="5">5</option>
              <option value="10">10</option>
              <option value="20">20</option>
            </select>
          </div>
        </>
      )}
    </div>
  )
}
