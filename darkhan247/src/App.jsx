import { useState, useEffect } from 'react'

import { CATEGORIES } from './data/data'

import { sendComplaintEmail } from './services/emailService'

import LandingPage from './components/LandingPage'

import AuthScreen from './components/AuthScreen'

import Topbar from './components/Topbar'

import HomePage from './components/HomePage'

import SubmitPage from './components/SubmitPage'

import TrackPage from './components/TrackPage'

import AdminPage from './components/AdminPage'

import OfficerPage from './components/OfficerPage'

import ManagerPage from './components/ManagerPage'

import CityPage from './components/CityPage'

import SuccessModal from './components/SuccessModal'

import ReportScreen from './components/ReportScreen'



export default function App() {

  // ── Скрин болон навигацийн стэйтүүд ──

  const [screen, setScreen] = useState('landing') // 'landing' | 'auth' | 'loggedin'

  const [page, setPage] = useState('home')

 

  // ── Хэрэглэгчийн стэйтүүд ──

  const [user, setUser] = useState(() => localStorage.getItem('userRole') || null)

  const [orgId, setOrgId] = useState(() => localStorage.getItem('orgId') || null)

 

  // Систем дээрх БҮХ хэрэглэгчдийг хадгалах стэйт (Админ панельд зориулав)

  const [users, setUsers] = useState([

    { id: 1, username: 'admin', role: 'admin', org: 'Удирдлага', isActive: true },

    { id: 2, username: 'manager1', role: 'manager', org: 'Цэвэрлэгээ тохижилт', isActive: true },

    { id: 3, username: 'officer1', role: 'officer', org: 'Цэвэрлэгээ тохижилт', isActive: true },

    { id: 4, username: 'city1', role: 'city', org: 'Хотын захиргаа', isActive: true },

    { id: 5, username: 'citizen', role: 'citizen', org: '—', isActive: true }

  ])



  // ── Гомдол саналын стэйтүүд ──

  const [complaints, setComplaints] = useState([])

  const [newId, setNewId] = useState(null)

  const [submitType, setSubmitType] = useState('complaint')

  const [sending, setSending] = useState(false)



  // Хэрэв өмнө нь нэвтэрсэн хэрэглэгч байвал шууд систем рүү оруулна

  useEffect(() => {

    if (user) {

      setScreen('loggedin')

      const defaultPage = {

        citizen: 'home', officer: 'officer',

        manager: 'manager', city: 'city', admin: 'admin',

      }

      setPage(defaultPage[user] || 'home')

    }

  }, [user])



  // ── Гомдлуудыг role-д тохируулан backend-ээс татах ──

  useEffect(() => {

    if (!user || screen !== 'loggedin') return

    const username = localStorage.getItem('username')

    const org_id = localStorage.getItem('orgId') || ''

   

    fetch(`http://localhost:5000/api/complaints?username=${username}&role=${user}&org_id=${org_id}`)

      .then(r => r.json())

      .then(data => setComplaints(data.map(c => ({

        ...c,

        steps: typeof c.steps === 'string' ? c.steps.split(',').map(Number) : c.steps

      }))))

      .catch(err => console.error('Дата татахад алдаа:', err))

  }, [user, screen])



  // ── Нэвтрэх логик (AuthScreen-ээс дуудагдана) ──

  function handleLogin(role, username, org_id) {

    setUser(role)

    setOrgId(org_id || null)

    localStorage.setItem('userRole', role)

    localStorage.setItem('username', username)

    if (org_id) localStorage.setItem('orgId', org_id)

    else localStorage.removeItem('orgId')

   

    setScreen('loggedin')

    const defaultPage = {

      citizen: 'home', officer: 'officer',

      manager: 'manager', city: 'city', admin: 'admin',

    }

    setPage(defaultPage[role] || 'home')

  }



  // ── Системээс гарах ──

  function handleLogout() {

    setUser(null)

    setOrgId(null)

    localStorage.removeItem('userRole')

    localStorage.removeItem('username')

    localStorage.removeItem('orgId')

    setComplaints([])

    setScreen('landing')

  }



  // ── Гомдол шинээр илгээх ──

  async function handleSubmit({ cat, priority, title, desc, district, location }) {

    const id = 'ДХ-' + Date.now()

    const today = new Date().toISOString().split('T')[0]

    const catName = CATEGORIES.find(c => c.id === cat)?.name || 'Бусад'

    const fullLocation = location ? district + ', ' + location : district

    const currentUsername = localStorage.getItem('username')

    setSending(true)

    try {

      const res = await fetch('http://localhost:5000/api/complaints', {

        method: 'PUT',

        headers: { 'Content-Type': 'application/json' },

        body: JSON.stringify({ id, title, cat, location: fullLocation, date: today, priority, created_by: currentUsername })

      })

      if (res.ok) {

        setComplaints(prev => [...prev, {

          id, title, cat, location: fullLocation, date: today,

          status: 'pending', priority, steps: [1, 0, 0, 0], created_by: currentUsername

        }])

        setNewId(id)

        await sendComplaintEmail({ id, title, category: catName, location: fullLocation, priority, description: desc, date: today, userName: currentUsername })

      }

    } catch (e) {

      alert('Сервертэй холбогдоход алдаа гарлаа!')

    } finally {

      setSending(false)

    }

  }



  // ── Гомдлын Төлөв шинэчлэх (Оффисер, Менежер, Админд ашиглагдана) ──

  async function handleUpdateStatus(id, status, note, imageUrl) {

    try {

      const res = await fetch(`http://localhost:5000/api/complaints/${id}`, {

        method: 'PUT', // Таны сервер дээр PUT эсвэл POST ашигладаг эсэхийг баталгаажуулаарай

        headers: { 'Content-Type': 'application/json' },

        body: JSON.stringify({ status, resolution_note: note, resolution_image: imageUrl })

      })

      if (res.ok) {

        setComplaints(prev => prev.map(c => {

          if (c.id !== id) return c

          const steps = status === 'done' ? [1, 1, 1, 1] : status === 'inprogress' ? [1, 1, 1, 0] : [1, 0, 0, 0]

          return { ...c, status, steps, resolution_note: note, resolution_image: imageUrl }

        }))

      }

    } catch (e) {

      console.error('Статус шинэчлэхэд алдаа гарлаа:', e)

    }

  }



  // ── 1. Landing Хуудас харуулах ──

  if (screen === 'landing') {

    return <LandingPage onEnter={() => setScreen('auth')} />

  }



  // ── 2. Нэвтрэх / Бүртгүүлэх Хуудас харуулах ──

  if (screen === 'auth') {

    return <AuthScreen onLogin={handleLogin} onBack={() => setScreen('landing')} />

  }



  // ── 3. Систем рүү нэвтэрсэн үеийн Үндсэн Цэс / Роутинг ──

  return (

    <div>

      {/* Дээд талбар (Topbar) */}

      <Topbar page={page} setPage={setPage} user={user} onLogout={handleLogout} />



      {/* Иргэний (Citizen) хуудаснууд */}

      {(user === 'citizen' || user === 'user') && page === 'home' && (

        <HomePage complaints={complaints} setPage={setPage} setSubmitType={setSubmitType} />

      )}

      {(user === 'citizen' || user === 'user') && page === 'submit' && (

        <SubmitPage onSubmit={handleSubmit} sending={sending} initialType={submitType} />

      )}

      {(user === 'citizen' || user === 'user') && page === 'track' && (

        <TrackPage complaints={complaints} />

      )}



      {/* Албан хаагч болон Системийн удирдлагуудын хуудаснууд */}

      {user === 'officer' && page === 'officer' && (

        <OfficerPage complaints={complaints} onUpdateStatus={handleUpdateStatus} />

      )}

      {user === 'manager' && page === 'manager' && (

        <ManagerPage complaints={complaints} onUpdateStatus={handleUpdateStatus} />

      )}

      {user === 'city' && page === 'city' && (

        <CityPage complaints={complaints} />

      )}

     

      {/* АДМИН ПАНЕЛЬ (Зассан хувилбар: Хэрэглэгчийн жагсаалт пропс-оор дамжсан) */}

      {user === 'admin' && page === 'admin' && (

        <AdminPage

          complaints={complaints}

          onUpdateStatus={handleUpdateStatus}

          users={users}

          setUsers={setUsers}

        />

      )}



      {/* Тайлангийн хуудас (Зөвхөн admin, manager, city эрхтэй үед харна) */}

      {(user === 'admin' || user === 'manager' || user === 'city') && page === 'reports' && (

        <ReportScreen role={user} data={complaints} />

      )}



      {/* Амжилттай илгээгдсэн үед харагдах Модал */}

      {newId && (

        <SuccessModal id={newId} onClose={() => { setNewId(null); setPage('track') }} />

      )}

    </div>

  )

} 