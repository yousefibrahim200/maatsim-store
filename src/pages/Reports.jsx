import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Download, FileSpreadsheet, TrendingUp, Calendar } from 'lucide-react'
import { getSales, getInventory } from '../utils/storage'
import { exportToExcel } from '../utils/excelExport'
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts'

const Reports = () => {
  const [sales, setSales] = useState([])
  const [inventory, setInventory] = useState([])
  const [timeRange, setTimeRange] = useState('week') // week, month, year
  const [isExporting, setIsExporting] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    setSales(getSales())
    setInventory(getInventory())
  }

  const handleExport = async () => {
    setIsExporting(true)
    try {
      const result = exportToExcel()
      if (result.success) {
        alert(`تم تصدير البيانات بنجاح! الملف: ${result.filename}`)
      } else {
        alert('حدث خطأ أثناء التصدير')
      }
    } catch (error) {
      alert('حدث خطأ أثناء التصدير')
      console.error(error)
    } finally {
      setIsExporting(false)
    }
  }

  // Prepare data based on time range
  const getChartData = () => {
    const now = new Date()
    let days = 7
    
    if (timeRange === 'month') days = 30
    else if (timeRange === 'year') days = 365

    const data = []
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toLocaleDateString('ar-EG', { month: 'short', day: 'numeric' })
      
      const daySales = sales
        .filter(s => {
          const saleDate = new Date(s.createdAt)
          return saleDate.toDateString() === date.toDateString()
        })
        .reduce((sum, s) => sum + ((s.price || 0) * (s.quantity || 1)), 0)
      
      const dayCount = sales.filter(s => {
        const saleDate = new Date(s.createdAt)
        return saleDate.toDateString() === date.toDateString()
      }).length

      data.push({
        date: dateStr,
        sales: daySales,
        count: dayCount
      })
    }
    
    return data
  }

  const chartData = getChartData()

  // Category sales data
  const categoryData = sales.reduce((acc, sale) => {
    const category = sale.category || 'غير محدد'
    if (!acc[category]) {
      acc[category] = 0
    }
    acc[category] += (sale.price || 0) * (sale.quantity || 1)
    return acc
  }, {})

  const pieData = Object.entries(categoryData).map(([name, value]) => ({
    name,
    value: parseFloat(value.toFixed(2))
  }))

  const COLORS = ['#00f0ff', '#ffd700', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

  // Summary stats
  const totalSales = sales.reduce((sum, s) => sum + ((s.price || 0) * (s.quantity || 1)), 0)
  const totalItems = sales.reduce((sum, s) => sum + (s.quantity || 1), 0)
  const averageSale = sales.length > 0 ? totalSales / sales.length : 0
  const lowStockCount = inventory.filter(i => i.quantity <= (i.minQuantity || 0)).length

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6"
      >
        <div>
          <h2 className="text-3xl font-bold gradient-text mb-2">التقارير والإحصائيات</h2>
          <p className="text-gray-400">تحليل شامل لأداء المحل</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleExport}
          disabled={isExporting}
          className="bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold px-6 py-3 rounded-xl flex items-center gap-2 shadow-lg hover:shadow-green-500/50 transition disabled:opacity-50"
        >
          {isExporting ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              <span>جاري التصدير...</span>
            </>
          ) : (
            <>
              <Download size={20} />
              <span>تصدير إلى Excel</span>
            </>
          )}
        </motion.button>
      </motion.div>

      {/* Time Range Selector */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-4 flex items-center gap-4"
      >
        <Calendar className="text-neon-blue" size={20} />
        <span className="text-gray-300">الفترة الزمنية:</span>
        <div className="flex gap-2">
          {['week', 'month', 'year'].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                timeRange === range
                  ? 'bg-gradient-to-r from-neon-blue to-cyan-600 text-white'
                  : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
              }`}
            >
              {range === 'week' ? 'أسبوع' : range === 'month' ? 'شهر' : 'سنة'}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-xl p-6 border border-neon-blue/30"
        >
          <div className="flex items-center justify-between mb-2">
            <TrendingUp className="text-neon-blue" size={24} />
            <span className="text-xs text-gray-400">إجمالي المبيعات</span>
          </div>
          <p className="text-3xl font-bold text-neon-blue">{totalSales.toFixed(2)} ج.م</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-xl p-6 border border-gold/30"
        >
          <div className="flex items-center justify-between mb-2">
            <FileSpreadsheet className="text-gold" size={24} />
            <span className="text-xs text-gray-400">عدد القطع</span>
          </div>
          <p className="text-3xl font-bold text-gold">{totalItems}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-xl p-6 border border-green-500/30"
        >
          <div className="flex items-center justify-between mb-2">
            <TrendingUp className="text-green-400" size={24} />
            <span className="text-xs text-gray-400">متوسط المبيعة</span>
          </div>
          <p className="text-3xl font-bold text-green-400">{averageSale.toFixed(2)} ج.م</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass rounded-xl p-6 border border-red-500/30"
        >
          <div className="flex items-center justify-between mb-2">
            <FileSpreadsheet className="text-red-400" size={24} />
            <span className="text-xs text-gray-400">منخفضة المخزون</span>
          </div>
          <p className="text-3xl font-bold text-red-400">{lowStockCount}</p>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass rounded-2xl p-6"
        >
          <h3 className="text-xl font-bold mb-4 text-neon-blue">المبيعات اليومية</h3>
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
          <h3 className="text-xl font-bold mb-4 text-gold">عدد المعاملات</h3>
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

      {/* Category Distribution */}
      {pieData.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-6"
        >
          <h3 className="text-xl font-bold mb-4 text-neon-blue">توزيع المبيعات حسب الفئة</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  background: 'rgba(15, 23, 42, 0.9)',
                  border: '1px solid rgba(0, 240, 255, 0.3)',
                  borderRadius: '8px'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      )}
    </div>
  )
}

export default Reports
