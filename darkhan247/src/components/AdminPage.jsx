import { useState } from 'react'
import * as XLSX from 'xlsx'
import { CATEGORIES, PRIORITY_MAP } from '../data/data'
import s from './AdminPage.module.css'
import jsPDF from 'jspdf'
import 'jspdf-autotable'

function catInfo(id) {
  return CATEGORIES.find(c => c.id === id) || { icon: '📌', name: 'Бусад' }
}

// ── ТӨЛӨВ ӨӨРЧЛӨХ МОДАЛ ──────────────────────────────
function StatusModal({ complaint, onClose, onSave }) {
  const [status, setStatus]   = useState(complaint.status)
  const [note, setNote]       = useState('')
  const [image, setImage]     = useState(null)
  const [preview, setPreview] = useState(null)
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
        let w = img.width
        let h = img.height
        if (w > MAX) { h = (h * MAX) / w; w = MAX }
        if (h > MAX) { w = (w * MAX) / h; h = MAX }
        canvas.width = w
        canvas.height = h
        canvas.getContext('2d').drawImage(img, 0, 0, w, h)
        const compressed = canvas.toDataURL('image/jpeg', 0.7)
        setImage(compressed)
        setPreview(compressed)
      }
      img.src = ev.target.result
    }
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    setLoading(true)
    await onSave(complaint.id, status, note, image)
    setLoading(false)
    onClose()
  }

  const statusColors = {
    pending:     { bg:'#fef3c7', color:'#d97706' },
    inprogress:  { bg:'#e8f0fe', color:'#1a56db' },
    done:        { bg:'#dcfce7', color:'#16a34a' },
    rejected:    { bg:'#fee2e2', color:'#dc2626' },
  }

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', zIndex:999, display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' }}>
      <div style={{ background:'#fff', borderRadius:20, padding:'2rem', width:'100%', maxWidth:500 }}>
        
        <h3 style={{ fontSize:18, fontWeight:700, marginBottom:4 }}>Төлөв шинэчлэх</h3>
        <div style={{ fontSize:13, color:'#6b7280', marginBottom:'1.5rem' }}>{complaint.title}</div>

        {/* Төлөв сонгох */}
        <div style={{ marginBottom:'1rem' }}>
          <label style={{ fontSize:13, fontWeight:600, color:'#334155', display:'block', marginBottom:8 }}>Шинэ төлөв</label>
          <div style={{ display:'flex', gap:8 }}>
            {[
              { val:'pending',    label:'Хүлээгдэж буй' },
              { val:'inprogress', label:'Хянагдаж байгаа' },
              { val:'done',       label:'Шийдвэрлэгдсэн' },
              { val:'rejected',   label:'Татгалзсан' },
            ].map(o => (
              <button key={o.val} onClick={() => setStatus(o.val)}
                style={{
                  flex:1, padding:'8px 4px', borderRadius:8, border:'2px solid',
                  borderColor: status === o.val ? statusColors[o.val].color : '#e2e8f0',
                  background: status === o.val ? statusColors[o.val].bg : '#fff',
                  color: status === o.val ? statusColors[o.val].color : '#6b7280',
                  fontSize:11, fontWeight:600, cursor:'pointer'
                }}>
                {o.label}
              </button>
            ))}
          </div>
        </div>

        {/* Тайлбар */}
        <div style={{ marginBottom:'1rem' }}>
          <label style={{ fontSize:13, fontWeight:600, color:'#334155', display:'block', marginBottom:8 }}>
            Тайлбар {status === 'done' && <span style={{ color:'#dc2626' }}>*</span>}
          </label>
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="Шийдвэрлэсэн арга хэмжээ, тайлбарыг оруулна уу..."
            style={{ width:'100%', padding:'10px 14px', border:'1.5px solid #e2e8f0', borderRadius:10, fontSize:14, fontFamily:'inherit', outline:'none', resize:'vertical', minHeight:80 }}
          />
        </div>

        {/* Зураг */}
        <div style={{ marginBottom:'1.5rem' }}>
          <label style={{ fontSize:13, fontWeight:600, color:'#334155', display:'block', marginBottom:8 }}>Зураг оруулах</label>
          {preview ? (
            <div style={{ position:'relative' }}>
              <img src={preview} alt="preview" style={{ width:'100%', height:160, objectFit:'cover', borderRadius:10 }} />
              <button onClick={() => { setImage(null); setPreview(null) }}
                style={{ position:'absolute', top:8, right:8, background:'rgba(0,0,0,0.6)', color:'#fff', border:'none', borderRadius:'50%', width:28, height:28, cursor:'pointer', fontSize:14 }}>
                ✕
              </button>
            </div>
          ) : (
            <label style={{ display:'block', border:'2px dashed #e2e8f0', borderRadius:10, padding:'1.25rem', textAlign:'center', cursor:'pointer' }}>
              <div style={{ fontSize:24, marginBottom:6 }}>📷</div>
              <div style={{ fontSize:13, color:'#6b7280' }}>Зураг сонгох</div>
              <input type="file" accept="image/*" onChange={handleImage} style={{ display:'none' }} />
            </label>
          )}
        </div>

        {/* Товчлуурууд */}
        <div style={{ display:'flex', gap:10 }}>
          <button onClick={onClose}
            style={{ flex:1, padding:'11px', border:'1.5px solid #e2e8f0', borderRadius:10, background:'#fff', fontSize:14, fontWeight:600, cursor:'pointer', color:'#6b7280' }}>
            Цуцлах
          </button>
          <button onClick={handleSave} disabled={loading}
            style={{ flex:2, padding:'11px', border:'none', borderRadius:10, background:'linear-gradient(135deg,#1a56db,#3b6fd4)', color:'#fff', fontSize:14, fontWeight:600, cursor:'pointer' }}>
            {loading ? 'Хадгалж байна...' : '✓ Хадгалах'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── ҮНДСЭН АДМИН ПАНЕЛЬ КОМПОНЕНТ ──────────────────────────────
// ӨӨРЧЛӨЛТ: users, setUsers хоёрыг App.jsx-ээс пропсоор хүлээн авдаг болгов.
export default function AdminPage({ complaints, onUpdateStatus, users = [], setUsers }) {
  const [selected, setSelected] = useState(null)
  
  // Идэвхтэй хавтас: 'complaints' эсвэл 'users'
  const [activeTab, setActiveTab] = useState('complaints')

  // ── Хэрэглэгчийн Удирдлагын Стэйтүүд ──────────────────────────────
  // ТАЙЛБАР: Хуучин байсан локал [users, setUsers] useState-ийг устгасан!
  const [userSearch, setUserSearch] = useState('')
  const [userRoleFilter, setUserRoleFilter] = useState('all')
  const [userStatusFilter, setUserStatusFilter] = useState('active')
  const [isUserModalOpen, setIsUserModalOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  
  // Хэрэглэгчийн формын талбарууд
  const [uName, setUName] = useState('')
  const [uPass, setUPass] = useState('')
  const [uRole, setURole] = useState('officer')
  const [uOrg, setUOrg] = useState('')

  // ── Гомдол Шүүлтүүрийн Стэйтүүд ──────────────────────────────
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterCat,    setFilterCat]    = useState('all')
  const [dateFrom,     setDateFrom]     = useState('')
  const [dateTo,       setDateTo]       = useState('')

  // ── Гомдол Шүүх логик ──────────────────────────────────
  const filtered = complaints.filter(c => {
    const d = c.date || c.created_date || ''
    return (
      (filterStatus === 'all' || c.status === filterStatus) &&
      (filterCat    === 'all' || (c.category_id || c.cat) === filterCat) &&
      (!dateFrom || d >= dateFrom) &&
      (!dateTo   || d <= dateTo)
    )
  })

  // ── Хэрэглэгч Шүүх логик ──────────────────────────────────
  const filteredUsers = users.filter(u => {
    const nameMatch = u.username ? u.username.toLowerCase().includes(userSearch.toLowerCase()) : false;
    const orgMatch = u.org ? u.org.toLowerCase().includes(userSearch.toLowerCase()) : false;
    const matchesSearch = nameMatch || orgMatch;
    
    const matchesRole = userRoleFilter === 'all' || u.role === userRoleFilter
    const matchesStatus = 
      userStatusFilter === 'all' ? true :
      userStatusFilter === 'active' ? u.isActive === true : u.isActive === false
    return matchesSearch && matchesRole && matchesStatus
  })

  const total      = complaints.length
  const pending    = complaints.filter(c => c.status === 'pending').length
  const inprogress = complaints.filter(c => c.status === 'inprogress').length
  const done       = complaints.filter(c => c.status === 'done').length

  // ── Хэрэглэгч нэмэх/засах модал нээх ─────────────────
  const openAddUserModal = () => {
    setSelectedUser(null); setUName(''); setUPass(''); setURole('officer'); setUOrg(''); setIsUserModalOpen(true)
  }
  const openEditUserModal = (user) => {
    setSelectedUser(user); setUName(user.username); setUPass(user.password || ''); setURole(user.role); setUOrg(user.org || ''); setIsUserModalOpen(true)
  }

  // ── ХЭРЭГЛЭГЧ ХАДГАЛАХ ЛОГИК (ШИНЭЧЛЭГДСЭН) ─────────────────
  const handleSaveUser = (e) => {
    e.preventDefault()
    if (!uName) return alert('Хэрэглэгчийн нэрийг оруулна уу!')
    
    if (selectedUser) {
      // ЗАСАХ ЛОГИК (Нууц үг, харьяалал хамт засагдана)
      setUsers(prev => prev.map(u => 
        u.id === selectedUser.id 
          ? { 
              ...u, 
              username: uName, 
              password: uPass || u.password || '1234',
              role: uRole, 
              org: uRole === 'citizen' ? '—' : (uOrg || '—') 
            } 
          : u
      ))
      alert('Хэрэглэгчийн мэдээлэл шинэчлэгдлээ.');
    } else {
      // ШИНЭЭР НЭМЭХ ЛОГИК (App.jsx руу шууд хадгалагдана, нууц үгтэй)
      const newUser = {
        id: Date.now(),
        username: uName,
        password: uPass || '1234', // Нууц үг оруулаагүй бол default нь '1234'
        role: uRole,
        org: uRole === 'citizen' ? '—' : (uOrg || '—'),
        isActive: true
      }
      setUsers(prev => [newUser, ...prev])
      alert(`Шинэ хэрэглэгч амжилттай нэмэгдлээ.\nНэвтрэх нууц үг: ${uPass || '1234'}`);
    }
    
    // Формыг цэвэрлэж, модалыг хаах
    setUName('')
    setUPass('')
    setUOrg('')
    setIsUserModalOpen(false)
  }

  // ── ЭКСПОРТ ЛОГИК (Excel & PDF) ──────────────────────────────
  const exportToExcel = (dataToExport = filtered, fileName = 'Complaints_Report') => {
    if (!dataToExport.length) { alert('Татах өгөгдөл алга!'); return }
    try {
      const wb = XLSX.utils.book_new()
      const complaintData = dataToExport.map(c => {
        const cat = catInfo(c.category_id || c.cat)
        const pri = PRIORITY_MAP[c.priority] || { label: 'Тодорхойгүй' }
        return {
          'Дугаар':             c.id,
          'Гарчиг':             c.title,
          'Байршил':            c.location,
          'Ангилал':            cat.name,
          'Яаралтай байдал':    pri.label,
          'Төлөв':              c.status === 'done'       ? 'Шийдвэрлэгдсэн'  :
                                c.status === 'inprogress' ? 'Хянагдаж байгаа' :
                                c.status === 'pending'    ? 'Хүлээгдэж буй'   : 'Татгалзсан',
          'Илгээсэн огноо':     c.date || c.created_date || '—',
          'Илгээсэн хүн':       c.created_by || 'Тодорхойгүй',
          'Шийдвэрийн тайлбар': c.resolution_note || '—',
          'Үнэлгээ':            c.rating ? `${c.rating} ⭐` : '—',
        }
      })
      const ws1 = XLSX.utils.json_to_sheet(complaintData)
      ws1['!cols'] = [
        { wch: 16 }, { wch: 38 }, { wch: 24 }, { wch: 16 }, { wch: 16 },
        { wch: 18 }, { wch: 14 }, { wch: 16 }, { wch: 36 }, { wch: 10 },
      ]
      XLSX.utils.book_append_sheet(wb, ws1, 'Гомдол')
      XLSX.writeFile(wb, `${fileName}_${new Date().toISOString().slice(0, 10)}.xlsx`)
    } catch (err) { alert('Excel алдаа: ' + err.message) }
  }
    
  const exportToPDF = (reportData, title) => {
    try {
      const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
      doc.setFont("Helvetica", "bold").setFontSize(16).setTextColor(26, 86, 219)
      doc.text("DARKHAN 24/7 - INTEGRATED REPORT", 14, 15)
      
      const tableColumn = ["ID", "Title", "Location", "Category", "Priority", "Status", "Date", "Sender", "Description"]
      const tableRows = reportData.map(item => [
        item.id || '', item.title || '', item.location || '', catInfo(item.category_id || item.cat).name, item.priority || '', item.status || '',
        item.date ? item.date.split('T')[0] : '', item.created_by || '', item.resolution_note || ''
      ])

      doc.autoTable({
        head: [tableColumn], body: tableRows, startY: 32,
        styles: { font: "Helvetica", fontSize: 9, cellPadding: 3, overflow: 'linebreak' },
        headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255] },
        margin: { top: 30, right: 14, bottom: 15, left: 14 }
      })
      doc.save(`${title}_${new Date().toISOString().split('T')[0]}.pdf`)
    } catch (error) { alert('Тайлан бэлтгэхэд алдаа гарлаа.') }
  }

  const handleSave = async (id, status, note, imageUrl) => {
    await onUpdateStatus(id, status, note, imageUrl)
  }

  const inputStyle = { padding:'7px 10px', borderRadius:8, border:'1.5px solid #e2e8f0', fontSize:13, outline:'none', background:'#fff' }
  const tabStyle = (tab) => ({ padding: '10px 20px', border: 'none', background: activeTab === tab ? '#1a56db' : '#f1f5f9', color: activeTab === tab ? '#fff' : '#475569', borderRadius: 8, fontWeight: 600, cursor: 'pointer', fontSize: 13 })

  return (
    <div className={s.page}>

      {/* Шаардлага: Тэргүүн дээд хэсэг (Гарчиг ба Экспорт товчлуурууд) */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20, flexWrap:'wrap', gap: 12 }}>
        <h2 className={s.title} style={{ margin:0 }}>⚙️ Системийн удирдлага</h2>
        
        {activeTab === 'complaints' && (
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <button onClick={() => exportToExcel(filtered, 'Filtered_Report')} style={{ padding: '10px 15px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 13 }}>📥 Excel - Шүүгдсэн ({filtered.length})</button>
            <button onClick={() => exportToExcel(complaints, 'All_Complaints')} style={{ padding: '10px 15px', background: '#1a56db', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 13 }}>📊 Excel - Нийт ({complaints.length})</button>
            <div style={{ width: 1, height: 24, background: '#e2e8f0' }} />
            <button onClick={() => exportToPDF(filtered, 'Filtered_Report')} style={{ padding: '10px 15px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 13 }}>📄 PDF - Шүүгдсэн ({filtered.length})</button>
            <button onClick={() => exportToPDF(complaints, 'All_Complaints')} style={{ padding: '10px 15px', background: '#991b1b', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 13 }}>📄 PDF - Нийт ({complaints.length})</button>
          </div>
        )}

        {activeTab === 'users' && (
          <button onClick={openAddUserModal} style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' }}>➕ Шинэ хэрэглэгч нэмэх</button>
        )}
      </div>

      {/* ТАБ СИСТЕМ (Гомдол санал болон Хэрэглэгчийн цэсийг солих) */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, borderBottom: '2px solid #e2e8f0', paddingBottom: 10 }}>
        <button onClick={() => setActiveTab('complaints')} style={tabStyle('complaints')}>📝 Гомдол Санал Хянах</button>
        <button onClick={() => setActiveTab('users')} style={tabStyle('users')}>👥 Хэрэглэгчийн Удирдлага</button>
      </div>

      {/* ─── ХАВТАС 1: ГОМДОЛ САНАЛЫН ХЭСЭГ ─── */}
      {activeTab === 'complaints' && (
        <>
          {/* Stats */}
          <div className={s.stats}>
            <div className={s.stat}><div className={s.num} style={{ color:'var(--blue)'  }}>{total}</div>     <div className={s.lbl}>Нийт</div></div>
            <div className={s.stat}><div className={s.num} style={{ color:'var(--amber)' }}>{pending}</div>   <div className={s.lbl}>Хүлээгдэж буй</div></div>
            <div className={s.stat}><div className={s.num} style={{ color:'var(--blue)'  }}>{inprogress}</div><div className={s.lbl}>Хянагдаж байгаа</div></div>
            <div className={s.stat}><div className={s.num} style={{ color:'var(--green)' }}>{done}</div>      <div className={s.lbl}>Шийдвэрлэгдсэн</div></div>
          </div>

          {/* Шүүлтүүр */}
          <div style={{ display:'flex', gap:10, flexWrap:'wrap', alignItems:'center', background:'#fff', padding:'14px 16px', borderRadius:12, border:'1px solid #eee', marginBottom:16 }}>
            <div style={{ display:'flex', alignItems:'center', gap:6 }}>
              <span style={{ fontSize:12, color:'#64748b', fontWeight:600 }}>Огноо:</span>
              <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={inputStyle} />
              <span style={{ color:'#94a3b8' }}>—</span>
              <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={inputStyle} />
            </div>
            <select value={filterCat} onChange={e => setFilterCat(e.target.value)} style={inputStyle}>
              <option value="all">📂 Бүх ангилал</option>
              {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
            </select>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={inputStyle}>
              <option value="all">🔘 Бүх төлөв</option>
              <option value="pending">🟡 Хүлээгдэж буй</option>
              <option value="inprogress">🔵 Хянагдаж байгаа</option>
              <option value="done">🟢 Шийдвэрлэгдсэн</option>
              <option value="rejected">🔴 Татгалзсан</option>
            </select>
            <span style={{ marginLeft:'auto', fontSize:13, color:'#64748b', fontWeight:500 }}>{filtered.length} / {complaints.length} гомдол</span>
          </div>

          {/* Хүснэгт */}
          <div className={s.table}>
            <div className={s.thead}><span>Дугаар</span><span>Гомдол</span><span>Ангилал</span><span>Яаралтай</span><span>Төлөв</span></div>
            {filtered.length === 0 ? (
              <div style={{ textAlign:'center', padding:'2rem', color:'#94a3b8' }}>Шүүлтүүрт тохирох гомдол олдсонгүй</div>
            ) : filtered.map(c => {
              const cat = catInfo(c.category_id || c.cat)
              const pri = PRIORITY_MAP[c.priority] || { label:'Хэвийн', color:'#666' }
              const statusColors = { pending:'#d97706', inprogress:'#1a56db', done:'#16a34a', rejected:'#dc2626' }
              return (
                <div key={c.id} className={s.row}>
                  <span className={s.id}>{c.id}</span>
                  <div>
                    <div className={s.rowTitle}>{c.title}</div>
                    <div className={s.rowLoc}>{c.location}</div>
                    {c.resolution_note && (
                      <div style={{ fontSize:11, color:'#16a34a', marginTop:4, background:'#dcfce7', padding:'3px 8px', borderRadius:6, display:'inline-block' }}>
                        ✓ {c.resolution_note.slice(0,60)}{c.resolution_note.length > 60 ? '...' : ''}
                      </div>
                    )}
                  </div>
                  <span>{cat.icon} {cat.name}</span>
                  <span style={{ color:pri.color, fontWeight:600, fontSize:12 }}>{pri.label}</span>
                  <button onClick={() => setSelected(c)} style={{ padding:'6px 12px', borderRadius:8, border:'1.5px solid #e2e8f0', background:'#fff', cursor:'pointer', fontSize:12, fontWeight:600, color: statusColors[c.status] || '#666' }}>
                    {c.status === 'pending' ? '🟡 Хүлээгдэж буй' : c.status === 'inprogress' ? '🔵 Хянагдаж байгаа' : c.status === 'done' ? '🟢 Шийдвэрлэгдсэн' : '🔴 Татгалзсан'}
                  </button>
                </div>
              )
            })}
          </div>
        </>
      )}

      {/* ─── ХАВТАС 2: ХЭРЭГЛЭГЧИЙН УДИРДЛАГЫН ХЭСЭГ ─── */}
      {activeTab === 'users' && (
        <>
          {/* Хэрэглэгч Хайх, Шүүх хэсэг */}
          <div style={{ background: '#fff', padding: '14px 16px', borderRadius: 12, border: '1px solid #eee', marginBottom: 16, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <input type="text" placeholder="Хэрэглэгчийн нэр, байгууллагаар хайх..." value={userSearch} onChange={e => setUserSearch(e.target.value)} style={{ ...inputStyle, flex: 1, minWidth: 200 }} />
            <select value={userRoleFilter} onChange={e => setUserRoleFilter(e.target.value)} style={inputStyle}>
              <option value="all">👑 Бүх эрх (Role)</option>
              <option value="admin">Админ (Admin)</option>
              <option value="manager">Дарга (Manager)</option>
              <option value="officer">Ажилтан (Officer)</option>
              <option value="citizen">Иргэн (Citizen)</option>
            </select>
            <select value={userStatusFilter} onChange={e => setUserStatusFilter(e.target.value)} style={inputStyle}>
              <option value="active">🟢 Зөвхөн Идэвхтэй</option>
              <option value="archived">📦 Архивлагдсан</option>
              <option value="all">Бүх хэрэглэгчид</option>
            </select>
          </div>

          {/* Хэрэглэгчдийн Хүснэгт */}
          <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontWeight: 600 }}>
                  <th style={{ padding: '12px 16px' }}>ID</th>
                  <th style={{ padding: '12px 16px' }}>Хэрэглэгчийн нэр</th>
                  <th style={{ padding: '12px 16px' }}>Эрх / Үүрэг</th>
                  <th style={{ padding: '12px 16px' }}>Харьяалал</th>
                  <th style={{ padding: '12px 16px' }}>Төлөв</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Үйлдэл</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map(u => (
                  <tr key={u.id} style={{ borderBottom: '1px solid #f1f5f9', background: u.isActive ? '#fff' : '#f8fafc' }}>
                    <td style={{ padding: '12px 16px', color: '#94a3b8' }}>{u.id}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 600 }}>👤 {u.username}</td>
                    <td style={{ padding: '12px 16px' }}><span style={{ padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700, background: u.role === 'admin' ? '#fee2e2' : u.role === 'manager' ? '#e0f2fe' : '#dcfce7', color: u.role === 'admin' ? '#dc2626' : u.role === 'manager' ? '#0284c7' : '#16a34a' }}>{u.role.toUpperCase()}</span></td>
                    <td style={{ padding: '12px 16px', color: '#475569' }}>{u.org}</td>
                    <td style={{ padding: '12px 16px' }}>{u.isActive ? '🟢 Идэвхтэй' : '📦 Архивлагдсан'}</td>
                    <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                      <button onClick={() => openEditUserModal(u)} style={{ marginRight: 6, padding: '4px 10px', borderRadius: 6, border: '1px solid #cbd5e1', cursor: 'pointer', background: '#fff' }}>✏️ Засах</button>
                      {u.isActive ? (
                        <button onClick={() => { if(confirm('Архивлах уу?')) setUsers(prev => prev.map(x => x.id === u.id ? {...x, isActive: false} : x)) }} style={{ padding: '4px 10px', borderRadius: 6, border: 'none', background: '#fee2e2', color: '#dc2626', cursor: 'pointer' }}>📥 Архивих</button>
                      ) : (
                        <button onClick={() => { setUsers(prev => prev.map(x => x.id === u.id ? {...x, isActive: true} : x)) }} style={{ padding: '4px 10px', borderRadius: 6, border: 'none', background: '#dcfce7', color: '#16a34a', cursor: 'pointer' }}>🔄 Сэргээх</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Гомдол засах Модал */}
      {selected && <StatusModal complaint={selected} onClose={() => setSelected(null)} onSave={handleSave} />}

      {/* ── ХЭРЭГЛЭГЧ НЭМЭХ / ЗАСАХ МОДАЛ ЦОНХ ── */}
      {isUserModalOpen && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', zIndex:9999, display:'flex', alignItems:'center', justifyContent:'center' }}>
          <div style={{ background:'#fff', padding:24, borderRadius:16, width:'100%', maxWidth:380 }}>
            <h3 style={{ margin:'0 0 16px 0', fontSize:16, fontWeight:700 }}>{selectedUser ? '✏️ Хэрэглэгч засах' : '👥 Шинэ хэрэглэгч нэмэх'}</h3>
            <form onSubmit={handleSaveUser} style={{ display:'flex', flexDirection:'column', gap:12 }}>
              <div>
                <label style={{ display:'block', fontSize:12, fontWeight:600, marginBottom:4, color:'#475569' }}>Хэрэглэгчийн нэр:</label>
                <input type="text" value={uName} onChange={e => setUName(e.target.value)} style={{ ...inputStyle, width:'100%', boxSizing:'border-box' }} required />
              </div>
              <div>
                <label style={{ display:'block', fontSize:12, fontWeight:600, marginBottom:4, color:'#475569' }}>Нууц үг:</label>
                <input type="password" value={uPass} onChange={e => setUPass(e.target.value)} placeholder={selectedUser ? "Өөрчлөхгүй бол хуучнаараа үлдэнэ" : "•••••"} style={{ ...inputStyle, width:'100%', boxSizing:'border-box' }} required={!selectedUser} />
              </div>
              <div>
                <label style={{ display:'block', fontSize:12, fontWeight:600, marginBottom:4, color:'#475569' }}>Системийн эрх:</label>
                <select value={uRole} onChange={e => setURole(e.target.value)} style={{ ...inputStyle, width:'100%' }}>
                  <option value="admin">Админ (Admin)</option>
                  <option value="manager">Дарга (Manager)</option>
                  <option value="officer">Ажилтан (Officer)</option>
                  <option value="citizen">Иргэн (Citizen)</option>
                </select>
              </div>
              {uRole !== 'citizen' && (
                <div>
                  <label style={{ display:'block', fontSize:12, fontWeight:600, marginBottom:4, color:'#475569' }}>Хэлтэс / Алба:</label>
                  <input type="text" value={uOrg} onChange={e => setUOrg(e.target.value)} placeholder="Жишээ: Тохижилт үйлчилгээ" style={{ ...inputStyle, width:'100%', boxSizing:'border-box' }} />
                </div>
              )}
              <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:8 }}>
                <button type="button" onClick={() => setIsUserModalOpen(false)} style={{ padding:'8px 14px', background:'#f1f5f9', border:'none', borderRadius:8, cursor:'pointer', fontSize:13 }}>Цуцлах</button>
                <button type="submit" style={{ padding:'8px 16px', background:'#1a56db', color:'#fff', border:'none', borderRadius:8, cursor:'pointer', fontSize:13 }}>Хадгалах</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}