const fs = require('fs');
const path = require('path');

const base = path.join(__dirname, 'src', 'components', 'layouts');

const files = {
  'Sidebar.jsx': `import { NavLink, useLocation } from 'react-router-dom'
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
`,

  'Header.jsx': `import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useTheme } from '@/hooks/useTheme'
import { useNotifications } from '@/hooks/useNotifications'
import { ROLE_LABELS } from '@/constants/roles'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'
import { Dropdown, Badge as AntBadge, Avatar as AntAvatar } from 'antd'
import { Bell, LogOut, User, Menu, Sun, Moon } from 'lucide-react'

export function Header({ onMobileMenuToggle }) {
  const { user, logout } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const { unreadCount } = useNotifications()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U'

  const profilePaths = {
    patient: '/patient/profile',
    doctor: '/doctor/profile',
  }

  const dropdownItems = {
    items: [
      {
        key: 'info',
        label: (
          <div className="px-1 py-1.5">
            <p className="text-sm font-semibold">{user?.name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {ROLE_LABELS[user?.role] || user?.role}
            </p>
          </div>
        ),
        disabled: true,
      },
      { type: 'divider' },
      ...(profilePaths[user?.role]
        ? [
            {
              key: 'profile',
              icon: <User className="h-4 w-4" />,
              label: 'Profile',
              onClick: () => navigate(profilePaths[user?.role]),
            },
            { type: 'divider' },
          ]
        : []),
      {
        key: 'logout',
        icon: <LogOut className="h-4 w-4" />,
        label: 'Log out',
        danger: true,
        onClick: handleLogout,
      },
    ],
  }

  return (
    <header
      className={cn(
        'flex h-16 items-center justify-between px-4 lg:px-6 glass border-b',
        isDark ? 'border-white/[0.06]' : 'border-slate-200/60'
      )}
    >
      {/* Mobile menu button */}
      <button
        onClick={onMobileMenuToggle}
        className="flex lg:hidden items-center justify-center w-9 h-9 rounded-lg hover:bg-white/10 dark:hover:bg-white/[0.06] transition-colors"
      >
        <Menu className="h-5 w-5 text-slate-600 dark:text-slate-400" />
      </button>

      {/* Welcome text */}
      <div className="hidden lg:block">
        <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400">
          Welcome back, <span className="text-slate-800 dark:text-slate-200 font-semibold">{user?.name || 'User'}</span>
        </h2>
      </div>

      {/* Right side actions */}
      <div className="flex items-center gap-1.5">
        {/* Theme Toggle */}
        <motion.button
          onClick={toggleTheme}
          className={cn(
            'relative flex items-center justify-center w-9 h-9 rounded-xl transition-colors',
            'hover:bg-slate-100 dark:hover:bg-white/[0.06]'
          )}
          whileTap={{ scale: 0.9 }}
        >
          <AnimatePresence mode="wait">
            {isDark ? (
              <motion.div
                key="sun"
                initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
                transition={{ duration: 0.3 }}
              >
                <Sun className="h-[18px] w-[18px] text-amber-400" />
              </motion.div>
            ) : (
              <motion.div
                key="moon"
                initial={{ rotate: 90, opacity: 0, scale: 0.5 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: -90, opacity: 0, scale: 0.5 }}
                transition={{ duration: 0.3 }}
              >
                <Moon className="h-[18px] w-[18px] text-slate-600" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Notification Bell */}
        <button
          onClick={() => navigate('/notifications')}
          className={cn(
            'relative flex items-center justify-center w-9 h-9 rounded-xl transition-colors',
            'hover:bg-slate-100 dark:hover:bg-white/[0.06]'
          )}
        >
          <Bell className="h-[18px] w-[18px] text-slate-600 dark:text-slate-400" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-[18px] h-[18px] rounded-full bg-blue-600 text-white text-[10px] font-bold px-1 shadow-lg shadow-blue-600/30">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        {/* User Avatar Dropdown */}
        <Dropdown menu={dropdownItems} trigger={['click']} placement="bottomRight">
          <button className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors">
            <AntAvatar
              size={32}
              className="bg-blue-600 text-white text-xs font-semibold"
            >
              {initials}
            </AntAvatar>
            {/* Show name on desktop */}
            <span className="hidden lg:block text-sm font-medium text-slate-700 dark:text-slate-300">
              {user?.name?.split(' ')[0]}
            </span>
          </button>
        </Dropdown>
      </div>
    </header>
  )
}
`,

  'DashboardLayout.jsx': `import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from '@/components/layouts/Sidebar'
import { Header } from '@/components/layouts/Header'
import { IncomingCallHandler } from '@/components/video/IncomingCallHandler'
import { useTheme } from '@/hooks/useTheme'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'

export function DashboardLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { isDark } = useTheme()

  return (
    <div className={cn(
      'flex h-screen overflow-hidden',
      isDark ? 'bg-mesh-dark' : 'bg-mesh-light'
    )}>
      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </div>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50"
            >
              <Sidebar collapsed={false} onToggle={() => setMobileMenuOpen(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header onMobileMenuToggle={() => setMobileMenuOpen(!mobileMenuOpen)} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 custom-scrollbar">
          <Outlet />
        </main>
      </div>

      {/* Global incoming call notification */}
      <IncomingCallHandler />
    </div>
  )
}
`,

  'AuthLayout.jsx': `import { Outlet } from 'react-router-dom'
import { useTheme } from '@/hooks/useTheme'
import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'
import { Sun, Moon } from 'lucide-react'
import { AnimatePresence } from 'framer-motion'

export function AuthLayout() {
  const { isDark, toggleTheme } = useTheme()

  return (
    <div className={cn(
      'relative flex min-h-screen items-center justify-center p-4',
      isDark ? 'bg-mesh-dark' : 'bg-mesh-light'
    )}>
      {/* Theme toggle */}
      <motion.button
        onClick={toggleTheme}
        className={cn(
          'fixed top-4 right-4 z-50 flex items-center justify-center w-10 h-10 rounded-xl glass',
          'hover:bg-white/20 dark:hover:bg-white/10 transition-colors'
        )}
        whileTap={{ scale: 0.9 }}
      >
        <AnimatePresence mode="wait">
          {isDark ? (
            <motion.div
              key="sun"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Sun className="h-5 w-5 text-amber-400" />
            </motion.div>
          ) : (
            <motion.div
              key="moon"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Moon className="h-5 w-5 text-slate-600" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="w-full max-w-md"
      >
        {/* Branding */}
        <div className="mb-8 text-center">
          <motion.h1
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.4 }}
            className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 bg-clip-text text-transparent"
          >
            HMS
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.4 }}
            className="mt-2 text-sm text-slate-500 dark:text-slate-400 font-medium"
          >
            Hospital Management System
          </motion.p>
        </div>

        {/* Page content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <Outlet />
        </motion.div>
      </motion.div>

      {/* Decorative gradient orbs */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className={cn(
          'absolute -top-40 -right-40 w-80 h-80 rounded-full blur-[100px] opacity-30',
          isDark ? 'bg-blue-600' : 'bg-blue-400'
        )} />
        <div className={cn(
          'absolute -bottom-40 -left-40 w-80 h-80 rounded-full blur-[100px] opacity-20',
          isDark ? 'bg-cyan-600' : 'bg-cyan-400'
        )} />
      </div>
    </div>
  )
}
`,
};

// Write all files
for (const [filename, content] of Object.entries(files)) {
  const filePath = path.join(base, filename);
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Written:', filePath);
}

console.log('All 4 layout files written successfully!');
