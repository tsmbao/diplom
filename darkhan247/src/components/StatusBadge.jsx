import { STATUS_MAP } from '../data/data'
import s from './StatusBadge.module.css'

export default function StatusBadge({ status }) {
  const info = STATUS_MAP[status] || STATUS_MAP.pending
  return <span className={`${s.badge} ${s[status]}`}>{info.label}</span>
}
