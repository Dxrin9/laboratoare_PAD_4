import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronDown, Package, Pencil, Pill, Search, Trash2 } from 'lucide-react'
import type { ExpirationStatus, Medicine } from '../types/tracker'
import { formatDate } from '../utils/dates'
import { expirationStatus, findMedicines } from '../utils/tracker'

const statuses: Record<ExpirationStatus, string> = { valid: 'In date', 'expiring-soon': 'Expiring soon', expired: 'Expired' }

export function Inventory({ medicines, today, onEdit, onDelete }: {
  medicines: Medicine[]
  today: string
  onEdit: (medicine: Medicine) => void
  onDelete: (medicine: Medicine) => void
}) {
  const [query, setQuery] = useState('')
  const [params, setParams] = useSearchParams()
  const requested = params.get('status')
  const filter = requested && Object.hasOwn(statuses, requested) ? requested as ExpirationStatus : 'all'
  const matches = findMedicines(medicines, query).filter((medicine) => filter === 'all' || expirationStatus(medicine.expirationDate, today) === filter)
    .sort((first, second) => first.name.localeCompare(second.name))

  return (
    <>
      <div className="page-heading"><h1>Inventory</h1><p>Manage your medicines, stock and expiration dates.</p></div>
      <section className="panel inventory-panel" aria-labelledby="inventory-title">
        <div className="panel-header inventory-header">
          <div><h2 id="inventory-title">Your medicines</h2><p>{medicines.length} in inventory</p></div>
          <div className="filters">
            <label className="search"><Search size={18} /><input aria-label="Search medicines" placeholder="Search medicines" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
            <label className="filter-select"><select aria-label="Filter by expiration status" value={filter}
              onChange={(event) => setParams(event.target.value === 'all' ? {} : { status: event.target.value })}>
              <option value="all">All statuses</option>
              {Object.entries(statuses).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select><ChevronDown size={17} /></label>
          </div>
        </div>
        {matches.length === 0 ? <div className="inventory-empty"><Package size={26} /><p>{medicines.length ? 'No medicines match your search and filters.' : 'Add your first medicine to start your inventory.'}</p></div> : (
          <div className="table-scroll">
            <table>
              <thead><tr><th scope="col">Medicine</th><th scope="col">Stock</th><th scope="col">Expiration</th><th scope="col">Status</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>{matches.map((medicine, index) => {
                const status = expirationStatus(medicine.expirationDate, today)
                return (
                  <tr key={medicine.id}>
                    <th scope="row"><div className="table-medicine"><span className={`item-icon tone-${index % 3}`}><Pill size={19} /></span>
                      <div><strong>{medicine.name}</strong><small>{medicine.dosage} · {medicine.category}</small></div></div></th>
                    <td><span className="table-mobile-label" aria-hidden="true">Stock</span>{medicine.quantity} {medicine.unit.toLowerCase()}</td>
                    <td><span className="table-mobile-label" aria-hidden="true">Expiration</span><time dateTime={medicine.expirationDate}>{formatDate(medicine.expirationDate, { month: 'short', day: 'numeric', year: 'numeric' })}</time></td>
                    <td><span className="table-mobile-label" aria-hidden="true">Status</span><span className={`badge ${status}`}>{statuses[status]}</span></td>
                    <td><div className="table-actions">
                      <button type="button" className="icon-button" aria-label={`Edit ${medicine.name}`} onClick={() => onEdit(medicine)}><Pencil size={17} /></button>
                      <button type="button" className="icon-button delete-button" aria-label={`Delete ${medicine.name}`} onClick={() => onDelete(medicine)}><Trash2 size={17} /></button>
                    </div></td>
                  </tr>
                )
              })}</tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}
