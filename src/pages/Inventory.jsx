import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Edit, Trash2, AlertTriangle, Check, X } from 'lucide-react'
import { 
  getInventory, 
  saveInventoryItem, 
  deleteInventoryItem, 
  updateInventoryQuantity 
} from '../utils/storage'

const Inventory = () => {
  const [inventory, setInventory] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    quantity: 0,
    minQuantity: 5,
    purchasePrice: 0,
    salePrice: 0,
    notes: ''
  })

  useEffect(() => {
    loadInventory()
  }, [])

  const loadInventory = () => {
    setInventory(getInventory())
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!formData.name) {
      alert('يرجى إدخال اسم المنتج')
      return
    }

    if (editingItem) {
      saveInventoryItem({ ...editingItem, ...formData })
    } else {
      saveInventoryItem(formData)
    }

    loadInventory()
    resetForm()
    setIsModalOpen(false)
  }

  const resetForm = () => {
    setFormData({
      name: '',
      category: '',
      quantity: 0,
      minQuantity: 5,
      purchasePrice: 0,
      salePrice: 0,
      notes: ''
    })
    setEditingItem(null)
  }

  const handleEdit = (item) => {
    setEditingItem(item)
    setFormData({
      name: item.name || '',
      category: item.category || '',
      quantity: item.quantity || 0,
      minQuantity: item.minQuantity || 5,
      purchasePrice: item.purchasePrice || 0,
      salePrice: item.salePrice || 0,
      notes: item.notes || ''
    })
    setIsModalOpen(true)
  }

  const handleDelete = (id) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المنتج من المخزون؟')) {
      deleteInventoryItem(id)
      loadInventory()
    }
  }

  const lowStockItems = inventory.filter(item => item.quantity <= (item.minQuantity || 0))
  const categories = [...new Set(inventory.map(item => item.category).filter(Boolean))]

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6"
      >
        <div>
          <h2 className="text-3xl font-bold gradient-text mb-2">إدارة المخزون</h2>
          <p className="text-gray-400">تتبع وإدارة منتجات المحل</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            resetForm()
            setIsModalOpen(true)
          }}
          className="bg-gradient-to-r from-neon-blue to-cyan-600 text-white font-bold px-6 py-3 rounded-xl flex items-center gap-2 shadow-lg hover:shadow-neon-blue/50 transition"
        >
          <Plus size={20} />
          <span>إضافة منتج</span>
        </motion.button>
      </motion.div>

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass border border-red-500/50 rounded-2xl p-4 bg-red-500/10"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-red-400" size={24} />
            <div>
              <h3 className="font-bold text-red-400">تنبيه: منتجات منخفضة المخزون</h3>
              <p className="text-sm text-gray-300">
                يوجد {lowStockItems.length} منتج يحتاج إلى إعادة تزويد
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass rounded-xl p-4 border border-neon-blue/30">
          <p className="text-sm text-gray-400 mb-1">إجمالي المنتجات</p>
          <p className="text-2xl font-bold text-neon-blue">{inventory.length}</p>
        </div>
        <div className="glass rounded-xl p-4 border border-gold/30">
          <p className="text-sm text-gray-400 mb-1">إجمالي الكمية</p>
          <p className="text-2xl font-bold text-gold">
            {inventory.reduce((sum, item) => sum + (item.quantity || 0), 0)}
          </p>
        </div>
        <div className="glass rounded-xl p-4 border border-red-500/30">
          <p className="text-sm text-gray-400 mb-1">منخفضة المخزون</p>
          <p className="text-2xl font-bold text-red-400">{lowStockItems.length}</p>
        </div>
        <div className="glass rounded-xl p-4 border border-green-500/30">
          <p className="text-sm text-gray-400 mb-1">الفئات</p>
          <p className="text-2xl font-bold text-green-400">{categories.length}</p>
        </div>
      </div>

      {/* Inventory Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-6 overflow-x-auto"
      >
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-700">
              <th className="text-right p-4 text-gray-400 font-semibold">المنتج</th>
              <th className="text-right p-4 text-gray-400 font-semibold">الفئة</th>
              <th className="text-right p-4 text-gray-400 font-semibold">الكمية</th>
              <th className="text-right p-4 text-gray-400 font-semibold">الحد الأدنى</th>
              <th className="text-right p-4 text-gray-400 font-semibold">سعر البيع</th>
              <th className="text-right p-4 text-gray-400 font-semibold">الحالة</th>
              <th className="text-right p-4 text-gray-400 font-semibold">الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {inventory.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-gray-400">
                    لا توجد منتجات في المخزون
                  </td>
                </tr>
              ) : (
                inventory.map((item) => {
                  const isLowStock = item.quantity <= (item.minQuantity || 0)
                  return (
                    <motion.tr
                      key={item.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="border-b border-gray-800 hover:bg-slate-800/30 transition"
                    >
                      <td className="p-4 font-semibold">{item.name}</td>
                      <td className="p-4 text-gray-400">{item.category || '-'}</td>
                      <td className="p-4">
                        <span className={isLowStock ? 'text-red-400 font-bold' : 'text-gray-300'}>
                          {item.quantity || 0}
                        </span>
                      </td>
                      <td className="p-4 text-gray-400">{item.minQuantity || 0}</td>
                      <td className="p-4 text-gold font-semibold">
                        {item.salePrice ? `${item.salePrice.toFixed(2)} ج.م` : '-'}
                      </td>
                      <td className="p-4">
                        {isLowStock ? (
                          <span className="bg-red-500/20 text-red-400 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 w-fit">
                            <AlertTriangle size={12} />
                            منخفض
                          </span>
                        ) : (
                          <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 w-fit">
                            <Check size={12} />
                            متوفر
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleEdit(item)}
                            className="text-neon-blue hover:text-cyan-400 transition p-1"
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="text-red-400 hover:text-red-300 transition p-1"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  )
                })
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </motion.div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
            onClick={() => {
              setIsModalOpen(false)
              resetForm()
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-neon-blue">
                  {editingItem ? 'تعديل منتج' : 'إضافة منتج جديد'}
                </h3>
                <button
                  onClick={() => {
                    setIsModalOpen(false)
                    resetForm()
                  }}
                  className="text-gray-400 hover:text-white transition"
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-300 mb-2">اسم المنتج *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-slate-800/50 border border-gray-600 rounded-lg px-4 py-3 focus:border-neon-blue focus:ring-2 focus:ring-neon-blue/20 outline-none transition"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-300 mb-2">الفئة</label>
                    <input
                      type="text"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full bg-slate-800/50 border border-gray-600 rounded-lg px-4 py-3 focus:border-neon-blue focus:ring-2 focus:ring-neon-blue/20 outline-none transition"
                      placeholder="مثال: أغلفة، شواحن، سماعات"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm text-gray-300 mb-2">الكمية الحالية</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
                      className="w-full bg-slate-800/50 border border-gray-600 rounded-lg px-4 py-3 focus:border-neon-blue focus:ring-2 focus:ring-neon-blue/20 outline-none transition"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-300 mb-2">الحد الأدنى</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.minQuantity}
                      onChange={(e) => setFormData({ ...formData, minQuantity: parseInt(e.target.value) || 0 })}
                      className="w-full bg-slate-800/50 border border-gray-600 rounded-lg px-4 py-3 focus:border-neon-blue focus:ring-2 focus:ring-neon-blue/20 outline-none transition"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-300 mb-2">سعر الشراء (ج.م)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.purchasePrice}
                      onChange={(e) => setFormData({ ...formData, purchasePrice: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-slate-800/50 border border-gray-600 rounded-lg px-4 py-3 focus:border-neon-blue focus:ring-2 focus:ring-neon-blue/20 outline-none transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-300 mb-2">سعر البيع (ج.م)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.salePrice}
                    onChange={(e) => setFormData({ ...formData, salePrice: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-800/50 border border-gray-600 rounded-lg px-4 py-3 focus:border-neon-blue focus:ring-2 focus:ring-neon-blue/20 outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-300 mb-2">ملاحظات</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full bg-slate-800/50 border border-gray-600 rounded-lg px-4 py-3 focus:border-neon-blue focus:ring-2 focus:ring-neon-blue/20 outline-none transition resize-none"
                    rows="3"
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1 bg-gradient-to-r from-neon-blue to-cyan-600 text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-neon-blue/50 transition"
                  >
                    {editingItem ? 'حفظ التعديلات' : 'إضافة المنتج'}
                  </motion.button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false)
                      resetForm()
                    }}
                    className="px-6 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 rounded-xl transition"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Inventory
