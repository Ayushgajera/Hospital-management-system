import { useNavigate } from 'react-router-dom'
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
