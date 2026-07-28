import { useState } from 'react'
import * as XLSX from 'xlsx'
import { CATEGORIES } from '../data/data'

function catInfo(id) {
    return CATEGORIES.find(c => c.id === id) || { icon: '📌', name: 'Бусад' }
}

export default function CityPage({ complaints }) {
    const [tab, setTab] = useState('dashboard')

    const total = complaints.length
    const pending = complaints.filter(c => c.status === 'pending').length
    const inprogress = complaints.filter(c => c.status === 'inprogress').length
    const done = complaints.filter(c => c.status === 'done').length
    const rejected = complaints.filter(c => c.status === 'rejected').length

    const resRate = total ? Math.round((done / total) * 100) : 0
    const withRating = complaints.filter(c => c.rating)
    const avgRating = withRating.length
        ? (withRating.reduce((a, c) => a + c.rating, 0) / withRating.length).toFixed(1)
        : '—'

    // Ангилалаар тоолох
    const byCat = CATEGORIES.map(cat => ({
        ...cat,
        count: complaints.filter(c => (c.category_id || c.cat) === cat.id).length,
        done: complaints.filter(c => (c.category_id || c.cat) === cat.id && c.status === 'done').length,
    })).filter(c => c.count > 0).sort((a, b) => b.count - a.count)

    // Сараар тоолох
    const byMonth = complaints.reduce((acc, c) => {
        const m = (c.date || c.created_date || '').slice(0, 7)
        if (!m) return acc
        acc[m] = (acc[m] || 0) + 1
        return acc
    }, {})
    const monthData = Object.entries(byMonth).sort().slice(-6)

    // Open Data Excel
    function exportOpenData() {
        if (!complaints.length) return alert('Өгөгдөл алга!')
        const rows = complaints.map(c => ({
            'Дугаар': c.id,
            'Гарчиг': c.title,
            'Байршил': c.location,
            'Ангилал': catInfo(c.category_id || c.cat).name,
            'Огноо': c.date || c.created_date,
            'Төлөв': { pending: 'Хүлээгдэж буй', inprogress: 'Хянагдаж байгаа', done: 'Шийдвэрлэгдсэн', rejected: 'Татгалзсан' }[c.status] || c.status,
            'Үнэлгээ': c.rating || '',
        }))
        const ws = XLSX.utils.json_to_sheet(rows)
        ws['!cols'] = [{ wch: 14 }, { wch: 36 }, { wch: 20 }, { wch: 16 }, { wch: 12 }, { wch: 18 }, { wch: 10 }]
        const wb = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(wb, ws, 'OpenData')
        XLSX.writeFile(wb, `darkhan_opendata_${new Date().toLocaleDateString()}.xlsx`)
    }

    const maxBar = Math.max(...byCat.map(c => c.count), 1)

    return (
        <div style={{ padding: '2rem 1.5rem', maxWidth: 1100, margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: 22, fontWeight: 700 }}>🏛️ Хотын захиргааны дашборд</h2>
                <button onClick={exportOpenData}
                    style={{ padding: '10px 18px', background: '#7c3aed', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>
                    🌐 Тайлан татах
                </button>
            </div>

            {/* Ерөнхий статистик */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 10, marginBottom: '1.5rem' }}>
                {[
                    { label: 'Нийт гомдол', val: total, color: '#1a56db' },
                    { label: 'Хүлээгдэж буй', val: pending, color: '#d97706' },
                    { label: 'Хянагдаж байгаа', val: inprogress, color: '#0d9488' },
                    { label: 'Шийдвэрлэгдсэн', val: done, color: '#16a34a' },
                    { label: 'Шийдвэрлэлт %', val: resRate + '%', color: '#7c3aed' },
                    { label: 'Дундаж үнэлгээ ⭐', val: avgRating, color: '#d97706' },
                ].map(st => (
                    <div key={st.label} style={{ background: '#fff', borderRadius: 12, padding: '1rem', textAlign: 'center', border: '1px solid #eee' }}>
                        <div style={{ fontSize: 26, fontWeight: 800, color: st.color }}>{st.val}</div>
                        <div style={{ fontSize: 11, color: '#6b7280', marginTop: 4 }}>{st.label}</div>
                    </div>
                ))}
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: 8, marginBottom: '1.25rem' }}>
                {[['dashboard', 'Дашборд'], ['category', 'Ангилалаар'], ['trend', 'Чиг хандлага']].map(([val, lbl]) => (
                    <button key={val} onClick={() => setTab(val)}
                        style={{
                            padding: '8px 18px', borderRadius: 20, border: '1.5px solid', fontSize: 13, cursor: 'pointer', fontWeight: tab === val ? 600 : 400,
                            borderColor: tab === val ? '#7c3aed' : '#e2e8f0',
                            background: tab === val ? '#f3e8ff' : '#fff',
                            color: tab === val ? '#7c3aed' : '#6b7280'
                        }}>
                        {lbl}
                    </button>
                ))}
            </div>

            {/* Дашборд */}
            {tab === 'dashboard' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    {/* Төлөвийн харьцаа */}
                    <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #eee', padding: '1.25rem' }}>
                        <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>📊 Төлөвийн харьцаа</div>
                        {[
                            { label: 'Хүлээгдэж буй', val: pending, color: '#d97706', bg: '#fef3c7' },
                            { label: 'Хянагдаж байгаа', val: inprogress, color: '#1a56db', bg: '#e8f0fe' },
                            { label: 'Шийдвэрлэгдсэн', val: done, color: '#16a34a', bg: '#dcfce7' },
                            { label: 'Татгалзсан', val: rejected, color: '#dc2626', bg: '#fee2e2' },
                        ].map(st => (
                            <div key={st.label} style={{ marginBottom: 10 }}>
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

                    {/* KPI хэмжүүр */}
                    <div style={{ background: 'linear-gradient(135deg,#1e3a8a,#1a56db)', borderRadius: 14, padding: '1.5rem', color: '#fff' }}>
                        <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>🎯 KPI үзүүлэлтүүд</div>
                        {[
                            { label: 'Шийдвэрлэлтийн хувь', val: resRate + '%', target: '80%', ok: resRate >= 80 },
                            { label: 'Иргэдийн үнэлгээ', val: avgRating + '⭐', target: '4.0⭐', ok: parseFloat(avgRating) >= 4 },
                            { label: 'Нийт гомдол (сар)', val: total, target: '< 100', ok: total < 100 },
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

            {/* Ангилалаар */}
            {tab === 'category' && (
                <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #eee', padding: '1.5rem' }}>
                    <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>📂 Ангилалаар харуулах</div>
                    {byCat.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>Өгөгдөл алга</div>
                    ) : byCat.map(cat => (
                        <div key={cat.id} style={{ marginBottom: 14 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 5 }}>
                                <span style={{ fontWeight: 500 }}>{cat.icon} {cat.name}</span>
                                <span style={{ color: '#6b7280' }}>{cat.done}/{cat.count} шийдвэрлэгдсэн</span>
                            </div>
                            <div style={{ height: 10, background: '#f1f5f9', borderRadius: 5, overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: `${(cat.count / maxBar) * 100}%`, background: '#1a56db', borderRadius: 5, position: 'relative' }}>
                                    <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${cat.count ? (cat.done / cat.count) * 100 : 0}%`, background: '#16a34a', borderRadius: 5 }} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Сарын чиг хандлага */}
            {tab === 'trend' && (
                <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #eee', padding: '1.5rem' }}>
                    <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>📈 Сарын чиг хандлага</div>
                    {monthData.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>Өгөгдөл алга</div>
                    ) : (
                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 160 }}>
                            {monthData.map(([month, count]) => {
                                const maxM = Math.max(...monthData.map(([, v]) => v), 1)
                                const h = Math.max((count / maxM) * 120, 8)
                                return (
                                    <div key={month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                                        <div style={{ fontSize: 12, color: '#1a56db', fontWeight: 600 }}>{count}</div>
                                        <div style={{ width: '100%', height: h, background: '#1a56db', borderRadius: '4px 4px 0 0', opacity: 0.8 }} />
                                        <div style={{ fontSize: 11, color: '#94a3b8', textAlign: 'center' }}>{month.slice(5)}р сар</div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
