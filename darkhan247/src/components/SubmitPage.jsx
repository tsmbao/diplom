import { useState } from 'react'
import { CATEGORIES, DISTRICTS } from '../data/data'
import s from './SubmitPage.module.css'

const TYPES = [
  { id: 'complaint', icon: '📢', label: 'Гомдол илгээх', desc: 'Асуудал, доголдол, зөрчлийн талаар мэдэгдэх' },
  { id: 'suggestion', icon: '💡', label: 'Санал дэвшүүлэх', desc: 'Хотын үйлчилгээг сайжруулах санал өгөх' },
  { id: 'request', icon: '📋', label: 'Албан хүсэлт', desc: 'Албан байгууллагад тодорхой хүсэлт гаргах' },
]

export default function SubmitPage({ onSubmit, sending, initialType }) {
  const [type, setType] = useState(initialType || 'complaint')
  const [cat, setCat] = useState('road')
  const [priority, setPriority] = useState('low')
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const [district, setDistrict] = useState(DISTRICTS[0])
  const [location, setLocation] = useState('')
  const [file, setFile] = useState(null)
  const [uploaded, setUploaded] = useState(false)

  const handleSubmit = () => {
    if (!title.trim()) { alert('Гарчиг оруулна уу!'); return }
    onSubmit({ cat, priority, title, desc, district, location, file, type })
    setTitle(''); setDesc(''); setLocation('')
    setFile(null); setUploaded(false)
    setCat('road'); setPriority('low')
  }

  const current = TYPES.find(t => t.id === type)

  return (
    <div className={s.page}>
      <div className={s.card}>

        {/* ── Төрөл сонгох таб ── */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>✍️ Илгээх</h2>
          <p style={{ fontSize: 13, color: '#6b7280', marginBottom: '1rem' }}>Төрлөө сонгоод мэдэгдэл үлдээнэ үү</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
            {TYPES.map(t => (
              <button key={t.id} onClick={() => setType(t.id)}
                style={{
                  padding: '14px 10px', borderRadius: 12, border: '2px solid', cursor: 'pointer',
                  textAlign: 'center', transition: 'all 0.2s',
                  borderColor: type === t.id ? '#1a56db' : '#e2e8f0',
                  background: type === t.id ? '#e8f0fe' : '#fff',
                }}>
                <div style={{ fontSize: 24, marginBottom: 6 }}>{t.icon}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: type === t.id ? '#1a56db' : '#1e293b', marginBottom: 4 }}>{t.label}</div>
                <div style={{ fontSize: 11, color: '#94a3b8', lineHeight: 1.4 }}>{t.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* ── Ангилал (зөвхөн гомдол, хүсэлтэд) ── */}
        {type !== 'suggestion' && (
          <>
            <div className={s.sLabel}>Ангилал сонгох *</div>
            <div className={s.catGrid}>
              {CATEGORIES.map(c => (
                <button key={c.id} className={`${s.catBtn} ${cat === c.id ? s.sel : ''}`} onClick={() => setCat(c.id)}>
                  <span className={s.catIcon}>{c.icon}</span>
                  <span className={s.catName}>{c.name}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {/* ── Гарчиг ── */}
        <div className={s.fg}>
          <label>
            {type === 'complaint' ? 'Гомдлын гарчиг *' :
              type === 'suggestion' ? 'Санлын гарчиг *' : 'Хүсэлтийн гарчиг *'}
          </label>
          <input type="text" value={title} onChange={e => setTitle(e.target.value)}
            placeholder={
              type === 'complaint' ? 'Жишээ: 3-р хорооллын зам эвдэрсэн' :
                type === 'suggestion' ? 'Жишээ: Цэцэрлэгт хүрээлэнд суудал нэмэх' :
                  'Жишээ: Гэрийн бүртгэлийн хуулбар авах'
            } />
        </div>

        {/* ── Тайлбар ── */}
        <div className={s.fg}>
          <label>Дэлгэрэнгүй тайлбар *</label>
          <textarea value={desc} onChange={e => setDesc(e.target.value)}
            placeholder={
              type === 'complaint' ? 'Асуудлыг дэлгэрэнгүй тайлбарлана уу...' :
                type === 'suggestion' ? 'Саналаа дэлгэрэнгүй бичнэ үү...' :
                  'Хүсэлтийн утга, шалтгааныг бичнэ үү...'
            } />
        </div>

        {/* ── Байршил ── */}
        <div className={s.row}>
          <div className={s.fg}>
            <label>Дүүрэг *</label>
            <select value={district} onChange={e => setDistrict(e.target.value)}>
              {DISTRICTS.map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div className={s.fg}>
            <label>Байршил / Хаяг</label>
            <input type="text" value={location} onChange={e => setLocation(e.target.value)}
              placeholder="Жишээ: 5-р хороо, Ард Аймаг гудамж" />
          </div>
        </div>

        {/* ── Яаралтай байдал (зөвхөн гомдолд) ── */}
        {type === 'complaint' && (
          <>
            <div className={s.sLabel}>Яаралтай байдал</div>
            <div className={s.priRow}>
              {[['low', '🟢 Бага'], ['mid', '🟡 Дунд'], ['high', '🔴 Яаралтай']].map(([v, l]) => (
                <button key={v} className={`${s.priBtn} ${s[v]} ${priority === v ? s.sel : ''}`}
                  onClick={() => setPriority(v)}>{l}</button>
              ))}
            </div>
          </>
        )}

        {/* ── Зураг ── */}
        <div className={s.fg}>
          <label>Зураг оруулах</label>
          <input type="file" accept="image/*" onChange={e => {
            const f = e.target.files[0]
            if (f) { setFile(f); setUploaded(true) }
          }} />
          <div className={`${s.upload} ${uploaded ? s.uploaded : ''}`}>
            {file ? (
              <>
                <div className={s.uIcon}>✅</div>
                <div className={s.uText}><strong>{file.name}</strong></div>
                <div className={s.uNote} style={{ color: 'var(--green)' }}>{(file.size / 1024 / 1024).toFixed(2)} MB</div>
              </>
            ) : (
              <>
                <div className={s.uIcon}>📷</div>
                <div className={s.uText}><strong>Файл сонгох</strong> эсвэл чирж оруулна уу</div>
                <div className={s.uNote}>JPG, PNG — дээд тал нь 10MB</div>
              </>
            )}
          </div>
        </div>

        {/* ── Илгээх товч ── */}
        <button className={s.submitBtn} onClick={handleSubmit} disabled={sending}
          style={{
            background: type === 'complaint' ? 'linear-gradient(135deg,#dc2626,#ef4444)' :
              type === 'suggestion' ? 'linear-gradient(135deg,#16a34a,#22c55e)' :
                'linear-gradient(135deg,#1a56db,#3b82f6)'
          }}>
          {sending ? '⏳ Илгээж байна...' :
            type === 'complaint' ? '📢 Гомдол илгээх' :
              type === 'suggestion' ? '💡 Санал илгээх' : '📋 Хүсэлт илгээх'}
        </button>
      </div>
    </div>
  )
}
