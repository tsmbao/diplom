import s from './SuccessModal.module.css'

export default function SuccessModal({ id, onClose }) {
  return (
    <div className={s.overlay}>
      <div className={s.box}>
        <div className={s.icon}>✅</div>
        <h2>Амжилттай илгээлээ!</h2>
        <p>Таны гомдлыг хүлээн авлаа. Дараах дугаараар явцыг хянаарай.</p>
        <div className={s.id}>{id}</div>
        <button className={s.btn} onClick={onClose}>Явцаа харах →</button>
      </div>
    </div>
  )
}
