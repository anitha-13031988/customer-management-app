import { Routes, Route, Link, Navigate } from 'react-router-dom'
import CustomerListPage from './pages/CustomerListPage'
import CustomerDetailPage from './pages/CustomerDetailPage'
import CustomerFormPage from './pages/CustomerFormPage'

export default function App() {
  return (
    <div className="container">
      <nav className="navbar">
        <h1>Customer Management</h1>
        <div className="nav-links">
          <Link to="/customers">Customers</Link>
          <Link to="/customers/new" className="primary">Add Customer</Link>
        </div>
      </nav>
      <Routes>
        <Route path="/" element={<Navigate to="/customers" replace />} />
        <Route path="/customers" element={<CustomerListPage />} />
        <Route path="/customers/new" element={<CustomerFormPage />} />
        <Route path="/customers/:id" element={<CustomerDetailPage />} />
        <Route path="/customers/:id/edit" element={<CustomerFormPage edit />} />
      </Routes>
    </div>
  )
}
