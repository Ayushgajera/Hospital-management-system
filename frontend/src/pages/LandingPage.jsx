import { useRef, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import { Button } from 'antd'
import {
  Stethoscope, Heart, Shield, Activity, Calendar, Video, FileText,
  TestTube, Clock, AlertTriangle, UserPlus, CalendarCheck, HeartPulse,
  ArrowRight, Star, Check, Phone, Mail, MapPin, Sun, Moon, Menu, X,
  Users, Building2, TrendingUp, ChevronRight, Quote, Pill, Clipboard,
  BarChart3, BedDouble, Zap,
} from 'lucide-react'
import { useTheme } from '@/hooks/useTheme'
import { cn } from '@/lib/utils'

// ─── Static Data: Parallax Particles ───
const PARTICLES = Array.from({ length: 25 }, (_, i) => ({
  id: i,
  x: `${(i * 17 + 7) % 100}%`,
  y: `${(i * 23 + 13) % 100}%`,
  size: (i % 3) + 1.5,
  duration: (i % 5) * 2 + 15,
  delay: (i % 7) * 0.7,
}))

// ─── Static Data: Parallax Geometric Shapes ───
const PARALLAX_SHAPES = [
  { id: 0, type: 'hexagon', x: '8%', y: '20%', size: 40, rotation: 15, depth: 20, duration: 12, color: 'blue' },
  { id: 1, type: 'cross', x: '85%', y: '25%', size: 32, rotation: -10, depth: 25, duration: 14, color: 'cyan' },
  { id: 2, type: 'circle', x: '12%', y: '70%', size: 24, rotation: 0, depth: 15, duration: 10, color: 'indigo' },
  { id: 3, type: 'hexagon', x: '90%', y: '65%', size: 36, rotation: 30, depth: 18, duration: 16, color: 'blue' },
  { id: 4, type: 'cross', x: '25%', y: '85%', size: 28, rotation: 45, depth: 22, duration: 11, color: 'cyan' },
  { id: 5, type: 'circle', x: '75%', y: '15%', size: 20, rotation: 0, depth: 20, duration: 13, color: 'blue' },
  { id: 6, type: 'square', x: '50%', y: '82%', size: 30, rotation: 20, depth: 15, duration: 15, color: 'indigo' },
]

// ─── Mouse Parallax Hook ───
function useMouseParallax(containerRef) {
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isMobile, setIsMobile] = useState(false)
  const rafId = useRef(null)
  const latestEvent = useRef(null)

  useEffect(() => {
    const checkMobile = () =>
      setIsMobile(window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  useEffect(() => {
    if (isMobile) { setPosition({ x: 0, y: 0 }); return }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const container = containerRef.current
    if (!container) return

    const handleMouseMove = (e) => {
      latestEvent.current = e
      if (rafId.current) return
      rafId.current = requestAnimationFrame(() => {
        const rect = container.getBoundingClientRect()
        const x = ((latestEvent.current.clientX - rect.left) / rect.width - 0.5) * 2
        const y = ((latestEvent.current.clientY - rect.top) / rect.height - 0.5) * 2
        setPosition({ x, y })
        rafId.current = null
      })
    }

    container.addEventListener('mousemove', handleMouseMove)
    return () => {
      container.removeEventListener('mousemove', handleMouseMove)
      if (rafId.current) cancelAnimationFrame(rafId.current)
    }
  }, [containerRef, isMobile])

  return { position, isMobile }
}

// ─── Animated Counter Hook ───
function useCountUp(target, duration = 2000, startCounting = false) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!startCounting) return
    let start = 0
    const increment = target / (duration / 16)
    const timer = setInterval(() => {
      start += increment
      if (start >= target) {
        setCount(target)
        clearInterval(timer)
      } else {
        setCount(Math.floor(start))
      }
    }, 16)
    return () => clearInterval(timer)
  }, [target, duration, startCounting])
  return count
}

// ─── Section Wrapper with scroll animation ───
function AnimatedSection({ children, className, delay = 0 }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-80px' })
  return (
    <motion.section
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.section>
  )
}

// ─── Floating Card for Hero ───
function FloatingCard({ icon: Icon, label, color, delay, x, y }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.8 + delay, duration: 0.5, type: 'spring' }}
      className="absolute"
      style={{ left: x, top: y }}
    >
      <motion.div
        animate={{ y: [0, -12, 0] }}
        transition={{ duration: 3 + delay, repeat: Infinity, ease: 'easeInOut' }}
        className="glass-card rounded-2xl p-4 flex items-center gap-3 shadow-xl"
      >
        <div className={cn('rounded-xl p-2.5', color)}>
          <Icon className="h-5 w-5 text-white" />
        </div>
        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">{label}</span>
      </motion.div>
    </motion.div>
  )
}

// ─── Parallax Shape for Hero ───
function ParallaxShape({ type, x, y, size, rotation, depth, duration, color, mousePos }) {
  const colorClasses = {
    blue: 'border-blue-400/30 dark:border-blue-500/20 text-blue-400 dark:text-blue-500',
    cyan: 'border-cyan-400/30 dark:border-cyan-500/20 text-cyan-400 dark:text-cyan-500',
    indigo: 'border-indigo-400/30 dark:border-indigo-500/20 text-indigo-400 dark:text-indigo-500',
  }

  return (
    <motion.div
      className="absolute pointer-events-none hidden md:block"
      style={{
        left: x,
        top: y,
        transform: `translate(${mousePos.x * depth}px, ${mousePos.y * depth}px)`,
        willChange: 'transform',
      }}
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1, y: [0, -15, 0], rotate: [rotation, rotation + 360] }}
      transition={{
        opacity: { duration: 0.6, delay: 1 + depth * 0.03 },
        scale: { duration: 0.6, delay: 1 + depth * 0.03 },
        y: { duration, repeat: Infinity, ease: 'easeInOut' },
        rotate: { duration: duration * 3, repeat: Infinity, ease: 'linear' },
      }}
    >
      {type === 'cross' ? (
        <svg width={size} height={size} viewBox="0 0 24 24" className="opacity-40">
          <path d="M12 2v20M2 12h20" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
            className={colorClasses[color]} />
        </svg>
      ) : type === 'hexagon' ? (
        <div
          style={{ width: size, height: size, clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}
          className={cn('border-2 opacity-30', colorClasses[color])}
        />
      ) : (
        <div
          style={{ width: size, height: size }}
          className={cn('border-2 opacity-30', colorClasses[color], type === 'circle' ? 'rounded-full' : 'rounded-lg')}
        />
      )}
    </motion.div>
  )
}

// ─── Feature Card ───
function FeatureCard({ icon: Icon, title, description, color, index }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-50px' })
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      className="glass-card rounded-2xl p-6 group cursor-default"
    >
      <div className={cn('inline-flex rounded-xl p-3 mb-4', color)}>
        <Icon className="h-6 w-6 text-white" />
      </div>
      <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">{title}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{description}</p>
    </motion.div>
  )
}

// ─── Stat Item ───
function StatItem({ value, suffix, label, icon: Icon, startCounting }) {
  const count = useCountUp(value, 2000, startCounting)
  return (
    <div className="flex flex-col items-center gap-1 px-6">
      <Icon className="h-5 w-5 text-blue-500 mb-1" />
      <div className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-white">
        {typeof value === 'number' ? count.toLocaleString() : value}{suffix}
      </div>
      <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">{label}</div>
    </div>
  )
}

// ─── Step Card ───
function StepCard({ number, icon: Icon, title, description, index }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-50px' })
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: -30 }}
      animate={isInView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.2 }}
      className="flex flex-col items-center text-center"
    >
      <div className="relative mb-4">
        <div className="glass-card rounded-full h-20 w-20 flex items-center justify-center">
          <Icon className="h-8 w-8 text-blue-600 dark:text-blue-400" />
        </div>
        <div className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs font-bold w-7 h-7 rounded-full flex items-center justify-center shadow-lg">
          {number}
        </div>
      </div>
      <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">{title}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-[200px]">{description}</p>
    </motion.div>
  )
}

// ─── Testimonial Card ───
function TestimonialCard({ name, role, text, initials, index }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-50px' })
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.15 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="glass-card rounded-2xl p-6"
    >
      <Quote className="h-6 w-6 text-blue-400 mb-3 opacity-50" />
      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4 italic">"{text}"</p>
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-sm font-bold">
          {initials}
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-800 dark:text-white">{name}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{role}</p>
        </div>
        <div className="ml-auto flex gap-0.5">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          ))}
        </div>
      </div>
    </motion.div>
  )
}

// ═══════════════════════════════════════════
// ─── MAIN LANDING PAGE ───
// ═══════════════════════════════════════════
export default function LandingPage() {
  const { isDark, toggleTheme } = useTheme()
  const [mobileMenu, setMobileMenu] = useState(false)
  const statsRef = useRef(null)
  const statsInView = useInView(statsRef, { once: true, margin: '-50px' })
  const heroRef = useRef(null)
  const { position: mousePos, isMobile } = useMouseParallax(heroRef)

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMobileMenu(false)
  }

  const navLinks = [
    { label: 'Features', id: 'features' },
    { label: 'How It Works', id: 'how-it-works' },
    { label: 'Stats', id: 'stats' },
    { label: 'Testimonials', id: 'testimonials' },
  ]

  const features = [
    { icon: Calendar, title: 'Online Appointments', description: 'Book appointments with doctors instantly. Choose your preferred time slot and get confirmed in seconds.', color: 'bg-blue-600' },
    { icon: Video, title: 'Video Consultations', description: 'Connect face-to-face with doctors from the comfort of your home through secure HD video calls.', color: 'bg-purple-600' },
    { icon: FileText, title: 'Digital Prescriptions', description: 'Receive and access your prescriptions digitally. Never lose a prescription again.', color: 'bg-emerald-600' },
    { icon: TestTube, title: 'Lab Reports', description: 'Get lab test results delivered directly to your medical vault. Track your health metrics over time.', color: 'bg-amber-600' },
    { icon: Clock, title: 'Real-time Queue', description: 'Track your position in the queue in real-time. No more waiting in crowded lobbies.', color: 'bg-cyan-600' },
    { icon: AlertTriangle, title: 'Emergency Mode', description: 'Instant emergency activation for critical situations. Prioritize urgent care when seconds matter.', color: 'bg-red-600' },
  ]

  const testimonials = [
    { name: 'Sarah Mitchell', role: 'Patient', initials: 'SM', text: 'Booking appointments has never been easier. I can see my doctor from home through video calls. The entire experience feels modern and thoughtful.' },
    { name: 'Dr. James Wilson', role: 'Cardiologist', initials: 'JW', text: 'Managing my OPD queue and prescriptions digitally has transformed my practice. I can focus more on patients and less on paperwork.' },
    { name: 'Priya Sharma', role: 'Patient', initials: 'PS', text: 'The real-time queue tracker is a game changer. I know exactly when to arrive at the hospital. My medical vault keeps everything organized.' },
  ]

  return (
    <div className={cn('min-h-screen', isDark ? 'bg-mesh-dark' : 'bg-mesh-light')}>
      {/* ─── NAVBAR ─── */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="fixed top-0 left-0 right-0 z-50 glass"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="bg-gradient-to-br from-blue-600 to-cyan-500 rounded-xl p-1.5">
                <HeartPulse className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-extrabold bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
                HMS
              </span>
            </Link>

            {/* Desktop Nav Links */}
            <div className="hidden md:flex items-center gap-6">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => scrollTo(link.id)}
                  className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  {link.label}
                </button>
              ))}
            </div>

            {/* Right side */}
            <div className="flex items-center gap-2">
              {/* Theme toggle */}
              <motion.button
                onClick={toggleTheme}
                className="flex items-center justify-center w-9 h-9 rounded-lg hover:bg-white/30 dark:hover:bg-white/10 transition-colors"
                whileTap={{ scale: 0.9 }}
              >
                <AnimatePresence mode="wait">
                  {isDark ? (
                    <motion.div key="sun" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.3 }}>
                      <Sun className="h-4.5 w-4.5 text-amber-400" />
                    </motion.div>
                  ) : (
                    <motion.div key="moon" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.3 }}>
                      <Moon className="h-4.5 w-4.5 text-slate-600" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>

              {/* Desktop CTA */}
              <div className="hidden md:flex items-center gap-2">
                <Link to="/login">
                  <Button type="default" size="middle">Log In</Button>
                </Link>
                <Link to="/register/patient">
                  <Button type="primary" size="middle">Get Started</Button>
                </Link>
              </div>

              {/* Mobile menu toggle */}
              <button
                onClick={() => setMobileMenu(!mobileMenu)}
                className="md:hidden flex items-center justify-center w-9 h-9 rounded-lg hover:bg-white/30 dark:hover:bg-white/10 transition-colors"
              >
                {mobileMenu ? <X className="h-5 w-5 text-slate-700 dark:text-slate-200" /> : <Menu className="h-5 w-5 text-slate-700 dark:text-slate-200" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile dropdown */}
        <AnimatePresence>
          {mobileMenu && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="md:hidden overflow-hidden border-t border-white/10"
            >
              <div className="px-4 py-3 space-y-2">
                {navLinks.map((link) => (
                  <button
                    key={link.id}
                    onClick={() => scrollTo(link.id)}
                    className="block w-full text-left text-sm font-medium text-slate-600 dark:text-slate-300 py-2 hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    {link.label}
                  </button>
                ))}
                <div className="flex gap-2 pt-2">
                  <Link to="/login" className="flex-1"><Button type="default" block>Log In</Button></Link>
                  <Link to="/register/patient" className="flex-1"><Button type="primary" block>Get Started</Button></Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* ─── HERO SECTION ─── */}
      <section
        ref={heroRef}
        className="relative min-h-[80vh] md:min-h-screen overflow-hidden flex items-center justify-center text-center"
        style={{ perspective: '1000px' }}
      >

        {/* ── LAYER 1: Background (deepest parallax) ── */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            transform: `translate(${mousePos.x * 5}px, ${mousePos.y * 5}px)`,
            willChange: 'transform',
          }}
        >
          {/* Gradient Orbs */}
          <motion.div
            className="absolute -top-1/4 -left-1/4 w-[500px] h-[500px] md:w-[600px] md:h-[600px] rounded-full bg-blue-500/20 dark:bg-blue-500/10 blur-[120px]"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute -top-1/3 right-0 w-[400px] h-[400px] md:w-[500px] md:h-[500px] rounded-full bg-cyan-400/15 dark:bg-cyan-400/[0.08] blur-[100px]"
            animate={{ scale: [1, 1.06, 1] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
          />
          <motion.div
            className="absolute bottom-0 left-1/3 w-[500px] h-[300px] md:w-[700px] md:h-[400px] rounded-full bg-indigo-500/10 dark:bg-indigo-500/[0.08] blur-[140px]"
            animate={{ scale: [1, 1.04, 1] }}
            transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut', delay: 6 }}
          />
        </div>

        {/* Decorative Grid Pattern */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjIiIGZpbGw9IiNjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC4wNSIvPjwvc3ZnPg==')] [mask-image:linear-gradient(to_bottom,white,transparent)] text-slate-900 dark:text-white pointer-events-none" />

        {/* Animated Particles */}
        <div className="absolute inset-0 pointer-events-none">
          {(isMobile ? PARTICLES.slice(0, 12) : PARTICLES).map(p => (
            <motion.div
              key={p.id}
              className="absolute rounded-full bg-blue-400/30 dark:bg-blue-300/20"
              style={{ left: p.x, top: p.y, width: p.size, height: p.size }}
              animate={{ y: [0, -20, 0], opacity: [0.3, 0.8, 0.3] }}
              transition={{ duration: p.duration, repeat: Infinity, delay: p.delay, ease: 'easeInOut' }}
            />
          ))}
        </div>

        {/* SVG Heartbeat Pulse Line */}
        <svg
          className="absolute bottom-[30%] left-0 w-full h-24 opacity-20 dark:opacity-15 pointer-events-none"
          viewBox="0 0 1200 100"
          preserveAspectRatio="none"
          fill="none"
        >
          <defs>
            <linearGradient id="pulseGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
          </defs>
          <motion.path
            d="M0,50 L300,50 L340,50 L360,20 L380,80 L400,10 L420,90 L440,50 L460,50 L1200,50"
            stroke="url(#pulseGradient)"
            strokeWidth="2"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 2, delay: 0.5, ease: 'easeInOut' }}
          />
          <motion.path
            d="M0,50 L300,50 L340,50 L360,20 L380,80 L400,10 L420,90 L440,50 L460,50 L1200,50"
            stroke="url(#pulseGradient)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="60 1140"
            animate={{ strokeDashoffset: [1200, -1200] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'linear', delay: 2.5 }}
          />
        </svg>

        {/* ── LAYER 2: Mid-layer Shapes (medium parallax) ── */}
        {PARALLAX_SHAPES.map(shape => (
          <ParallaxShape key={shape.id} {...shape} mousePos={mousePos} />
        ))}

        {/* ── LAYER 3: Content (3D tilt + subtle parallax) ── */}
        <div className="relative z-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <motion.div
            style={{
              transform: isMobile ? 'none'
                : `rotateY(${mousePos.x * 3}deg) rotateX(${mousePos.y * -2}deg) translateZ(20px)`,
              willChange: 'transform',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3, ease: 'easeOut' }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-sm backdrop-blur-md mb-8 mx-auto"
            >
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-sm font-medium text-slate-800 dark:text-slate-200">v2.0 is now live — Discover new features</span>
              <ArrowRight className="h-4 w-4 text-slate-500 ml-1" />
            </motion.div>

            {/* Heading */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-6 mx-auto leading-[1.1]"
            >
              Transform Your <br className="hidden sm:block" />
              <span className="relative inline-block mt-2">
                <span className="absolute -inset-1 block bg-gradient-to-r from-blue-600 to-cyan-500 blur-2xl opacity-20 rounded-full dark:opacity-30"></span>
                <span className="relative bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
                  Hospital Operations
                </span>
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
              className="text-lg sm:text-xl text-slate-600 dark:text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed"
            >
              An integrated, secure platform designed to simplify workflows, enhance patient care,
              and intelligently manage modern healthcare facilities at scale.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.9 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 mx-auto"
            >
              <motion.div
                animate={{
                  boxShadow: [
                    '0 0 20px rgba(37, 99, 235, 0.3)',
                    '0 0 40px rgba(37, 99, 235, 0.5)',
                    '0 0 20px rgba(37, 99, 235, 0.3)',
                  ],
                }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className="rounded-full w-full sm:w-auto"
              >
                <Link to="/register/patient" className="w-full sm:w-auto">
                  <Button type="primary" size="large" className="w-full sm:w-auto h-14 px-8 text-lg font-medium shadow-xl shadow-blue-500/25 rounded-full hover:-translate-y-1 transition-transform flex items-center justify-center gap-2">
                    Start for Free <ArrowRight className="h-5 w-5" />
                  </Button>
                </Link>
              </motion.div>
              <Link to="#features" className="w-full sm:w-auto" onClick={(e) => { e.preventDefault(); document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' }) }}>
                <Button type="default" size="large" className="w-full sm:w-auto h-14 px-8 text-lg font-medium rounded-full bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all shadow-[0_0_15px_rgba(37,99,235,0.1)] border border-blue-200/50 dark:border-blue-500/30 flex items-center justify-center gap-2 text-slate-700 dark:text-slate-200">
                  <Activity className="h-5 w-5" /> See Features
                </Button>
              </Link>
            </motion.div>

            {/* Trust Logos */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 1.2 }}
              className="mt-16 flex flex-col items-center justify-center"
            >
              <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-6">Trusted by innovative healthcare providers</p>
              <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-12 opacity-60 hover:opacity-100 transition-all duration-500">
                <div className="flex items-center gap-2 font-bold text-xl text-slate-800 dark:text-slate-200"><Shield className="h-6 w-6 text-blue-500"/> MedCare</div>
                <div className="flex items-center gap-2 font-bold text-xl text-slate-800 dark:text-slate-200"><Heart className="h-6 w-6 text-rose-500"/> HealthPlus</div>
                <div className="flex items-center gap-2 font-bold text-xl text-slate-800 dark:text-slate-200"><Stethoscope className="h-6 w-6 text-emerald-500"/> CrossClinic</div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Floating Info Cards with parallax */}
        <motion.div
          animate={{ y: [-15, 15, -15], rotate: [-2, 2, -2] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            transform: `translate(${mousePos.x * -12}px, ${mousePos.y * -10}px)`,
            willChange: 'transform',
          }}
          className="hidden lg:flex absolute left-[5%] xl:left-[10%] top-[25%] z-20 flex-col items-center gap-3 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700/50"
        >
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/40 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400 shadow-inner">
            <Calendar className="h-6 w-6" />
          </div>
          <div className="text-center">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Smart Booking</p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Real-time slots</p>
          </div>
        </motion.div>

        <motion.div
          animate={{ y: [15, -15, 15], rotate: [2, -2, 2] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          style={{
            transform: `translate(${mousePos.x * 15}px, ${mousePos.y * 12}px)`,
            willChange: 'transform',
          }}
          className="hidden lg:flex absolute right-[5%] xl:right-[10%] top-[30%] z-20 flex-col items-center gap-3 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700/50"
        >
          <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/40 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-inner">
            <Activity className="h-6 w-6" />
          </div>
          <div className="text-center">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Live Vitals</p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Patient tracking</p>
          </div>
        </motion.div>

        <motion.div
          animate={{ y: [-10, 10, -10] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          style={{
            transform: `translate(${mousePos.x * -8}px, ${mousePos.y * -15}px)`,
            willChange: 'transform',
          }}
          className="hidden md:flex absolute left-[15%] xl:left-[22%] bottom-[20%] z-20 items-center gap-3 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md p-3 pr-5 rounded-full shadow-lg border border-slate-100 dark:border-slate-700/50"
        >
          <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/40 rounded-full flex items-center justify-center text-amber-600 dark:text-amber-400">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Zero Wait Time</p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">Queue Management</p>
          </div>
        </motion.div>

        <motion.div
          animate={{ y: [10, -10, 10] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
          style={{
            transform: `translate(${mousePos.x * 10}px, ${mousePos.y * -8}px)`,
            willChange: 'transform',
          }}
          className="hidden md:flex absolute right-[12%] xl:right-[18%] bottom-[15%] z-20 items-center gap-3 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md p-3 pr-5 rounded-full shadow-lg border border-slate-100 dark:border-slate-700/50"
        >
          <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/40 rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Bank-level Security</p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">HIPAA Compliant</p>
          </div>
        </motion.div>

        {/* ── LAYER 4: Foreground Mouse Spotlight ── */}
        {!isMobile && (
          <div
            className="absolute inset-0 z-30 pointer-events-none"
            style={{
              background: `radial-gradient(600px circle at ${50 + mousePos.x * 50}% ${50 + mousePos.y * 50}%, ${isDark ? 'rgba(59, 130, 246, 0.12)' : 'rgba(59, 130, 246, 0.08)'}, transparent 60%)`,
            }}
          />
        )}

      </section>

      {/* ─── STATS BAR ─── */}
      <div id="stats" ref={statsRef}>
        <AnimatedSection className="py-12">
          <div className="max-w-5xl mx-auto px-4">
            <div className="glass-card rounded-2xl p-8 flex flex-wrap justify-center gap-8 md:gap-16">
              <StatItem value={10000} suffix="+" label="Happy Patients" icon={Users} startCounting={statsInView} />
              <StatItem value={500} suffix="+" label="Expert Doctors" icon={Stethoscope} startCounting={statsInView} />
              <StatItem value={50} suffix="+" label="Departments" icon={Building2} startCounting={statsInView} />
              <StatItem value={99} suffix=".9%" label="Uptime" icon={TrendingUp} startCounting={statsInView} />
            </div>
          </div>
        </AnimatedSection>
      </div>

      {/* ─── FEATURES ─── */}
      <section id="features" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="text-center mb-14">
            <span className="inline-flex items-center gap-1.5 rounded-full glass px-3.5 py-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 mb-4">
              <Clipboard className="h-3.5 w-3.5" /> Features
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-4">
              Everything You Need in
              <span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent"> One Place</span>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
              Our comprehensive platform brings together all the tools patients, doctors, and administrators need for efficient healthcare management.
            </p>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <FeatureCard key={feature.title} {...feature} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section id="how-it-works" className="py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="text-center mb-14">
            <span className="inline-flex items-center gap-1.5 rounded-full glass px-3.5 py-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 mb-4">
              <ChevronRight className="h-3.5 w-3.5" /> How It Works
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-4">
              Get Started in
              <span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent"> Three Steps</span>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
              From registration to treatment, your healthcare journey is seamless.
            </p>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-6 relative">
            {/* Connecting line (desktop only) */}
            <div className="hidden md:block absolute top-10 left-[20%] right-[20%] h-0.5 bg-gradient-to-r from-blue-500/30 via-blue-500/50 to-blue-500/30" />

            <StepCard number={1} icon={UserPlus} title="Create Account" description="Register in under 2 minutes with just your basic details" index={0} />
            <StepCard number={2} icon={CalendarCheck} title="Book Appointment" description="Search doctors by specialty, check availability, and book instantly" index={1} />
            <StepCard number={3} icon={HeartPulse} title="Get Treated" description="Visit in-person or consult via video. All records saved in your vault" index={2} />
          </div>
        </div>
      </section>

      {/* ─── APP PREVIEW / SHOWCASE ─── */}
      <AnimatedSection className="py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-4">
              Powerful
              <span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent"> Dashboard</span>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
              Role-specific dashboards tailored for patients, doctors, lab technicians, and administrators.
            </p>
          </div>

          <motion.div
            whileHover={{ scale: 1.01 }}
            transition={{ duration: 0.3 }}
            className="glass-card rounded-3xl p-6 md:p-8 overflow-hidden"
          >
            {/* Simulated dashboard preview */}
            <div className="rounded-2xl bg-gradient-to-br from-slate-100 to-slate-50 dark:from-slate-800 dark:to-slate-900 p-6 space-y-5">
              {/* Mock top bar */}
              <div className="flex items-center gap-3 mb-4">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-emerald-400" />
                </div>
                <div className="flex-1 h-6 rounded-lg bg-white/60 dark:bg-slate-700/60 max-w-xs" />
              </div>

              {/* Mock stats row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: 'Appointments Today', value: '24', icon: Calendar, color: 'text-blue-500' },
                  { label: 'Patients Seen', value: '18', icon: Users, color: 'text-emerald-500' },
                  { label: 'Pending Reports', value: '7', icon: TestTube, color: 'text-amber-500' },
                  { label: 'Revenue', value: '$12.4k', icon: BarChart3, color: 'text-purple-500' },
                ].map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 + i * 0.1 }}
                    className="glass-card rounded-xl p-4"
                  >
                    <stat.icon className={cn('h-5 w-5 mb-2', stat.color)} />
                    <p className="text-2xl font-bold text-slate-800 dark:text-white">{stat.value}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{stat.label}</p>
                  </motion.div>
                ))}
              </div>

              {/* Mock chart area */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2 glass-card rounded-xl p-4 h-36">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">Weekly Appointments</p>
                  <div className="flex items-end gap-2 h-20">
                    {[40, 65, 45, 80, 55, 70, 90].map((h, i) => (
                      <motion.div
                        key={i}
                        initial={{ height: 0 }}
                        animate={{ height: `${h}%` }}
                        transition={{ delay: 1.2 + i * 0.08, duration: 0.4 }}
                        className="flex-1 rounded-t-md bg-gradient-to-t from-blue-600 to-blue-400"
                      />
                    ))}
                  </div>
                </div>
                <div className="glass-card rounded-xl p-4 h-36 flex flex-col items-center justify-center">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Patient Satisfaction</p>
                  <div className="relative w-20 h-20">
                    <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                      <circle cx="18" cy="18" r="15.9" fill="none" stroke="currentColor" className="text-slate-200 dark:text-slate-700" strokeWidth="3" />
                      <motion.circle
                        cx="18" cy="18" r="15.9" fill="none" stroke="url(#grad)" strokeWidth="3"
                        strokeDasharray="100" initial={{ strokeDashoffset: 100 }} animate={{ strokeDashoffset: 8 }}
                        transition={{ delay: 1.5, duration: 1 }}
                        strokeLinecap="round"
                      />
                      <defs><linearGradient id="grad"><stop offset="0%" stopColor="#2563eb" /><stop offset="100%" stopColor="#06b6d4" /></linearGradient></defs>
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-slate-800 dark:text-white">92%</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </AnimatedSection>

      {/* ─── TESTIMONIALS ─── */}
      <section id="testimonials" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="text-center mb-14">
            <span className="inline-flex items-center gap-1.5 rounded-full glass px-3.5 py-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 mb-4">
              <Star className="h-3.5 w-3.5" /> Testimonials
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-4">
              Loved by
              <span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent"> Thousands</span>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
              See what our patients and healthcare professionals have to say.
            </p>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <TestimonialCard key={t.name} {...t} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA SECTION ─── */}
      <AnimatedSection className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl overflow-hidden">
            {/* Gradient background */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500" />
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />

            <div className="relative px-8 py-16 md:py-20 text-center">
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="text-3xl sm:text-4xl font-extrabold text-white mb-4"
              >
                Ready to Transform Your Healthcare Experience?
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-blue-100 text-lg max-w-xl mx-auto mb-8"
              >
                Join thousands of patients and doctors already using HMS to streamline their healthcare journey.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="flex flex-wrap justify-center gap-3"
              >
                <Link to="/register/patient">
                  <button className="h-12 px-8 rounded-xl bg-white text-blue-600 font-bold text-base hover:bg-blue-50 transition-colors shadow-lg shadow-blue-700/30 flex items-center gap-2">
                    Get Started Free <ArrowRight className="h-4 w-4" />
                  </button>
                </Link>
                <Link to="/login">
                  <button className="h-12 px-8 rounded-xl bg-white/15 text-white font-bold text-base hover:bg-white/25 transition-colors border border-white/30 flex items-center gap-2 backdrop-blur-sm">
                    Sign In
                  </button>
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="flex flex-wrap justify-center gap-6 mt-8 text-sm text-blue-100"
              >
                {['No credit card required', 'Free for patients', 'Instant setup'].map((text) => (
                  <span key={text} className="flex items-center gap-1.5">
                    <Check className="h-4 w-4" /> {text}
                  </span>
                ))}
              </motion.div>
            </div>
          </div>
        </div>
      </AnimatedSection>

      {/* ─── FOOTER ─── */}
      <footer className="glass border-t border-slate-200/60 dark:border-slate-700/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {/* Brand */}
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-3">
                <div className="bg-gradient-to-br from-blue-600 to-cyan-500 rounded-xl p-1.5">
                  <HeartPulse className="h-5 w-5 text-white" />
                </div>
                <span className="text-lg font-extrabold bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
                  HMS
                </span>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Modern hospital management platform connecting patients, doctors, and administrators.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-3">Quick Links</h4>
              <ul className="space-y-2">
                {navLinks.map((link) => (
                  <li key={link.id}>
                    <button onClick={() => scrollTo(link.id)} className="text-sm text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* For Users */}
            <div>
              <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-3">For Users</h4>
              <ul className="space-y-2">
                <li><Link to="/register/patient" className="text-sm text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Patient Registration</Link></li>
                <li><Link to="/register/doctor" className="text-sm text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Doctor Application</Link></li>
                <li><Link to="/register/lab-tech" className="text-sm text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Lab Tech Application</Link></li>
                <li><Link to="/login" className="text-sm text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Sign In</Link></li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-3">Contact</h4>
              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                  <Mail className="h-4 w-4 shrink-0" /> support@hms.care
                </li>
                <li className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                  <Phone className="h-4 w-4 shrink-0" /> +1 (555) 000-1234
                </li>
                <li className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                  <MapPin className="h-4 w-4 shrink-0" /> 123 Health St, Medical City
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="mt-10 pt-6 border-t border-white/10 dark:border-slate-700/30 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              &copy; {new Date().getFullYear()} HMS. All rights reserved.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
              Built with <Heart className="h-3 w-3 text-red-400 fill-red-400" /> for better healthcare
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
