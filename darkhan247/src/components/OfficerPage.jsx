import { useState, useEffect } from 'react'
import * as XLSX from 'xlsx'
import { CATEGORIES, PRIORITY_MAP } from '../data/data'

const STATUS_MAP = {
    pending: { label: 'Хүлээгдэж буй', color: '#d97706', bg: '#fef3c7' },
    inprogress: { label: 'Хянагдаж байгаа', color: '#1a56db', bg: '#e8f0fe' },
    done: { label: 'Шийдвэрлэгдсэн', color: '#16a34a', bg: '#dcfce7' },
    rejected: { label: 'Татгалзсан', color: '#dc2626', bg: '#fee2e2' },
}

function catInfo(id) {
    return CATEGORIES.find(c => c.id === id) || { icon: '📌', name: 'Бусад' }
}

function StatusModal({ complaint, onClose, onSave }) {
    const [status, setStatus] = useState(complaint.status)
    const [note, setNote] = useState(complaint.resolution_note || '')
    const [image, setImage] = useState(null)
    const [preview, setPreview] = useState(complaint.resolution_image || null)
    const [loading, setLoading] = useState(false)

    const handleImage = (e) => {
        const file = e.target.files[0]
        if (!file) return
        const reader = new FileReader()
        reader.onload = (ev) => {
            const img = new Image()
            img.onload = () => {
                const canvas = document.createElement('canvas')
                const MAX = 800
                let w = img.width, h = img.height
                if (w > MAX) { h = h * MAX / w; w = MAX }
                canvas.width = w; canvas.height = h
                canvas.getContext('2d').drawImage(img, 0, 0, w, h)
                const c = canvas.toDataURL('image/jpeg', 0.7)
                setImage(c); setPreview(c)
            }
            img.src = ev.target.result
        }
        reader.readAsDataURL(file)
    }

    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
            <div style={{ background: '#fff', borderRadius: 20, padding: '2rem', width: '100%', maxWidth: 500 }}>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Төлөв шинэчлэх</h3>
                <div style={{ fontSize: 13, color: '#6b7280', marginBottom: '1.5rem' }}>{complaint.title}</div>
                <div style={{ marginBottom: '1rem' }}>
                    <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 8 }}>Шинэ төлөв</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                        {Object.entries(STATUS_MAP).map(([val, st]) => (
                            <button key={val} onClick={() => setStatus(val)}
                                style={{
                                    flex: 1, padding: '8px 4px', borderRadius: 8, border: '2px solid',
                                    borderColor: status === val ? st.color : '#e2e8f0',
                                    background: status === val ? st.bg : '#fff',
                                    color: status === val ? st.color : '#6b7280',
                                    fontSize: 11, fontWeight: 600, cursor: 'pointer'
                                }}>
                                {st.label}
                            </button>
                        ))}
                    </div>
                </div>
                <div style={{ marginBottom: '1rem' }}>
                    <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 8 }}>Тайлбар</label>
                    <textarea value={note} onChange={e => setNote(e.target.value)}
                        placeholder="Тайлбар бичнэ үү..."
                        style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #e2e8f0', borderRadius: 10, fontSize: 14, fontFamily: 'inherit', outline: 'none', resize: 'vertical', minHeight: 80 }} />
                </div>
                <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 8 }}>Нотолгоо зураг</label>
                    {preview ? (
                        <div style={{ position: 'relative' }}>
                            <img src={preview} alt="preview" style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 10 }} />
                            <button onClick={() => { setImage(null); setPreview(null) }}
                                style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.6)', color: '#fff', border: 'none', borderRadius: '50%', width: 28, height: 28, cursor: 'pointer' }}>✕</button>
                        </div>
                    ) : (
                        <label style={{ display: 'block', border: '2px dashed #e2e8f0', borderRadius: 10, padding: '1.25rem', textAlign: 'center', cursor: 'pointer' }}>
                            <div style={{ fontSize: 24, marginBottom: 6 }}>📷</div>
                            <div style={{ fontSize: 13, color: '#6b7280' }}>Зураг сонгох</div>
                            <input type="file" accept="image/*" onChange={handleImage} style={{ display: 'none' }} />
                        </label>
                    )}
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                    <button onClick={onClose}
                        style={{ flex: 1, padding: 11, border: '1.5px solid #e2e8f0', borderRadius: 10, background: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer', color: '#6b7280' }}>
                        Цуцлах
                    </button>
                    <button onClick={async () => { setLoading(true); await onSave(complaint.id, status, note, image); setLoading(false); onClose() }}
                        disabled={loading}
                        style={{ flex: 2, padding: 11, border: 'none', borderRadius: 10, background: 'linear-gradient(135deg,#1a56db,#3b6fd4)', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                        {loading ? 'Хадгалж байна...' : '✓ Хадгалах'}
                    </button>
                </div>
            </div>
        </div>
    )
}

function AssignManagerModal({ complaint, managers, onClose, onAssign }) {
    const [selManager, setSelManager] = useState('')
    const [loading, setLoading] = useState(false)

    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
            <div style={{ background: '#fff', borderRadius: 20, padding: '2rem', width: '100%', maxWidth: 420 }}>
                <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 8 }}>Даргад ажил оноох</h3>
                <div style={{ fontSize: 13, color: '#6b7280', marginBottom: '1.5rem' }}>{complaint.title}</div>
                <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 8 }}>Байгуулл. дарга сонгох</label>
                <select value={selManager} onChange={e => setSelManager(e.target.value)}
                    style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #e2e8f0', borderRadius: 10, fontSize: 14, marginBottom: '1.5rem', outline: 'none' }}>
                    <option value="">— Сонгоно уу —</option>
                    {managers.map(m => (
                        <option key={m.id} value={m.username}>{m.username} ({m.org_id})</option>
                    ))}
                </select>
                <div style={{ display: 'flex', gap: 10 }}>
                    <button onClick={onClose}
                        style={{ flex: 1, padding: 11, border: '1.5px solid #e2e8f0', borderRadius: 10, background: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer', color: '#6b7280' }}>
                        Цуцлах
                    </button>
                    <button onClick={async () => {
                        if (!selManager) return alert('Дарга сонгоно уу!')
                        setLoading(true)
                        await onAssign(complaint.id, selManager)
                        setLoading(false)
                        onClose()
                    }} disabled={loading}
                        style={{ flex: 2, padding: 11, border: 'none', borderRadius: 10, background: 'linear-gradient(135deg,#16a34a,#15803d)', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                        {loading ? 'Илгээж байна...' : '📤 Оноох'}
                    </button>
                </div>
            </div>
        </div>
    )
}

export default function OfficerPage({ complaints, onUpdateStatus }) {
    const [selected, setSelected] = useState(null)
    const [assigning, setAssigning] = useState(null)
    const [managers, setManagers] = useState([])
    const [filterStatus, setFilterStatus] = useState('all')
    const [filterCat, setFilterCat] = useState('all')
    const [dateFrom, setDateFrom] = useState('')
    const [dateTo, setDateTo] = useState('')

    const inputStyle = {
        padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1',
        fontSize: '13px', outline: 'none', backgroundColor: '#ffffff', color: '#334155'
    }

    useEffect(() => {
        fetch('http://localhost:5000/api/managers')
            .then(r => r.json())
            .then(setManagers)
            .catch(() => { })
    }, [])

    async function handleAssignManager(complaintId, managerUsername) {
        const officerUsername = localStorage.getItem('username')
        try {
            await fetch(`http://localhost:5000/api/complaints/${complaintId}/assign-manager`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ manager_username: managerUsername, officer_username: officerUsername })
            })
        } catch (e) { console.error(e) }
    }

    const filtered = complaints.filter(c => {
        if (filterStatus !== 'all' && c.status !== filterStatus) return false
        const currentCat = c.category_id || c.cat
        if (filterCat !== 'all' && String(currentCat) !== String(filterCat)) return false
        const complaintDate = c.date || c.created_date ? (c.date || c.created_date).split('T')[0] : ''
        if (dateFrom && complaintDate < dateFrom) return false
        if (dateTo && complaintDate > dateTo) return false
        return true
    })

    function exportExcel() {
        if (!filtered.length) return alert('Өгөгдөл алга!')
        const rows = filtered.map(c => ({
            'Дугаар':             c.id,
            'Гарчиг':             c.title,
            'Байршил':            c.location,
            'Ангилал':            catInfo(c.category_id || c.cat).name,
            'Яаралтай байдал':    PRIORITY_MAP?.[c.priority]?.label || c.priority,
            'Төлөв':              c.status === 'done'       ? 'Шийдвэрлэгдсэн'  :
                                  c.status === 'inprogress' ? 'Хянагдаж байгаа' :
                                  c.status === 'pending'    ? 'Хүлээгдэж буй'   : 'Татгалзсан',
            'Илгээсэн огноо':     c.date || c.created_date || '—',
            'Илгээсэн хүн':       c.created_by || 'Тодорхойгүй',
            'Даргад илгээсэн':    c.manager_assigned || '—',
            'Шийдвэрийн тайлбар': c.resolution_note || '—',
            'Үнэлгээ':            c.rating ? `${c.rating} ⭐` : '—',
        }))
        const ws = XLSX.utils.json_to_sheet(rows)
        ws['!cols'] = [
            { wch: 16 }, { wch: 38 }, { wch: 24 }, { wch: 16 }, { wch: 16 },
            { wch: 18 }, { wch: 14 }, { wch: 16 }, { wch: 16 }, { wch: 36 }, { wch: 10 },
        ]
        const wb = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(wb, ws, 'Гомдол')
        XLSX.writeFile(wb, `officer_report_${new Date().toISOString().slice(0, 10)}.xlsx`)
    }

    const total = complaints.length
    const pending = complaints.filter(c => c.status === 'pending').length
    const inprogress = complaints.filter(c => c.status === 'inprogress').length
    const done = complaints.filter(c => c.status === 'done').length

    return (
        <div style={{ padding: '2rem 1.5rem', maxWidth: 1100, margin: '0 auto', fontFamily: 'sans-serif' }}>

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>🧑‍💼 Албан хаагчийн хэсэг</h2>
                <button onClick={exportExcel}
                    style={{ padding: '10px 18px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>
                    📥 Excel тайлан ({filtered.length})
                </button>
            </div>

            {/* Stat cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: '1.5rem' }}>
                {[
                    { label: 'Нийт', val: total, color: '#1a56db' },
                    { label: 'Хүлээгдэж буй', val: pending, color: '#d97706' },
                    { label: 'Хянагдаж байгаа', val: inprogress, color: '#0d9488' },
                    { label: 'Шийдвэрлэгдсэн', val: done, color: '#16a34a' },
                ].map(st => (
                    <div key={st.label} style={{ background: '#fff', borderRadius: 14, padding: '1.2rem', textAlign: 'center', border: '1px solid #eee' }}>
                        <div style={{ fontSize: 32, fontWeight: 800, color: st.color }}>{st.val}</div>
                        <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>{st.label}</div>
                    </div>
                ))}
            </div>

            {/* Шүүлтүүр */}
            <div style={{
                display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center',
                background: '#fff', padding: '14px 16px',
                borderRadius: 12, border: '1px solid #eee', marginBottom: 16
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Огноо:</span>
                    <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={inputStyle} />
                    <span style={{ color: '#94a3b8' }}>—</span>
                    <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={inputStyle} />
                </div>
                <select value={filterCat} onChange={e => setFilterCat(e.target.value)} style={inputStyle}>
                    <option value="all">📂 Бүх ангилал</option>
                    {CATEGORIES && CATEGORIES.map(c => (
                        <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                    ))}
                </select>
                <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={inputStyle}>
                    <option value="all">🔘 Бүх төлөв</option>
                    <option value="pending">🟡 Хүлээгдэж буй</option>
                    <option value="inprogress">🔵 Хянагдаж байгаа</option>
                    <option value="done">🟢 Шийдвэрлэгдсэн</option>
                    <option value="rejected">🔴 Татгалзсан</option>
                </select>
                {(filterStatus !== 'all' || filterCat !== 'all' || dateFrom || dateTo) && (
                    <button onClick={() => { setFilterStatus('all'); setFilterCat('all'); setDateFrom(''); setDateTo('') }}
                        style={{ ...inputStyle, color: '#dc2626', borderColor: '#fca5a5', cursor: 'pointer', background: '#fff5f5' }}>
                        ✕ Цэвэрлэх
                    </button>
                )}
                <span style={{ marginLeft: 'auto', fontSize: 13, color: '#64748b', fontWeight: 500 }}>
                    {filtered.length} / {complaints.length} гомдол
                </span>
            </div>

            {/* Гомдлын жагсаалт */}
            {filtered.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8', background: '#fff', borderRadius: 14, border: '1px solid #eee' }}>
                    Шүүлтүүрт тохирох гомдол байхгүй байна.
                </div>
            ) : filtered.map(c => {
                const st = STATUS_MAP[c.status] || STATUS_MAP.pending
                const cat = catInfo(c.category_id || c.cat)
                const pri = PRIORITY_MAP?.[c.priority] || { label: 'Хэвийн', color: '#666' }
                return (
                    <div key={c.id} style={{ background: '#fff', borderRadius: 14, border: '1px solid #eee', padding: '1rem 1.25rem', marginBottom: 10, display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ fontSize: 22 }}>{cat.icon}</div>
                        <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 14, fontWeight: 600 }}>{c.title}</div>
                            <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 3 }}>
                                {c.location} · {c.date || c.created_date}
                                · Илгээгч: <strong>{c.created_by}</strong>
                            </div>
                            {c.manager_assigned && (
                                <div style={{ fontSize: 11, color: '#7c3aed', marginTop: 4, background: '#f3e8ff', padding: '3px 8px', borderRadius: 6, display: 'inline-block' }}>
                                    📤 {c.manager_assigned}-д оноогдсон
                                </div>
                            )}
                            {c.resolution_note && (
                                <div style={{ fontSize: 11, color: '#16a34a', marginTop: 4, background: '#dcfce7', padding: '3px 8px', borderRadius: 6, display: 'inline-block' }}>
                                    ✓ {c.resolution_note.slice(0, 60)}{c.resolution_note.length > 60 ? '...' : ''}
                                </div>
                            )}
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 600, color: pri.color }}>{pri.label}</span>
                        <button onClick={() => setSelected(c)}
                            style={{
                                padding: '7px 12px', borderRadius: 8, border: '1.5px solid', fontSize: 12, fontWeight: 600, cursor: 'pointer',
                                borderColor: st.color, background: st.bg, color: st.color
                            }}>
                            {st.label}
                        </button>
                        {!c.manager_assigned && (
                            <button onClick={() => setAssigning(c)}
                                style={{ padding: '7px 12px', background: '#7c3aed', color: '#fff', border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                                📤 Даргад оноох
                            </button>
                        )}
                    </div>
                )
            })}

            {selected && (
                <StatusModal complaint={selected} onClose={() => setSelected(null)} onSave={onUpdateStatus} />
            )}
            {assigning && (
                <AssignManagerModal
                    complaint={assigning}
                    managers={managers}
                    onClose={() => setAssigning(null)}
                    onAssign={handleAssignManager}
                />
            )}
        </div>
    )
}
