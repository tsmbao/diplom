import { useState } from 'react'
import { CATEGORIES, STEP_LABELS } from '../data/data'
import StatusBadge from './StatusBadge'
import s from './TrackPage.module.css'

function catInfo(id) { return CATEGORIES.find(c => c.id === id) || { icon: '📌', name: 'Бусад' } }

const FILTERS = [
  { id: 'all',        label: 'Бүгд' },
  { id: 'pending',    label: '🟡 Хүлээгдэж буй' },
  { id: 'inprogress', label: '🔵 Хянагдаж байгаа' },
  { id: 'done',       label: '🟢 Шийдвэрлэгдсэн' },
]

export default function TrackPage({ complaints }) {
  const [filter, setFilter] = useState('all')
  const [ratings, setRatings] = useState({})

  const handleRating = async (id, rating) => {
    try {
      await fetch(`http://localhost:5000/api/complaints/${id}/rating`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating })
      })
      setRatings(prev => ({ ...prev, [id]: rating }))
    } catch (e) {
      console.error(e)
    }
  }

  const list = filter === 'all' ? complaints : complaints.filter(c => c.status === filter)

  return (
    <div className={s.page}>
      <h2 className={s.title}>📋 Гомдлын явц</h2>
      <div className={s.filters}>
        {FILTERS.map(f => (
          <button key={f.id} className={`${s.chip} ${filter === f.id ? s.active : ''}`} onClick={() => setFilter(f.id)}>{f.label}</button>
        ))}
      </div>

      {list.length === 0 && <div className={s.empty}>Гомдол олдсонгүй</div>}

      {list.map(c => {
        const cat = catInfo(c.cat)
        return (
          <div key={c.id} className={s.card}>
            <div className={s.top}>
              <div>
                <div className={s.cId}>{c.id}</div>
                <div className={s.cTitle}>{c.title}</div>
                <div className={s.cMeta}>{cat.name} · {c.location}</div>
              </div>
              <div className={s.right}>
                <StatusBadge status={c.status} />
                <div className={s.date}>{c.date}</div>
              </div>
            </div>

            <div className={s.progress}>
              {c.steps.map((step, i) => {
                const isDone   = c.status === 'done' || step === 1
                const isActive = !isDone && i === c.steps.indexOf(0)
                const cls = isDone ? s.done : isActive ? s.active : s.pending
                return (
                  <div key={i} className={`${s.step} ${cls}`}>
                    <div className={s.circle}>{isDone ? '✓' : i + 1}</div>
                    <div className={s.sLabel}>{STEP_LABELS[i]}</div>
                    {i < 3 && <div className={s.line} />}
                  </div>
                )
              })}
            </div>

            {/* Админы тайлбар + зураг */}
            {(c.resolution_note || c.resolution_image) && (
              <div style={{ marginTop:12, padding:'12px 16px', background:'#f0fdf4', borderRadius:10, border:'1px solid #bbf7d0', display:'flex', gap:12, alignItems:'flex-start' }}>
                <div style={{ fontSize:20 }}>✅</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:12, fontWeight:600, color:'#16a34a', marginBottom:4 }}>Шийдвэрлэсэн тайлбар</div>
                  {c.resolution_note && (
                    <div style={{ fontSize:13, color:'#334155', lineHeight:1.6 }}>{c.resolution_note}</div>
                  )}
                  {c.resolution_image && (
                    <img
                      src={c.resolution_image}
                      alt="Зураг"
                      style={{ marginTop:8, width:180, height:120, objectFit:'cover', borderRadius:8, cursor:'pointer', display:'block' }}
                      onClick={() => window.open(c.resolution_image, '_blank')}
                    />
                  )}
                </div>
              </div>
            )}

            {/* Үнэлгээ */}
            {c.status === 'done' && (
  <div style={{ marginTop:10, padding:'10px 16px', background:'#fefce8', borderRadius:10, border:'1px solid #fde68a', display:'flex', alignItems:'center', gap:12 }}>
    <div style={{ fontSize:13, fontWeight:600, color:'#d97706' }}>Үнэлгээ өгөх:</div>
    <div style={{ display:'flex', gap:4 }}>
      {[1,2,3,4,5].map(star => {
        const current = ratings[c.id] ?? c.rating ?? 0
        return (
          <button key={star}
            onClick={() => handleRating(c.id, star)}
            style={{ fontSize:22, background:'none', border:'none', cursor:'pointer', opacity: current >= star ? 1 : 0.3, transition:'opacity 0.15s' }}>
            ⭐
          </button>
        )
      })}
    </div>
    {(ratings[c.id] ?? c.rating) && (
      <div style={{ fontSize:12, color:'#d97706', fontWeight:600 }}>{ratings[c.id] ?? c.rating}/5</div>
    )}
  </div>
)}

          </div>
        )
      })}
    </div>
  )
}