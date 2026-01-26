import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, Package, DollarSign, AlertTriangle, ArrowUpRight } from 'lucide-react'
import { getSales, getInventory } from '../utils/storage'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalSales: 0,
    todaySales: 0,
    totalItems: 0,
    lowStockCount: 0
  })
  const [chartData, setChartData] = useState([])

  useEffect(() => {
    updateStats()
  }, [])

  const updateStats = () => {
    const sales = getSales()
    const inventory = getInventory()
    
    const today = new Date().toDateString()
    const todaySales = sales
      .filter(s => new Date(s.createdAt).toDateString() === today)
      .reduce((sum, s) => sum + ((s.price || 0) * (s.quantity || 1)), 0)
    
    const totalSales = sales.reduce((sum, s) => sum + ((s.price || 0) * (s.quantity || 1)), 0)
    const totalItems = sales.reduce((sum, s) => sum + (s.quantity || 1), 0)
    const lowStockCount = inventory.filter(i => i.quantity <= (i.minQuantity || 0)).length

    setStats({
      totalSales,
      todaySales,
      totalItems,
      lowStockCount
    })

    // Prepare chart data (last 7 days)
    const last7Days = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toLocaleDateString('ar-EG', { month: 'short', day: 'numeric' })
      
      const daySales = sales
        .filter(s => new Date(s.createdAt).toDateString() === date.toDateString())
        .reduce((sum, s) => sum + ((s.price || 0) * (s.quantity || 1)), 0)
      
      last7Days.push({
        date: dateStr,
        sales: daySales,
        count: sales.filter(s => new Date(s.createdAt).toDateString() === date.toDateString()).length
      })
    }
    
    setChartData(last7Days)
  }

  const statCards = [
    {
      title: 'مبيعات اليوم',
      value: `${stats.todaySales.toFixed(2)} ج.م`,
      icon: DollarSign,
      color: 'from-green-500 to-emerald-600',
      bgColor: 'bg-green-500/10',
      borderColor: 'border-green-500/30'
    },
    {
      title: 'إجمالي المبيعات',
      value: `${stats.totalSales.toFixed(2)} ج.م`,
      icon: TrendingUp,
      color: 'from-neon-blue to-cyan-600',
      bgColor: 'bg-neon-blue/10',
      borderColor: 'border-neon-blue/30'
    },
    {
      title: 'القطع المباعة',
      value: stats.totalItems,
      icon: Package,
      color: 'from-gold to-yellow-600',
      bgColor: 'bg-gold/10',
      borderColor: 'border-gold/30'
    },
    {
      title: 'منتجات منخفضة',
      value: stats.lowStockCount,
      icon: AlertTriangle,
      color: 'from-red-500 to-orange-600',
      bgColor: 'bg-red-500/10',
      borderColor: 'border-red-500/30'
    }
  ]

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h2 className="text-3xl font-bold gradient-text mb-2">لوحة التحكم</h2>
        <p className="text-gray-400">نظرة شاملة على أداء المحل</p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`glass rounded-2xl p-6 border ${stat.borderColor} hover:scale-105 transition-transform`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} ${stat.bgColor}`}>
                  <Icon className="text-white" size={24} />
                </div>
                <ArrowUpRight className="text-gray-400" size={20} />
              </div>
              <h3 className="text-gray-400 text-sm mb-1">{stat.title}</h3>
              <p className={`text-2xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
                {stat.value}
              </p>
            </motion.div>
          )
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass rounded-2xl p-6"
        >
          <h3 className="text-xl font-bold mb-4 text-neon-blue">المبيعات اليومية (آخر 7 أيام)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="date" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip 
                contentStyle={{ 
                  background: 'rgba(15, 23, 42, 0.9)',
                  border: '1px solid rgba(0, 240, 255, 0.3)',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="sales" 
                stroke="#00f0ff" 
                strokeWidth={3}
                dot={{ fill: '#00f0ff', r: 5 }}
                name="المبيعات (ج.م)"
              />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass rounded-2xl p-6"
        >
          <h3 className="text-xl font-bold mb-4 text-gold">عدد المعاملات اليومية</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="date" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip 
                contentStyle={{ 
                  background: 'rgba(15, 23, 42, 0.9)',
                  border: '1px solid rgba(255, 215, 0, 0.3)',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Bar dataKey="count" fill="#ffd700" name="عدد المعاملات" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </div>
  )
}

export default Dashboard
