import { useState, useEffect } from 'react'
import * as XLSX from 'xlsx'
import { CATEGORIES, PRIORITY_MAP } from '../data/data'

function catInfo(id) {
    return CATEGORIES.find(c => c.id === id) || { icon: '📌', name: 'Бусад' }
}

const STATUS_COLORS = {
    pending: { color: '#d97706', bg: '#fef3c7', label: 'Хүлээгдэж буй' },
    inprogress: { color: '#1a56db', bg: '#e8f0fe', label: 'Хянагдаж байгаа' },
    done: { color: '#16a34a', bg: '#dcfce7', label: 'Шийдвэрлэгдсэн' },
    rejected: { color: '#dc2626', bg: '#fee2e2', label: 'Татгалзсан' },
}

export default function ManagerPage({ complaints, onUpdateStatus }) {
    const [tab, setTab] = useState('complaints')
    const [officers, setOfficers] = useState([])
    
    // ── ШҮҮЛТҮҮРИЙН СТЭЙТҮҮД (Excel тайлан татахад ашиглана) ──
    const [statusFilter, setStatusFilter] = useState('all')
    const [searchQuery, setSearchQuery] = useState('')

    const username = localStorage.getItem('username')
    const orgId = localStorage.getItem('orgId')

    // Удирдлагын шийдвэр гаргах модалын стэйтүүд
    const [selectedId, setSelectedId] = useState(null)
    const [statusToUpdate, setStatusToUpdate] = useState('')
    const [note, setNote] = useState('')

    // 1. Үндсэн шүүлт: Зөвхөн тухайн даргад хамаарах гомдлууд
    const myComplaints = complaints.filter(c => c.manager_assigned === username)

    // 2. Дэд шүүлт: Хайлт болон Төлөвийн шүүлтүүр (Энэ шүүгдсэн жагсаалтаар Excel татна)
    const filteredComplaints = myComplaints.filter(c => {
        const matchesStatus = statusFilter === 'all' || c.status === statusFilter
        const matchesSearch = (c.title || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
                              (c.location || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                              String(c.id).includes(searchQuery)
        return matchesStatus && matchesSearch
    })

    useEffect(() => {
        fetch(`http://localhost:5000/api/officers?org_id=${orgId || ''}`)
            .then(r => r.json())
            .then(setOfficers)
            .catch(() => { })
    }, [orgId])

    // Статистик үзүүлэлтүүд (Нийт өөрт ирсэн гомдлоор тооцно)
    const total = myComplaints.length
    const pending = myComplaints.filter(c => c.status === 'pending').length
    const inprogress = myComplaints.filter(c => c.status === 'inprogress').length
    const done = myComplaints.filter(c => c.status === 'done').length
    const withRating = myComplaints.filter(c => c.rating)
    const avgRating = withRating.length
        ? (withRating.reduce((a, c) => a + c.rating, 0) / withRating.length).toFixed(1)
        : '—'
    const resRate = total ? Math.round((done / total) * 100) : 0

    // Даргын шийдвэрийг хадгалах функц
    function handleManagerSubmit(e) {
        e.preventDefault()
        if (!statusToUpdate) return alert('Шинэ төлөвийг сонгоно уу!')
        
        if (onUpdateStatus) {
            onUpdateStatus(selectedId, statusToUpdate, note, '')
            alert('Гомдлын төлөв амжилттай шинэчлэгдлээ.')
            setSelectedId(null)
            setStatusToUpdate('')
            setNote('')
        } else {
            alert('onUpdateStatus функц холбогдоогүй байна!')
        }
    }

    // ── ШҮҮГДСЭН ГОМДОЛУУДЫГ EXCEL БОЛГОЖ ТАТАХ ФУНКЦ ──
    function exportExcel() {
        if (!filteredComplaints.length) return alert('Татаж авах шүүгдсэн өгөгдөл олдсонгүй!')
        
        const rows = filteredComplaints.map(c => ({
            'Дугаар': c.id,
            'Гарчиг': c.title,
            'Байршил': c.location,
            'Ангилал': catInfo(c.category_id || c.cat).name,
            'Яаралтай түвшин': PRIORITY_MAP?.[c.priority]?.label || c.priority,
            'Одоогийн Төлөв': STATUS_COLORS[c.status]?.label || c.status,
            'Бүртгэсэн Огноо': c.date || c.created_date,
            'Илгээсэн ажилтан': c.assigned_by || '—',
            'Даргын тэмдэглэл': c.resolution_note || '—',
            'Иргэний үнэлгээ': c.rating ? `${c.rating} одоогоор` : '—',
        }))

        const ws = XLSX.utils.json_to_sheet(rows)
        ws['!cols'] = [
            { wch: 10 }, { wch: 35 }, { wch: 25 }, { wch: 15 }, 
            { wch: 15 }, { wch: 18 }, { wch: 15 }, { wch: 18 }, 
            { wch: 30 }, { wch: 15 }
        ]
        
        const wb = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(wb, ws, 'Шүүгдсэн гомдлын тайлан')
        
        const fileName = `Manager_Filtered_Report_${statusFilter}_${new Date().toISOString().slice(0,10)}.xlsx`
        XLSX.writeFile(wb, fileName)
    }

    return (
        <div style={{ padding: '2rem 1.5rem', maxWidth: 1100, margin: '0 auto', fontFamily: 'sans-serif' }}>
            
            {/* Тэргүүн хэсэг */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>🏢 Байгууллагын даргын хяналтын самбар</h2>
                <button onClick={exportExcel}
                    style={{ padding: '10px 18px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                    📥 Шүүгдсэн тайлан татах ({filteredComplaints.length})
                </button>
            </div>

            {/* Статистик картууд */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 12, marginBottom: '1.5rem' }}>
                {[
                    { label: 'Нийт гомдол', val: total, color: '#1a56db' },
                    { label: 'Хүлээгдэж буй', val: pending, color: '#d97706' },
                    { label: 'Хянагдаж байгаа', val: inprogress, color: '#0d9488' },
                    { label: 'Шийдвэрлэгдсэн', val: done, color: '#16a34a' },
                    { label: 'Шийдвэрлэлтийн %', val: resRate + '%', color: '#7c3aed' },
                ].map(st => (
                    <div key={st.label} style={{ background: '#fff', borderRadius: 14, padding: '1.2rem', textAlign: 'center', border: '1px solid #eee' }}>
                        <div style={{ fontSize: 28, fontWeight: 800, color: st.color }}>{st.val}</div>
                        <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>{st.label}</div>
                    </div>
                ))}
            </div>

            {/* KPI хэсэг */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: '1.5rem' }}>
                <div style={{ background: 'linear-gradient(135deg,#1e3a8a,#1a56db)', borderRadius: 14, padding: '1.25rem', color: '#fff' }}>
                    <div style={{ fontSize: 13, opacity: 0.8 }}>📊 KPI — Шийдвэрлэлт</div>
                    <div style={{ fontSize: 42, fontWeight: 700, marginTop: 4 }}>{resRate}%</div>
                    <div style={{ fontSize: 12, opacity: 0.7, marginTop: 4 }}>Нийт гомдлын шийдвэрлэлт</div>
                    <div style={{ marginTop: 10, height: 6, background: 'rgba(255,255,255,0.2)', borderRadius: 3 }}>
                        <div style={{ height: '100%', width: `${resRate}%`, background: '#fff', borderRadius: 3, transition: 'width 0.5s' }} />
                    </div>
                </div>
                <div style={{ background: '#fff', borderRadius: 14, padding: '1.25rem', border: '1px solid #eee' }}>
                    <div style={{ fontSize: 13, color: '#6b7280' }}>⭐ Дундаж үнэлгээ</div>
                    <div style={{ fontSize: 42, fontWeight: 700, color: '#d97706', marginTop: 4 }}>{avgRating}</div>
                    <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>Иргэдийн сэтгэл ханамж</div>
                </div>
                <div style={{ background: '#fff', borderRadius: 14, padding: '1.25rem', border: '1px solid #eee' }}>
                    <div style={{ fontSize: 13, color: '#6b7280' }}>👥 Офицерийн тоо</div>
                    <div style={{ fontSize: 42, fontWeight: 700, color: '#1a56db', marginTop: 4 }}>{officers.length}</div>
                    <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>Идэвхтэй ажилтан</div>
                </div>
            </div>

            {/* Үндсэн Табууд */}
            <div style={{ display: 'flex', gap: 8, marginBottom: '1rem' }}>
                {[
                    ['complaints', '📋 Оноогдсон гомдлууд'],
                    ['officers', '👥 Офицерийн ачаалал'],
                    ['kpi', '🎯 KPI дэлгэрэнгүй'],
                ].map(([val, lbl]) => (
                    <button key={val} onClick={() => setTab(val)}
                        style={{
                            padding: '8px 18px', borderRadius: 20, border: '1.5px solid', fontSize: 13, cursor: 'pointer', fontWeight: tab === val ? 600 : 400,
                            borderColor: tab === val ? '#1a56db' : '#e2e8f0',
                            background: tab === val ? '#e8f0fe' : '#fff',
                            color: tab === val ? '#1a56db' : '#6b7280'
                        }}>
                        {lbl}
                    </button>
                ))}
            </div>

            {/* ── ТАБ 1: Оноогдсон гомдлын жагсаалт ── */}
            {tab === 'complaints' && (
                <div>
                    {/* ШҮҮЛТҮҮР БОЛОН ХАЙЛТЫН ИНТЕРФЕЙС (Шинээр нэмсэн) */}
                    <div style={{ display: 'flex', gap: 10, marginBottom: '1rem', background: '#f8fafc', padding: 12, borderRadius: 10, border: '1px solid #e2e8f0' }}>
                        <input 
                            type="text" 
                            placeholder="Гарчиг, байршил, эсвэл ID-аар хайх..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{ flex: 1, padding: '8px 12px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13, outline: 'none' }}
                        />
                        <select 
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13, background: '#fff', outline: 'none' }}
                        >
                            <option value="all"> Бүх төлөв ({total})</option>
                            <option value="pending">⏳ Хүлээгдэж буй ({pending})</option>
                            <option value="inprogress">🔄 Хянагдаж байгаа ({inprogress})</option>
                            <option value="done">✅ Шийдвэрлэгдсэн ({done})</option>
                            <option value="rejected">❌ Татгалзсан</option>
                        </select>
                    </div>

                    {filteredComplaints.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8', background: '#fff', borderRadius: 14, border: '1px solid #eee' }}>
                            <div style={{ fontSize: 32, marginBottom: 8 }}>📭</div>
                            <div>Шүүлтүүрт тохирох гомдол саналууд олдсонгүй.</div>
                        </div>
                    ) : filteredComplaints.map(c => {
                        const st = STATUS_COLORS[c.status] || STATUS_COLORS.pending
                        const cat = catInfo(c.category_id || c.cat)
                        const pri = PRIORITY_MAP?.[c.priority] || { label: 'Хэвийн', color: '#666' }
                        return (
                            <div key={c.id} style={{ background: '#fff', borderRadius: 14, border: '1px solid #eee', padding: '1rem 1.25rem', marginBottom: 10, display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{ width: 44, height: 44, borderRadius: 12, background: '#e8f0fe', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
                                    {cat.icon}
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: 14, fontWeight: 600 }}>[{c.id}] {c.title}</div>
                                    <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 3 }}>
                                        {c.location} · {c.date || c.created_date}
                                        {c.assigned_by && <span> · Илгээсэн: <strong style={{ color: '#1a56db' }}>{c.assigned_by}</strong></span>}
                                    </div>
                                    {c.resolution_note && (
                                        <div style={{ fontSize: 11, color: '#16a34a', marginTop: 4, background: '#dcfce7', padding: '3px 8px', borderRadius: 6, display: 'inline-block' }}>
                                            ✓ {c.resolution_note.slice(0, 60)}{c.resolution_note.length > 60 ? '...' : ''}
                                        </div>
                                    )}
                                </div>
                                <span style={{ fontSize: 12, fontWeight: 600, color: pri.color }}>{pri.label}</span>
                                <span style={{ fontSize: 12, padding: '5px 12px', borderRadius: 20, background: st.bg, color: st.color, fontWeight: 600 }}>
                                    {st.label}
                                </span>
                                {c.rating && (
                                    <span style={{ fontSize: 13, color: '#d97706' }}>{'⭐'.repeat(c.rating)}</span>
                                )}

                                <button
                                    onClick={() => {
                                        setSelectedId(c.id)
                                        setStatusToUpdate(c.status)
                                        setNote(c.resolution_note || '')
                                    }}
                                    style={{
                                        padding: '6px 12px', background: '#10b981', color: '#fff', border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', marginLeft: '4px'
                                    }}
                                >
                                    ⚙️ Шийдвэрлэх
                                </button>
                            </div>
                        )
                    })}
                </div>
            )}

            {/* ── ТАБ 2: Офицерийн ачаалал ── */}
            {tab === 'officers' && (
                <div>
                    {officers.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>Офицер бүртгэгдээгүй байна.</div>
                    ) : officers.map(o => {
                        const assigned = myComplaints.filter(c => c.assigned_by === o.username).length
                        const doneC = myComplaints.filter(c => c.assigned_by === o.username && c.status === 'done').length
                        const pct = assigned ? Math.round((doneC / assigned) * 100) : 0
                        return (
                            <div key={o.id} style={{ background: '#fff', borderRadius: 14, border: '1px solid #eee', padding: '1.25rem', marginBottom: 10 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: 10 }}>
                                    <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#1a56db', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 16 }}>
                                        {o.username.substring(0, 2).toUpperCase()}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontSize: 14, fontWeight: 600 }}>{o.username}</div>
                                        <div style={{ fontSize: 12, color: '#94a3b8' }}>Нийт: {assigned} · Шийдвэрлэсэн: {doneC} · {pct}%</div>
                                    </div>
                                    <div style={{ fontSize: 16, fontWeight: 700, color: assigned > 5 ? '#dc2626' : '#16a34a' }}>
                                        {assigned} ажил
                                    </div>
                                </div>
                                <div style={{ height: 8, background: '#f1f5f9', borderRadius: 4, overflow: 'hidden' }}>
                                    <div style={{ height: '100%', width: `${pct}%`, background: '#16a34a', borderRadius: 4, transition: 'width 0.5s' }} />
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            {/* ── ТАБ 3: KPI дэлгэрэнгүй ── */}
            {tab === 'kpi' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #eee', padding: '1.5rem' }}>
                        <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>📊 Төлөвийн харьцаа</div>
                        {[
                            { label: 'Хүлээгдэж буй', val: pending, color: '#d97706' },
                            { label: 'Хянагдаж байгаа', val: inprogress, color: '#1a56db' },
                            { label: 'Шийдвэрлэгдсэн', val: done, color: '#16a34a' },
                            { label: 'Татгалзсан', val: myComplaints.filter(c => c.status === 'rejected').length, color: '#dc2626' },
                        ].map(st => (
                            <div key={st.label} style={{ marginBottom: 12 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                                    <span style={{ color: st.color, fontWeight: 600 }}>{st.label}</span>
                                    <span style={{ color: '#6b7280' }}>{st.val} / {total}</span>
                                </div>
                                <div style={{ height: 8, background: '#f1f5f9', borderRadius: 4, overflow: 'hidden' }}>
                                    <div style={{ height: '100%', width: total ? `${(st.val / total) * 100}%` : '0%', background: st.color, borderRadius: 4, transition: 'width 0.5s' }} />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div style={{ background: 'linear-gradient(135deg,#1e3a8a,#1a56db)', borderRadius: 14, padding: '1.5rem', color: '#fff' }}>
                        <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>🎯 KPI үзүүлэлтүүд</div>
                        {[
                            { label: 'Шийдвэрлэлтийн хувь', val: resRate + '%', target: '80%', ok: resRate >= 80 },
                            { label: 'Иргэдийн үнэлгээ', val: avgRating + '⭐', target: '4.0⭐', ok: parseFloat(avgRating) >= 4 },
                            { label: 'Нийт оноогдсон', val: total, target: '—', ok: true },
                        ].map(kpi => (
                            <div key={kpi.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, padding: '10px 12px', background: 'rgba(255,255,255,0.1)', borderRadius: 10 }}>
                                <div>
                                    <div style={{ fontSize: 13, opacity: 0.9 }}>{kpi.label}</div>
                                    <div style={{ fontSize: 11, opacity: 0.6 }}>Зорилт: {kpi.target}</div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontSize: 20, fontWeight: 700 }}>{kpi.val}</div>
                                    <div style={{ fontSize: 12 }}>{kpi.ok ? '✅' : '⚠️'}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ── МОДАЛ ЦОНХ: Удирдлагын шийдвэр гаргах ── */}
            {selectedId && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
                    <div style={{ background: '#fff', padding: '24px', borderRadius: 16, width: '100%', maxWidth: '440px', boxSizing: 'border-box', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
                        <h3 style={{ margin: '0 0 16px 0', fontSize: 18, fontWeight: 'bold', color: '#111827' }}>
                            Удирдлагын шийдвэр гаргах (ID: {selectedId})
                        </h3>
                        
                        <form onSubmit={handleManagerSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            <div>
                                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Шинэ төлөв:</label>
                                <select 
                                    value={statusToUpdate} 
                                    onChange={(e) => setStatusToUpdate(e.target.value)}
                                    style={{ width: '100%', padding: '10px', borderRadius: 8, border: '1px solid #cbd5e1', outline: 'none', fontSize: 14 }}
                                >
                                    <option value="pending">Хүлээгдэж буй</option>
                                    <option value="inprogress">Хянагдаж байгаа</option>
                                    <option value="done">Шийдвэрлэгдсэн (Хаах)</option>
                                    <option value="rejected">Татгалзсан</option>
                                </select>
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Шийдвэрлэлтийн тэмдэглэл:</label>
                                <textarea
                                    rows="4"
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    placeholder="Шийдвэрлэсэн явц эсвэл хаах болсон үндэслэлийн тайлбар..."
                                    style={{ width: '100%', padding: '10px', borderRadius: 8, border: '1px solid #cbd5e1', outline: 'none', fontSize: 14, resize: 'none', boxSizing: 'border-box' }}
                                />
                            </div>

                            <div style={{ display: 'flex', gap: 10, justifyContent: 'end', marginTop: 8 }}>
                                <button type="button" onClick={() => setSelectedId(null)}
                                    style={{ padding: '9px 16px', background: '#f3f4f6', color: '#374151', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>
                                    Буцах
                                </button>
                                <button type="submit"
                                    style={{ padding: '9px 16px', background: '#10b981', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>
                                    Батлах
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}