import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import API from '../services/api'
import AddressList from '../components/AddressList'
import AddressForm from '../components/AddressForm'

export default function CustomerDetailPage() {
  const { id } = useParams()
  const [customer, setCustomer] = useState(null)
  const [error, setError] = useState('')

  const load = async () => {
    try {
      const { data } = await API.get(`/customers/${id}`)
      setCustomer(data.data)
      setError('')
    } catch (e) {
      setError(e?.response?.data?.error || 'Failed to load customer')
    }
  }

  useEffect(() => { load() }, [id])

  if (error) return <p style={{color:'crimson'}}>{error}</p>
  if (!customer) return <p>Loading…</p>

  return (
    <div className="card">
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h2>#{customer.id} {customer.first_name} {customer.last_name}</h2>
        <Link className="button" to={`/customers/${id}/edit`}>Edit</Link>
      </div>
      <p><b>Phone:</b> {customer.phone_number}</p>

      <h3>Addresses</h3>
      <AddressList customerId={id} />

      <h3>Add Address</h3>
      <AddressForm customerId={id} onCreated={load} />
    </div>
  )
}
