import { NavLink, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'
import { useTheme } from '@/hooks/useTheme'
import { ROLES } from '@/constants/roles'
import { motion } from 'framer-motion'
import { sidebarVariants } from '@/config/motionVariants'
import {
  LayoutDashboard, Search, Stethoscope, CalendarDays, FolderHeart,
  Users, Clock, UserCog, FlaskConical, TestTube, Package,
  BarChart3, ShieldCheck, BedDouble, Pill, AlertTriangle,
  MessageSquare, Bell, User, Video, ClipboardList, UserPlus,
  ChevronLeft, ChevronRight,
} from 'lucide-react'

const navConfig = {
  [ROLES.PATIENT]: [
    { label: 'Dashboard', path: '/patient/dashboard', icon: LayoutDashboard },
    { label: 'Search Doctors', path: '/patient/search-doctors', icon: Search },
    { label: 'Symptom Search', path: '/patient/symptom-search', icon: Stethoscope },
    { label: 'My Appointments', path: '/patient/appointments', icon: CalendarDays },
    { label: 'Medical Vault', path: '/patient/medical-vault', icon: FolderHeart },
    { label: 'Profile', path: '/patient/profile', icon: User },
  ],
  [ROLES.DOCTOR]: [
    { label: 'Dashboard', path: '/doctor/dashboard', icon: LayoutDashboard },
    { label: 'OPD Queue', path: '/doctor/opd', icon: Users },
    { label: 'Walk-in Patient', path: '/doctor/walk-in', icon: UserPlus },
    { label: 'Manage Slots', path: '/doctor/slots', icon: Clock },
    { label: 'Profile', path: '/doctor/profile', icon: User },
  ],
  [ROLES.LAB_TECH]: [
    { label: 'Dashboard', path: '/lab/dashboard', icon: LayoutDashboard },
    { label: 'Test Queue', path: '/lab/queue', icon: FlaskConical },
    { label: 'Inventory', path: '/lab/inventory', icon: Package },
  ],
  [ROLES.ADMIN]: [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Verifications', path: '/admin/verifications', icon: ShieldCheck },
    { label: 'Users', path: '/admin/users', icon: UserCog },
    { label: 'Bed Management', path: '/admin/beds', icon: BedDouble },
    { label: 'Pharmacy', path: '/admin/pharmacy', icon: Pill },
    { label: 'Lab Inventory', path: '/admin/inventory', icon: TestTube },
    { label: 'Emergency', path: '/admin/emergency', icon: AlertTriangle },
  ],
}

const commonNav = [
  { label: 'Chat', path: '/chat', icon: MessageSquare },
  { label: 'Notifications', path: '/notifications', icon: Bell },
]

export function Sidebar({ collapsed, onToggle }) {
  const { user } = useAuth()
  const { isDark } = useTheme()
  const location = useLocation()
  const roleNav = navConfig[user?.role] || []

  return (
    <motion.aside
      initial={false}
      animate={collapsed ? 'collapsed' : 'expanded'}
      variants={sidebarVariants}
      className={cn(
        'flex h-screen flex-col glass-strong border-r',
        isDark ? 'border-white/[0.06]' : 'border-slate-200/60'
      )}
    >
      {/* Logo + Toggle */}
      <div className="flex h-16 items-center justify-between px-4">
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-xl font-bold bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent"
          >
            HMS
          </motion.span>
        )}
        <button
          onClick={onToggle}
          className={cn(
            'flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-200',
            'hover:bg-white/10 dark:hover:bg-white/[0.06]',
            collapsed && 'mx-auto'
          )}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          ) : (
            <ChevronLeft className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          )}
        </button>
      </div>

      {/* Divider */}
      <div className={cn('mx-3 h-px', isDark ? 'bg-white/[0.06]' : 'bg-slate-200/60')} />

      {/* Nav Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4 custom-scrollbar">
        <nav className="flex flex-col gap-1">
          {roleNav.map((item, index) => (
            <motion.div
              key={item.path}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
            >
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                    isActive
                      ? cn(
                          'bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400',
                          'shadow-[0_0_20px_rgba(37,99,235,0.1)] dark:shadow-[0_0_20px_rgba(59,130,246,0.1)]'
                        )
                      : cn(
                          'text-slate-600 dark:text-slate-400',
                          'hover:bg-white/60 dark:hover:bg-white/[0.04]',
                          'hover:text-slate-900 dark:hover:text-slate-200'
                        ),
                    collapsed && 'justify-center px-2'
                  )
                }
              >
                <item.icon className={cn(
                  'h-[18px] w-[18px] shrink-0 transition-transform duration-200',
                  'group-hover:scale-110'
                )} />
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    className="truncate"
                  >
                    {item.label}
                  </motion.span>
                )}
              </NavLink>
            </motion.div>
          ))}

          {/* Separator */}
          <div className={cn('my-3 mx-1 h-px', isDark ? 'bg-white/[0.06]' : 'bg-slate-200/60')} />

          {commonNav.map((item, index) => (
            <motion.div
              key={item.path}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: (roleNav.length + index) * 0.05, duration: 0.3 }}
            >
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                    isActive
                      ? 'bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400 shadow-[0_0_20px_rgba(37,99,235,0.1)]'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-white/[0.04] hover:text-slate-900 dark:hover:text-slate-200',
                    collapsed && 'justify-center px-2'
                  )
                }
              >
                <item.icon className="h-[18px] w-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            </motion.div>
          ))}
        </nav>
      </div>

      {/* Bottom branding */}
      {!collapsed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={cn(
            'px-4 py-3 text-[11px] text-slate-400 dark:text-slate-600 border-t',
            isDark ? 'border-white/[0.06]' : 'border-slate-200/60'
          )}
        >
          Hospital Management System
        </motion.div>
      )}
    </motion.aside>
  )
}
