import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  BarChart3,
  Menu,
  X
} from 'lucide-react'

const Layout = ({ children }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())
  const location = useLocation()

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'لوحة التحكم' },
    { path: '/sales', icon: ShoppingCart, label: 'المبيعات' },
    { path: '/inventory', icon: Package, label: 'المخزون' },
    { path: '/reports', icon: BarChart3, label: 'التقارير' },
  ]

  const isActive = (path) => location.pathname === path

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <motion.header 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="glass-strong border-b border-neon-blue/30 sticky top-0 z-50"
      >
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <motion.h1 
                className="text-3xl md:text-4xl font-bold gradient-text"
                whileHover={{ scale: 1.05 }}
              >
                محل معتصم
              </motion.h1>
              <motion.p 
                className="text-sm text-gray-400 italic hidden md:block"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                بواسطة يوسف ابراهيم
              </motion.p>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-neon-blue text-sm hidden md:block">
                {currentTime.toLocaleString('ar-EG', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit'
                })}
              </div>
              
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden glass p-2 rounded-lg hover:bg-neon-blue/20 transition"
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
          
          {/* Mobile Signature */}
          <p className="text-xs text-gray-400 italic mt-2 md:hidden text-center">
            بواسطة يوسف ابراهيم
          </p>
        </div>
      </motion.header>

      <div className="container mx-auto px-4 py-6 flex gap-6">
        {/* Sidebar Navigation */}
        <motion.aside
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className={`hidden md:block w-64 flex-shrink-0`}
        >
          <nav className="glass rounded-2xl p-4 space-y-2 sticky top-24">
            {navItems.map((item, index) => {
              const Icon = item.icon
              const active = isActive(item.path)
              
              return (
                <Link key={item.path} to={item.path}>
                  <motion.div
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className={`
                      flex items-center gap-3 p-3 rounded-xl transition-all
                      ${active 
                        ? 'bg-gradient-to-r from-neon-blue/20 to-gold/20 border border-neon-blue/50 text-neon-blue' 
                        : 'hover:bg-slate-700/50 text-gray-300'
                      }
                    `}
                    whileHover={{ scale: 1.05, x: 5 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Icon size={20} />
                    <span className="font-semibold">{item.label}</span>
                  </motion.div>
                </Link>
              )
            })}
          </nav>
        </motion.aside>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 md:hidden"
          >
            <div className="absolute inset-0 bg-black/50" onClick={() => setIsMobileMenuOpen(false)} />
            <div className="absolute top-20 left-0 right-0 glass-strong m-4 rounded-2xl p-4">
              <nav className="space-y-2">
                {navItems.map((item) => {
                  const Icon = item.icon
                  const active = isActive(item.path)
                  
                  return (
                    <Link key={item.path} to={item.path} onClick={() => setIsMobileMenuOpen(false)}>
                      <div className={`
                        flex items-center gap-3 p-3 rounded-xl
                        ${active 
                          ? 'bg-gradient-to-r from-neon-blue/20 to-gold/20 border border-neon-blue/50 text-neon-blue' 
                          : 'hover:bg-slate-700/50 text-gray-300'
                        }
                      `}>
                        <Icon size={20} />
                        <span className="font-semibold">{item.label}</span>
                      </div>
                    </Link>
                  )
                })}
              </nav>
            </div>
          </motion.div>
        )}

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  )
}

export default Layout
