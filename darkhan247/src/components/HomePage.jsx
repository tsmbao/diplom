import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { CATEGORIES } from '../data/data'
import StatusBadge from './StatusBadge'
import s from './HomePage.module.css'

function catInfo(id) {
  return CATEGORIES.find(c => c.id === id) || { icon: '📌', name: 'Бусад' }
}

// Анимацийн тохиргоо
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
}

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { type: 'spring', stiffness: 100 }
  }
}

const WEATHER_KEY = '99fb3008a5ebabcb4517cf6be7f718a6'

const news = [
  { id: 1, title: 'Дархан хотын 2-р хорооллын замын засвар эхэллээ', date: '2026-05-13', cat: 'Засвар' },
  { id: 2, title: 'Шарын гол дүүрэгт цэвэр усны шугам шинэчлэгдэнэ', date: '2026-05-12', cat: 'Дэд бүтэц' },
  { id: 3, title: 'Хотын цэцэрлэгт хүрээлэнд шинэ тоглоомын талбай нээлтэй', date: '2026-05-11', cat: 'Тохижилт' },
  { id: 4, title: 'Иргэдийн санал асуулга: Хотын тээврийн чиглэл өөрчлөгдөнө', date: '2026-05-10', cat: 'Тээвэр' },
]

const events = [
  { id: 1, title: 'Хотын өдөр — Дархан 60 жил', date: '2026-05-20', icon: '🎉' },
  { id: 2, title: 'Иргэдийн чуулган — Хорооны хурал', date: '2026-05-18', icon: '🏛️' },
  { id: 3, title: 'Цэцэрлэгт хүрээлэн цэвэрлэх аян', date: '2026-05-16', icon: '🌳' },
]

const STATUS_MAP = {
  pending: ['Хүлээгдэж буй', 'status-pending'],
  inprogress: ['Хянагдаж байгаа', 'status-inprogress'],
  done: ['Шийдвэрлэгдсэн', 'status-done'],
  rejected: ['Татгалзсан', 'status-rejected'],
}

function weatherIcon(code) {
  if (!code) return '🌤️'
  if (code >= 200 && code < 300) return '⛈️'
  if (code >= 500 && code < 600) return '🌧️'
  if (code >= 600 && code < 700) return '❄️'
  if (code === 800) return '☀️'
  if (code > 800) return '⛅'
  return '🌤️'
}

export default function HomePage({ complaints = [], setPage, setSubmitType }) {
  const [weather, setWeather] = useState(null)
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    fetch(`https://api.openweathermap.org/data/2.5/weather?lat=49.4711&lon=105.9741&appid=${WEATHER_KEY}&units=metric&lang=en`)
      .then(r => r.json())
      .then(setWeather)
      .catch(console.error)
  }, [])

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const total = complaints.length
  const inprogress = complaints.filter(c => c.status === 'inprogress').length
  const done = complaints.filter(c => c.status === 'done').length
  const pending = complaints.filter(c => c.status === 'pending').length

  return (
    <div style={{ padding: '2rem 1.5rem', maxWidth: 1100, margin: '0 auto' }}>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: '1.5rem' }}>
        {[
          { label: 'Нийт гомдол', val: total, color: '#2563eb' },
          { label: 'Хянагдаж байгаа', val: inprogress, color: '#0d9488' },
          { label: 'Шийдвэрлэгдсэн', val: done, color: '#d97706' },
        ].map(s => (
          <div key={s.label} style={{ background: '#fff', borderRadius: 16, padding: '1.5rem', textAlign: 'center', border: '1px solid #eee', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
            <div style={{ fontSize: 38, fontWeight: 800, color: s.color }}>{s.val}</div>
            <div style={{ fontSize: 13, color: '#6b7280', marginTop: 6 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Welcome card */}
      <motion.div
        variants={itemVariants}
        className={s.welcome}
      >
        <div className={s.welcomeContent}>
          <h2>Сайн байна уу? 👋</h2>
          <p>Энэхүү системээр дамжуулан Дархан хотынхоо хөгжилд хувь нэмрээ оруулж, санал хүсэлтээ илгээгээрэй.</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              className={s.btnWhite}
              onClick={() => { if (setSubmitType) setSubmitType('complaint'); setPage('submit') }}>
              📢 Гомдол илгээх
            </motion.button>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              className={s.btnWhite}
              style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1.5px solid rgba(255,255,255,0.4)' }}
              onClick={() => { if (setSubmitType) setSubmitType('suggestion'); setPage('submit') }}>
              💡 Санал дэвшүүлэх
            </motion.button>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              className={s.btnWhite}
              style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1.5px solid rgba(255,255,255,0.4)' }}
              onClick={() => { if (setSubmitType) setSubmitType('request'); setPage('submit') }}>
              📋 Хүсэлт илгээх
            </motion.button>
          </div>
        </div>

        {/* Шөнийн хотын зураг - Public-аас дуудаж байна */}
        <img
          src="/city_night.jpg"
          className={s.bannerImg}
          alt="Darkhan Night"
        />
      </motion.div>

      {/* Цаг агаар + Цаг + Статистик */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: '1.5rem' }}>

        {/* Цаг агаар */}
        <div style={{ background: 'linear-gradient(135deg,#1e3a8a,#1a56db)', borderRadius: 16, padding: '1.25rem', color: '#fff' }}>
          {weather?.main ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: 13, opacity: 0.8, marginBottom: 4 }}>🌍 Дархан хот</div>
                <div style={{ fontSize: 42, fontWeight: 700, lineHeight: 1 }}>{Math.round(weather.main.temp)}°C</div>
                <div style={{ fontSize: 13, opacity: 0.8, marginTop: 6, textTransform: 'capitalize' }}>{weather.weather?.[0]?.description}</div>
                <div style={{ fontSize: 12, opacity: 0.7, marginTop: 4 }}>
                  💧 {weather.main.humidity}% · 💨 {Math.round(weather.wind?.speed)} м/с
                </div>
              </div>
              <div style={{ fontSize: 52 }}>{weatherIcon(weather.weather?.[0]?.id)}</div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', opacity: 0.7, padding: '1rem' }}>Ачааллаж байна...</div>
          )}
        </div>

        {/* Цаг */}
        <div style={{ background: '#fff', borderRadius: 16, padding: '1.25rem', border: '1px solid #eee', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontSize: 34, fontWeight: 700, color: '#1a56db', letterSpacing: 2 }}>
            {time.toLocaleTimeString('mn-MN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
          <div style={{ fontSize: 13, color: '#6b7280', marginTop: 6, textAlign: 'center' }}>
            {time.toLocaleDateString('mn-MN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
          </div>
        </div>

        {/* Статистик */}
        <div style={{ background: '#fff', borderRadius: 16, padding: '1.25rem', border: '1px solid #eee' }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#334155', marginBottom: 12 }}>📊 Статистик</div>
          {[
            { label: 'Нийт', val: total, color: '#2563eb' },
            { label: 'Хянагдаж буй', val: inprogress, color: '#0d9488' },
            { label: 'Шийдвэрлэгдсэн', val: done, color: '#16a34a' },
            { label: 'Хүлээгдэж буй', val: pending, color: '#d97706' },
          ].map(s => (
            <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <div style={{ fontSize: 12, color: '#6b7280' }}>{s.label}</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: s.color }}>{s.val}</div>
            </div>
          ))}
        </div>
      </div>



      {/* Мэдээ + Арга хэмжээ */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: '1.5rem' }}>

        {/* Мэдээ */}
        <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #eee', padding: '1.25rem' }}>
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>📰 Дархан хотын мэдээ</div>
          {news.map(n => (
            <div key={n.id} style={{ paddingBottom: 10, marginBottom: 10, borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <span style={{ background: '#e8f0fe', color: '#1a56db', fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 20, whiteSpace: 'nowrap', marginTop: 2 }}>{n.cat}</span>
                <div style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.4 }}>{n.title}</div>
              </div>
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>{n.date}</div>
            </div>
          ))}
        </div>

        {/* Арга хэмжээ */}
        <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #eee', padding: '1.25rem' }}>
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>📅 Ойрын арга хэмжээ</div>
          {events.map(e => (
            <div key={e.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: '#e8f0fe', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{e.icon}</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{e.title}</div>
                <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 3 }}>📆 {e.date}</div>
              </div>
            </div>
          ))}
          <div style={{ marginTop: 12, padding: '10px 14px', background: '#fef3c7', borderRadius: 10, fontSize: 12, color: '#d97706' }}>
            💡 Холбоо барих: <strong>1800-1234</strong>
          </div>
        </div>
      </div>

      {/* Сүүлийн гомдлууд */}
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: '1rem' }}>Миний сүүлийн гомдлууд</h3>
      {complaints.length === 0
        ? <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>Гомдол байхгүй байна</div>
        : complaints.slice(0, 4).map(c => {
          const [label, cls] = STATUS_MAP[c.status] || STATUS_MAP.pending
          return (
            <div key={c.id} style={{ background: '#fff', borderRadius: 12, border: '1px solid #eee', padding: '1rem 1.25rem', marginBottom: 12, display: 'flex', alignItems: 'center', gap: '1rem', transition: 'all 0.2s', cursor: 'pointer' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateX(8px)'; e.currentTarget.style.background = '#fafafa' }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateX(0)'; e.currentTarget.style.background = '#fff' }}>
              <div style={{ width: 42, height: 42, borderRadius: 10, background: '#e8f0fe', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                {c.icon || '📌'}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{c.title}</div>
                <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 3 }}>{c.location} · {c.date || c.created_date}</div>
              </div>
              <span className={`status-badge ${cls}`}>{label}</span>
            </div>
          )
        })
      }

    </div>
  )
}