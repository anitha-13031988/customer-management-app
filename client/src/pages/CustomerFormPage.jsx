import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import API from '../services/api'

export default function CustomerFormPage({ edit }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({ first_name:'', last_name:'', phone_number:'' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const load = async () => {
      if (edit) {
        try {
          const { data } = await API.get(`/customers/${id}`)
          setForm(data.data)
        } catch (e) {
          setError(e?.response?.data?.error || 'Failed to load')
        }
      }
    }
    load()
  }, [edit, id])

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      if (edit) await API.put(`/customers/${id}`, form)
      else await API.post('/customers', form)
      navigate('/customers')
    } catch (e) {
      setError(e?.response?.data?.error || 'Save failed')
    } finally {
      setLoading(false)
    }
  }

  const remove = async () => {
    if (!edit) return
    if (!confirm('Delete this customer?')) return
    try {
      await API.delete(`/customers/${id}`)
      navigate('/customers')
    } catch (e) {
      setError(e?.response?.data?.error || 'Delete failed')
    }
  }

  return (
    <div className="card">
      <h2>{edit ? 'Edit Customer' : 'New Customer'}</h2>
      {error && <p style={{color:'crimson'}}>{error}</p>}
      <form onSubmit={submit}>
        <div className="row">
          <input className="input" placeholder="First name" value={form.first_name}
            onChange={e=>setForm({...form, first_name: e.target.value})} />
          <input className="input" placeholder="Last name" value={form.last_name}
            onChange={e=>setForm({...form, last_name: e.target.value})} />
        </div>
        <div className="row" style={{marginTop:12}}>
          <input className="input" placeholder="Phone number" value={form.phone_number}
            onChange={e=>setForm({...form, phone_number: e.target.value})} />
        </div>
        <div className="row" style={{marginTop:12}}>
          <button className="button primary" type="submit" disabled={loading}>{loading ? 'Saving…' : 'Save'}</button>
          {edit && <button type="button" className="button" onClick={remove}>Delete</button>}
        </div>
      </form>
    </div>
  )
}
