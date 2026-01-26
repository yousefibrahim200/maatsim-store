import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Camera, Check, X, Trash2, Image as ImageIcon } from 'lucide-react'
import { saveSale, getSales, deleteSale } from '../utils/storage'
import { updateInventoryQuantity, getInventory } from '../utils/storage'

const Sales = () => {
  const [formData, setFormData] = useState({
    productName: '',
    category: '',
    price: '',
    quantity: 1,
    serialNumber: '',
    serialImage: null,
    notes: ''
  })
  const [sales, setSales] = useState([])
  const [isCameraOpen, setIsCameraOpen] = useState(false)
  const [stream, setStream] = useState(null)
  const videoRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    loadSales()
  }, [])

  const loadSales = () => {
    setSales(getSales().reverse())
  }

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      })
      setStream(mediaStream)
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
        setIsCameraOpen(true)
      }
    } catch (error) {
      console.error('Error accessing camera:', error)
      alert('تعذر الوصول إلى الكاميرا. يرجى التحقق من الصلاحيات.')
    }
  }

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop())
      setStream(null)
    }
    setIsCameraOpen(false)
  }

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current
      const canvas = canvasRef.current
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const ctx = canvas.getContext('2d')
      ctx.drawImage(video, 0, 0)
      
      canvas.toBlob((blob) => {
        const reader = new FileReader()
        reader.onloadend = () => {
          setFormData(prev => ({
            ...prev,
            serialImage: reader.result,
            serialNumber: `SN-${Date.now()}`
          }))
          stopCamera()
        }
        reader.readAsDataURL(blob)
      }, 'image/jpeg', 0.8)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!formData.productName || !formData.price) {
      alert('يرجى ملء جميع الحقول المطلوبة')
      return
    }

    // Update inventory if product exists
    const inventory = getInventory()
    const inventoryItem = inventory.find(item => 
      item.name.toLowerCase() === formData.productName.toLowerCase()
    )
    
    if (inventoryItem) {
      const newQuantity = Math.max(0, inventoryItem.quantity - formData.quantity)
      updateInventoryQuantity(inventoryItem.id, newQuantity)
    }

    const sale = {
      productName: formData.productName,
      price: parseFloat(formData.price),
      quantity: parseInt(formData.quantity) || 1,
      serialNumber: formData.serialNumber || `SN-${Date.now()}`,
      serialImage: formData.serialImage,
      notes: formData.notes
    }

    saveSale(sale)
    loadSales()

    // Reset form
    setFormData({
      productName: '',
      category: '',
      price: '',
      quantity: 1,
      serialNumber: '',
      serialImage: null,
      notes: ''
    })

    alert('تم حفظ العملية بنجاح!')
  }

  const handleDelete = (id) => {
    if (window.confirm('هل أنت متأكد من حذف هذه العملية؟')) {
      deleteSale(id)
      loadSales()
    }
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h2 className="text-3xl font-bold gradient-text mb-2">قسم المبيعات</h2>
        <p className="text-gray-400">تسجيل مبيعات جديدة بسرعة وسهولة</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Form */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1 glass rounded-2xl p-6"
        >
          <h3 className="text-xl font-bold mb-6 text-neon-blue">تسجيل مبيعة جديدة</h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-300 mb-2">اسم المنتج *</label>
              <input
                type="text"
                value={formData.productName}
                onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                className="w-full bg-slate-800/50 border border-gray-600 rounded-lg px-4 py-3 focus:border-neon-blue focus:ring-2 focus:ring-neon-blue/20 outline-none transition"
                placeholder="مثال: غطاء آيفون 14"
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
                list="categories"
              />
              <datalist id="categories">
                {[...new Set(getInventory().map(item => item.category).filter(Boolean))].map(cat => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-300 mb-2">السعر (ج.م) *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full bg-slate-800/50 border border-gray-600 rounded-lg px-4 py-3 focus:border-neon-blue focus:ring-2 focus:ring-neon-blue/20 outline-none transition"
                  placeholder="0.00"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-2">الكمية</label>
                <input
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 1 })}
                  className="w-full bg-slate-800/50 border border-gray-600 rounded-lg px-4 py-3 focus:border-neon-blue focus:ring-2 focus:ring-neon-blue/20 outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">السيريال نمبر</label>
              <div className="space-y-2">
                {formData.serialImage ? (
                  <div className="relative">
                    <img 
                      src={formData.serialImage} 
                      alt="Serial" 
                      className="w-full h-32 object-cover rounded-lg border border-neon-blue/30"
                    />
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, serialImage: null, serialNumber: '' })}
                      className="absolute top-2 left-2 bg-red-500/80 hover:bg-red-500 p-1 rounded-full transition"
                    >
                      <X size={16} />
                    </button>
                    <div className="absolute bottom-2 left-2 bg-black/70 px-2 py-1 rounded text-xs">
                      {formData.serialNumber}
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={startCamera}
                    className="w-full bg-gradient-to-r from-neon-blue/20 to-cyan-600/20 border border-neon-blue/50 rounded-lg p-4 flex items-center justify-center gap-2 hover:from-neon-blue/30 hover:to-cyan-600/30 transition"
                  >
                    <Camera size={20} className="text-neon-blue" />
                    <span className="text-neon-blue font-semibold">التقاط صورة السيريال</span>
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">ملاحظات</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full bg-slate-800/50 border border-gray-600 rounded-lg px-4 py-3 focus:border-neon-blue focus:ring-2 focus:ring-neon-blue/20 outline-none transition resize-none"
                rows="3"
                placeholder="ملاحظات إضافية..."
              />
            </div>

            <motion.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-gradient-to-r from-neon-blue to-cyan-600 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-neon-blue/50 transition"
            >
              حفظ العملية
            </motion.button>
          </form>
        </motion.div>

        {/* Sales List */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2 glass rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gold">سجل المبيعات</h3>
            <div className="text-sm text-gray-400">
              إجمالي: {sales.reduce((sum, s) => sum + ((s.price || 0) * (s.quantity || 1)), 0).toFixed(2)} ج.م
            </div>
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            <AnimatePresence>
              {sales.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <p>لا توجد مبيعات مسجلة بعد</p>
                </div>
              ) : (
                sales.map((sale) => (
                  <motion.div
                    key={sale.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="bg-slate-800/50 rounded-xl p-4 border border-gray-700 hover:border-neon-blue/30 transition"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-bold text-lg">{sale.productName}</h4>
                          <span className="text-xs bg-gold/20 text-gold px-2 py-1 rounded">
                            {sale.quantity}x
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-400 mb-2">
                          <span>{new Date(sale.createdAt).toLocaleString('ar-EG')}</span>
                          {sale.serialNumber && (
                            <span className="text-neon-blue">SN: {sale.serialNumber}</span>
                          )}
                        </div>
                        {sale.serialImage && (
                          <img 
                            src={sale.serialImage} 
                            alt="Serial" 
                            className="w-24 h-16 object-cover rounded border border-neon-blue/30 mt-2"
                          />
                        )}
                        {sale.notes && (
                          <p className="text-sm text-gray-400 mt-2">{sale.notes}</p>
                        )}
                      </div>
                      <div className="text-left">
                        <p className="text-xl font-bold text-green-400 mb-2">
                          {((sale.price || 0) * (sale.quantity || 1)).toFixed(2)} ج.م
                        </p>
                        <button
                          onClick={() => handleDelete(sale.id)}
                          className="text-red-400 hover:text-red-300 transition p-1"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* Camera Modal */}
      {isCameraOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={stopCamera}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong rounded-2xl p-6 max-w-2xl w-full"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-neon-blue">التقاط صورة السيريال</h3>
              <button
                onClick={stopCamera}
                className="text-gray-400 hover:text-white transition"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="relative bg-black rounded-lg overflow-hidden mb-4">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-auto"
              />
              <canvas ref={canvasRef} className="hidden" />
            </div>
            
            <div className="flex gap-4">
              <button
                onClick={capturePhoto}
                className="flex-1 bg-gradient-to-r from-neon-blue to-cyan-600 text-white font-bold py-3 rounded-xl hover:shadow-lg hover:shadow-neon-blue/50 transition"
              >
                <div className="flex items-center justify-center gap-2">
                  <Camera size={20} />
                  <span>التقاط</span>
                </div>
              </button>
              <button
                onClick={stopCamera}
                className="px-6 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 rounded-xl transition"
              >
                إلغاء
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  )
}

export default Sales
