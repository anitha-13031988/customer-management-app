import { useEffect, useState } from 'react'
import API from '../services/api'

export default function AddressList({ customerId }) {
  const [items, setItems] = useState([])
  const [error, setError] = useState('')

  const load = async () => {
    try {
      const { data } = await API.get(`/customers/${customerId}/addresses`)
      setItems(data.data)
      setError('')
    } catch (e) {
      setError(e?.response?.data?.error || 'Failed to load addresses')
    }
  }

  useEffect(() => { load() }, [customerId])

  const remove = async (id) => {
    if (!confirm('Delete this address?')) return
    try {
      await API.delete(`/addresses/${id}`)
      await load()
    } catch (e) {
      setError(e?.response?.data?.error || 'Delete failed')
    }
  }

  return (
    <div className="card">
      {error && <p style={{color:'crimson'}}>{error}</p>}
      {!items.length ? <p className="small">No addresses yet.</p> : (
        <table className="table">
          <thead><tr><th>#</th><th>Address</th><th>City</th><th>State</th><th>PIN</th><th></th></tr></thead>
          <tbody>
            {items.map(a => (
              <tr key={a.id}>
                <td>{a.id}</td>
                <td>{a.address_details}</td>
                <td>{a.city}</td>
                <td>{a.state}</td>
                <td>{a.pin_code}</td>
                <td><button className="button" onClick={()=>remove(a.id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
