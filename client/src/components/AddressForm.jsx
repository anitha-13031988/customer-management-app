import { useState } from 'react'
import API from '../services/api'

export default function AddressForm({ customerId, onCreated }) {
  const [form, setForm] = useState({ address_details:'', city:'', state:'', pin_code:'' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await API.post(`/customers/${customerId}/addresses`, form)
      setForm({ address_details:'', city:'', state:'', pin_code:'' })
      onCreated && onCreated()
    } catch (e) {
      setError(e?.response?.data?.error || 'Save failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} className="card">
      {error && <p style={{color:'crimson'}}>{error}</p>}
      <input className="input" placeholder="Address details" value={form.address_details}
        onChange={e=>setForm({...form, address_details: e.target.value})} />
      <div className="row" style={{marginTop:12}}>
        <input className="input" placeholder="City" value={form.city} onChange={e=>setForm({...form, city: e.target.value})} />
        <input className="input" placeholder="State" value={form.state} onChange={e=>setForm({...form, state: e.target.value})} />
        <input className="input" placeholder="PIN code" value={form.pin_code} onChange={e=>setForm({...form, pin_code: e.target.value})} />
      </div>
      <div className="row" style={{marginTop:12}}>
        <button className="button primary" type="submit" disabled={loading}>{loading ? 'Saving…' : 'Add Address'}</button>
      </div>
    </form>
  )
}
