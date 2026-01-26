import * as XLSX from 'xlsx'
import { getSales, getInventory } from './storage'

export const exportToExcel = () => {
  try {
    const sales = getSales()
    const inventory = getInventory()
    
    // Create a new workbook
    const workbook = XLSX.utils.book_new()
    
    // Sales Sheet
    if (sales.length > 0) {
      const salesData = sales.map(sale => ({
        'التاريخ': new Date(sale.createdAt).toLocaleDateString('ar-EG'),
        'الوقت': new Date(sale.createdAt).toLocaleTimeString('ar-EG'),
        'اسم المنتج': sale.productName || '',
        'السعر': sale.price || 0,
        'الكمية': sale.quantity || 1,
        'الإجمالي': (sale.price || 0) * (sale.quantity || 1),
        'السيريال': sale.serialNumber || 'غير متوفر',
        'ملاحظات': sale.notes || ''
      }))
      
      const salesSheet = XLSX.utils.json_to_sheet(salesData)
      XLSX.utils.book_append_sheet(workbook, salesSheet, 'المبيعات')
    }
    
    // Inventory Sheet
    if (inventory.length > 0) {
      const inventoryData = inventory.map(item => ({
        'اسم المنتج': item.name || '',
        'الفئة': item.category || '',
        'الكمية المتاحة': item.quantity || 0,
        'الحد الأدنى': item.minQuantity || 0,
        'سعر الشراء': item.purchasePrice || 0,
        'سعر البيع': item.salePrice || 0,
        'الحالة': item.quantity <= item.minQuantity ? 'منخفض' : 'متوفر',
        'تاريخ الإضافة': new Date(item.createdAt).toLocaleDateString('ar-EG')
      }))
      
      const inventorySheet = XLSX.utils.json_to_sheet(inventoryData)
      XLSX.utils.book_append_sheet(workbook, inventorySheet, 'المخزون')
    }
    
    // Summary Sheet
    const totalSales = sales.reduce((sum, s) => sum + ((s.price || 0) * (s.quantity || 1)), 0)
    const totalItems = sales.reduce((sum, s) => sum + (s.quantity || 1), 0)
    const lowStockItems = inventory.filter(i => i.quantity <= i.minQuantity).length
    
    const summaryData = [{
      'إجمالي المبيعات': totalSales,
      'عدد القطع المباعة': totalItems,
      'عدد المنتجات في المخزون': inventory.length,
      'منتجات منخفضة المخزون': lowStockItems,
      'تاريخ التصدير': new Date().toLocaleString('ar-EG')
    }]
    
    const summarySheet = XLSX.utils.json_to_sheet(summaryData)
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'ملخص')
    
    // Generate filename with date
    const date = new Date().toISOString().split('T')[0]
    const filename = `محل_معتصم_تقرير_${date}.xlsx`
    
    // Write and download
    XLSX.writeFile(workbook, filename)
    
    return { success: true, filename }
  } catch (error) {
    console.error('Error exporting to Excel:', error)
    return { success: false, error: error.message }
  }
}
