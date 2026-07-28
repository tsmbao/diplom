import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion' // AnimatePresence нэмэв
import s from './LandingPage.module.css'

const STATS = [
    { icon: '📋', label: 'Нийт гомдол', key: 'total', color: '#2563eb' },
    { icon: '✅', label: 'Шийдвэрлэгдсэн', key: 'done', color: '#16a34a' },
    { icon: '⏳', label: 'Хянагдаж байгаа', key: 'inprogress', color: '#0d9488' },
    { icon: '👥', label: 'Бүртгэлтэй иргэн', key: 'users', color: '#7c3aed' },
]

const FEATURES = [
    { icon: '📱', title: '24/7 Онлайн', desc: 'Хэдийд ч, хаанаас ч гомдлоо илгээх боломжтой' },
    { icon: '🔔', title: 'Мэдэгдэл', desc: 'Гомдлын явцыг шуурхай мэдэгдлээр хянана' },
    { icon: '📊', title: 'Ил тод', desc: 'Гомдол бүрийн шийдвэрлэлтийн явцыг харах' },
    { icon: '⭐', title: 'Үнэлгээ', desc: 'Үйлчилгээний чанарыг үнэлж, санал өгөх' },
]

export default function LandingPage({ onEnter }) {
    const [stats, setStats] = useState({ total: 0, done: 0, inprogress: 0, users: 0 })
    const [counts, setCounts] = useState({ total: 0, done: 0, inprogress: 0, users: 0 })
    const [liveResolved, setLiveResolved] = useState([])

    // ◄ ШИНЭ СТЭЙТ: Хажуугийн цэс нээлттэй эсэх
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const [news] = useState([
        { id: 1, title: 'Дархан хотын 2-р хорооллын замын засвар эхэллээ', date: '2026-05-13', cat: 'Засвар' },
        { id: 2, title: 'Шарын гол дүүрэгт цэвэр усны шугам шинэчлэгдэнэ', date: '2026-05-12', cat: 'Дэд бүтэц' },
        { id: 3, title: 'Хотын цэцэрлэгт хүрээлэнд шинэ тоглоомын талбай', date: '2026-05-11', cat: 'Тохижилт' },
    ])

    useEffect(() => {
        Promise.all([
            fetch('http://localhost:5000/api/complaints?role=city').then(r => r.json()).catch(() => []),
            fetch('http://localhost:5000/api/users').then(r => r.json()).catch(() => []),
        ]).then(([complaints, users]) => {
            const resolvedComplaints = complaints.filter(c => c.status === 'done');
            const sData = {
                total: complaints.length,
                done: resolvedComplaints.length,
                inprogress: complaints.filter(c => c.status === 'inprogress').length,
                users: users.length,
            }
            setStats(sData)
            animateCount(sData)
            setLiveResolved(resolvedComplaints.reverse().slice(0, 3))
        })
    }, [])

    function animateCount(target) {
        const duration = 1500; const steps = 40; const interval = duration / steps;
        let step = 0
        const timer = setInterval(() => {
            step++
            const progress = step / steps
            setCounts({
                total: Math.round(target.total * progress),
                done: Math.round(target.done * progress),
                inprogress: Math.round(target.inprogress * progress),
                users: Math.round(target.users * progress),
            })
            if (step >= steps) clearInterval(timer)
        }, interval)
    }

    const resolveRate = stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0;

    // ◄ ШИНЭ ФУНКЦ: Цэсний сонголт дээр дарахад ажиллана
    const handleMenuClick = (type) => {
        setIsMenuOpen(false); // Цэсийг хаана

        // Хэрэв та дараа нь нэвтэрсний дараа шууд тухайн формоо нээхийг хүсвэл 
        // жишээ нь onEnter('complaint') гэж төрлийг нь дамжуулж ашиглаж болно.
        onEnter();
    };

    return (
        <div className={s.page}>
            {/* ── Navbar ── */}
            <nav className={s.nav}>
                <div className={s.navBrand}>
                    <div className={s.navIcon}>🏛️</div>
                    <div>
                        <div className={s.navTitle}>Дархан 24/7</div>
                        <div className={s.navSub}>Иргэдийн санал гомдлын портал</div>
                    </div>
                </div>

                <div className={s.navMenu}>
                    <a href="#home" className={s.navLink}>Нүүр</a>
                    <a href="#stats" className={s.navLink}>Статистик</a>
                    <a href="#features" className={s.navLink}>Онцлог</a>
                    <a href="#news" className={s.navLink}>Мэдээлэл</a>
                </div>

                <div className={s.navActions}>
                    {/* ШИНЭ: Холбоос / Илгээх товчлуур */}
                    <button className={s.linkBtn} onClick={() => setIsMenuOpen(true)}>
                        🔗 Цэс нээх
                    </button>
                    <button className={s.navBtn} onClick={onEnter}>
                        Нэвтрэх →
                    </button>
                </div>
            </nav>

            {/* ── ◄ ШИНЭЭР НЭМЭГДСЭН: ХАЖУУГИЙН СҮҮДЭРТ ЦЭС (SIDE DRAWER) ── */}
            <AnimatePresence>
                {isMenuOpen && (
                    <>
                        {/* Ард талын бүдгэрүүлэгч overlay */}
                        <motion.div
                            className={s.overlay}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsMenuOpen(false)}
                        />

                        {/* Баруун талаас гарч ирэх Drawer */}
                        <motion.div
                            className={s.drawer}
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        >
                            <div className={s.drawerHeader}>
                                <h3>Шууд холбоосууд</h3>
                                <button className={s.closeBtn} onClick={() => setIsMenuOpen(false)}>Хаах</button>
                            </div>

                            <div className={s.drawerContent}>
                                <div className={s.menuSectionTitle}>📝 Цахим үйлчилгээ</div>

                                <div className={s.drawerItem} onClick={() => handleMenuClick('complaint')}>
                                    <span className={s.itemIcon}>⚠️</span>
                                    <div>
                                        <div className={s.itemTitle}>Иргэний гомдол гаргах</div>
                                        <div className={s.itemDesc}>Хотын тохижилт, зөрчил засуулах</div>
                                    </div>
                                </div>

                                <div className={s.drawerItem} onClick={() => handleMenuClick('suggestion')}>
                                    <span className={s.itemIcon}>💡</span>
                                    <div>
                                        <div className={s.itemTitle}>Шинэ санал дэвшүүлэх</div>
                                        <div className={s.itemDesc}>Хөгжил, бүтээн байгуулалтын санаачилга</div>
                                    </div>
                                </div>

                                <div className={s.drawerItem} onClick={() => handleMenuClick('request')}>
                                    <span className={s.itemIcon}>📝</span>
                                    <div>
                                        <div className={s.itemTitle}>Албан ёсны хүсэлт илгээх</div>
                                        <div className={s.itemDesc}>Зөвшөөрөл, лавлагаа мэдээлэл хүсэх</div>
                                    </div>
                                </div>

                                <hr className={s.divider} />
                                <div className={s.menuSectionTitle}>ℹ️ Бусад</div>
                                <a href="#stats" className={s.drawerSubLink} onClick={() => setIsMenuOpen(false)}>Системийн статистик харах</a>
                                <a href="#news" className={s.drawerSubLink} onClick={() => setIsMenuOpen(false)}>Хотын сүүлийн үеийн мэдээлэл</a>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* ── Hero ── */}
            <section id="home" className={s.hero}>
                <div className={s.heroOverlay} />
                <div className={s.heroContent}>
                    <div className={s.heroBadge}>🏙️ Дархан хот · 2026</div>
                    <h1 className={s.heroTitle}>
                        Таны дуу хоолой<br />
                        <span className={s.heroAccent}>хотыг өөрчилнө</span>
                    </h1>
                    <p className={s.heroDesc}>
                        Дархан хотын иргэд санал, гомдол, хүсэлтээ энэхүү системээр дамжуулан
                        холбогдох байгууллагад хүргүүлж, шийдвэрлэлтийн явцыг хянах боломжтой.
                    </p>
                    <div className={s.heroBtns}>
                        <button className={s.btnPrimary} onClick={() => setIsMenuOpen(true)}>
                            + Үйлчилгээ сонгох
                        </button>
                        <button className={s.btnSecondary} onClick={onEnter}>
                            Явц хянах
                        </button>
                    </div>
                </div>
                <div className={s.heroCity} />
            </section>

            {/* ── Аналитик секц ── */}
            <section id="stats" className={s.analyticsSection}>
                <div className={s.analyticsGrid}>
                    <div className={s.statsWrapper}>
                        <h3>📊 Системийн бодит үзүүлэлт</h3>
                        <div className={s.statsGrid}>
                            {STATS.map(st => (
                                <div key={st.key} className={s.statCard}>
                                    <div className={s.statIcon}>{st.icon}</div>
                                    <div className={s.statNum} style={{ color: st.color }}>
                                        {counts[st.key].toLocaleString()}
                                    </div>
                                    <div className={s.statLabel}>{st.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className={s.rateCard}>
                        <h3>📈 Нийт шийдвэрлэлт</h3>
                        <div className={s.circleProgress}>
                            <svg width="120" height="120" viewBox="0 0 120 120">
                                <circle cx="60" cy="60" r="50" className={s.circleBg} />
                                <circle
                                    cx="60"
                                    cy="60"
                                    r="50"
                                    className={s.circleFill}
                                    style={{ strokeDashoffset: 314 - (314 * resolveRate) / 100 }}
                                />
                            </svg>
                            <div className={s.circleText}>
                                <span>{resolveRate}%</span>
                                <p>Шийдэгдсэн</p>
                            </div>
                        </div>
                        <p className={s.rateDesc}>Ирсэн санал гомдлыг хугацаанд нь шийдвэрлэсэн дундаж үзүүлэлт</p>
                    </div>
                </div>
            </section>

            {/* ── Амьд урсгал ── */}
            {liveResolved.length > 0 && (
                <section className={s.liveFeedSection}>
                    <div className={s.liveFeedHeader}>
                        <span className={s.pulse}></span>
                        <strong>Шууд шийдвэрлэлт:</strong>
                    </div>
                    <div className={s.tickerWrapper}>
                        {liveResolved.map(item => (
                            <div key={item.id} className={s.tickerItem}>
                                <span className={s.doneBadge}>✓ Шийдвэрлэсэн</span>
                                <strong className={s.tickerTitle}>{item.title}</strong>
                                <span className={s.tickerLocation}>({item.location})</span>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* ── Онцлог ── */}
            <section id="features" className={s.features}>
                <div className={s.sectionHeader}>
                    <h2>Яагаад энэ систем?</h2>
                    <p>Иргэн таны эрхийг хамгаалж, хотын үйлчилгээг сайжруулна</p>
                </div>
                <div className={s.featuresGrid}>
                    {FEATURES.map(f => (
                        <div key={f.title} className={s.featureCard}>
                            <div className={s.featureIcon}>{f.icon}</div>
                            <h3>{f.title}</h3>
                            <p>{f.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── Мэдээ + CTA ── */}
            <section id="news" className={s.bottom}>
                <div className={s.newsCard}>
                    <div className={s.newsTitle}>📰 Хотын мэдээ</div>
                    {news.map(n => (
                        <div key={n.id} className={s.newsItem}>
                            <span className={s.newsCat}>{n.cat}</span>
                            <div className={s.newsText}>{n.title}</div>
                            <div className={s.newsDate}>{n.date}</div>
                        </div>
                    ))}
                </div>

                <div className={s.cta}>
                    <div className={s.ctaOverlay} />
                    <div className={s.ctaContent}>
                        <h2>Өнөөдөр нэгдээрэй</h2>
                        <p>Дархан хотын хөгжилд хувь нэмрээ оруулаарай</p>
                        <button className={s.ctaBtn} onClick={onEnter}>
                            Бүртгүүлэх / Нэвтрэх →
                        </button>
                        <div className={s.ctaContact}>
                            📞 Холбоо барих: <strong>1800-1234</strong>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Footer ── */}
            <footer className={s.footer}>
                <div>© 2026 Дархан-Уул аймгийн Засаг даргын тамгын газар</div>
                <div>Дархан 24/7 · Иргэдийн санал гомдлын систем</div>
            </footer>
        </div>
    )
}