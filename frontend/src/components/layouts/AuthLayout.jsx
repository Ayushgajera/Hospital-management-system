import { Outlet } from 'react-router-dom'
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
