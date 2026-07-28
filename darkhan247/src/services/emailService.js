import emailjs from '@emailjs/browser'

const SERVICE_ID  = 'service_83386xr'
const TEMPLATE_ID = 'template_818zf3l'
const PUBLIC_KEY  = 'ejUPNTfTRjQDndY4p'

// EmailJS-ийг нэг удаа эхлүүлэх
emailjs.init(PUBLIC_KEY)

/**
 * Шинэ гомдол илгээгдэх үед имэйл явуулна.
 *
 * EmailJS template дотор дараах variables ашиглаарай:
 *   {{complaint_id}}   — гомдлын дугаар
 *   {{complaint_title}} — гарчиг
 *   {{category}}       — ангилал
 *   {{location}}       — байршил
 *   {{priority}}       — яаралтай байдал
 *   {{description}}    — тайлбар
 *   {{date}}           — огноо
 *   {{user_name}}      — илгээгчийн нэр
 */
export async function sendComplaintEmail({ id, title, category, location, priority, description, date, userName }) {
  const priLabel = { low: 'Бага', mid: 'Дунд', high: 'Яаралтай' }[priority] || priority

  try {
    const result = await emailjs.send(SERVICE_ID, TEMPLATE_ID, {
      complaint_id:    id,
      complaint_title: title,
      category,
      location,
      priority:        priLabel,
      description:     description || '—',
      date,
      user_name:       userName || 'Иргэн',
    })
    console.log('EmailJS OK:', result.text)
    return true
  } catch (err) {
    console.error('EmailJS алдаа:', err)
    return false
  }
}
