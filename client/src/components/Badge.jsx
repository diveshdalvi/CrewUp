const statusStyles = {
  applied: 'bg-amber-100 text-amber-900',
  accepted: 'bg-green-100 text-green-800',
  attended: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  noShow: 'bg-red-100 text-red-800',
  open: 'bg-green-100 text-green-800',
  full: 'bg-red-100 text-red-800',
}

export default function Badge({ children, status, className = '' }) {
  const value = status || children
  const formatted = String(value).replace(/([A-Z])/g, ' $1').replace(/^./, (letter) => letter.toUpperCase())
  const label = ['open', 'full'].includes(value) && children ? children : formatted
  const color = ['accepted', 'attended', 'open'].includes(value) ? 'success' : ['rejected', 'noShow', 'full'].includes(value) ? 'danger' : 'warning'
  return <Chip color={color} variant="soft" className={`inline-flex min-h-7 items-center rounded-full border border-transparent px-2.5 text-xs font-semibold ${statusStyles[value] || 'bg-slate-100 text-slate-700'} ${className}`}><Chip.Label>{label}</Chip.Label></Chip>
}
import { Chip } from '@heroui/react'
