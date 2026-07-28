import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import s from './Topbar.module.css'

const ROLE_LABELS = {
  citizen: 'Иргэн',
  officer: 'Албан хаагч',
  manager: 'Байгуулл. дарга',
  city: 'Хотын захиргаа',
  admin: 'Системийн админ',
}

const ROLE_NAV = {
  citizen: [
    { id: 'home', label: '🏠 Нүүр' },
    { id: 'submit', label: '✍️ Илгээх' },
    { id: 'track', label: '📋 Явц харах' },
  ],
  officer: [
    { id: 'officer', label: '📂 Гомдлууд' },
  ],
  manager: [
    { id: 'manager', label: '📊 Удирдлага' },
  ],
  city: [
    { id: 'city', label: '🏛️ Статистик' },
  ],
  admin: [
    { id: 'home', label: '🏠 Нүүр' },
    { id: 'admin', label: '⚙️ Админ панель', red: true },
  ],
}

export default function Topbar({ page, setPage, user, onLogout }) {
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [showNotifMenu, setShowNotifMenu] = useState(false)

  const profileRef = useRef(null)
  const notifRef = useRef(null)

  const username = localStorage.getItem('username') || 'Хэрэглэгч'
  const avatarText = username.substring(0, 2).toUpperCase()
  const navItems = ROLE_NAV[user] || ROLE_NAV.citizen

  // Цэснээс гадуур дарахад автоматаар хаагдах логик
  useEffect(() => {
    function handleClickOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileMenu(false)
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className={s.bar}>

      {/* ── Зүүн тал: Лого болон Нэр ── */}
      <div className={s.brand} onClick={() => setPage('home')} style={{ cursor: 'pointer' }}>
        <div className={s.brandIcon}>🏛️</div>
        <div>
          <div className={s.brandName}>Дархан 24/7</div>
          <div className={s.brandSub}>Иргэдийн санал гомдлын портал</div>
        </div>
      </div>

      {/* ── Дунд тал: Үндсэн Цэс (Анимейшн зураастай) ── */}
      <nav className={s.nav}>
        {navItems.map(n => {
          const isActive = page === n.id;
          return (
            <button
              key={n.id}
              className={`${s.navBtn} ${isActive ? s.active : ''} ${n.red ? s.red : ''}`}
              onClick={() => setPage(n.id)}
            >
              {n.label}
              {/* Framer Motion ашиглан идэвхтэй байгаа цэсийг заах зөөлөн зураас */}
              {isActive && (
                <motion.div
                  layoutId="activeIndicator"
                  className={s.activeLine}
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
            </button>
          )
        })}
      </nav>

      {/* ── Баруун тал: Мэдэгдэл & Хэрэглэгчийн Dropdown ── */}
      <div className={s.rightSection}>

        {/* 🔔 1. Мэдэгдлийн хонх */}
        <div className={s.dropdownWrapper} ref={notifRef}>
          <button className={s.actionBtn} onClick={() => setShowNotifMenu(!showNotifMenu)}>
            🔔
            <span className={s.notifBadge} />
          </button>

          <AnimatePresence>
            {showNotifMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className={s.dropdownMenu}
              >
                <div className={s.dropdownHeader}>Шинэ мэдэгдлүүд</div>
                <div className={s.notifItem}>
                  <p>🟢 Таны гаргасан <strong>ДХ-2405...</strong> гомдол хянагдаж эхэллээ.</p>
                  <span>1 цагийн өмнө</span>
                </div>
                <div className={s.notifItem}>
                  <p>✅ 2-р хорооллын замын гомдол амжилттай шийдвэрлэгдлээ.</p>
                  <span>1 өдрийн өмнө</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 👤 2. Профайл унадаг цэс */}
        <div className={s.dropdownWrapper} ref={profileRef}>
          <div className={s.user} onClick={() => setShowProfileMenu(!showProfileMenu)}>
            <div className={s.avatar}>{avatarText}</div>
            <div className={s.userMeta}>
              <div className={s.userName}>{username}</div>
              <div className={s.userRole}>{ROLE_LABELS[user] || 'Хэрэглэгч'}</div>
            </div>
            <span className={`${s.arrow} ${showProfileMenu ? s.arrowRotate : ''}`}>▼</span>
          </div>

          <AnimatePresence>
            {showProfileMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className={`${s.dropdownMenu} ${s.profileMenu}`}
              >
                <button className={s.menuLink} onClick={() => { setPage('home'); setShowProfileMenu(false); }}>
                  👤 Миний профайл
                </button>
                <button className={s.menuLink} onClick={() => setShowProfileMenu(false)}>
                  ⚙️ Тохиргоо
                </button>
                <hr className={s.divider} />
                <button className={`${s.menuLink} ${s.logoutBtn}`} onClick={onLogout}>
                  🚪 Системээс гарах
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  )
}