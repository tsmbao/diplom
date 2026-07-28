import { useState } from 'react'
import s from './AuthScreen.module.css'

export default function AuthScreen({ onLogin }) {
  const [tab, setTab] = useState('login')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Үндсэн талбарууд
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  // Зөвхөн бүртгүүлэхэд харагдах шинэ талбарууд
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [role, setRole] = useState('citizen') // Анхны утга нь иргэн
  const [orgId, setOrgId] = useState('')

  async function handleAuth(e) {
    if (e) e.preventDefault()
    setError('')
    setLoading(true)

    const endpoint = tab === 'login' ? '/api/login' : '/api/register'

    // Backend рүү илгээх өгөгдлийг бэлдэх
    const payload = tab === 'login'
      ? { username, password }
      : { username, password, fullName, email, phone, role, org_id: role !== 'citizen' ? orgId : null }

    try {
      const res = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      const data = await res.json()

      if (res.ok) {
        if (tab === 'login') {
          onLogin(data.role, username, data.org_id || null)
        } else {
          alert('Амжилттай бүртгүүллээ! Одоо нэвтэрнэ үү.')
          // Бүртгүүлсний дараа талбаруудыг цэвэрлэх
          setFullName('')
          setEmail('')
          setPhone('')
          setRole('citizen')
          setOrgId('')
          setTab('login')
        }
      } else {
        setError(data.message || data.error || 'Алдаа гарлаа')
      }
    } catch {
      setError('Сервертэй холбогдож чадсангүй.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={s.screen}>
      <div className={s.box}>
        <div className={s.logo}>
          <div className={s.logoIcon}>🏛️</div>
          <h1>Дархан 24/7</h1>
          <p>Иргэдийн санал гомдлын систем</p>
        </div>

        <div className={s.tabs}>
          <button className={`${s.tab} ${tab === 'login' ? s.active : ''}`}
            onClick={() => { setTab('login'); setError('') }}>Нэвтрэх</button>
          <button className={`${s.tab} ${tab === 'register' ? s.active : ''}`}
            onClick={() => { setTab('register'); setError('') }}>Бүртгүүлэх</button>
        </div>

        {error && <p style={{ color: 'red', textAlign: 'center', marginBottom: 10, fontSize: 13 }}>{error}</p>}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

          {/* Нэвтрэх, Бүртгүүлэх хоёуланд нь харагдах талбар */}
          <div className={s.fg}>
            <label>Хэрэглэгчийн нэр</label>
            <input type="text" placeholder="Нэрээ бичнэ үү"
              value={username} onChange={e => setUsername(e.target.value)} />
          </div>

          {/* ЗӨВХӨН БҮРТГҮҮЛЭХЭД ХАРАГДАХ НЭМЭЛТ ТАЛБАРУУД */}
          {tab === 'register' && (
            <>
              <div className={s.fg}>
                <label>Бүтэн нэр</label>
                <input type="text" placeholder="Овог нэрээ бичнэ үү"
                  value={fullName} onChange={e => setFullName(e.target.value)} />
              </div>

              <div className={s.fg}>
                <label>Цахим шуудан (Имэйл)</label>
                <input type="email" placeholder="example@mail.com"
                  value={email} onChange={e => setEmail(e.target.value)} />
              </div>

              <div className={s.fg}>
                <label>Утасны дугаар</label>
                <input type="tel" placeholder="Утасны дугаараа бичнэ үү"
                  value={phone} onChange={e => setPhone(e.target.value)} />
              </div>

              <div className={s.fg}>
                <label>Хэрэглэгчийн үүрэг</label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none', background: '#fff' }}
                >
                  <option value="citizen">Иргэн (Citizen)</option>
                  <option value="officer">Албан хаагч (Officer)</option>
                  <option value="manager">Менежер (Manager)</option>
                </select>
              </div>

              {/* Хэрэв Иргэнээс бусад үүрэг сонговол Байгууллагын ID нэхнэ */}
              {role !== 'citizen' && (
                <div className={s.fg}>
                  <label>Байгууллагын ID (org_id)</label>
                  <input type="text" placeholder="Байгууллагын кодоо оруулна уу"
                    value={orgId} onChange={e => setOrgId(e.target.value)} />
                </div>
              )}
            </>
          )}

          {/* Нэвтрэх, Бүртгүүлэх хоёуланд нь харагдах талбар */}
          <div className={s.fg}>
            <label>Нууц үг</label>
            <input type="password" placeholder="••••••••"
              value={password} onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAuth()} />
          </div>

          <button className={s.btn} onClick={handleAuth} disabled={loading} style={{ marginTop: '10px' }}>
            {loading ? 'Уншиж байна...' : tab === 'login' ? 'Нэвтрэх' : 'Бүртгүүлэх'}
          </button>
        </div>

        {tab === 'login' && (
          <div style={{ marginTop: 16, padding: '10px 14px', background: '#f0f4ff', borderRadius: 10, fontSize: 12, color: '#4b5563' }}>
            <strong>Туршилтын нэвтрэлт:</strong><br />
            👤 Иргэн: <code>citizen / 1234</code><br />
            🧑‍💼 Албан хаагч: <code>officer1 / 1234</code><br />
            🏢 Байгуулл. дарга: <code>manager1 / 1234</code><br />
            🏛️ Хотын захиргаа: <code>city1 / 1234</code><br />
            ⚙️ Админ: <code>admin / 1234</code>
          </div>
        )}
      </div>
    </div>
  )
}