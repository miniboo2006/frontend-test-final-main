import { useEffect, useState } from 'react'
import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL

const formatDate = (value) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export default function MyPrescriptions() {
  const [prescriptions, setPrescriptions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const authHeaders = () => {
    const token =
      localStorage.getItem('auth_token') || localStorage.getItem('token')
    return token ? { Authorization: `Bearer ${token}` } : {}
  }

  const handleListPrescriptions = async () => {
    setError('')
    setLoading(true)
    try {
      const response = await axios.get(`${BASE_URL}/prescriptions/my`, {
        headers: authHeaders(),
      })
      setPrescriptions(response.data?.prescriptions || response.data || [])
    } catch (err) {
      const data = err?.response?.data
      setError(
        data?.message || data?.error || err?.message || 'Failed to load prescriptions'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    handleListPrescriptions()
  }, [])

  return (
    <div className="min-vh-100 bg-light">
      <div className="container py-4">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h1 className="h4 mb-0">My Prescriptions</h1>
        </div>

        {error ? <div className="alert alert-danger">{error}</div> : null}

        {prescriptions.length ? (
          <div className="card">
            <div className="card-body">
              <div className="table-responsive bg-white rounded-3 shadow-sm p-2">
                <table className="table table-borderless align-middle mb-0">
                  <thead>
                    <tr>
                      <th className="text-uppercase text-secondary small">Date</th>
                      <th className="text-uppercase text-secondary small">Doctor</th>
                      <th className="text-uppercase text-secondary small">Medication</th>
                      <th className="text-uppercase text-secondary small">Dosage</th>
                      <th className="text-uppercase text-secondary small">Instructions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {prescriptions.map((prescription, index) => (
                      <tr key={prescription.id || prescription._id || index} className="border-top">
                        <td>{formatDate(prescription.date || prescription.createdAt)}</td>
                        <td>{prescription.doctor?.name || prescription.doctorName || '-'}</td>
                        <td>{prescription.medication || prescription.drug || '-'}</td>
                        <td>{prescription.dosage || '-'}</td>
                        <td>{prescription.instructions || prescription.notes || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-secondary mb-0">No prescriptions loaded yet.</p>
        )}
      </div>
    </div>
  )
}
