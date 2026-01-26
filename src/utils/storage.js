// LocalStorage utility with Firebase-ready structure

const STORAGE_KEYS = {
  SALES: 'maatsim_sales',
  INVENTORY: 'maatsim_inventory',
  SETTINGS: 'maatsim_settings'
}

// Sales operations
export const getSales = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SALES)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('Error reading sales:', error)
    return []
  }
}

export const saveSale = (sale) => {
  try {
    const sales = getSales()
    const newSale = {
      id: Date.now().toString(),
      ...sale,
      createdAt: new Date().toISOString()
    }
    sales.push(newSale)
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales))
    return newSale
  } catch (error) {
    console.error('Error saving sale:', error)
    throw error
  }
}

export const deleteSale = (id) => {
  try {
    const sales = getSales()
    const filtered = sales.filter(s => s.id !== id)
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(filtered))
    return filtered
  } catch (error) {
    console.error('Error deleting sale:', error)
    throw error
  }
}

// Inventory operations
export const getInventory = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.INVENTORY)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('Error reading inventory:', error)
    return []
  }
}

export const saveInventoryItem = (item) => {
  try {
    const inventory = getInventory()
    const existingIndex = inventory.findIndex(i => i.id === item.id)
    
    if (existingIndex >= 0) {
      inventory[existingIndex] = { ...inventory[existingIndex], ...item }
    } else {
      const newItem = {
        id: item.id || Date.now().toString(),
        ...item,
        createdAt: new Date().toISOString()
      }
      inventory.push(newItem)
    }
    
    localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(inventory))
    return inventory
  } catch (error) {
    console.error('Error saving inventory:', error)
    throw error
  }
}

export const updateInventoryQuantity = (id, quantity) => {
  try {
    const inventory = getInventory()
    const item = inventory.find(i => i.id === id)
    if (item) {
      item.quantity = Math.max(0, quantity)
      localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(inventory))
    }
    return inventory
  } catch (error) {
    console.error('Error updating inventory:', error)
    throw error
  }
}

export const deleteInventoryItem = (id) => {
  try {
    const inventory = getInventory()
    const filtered = inventory.filter(i => i.id !== id)
    localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(filtered))
    return filtered
  } catch (error) {
    console.error('Error deleting inventory item:', error)
    throw error
  }
}

// Firebase-ready functions (placeholder for future integration)
export const initializeFirebase = async () => {
  // TODO: Initialize Firebase when ready
  console.log('Firebase initialization placeholder')
}

export const syncToFirebase = async (data, collection) => {
  // TODO: Sync data to Firebase
  console.log('Firebase sync placeholder', { data, collection })
}

// Export all data
export const exportAllData = () => {
  return {
    sales: getSales(),
    inventory: getInventory(),
    exportedAt: new Date().toISOString()
  }
}
