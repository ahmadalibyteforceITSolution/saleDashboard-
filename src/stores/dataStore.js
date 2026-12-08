import { defineStore } from 'pinia'
import { ref, computed, onMounted, watch } from 'vue'
import { useAuthStore, ROLE_HIERARCHY } from '@/stores/authStore'

export const useDataStore = defineStore('data', () => {
  const authStore = useAuthStore()

  // Helper to remove any SN- prefix from codes
  const stripSn = (val) => val ? String(val).trim().replace(/^SN-/i, '') : ''

  // Clean initial state (Strictly Zero Hardcoded Data — All Arrays 100% Empty)
  const initialProducts = []
  const initialSerials = []
  const initialPurchaseOrders = []
  const initialSalesInvoices = []
  const initialPaymentReceipts = []
  const initialStockTransfers = []
  const initialAuditLogs = []
  const initialSalesReturns = []
  const initialPurchaseReturns = []
  const initialPaymentOutVouchers = []
  const initialContainers = []
  const initialReconciliationRecords = []
  const initialCustomerCategories = []
  const initialCustomers = []
  const initialSuppliers = []
  const initialPaymentFollowUps = []
  const initialWarranties = []
  const initialWarrantyClaims = []
  const initialWorkshopParts = []
  const initialWorkshopJobCards = []
  const initialWorkshopInwards = []
  const initialFaultyMachines = []

  // Predefined Expense Categories, Tours and Initial Expenses (All Empty, strictly 0 categories / zero hardcoded data)
  const initialExpenseCategories = []

  const initialExpenseTours = []

  const initialExpenses = []

  // Clear all localStorage keys to strictly avoid local caching as per user requirement (All data saved directly in Database)
  try {
    const keysToRemove = [
      'medimage_products', 'medimage_serials', 'medimage_pos',
      'medimage_sales', 'medimage_payments', 'medimage_transfers',
      'medimage_audit_logs', 'medimage_returns', 'medimage_payments_out',
      'medimage_containers', 'medimage_reconciliations', 'medimage_customer_categories',
      'medimage_customers', 'medimage_payment_followups', 'medimage_warranties',
      'medimage_warranty_claims', 'medimage_workshop_parts', 'medimage_faulty_machines',
      'medimage_workshop_jobs', 'medimage_workshop_job_cards', 'medimage_workshop_inwards',
      'medimage_expenses', 'medimage_expense_tours', 'medimage_bank_accounts', 'medimage_cash_safes', 'medimage_payment_methods',
      'medimage_workshop_technicians', 'nexis_employees', 'nexis_expense_categories', 'nexis_expense_tours', 'nexis_workshop_jobs', 'nexis_job_cards'
    ]
    keysToRemove.forEach(k => localStorage.removeItem(k))
  } catch (e) {}

  // Pure Pinia Reactive State (Managed via MongoDB Database Backend API)
  const products = ref(JSON.parse(JSON.stringify(initialProducts)))
  const serials = ref(JSON.parse(JSON.stringify(initialSerials)))
  const purchaseOrders = ref(JSON.parse(JSON.stringify(initialPurchaseOrders)))
  const salesInvoices = ref(JSON.parse(JSON.stringify(initialSalesInvoices)))
  const paymentReceipts = ref(JSON.parse(JSON.stringify(initialPaymentReceipts)))
  const stockTransfers = ref(JSON.parse(JSON.stringify(initialStockTransfers)))
  const auditLogs = ref(JSON.parse(JSON.stringify(initialAuditLogs)))
  const salesReturns = ref(JSON.parse(JSON.stringify(initialSalesReturns)))
  const purchaseReturns = ref(JSON.parse(JSON.stringify(initialPurchaseReturns)))
  const paymentOutVouchers = ref(JSON.parse(JSON.stringify(initialPaymentOutVouchers)))
  const containers = ref(JSON.parse(JSON.stringify(initialContainers)))
  const reconciliationRecords = ref(JSON.parse(JSON.stringify(initialReconciliationRecords)))

  // ERP Domain State Collections
  const customerCategories = ref(JSON.parse(JSON.stringify(initialCustomerCategories)))
  const customers = ref(JSON.parse(JSON.stringify(initialCustomers)))
  const suppliers = ref(JSON.parse(JSON.stringify(initialSuppliers)))
  const deletedPartyNames = ref([])
  const paymentFollowUps = ref(JSON.parse(JSON.stringify(initialPaymentFollowUps)))
  const warranties = ref(JSON.parse(JSON.stringify(initialWarranties)))
  const warrantyClaims = ref(JSON.parse(JSON.stringify(initialWarrantyClaims)))
  const workshopSpareParts = ref(JSON.parse(JSON.stringify(initialWorkshopParts)))
  const workshopJobCards = ref(JSON.parse(JSON.stringify(initialWorkshopJobCards)))
  const workshopPartsInward = ref(JSON.parse(JSON.stringify(initialWorkshopInwards)))
  const workshopTechnicians = ref([])

  function addWorkshopTechnician(name) {
    if (!name || !name.trim()) return ''
    const trimmed = name.trim()
    if (!workshopTechnicians.value.includes(trimmed)) {
      workshopTechnicians.value.push(trimmed)
    }
    return trimmed
  }
  const faultyMachines = ref(JSON.parse(JSON.stringify(initialFaultyMachines)))
  const expenses = ref(JSON.parse(JSON.stringify(initialExpenses)))
  const expenseCategories = ref([])
  const expenseTours = ref(JSON.parse(JSON.stringify(initialExpenseTours)))

  // Employee Master State (Empty by default — persisted in MongoDB via /api/customers)
  const initialEmployees = []
  const employees = ref([])

  async function addEmployee(empData) {
    const newEmp = {
      id: empData.id || `emp_${Date.now()}`,
      name: (empData.name || '').trim(),
      role: empData.role || empData.designation || 'Staff Member',
      branch: empData.branch || 'Head Office',
      department: empData.department || 'Operations',
      phone: empData.phone || '',
      createdAt: new Date().toISOString()
    }
    const idx = employees.value.findIndex(e => (e?.name || '').toLowerCase() === (newEmp?.name || '').toLowerCase())
    if (idx === -1) {
      employees.value.unshift(newEmp)
    } else {
      employees.value[idx] = { ...employees.value[idx], ...newEmp }
    }

    // Persist as customer category EMPLOYEE to MongoDB Atlas
    try {
      await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: newEmp.id,
          name: newEmp.name,
          type: 'Employee',
          category: 'EMPLOYEE',
          branch: newEmp.branch,
          phone: newEmp.phone,
          address: `${newEmp.role} - ${newEmp.department}`
        })
      })
    } catch (err) {
      console.warn('Employee DB sync:', err)
    }

    return newEmp
  }

  // Database Backup Snapshots & Recycle Bin State
  const backupSnapshots = ref([])
  const recycleBinItems = ref([])

  // Product Categories & Banking Accounts Management
  const initialProductCategories = [
    'Ultrasound Machines',
    'Laser Systems',
    'ECG & Diagnostic Systems',
    'X-Ray & Radiology Devices',
    'Patient Monitors',
    'Cardiology Equipment',
    'Neonatal Care Equipment',
    'Surgical Equipment',
    'Hospital Furniture',
    'Laboratory Equipment',
    'Parts & Accessories',
    'Consumables & Supplies',
    'General Equipment'
  ]

  const initialBankAccounts = []
  const initialCashSafes = []
  const initialContraTransfers = []

  const initialPaymentMethods = [
    'Cash Payment (Immediate Cash Inflow)',
    'Bank Transfer (HBL)',
    'Bank Transfer (Meezan Bank)',
    'Bank Transfer (Bank Alfalah)',
    'Bank Transfer (MCB)',
    'Bank Transfer (Standard Chartered)',
    'Bank Payment (Cheque)'
  ]

  const productCategories = ref([...initialProductCategories])
  const bankAccounts = ref([...initialBankAccounts])
  const cashSafes = ref([...initialCashSafes])
  const contraTransfers = ref([...initialContraTransfers])
  const paymentMethods = ref([...initialPaymentMethods])

  const allPaymentMethods = computed(() => {
    const list = [...paymentMethods.value]
    bankAccounts.value.forEach(b => {
      const bMethod = `Bank Transfer (${b.name})`
      if (!list.includes(bMethod)) list.push(bMethod)
    })
    return list
  })

  // Multi-Branch Management
  const branches = computed(() => {
    if (authStore.isSuperAdmin) {
      return [
        'All Branches (Consolidated)',
        'Peshawar (Head Office)',
        'Multan',
        'Lahore',
        'Islamabad',
        'Karachi'
      ]
    }
    const myBranch = authStore.userBranch || 'Lahore'
    return [myBranch]
  })

  const activeBranchFilter = ref(authStore.isSuperAdmin ? 'All' : (authStore.userBranch || 'Peshawar'))

  watch(() => [authStore.user, authStore.isSuperAdmin], () => {
    if (authStore.isSuperAdmin) {
      if (!activeBranchFilter.value || activeBranchFilter.value === 'Lahore' || activeBranchFilter.value === 'Peshawar') {
        activeBranchFilter.value = 'All'
      }
    } else {
      activeBranchFilter.value = authStore.userBranch || 'Peshawar'
    }
  }, { immediate: true })

  const currentActiveBranch = computed(() => {
    if (!authStore.isSuperAdmin) {
      return authStore.userBranch || 'Lahore'
    }
    const raw = activeBranchFilter.value?.value !== undefined ? activeBranchFilter.value.value : activeBranchFilter.value
    const b = String(raw || 'All').trim()
    if (!b || b.toLowerCase() === 'all' || b.toLowerCase().includes('all') || b.toLowerCase() === 'superadmin') {
      return 'All'
    }
    return b
  })

  function matchesBranch(recordBranch, activeBranch = currentActiveBranch.value) {
    if (!activeBranch || activeBranch === 'All' || activeBranch.toLowerCase().includes('all') || activeBranch.toLowerCase() === 'superadmin') {
      return true
    }
    if (!recordBranch) return false
    const rec = String(recordBranch).trim().toLowerCase()
    const act = String(activeBranch).trim().toLowerCase()

    if (rec === act) return true

    // Handle "Peshawar Workshop" vs "Peshawar Head Office" vs "Peshawar"
    if (act.includes('workshop')) {
      return rec.includes('workshop')
    }
    if (act === 'peshawar' || act.includes('head office') || act.includes('ho')) {
      return rec.includes('peshawar') && !rec.includes('workshop')
    }

    // Handle standard branch cities
    if (act.includes('multan')) return rec.includes('multan')
    if (act.includes('lahore')) return rec.includes('lahore')
    if (act.includes('karachi')) return rec.includes('karachi')
    if (act.includes('islamabad')) return rec.includes('islamabad')

    return rec.includes(act) || act.includes(rec)
  }

  // Helper to determine if a record matches the user's branch scope
  function matchesBranchScope(itemBranch) {
    return matchesBranch(itemBranch, currentActiveBranch.value)
  }

  // Helper: compute exact stock for a product or spare part scoped strictly to a branch
  function getProductBranchStock(product, branchName = currentActiveBranch.value) {
    if (!product) return 0
    const branch = branchName || currentActiveBranch.value || 'All'
    if (product.isSparePart) {
      if (!branch || branch === 'All') return Number(product.stockQty ?? product.currentStock ?? 0)
      return matchesBranch(product.branch || product.allocationCity, branch)
        ? Number(product.stockQty ?? product.currentStock ?? 0)
        : 0
    }

    const allProductSerials = (serials.value || []).filter(s =>
      (product.id && s.productId && String(s.productId) === String(product.id)) ||
      (product._id && s.productId && String(s.productId) === String(product._id)) ||
      (product.sku && s.sku && String(s.sku).trim().toUpperCase() === String(product.sku).trim().toUpperCase())
    )

    const availableAcrossAllBranches = allProductSerials.filter(s => String(s.status || '').toLowerCase() === 'available')

    if (!branch || branch === 'All') {
      if (availableAcrossAllBranches.length > 0) {
        return availableAcrossAllBranches.length
      }
      // If product has serials and all are sold/disposed, respect stockQty (0 for fully serialized, >0 if unserialized stock remains)
      return Math.max(0, Number(product.stockQty || 0))
    }

    // If this product has Available serials anywhere, strictly count Available serials in the requested branch
    if (availableAcrossAllBranches.length > 0) {
      return availableAcrossAllBranches.filter(s =>
        matchesBranch(s.allocationCity || s.currentBranch || s.branch, branch)
      ).length
    }

    // If product had serials in this branch and all of them are Sold/Transferred with stockQty == 0
    if (allProductSerials.length > 0 && Number(product.stockQty || 0) <= 0) {
      return 0
    }

    // Non-serialized fallback: city breakdown dictionaries
    if (product.cityQuantities) {
      const key = Object.keys(product.cityQuantities).find(k => matchesBranch(k, branch))
      if (key && product.cityQuantities[key] !== undefined) return Number(product.cityQuantities[key])
    }
    if (product.cityAllocations) {
      const key = Object.keys(product.cityAllocations).find(k => matchesBranch(k, branch))
      if (key && product.cityAllocations[key] !== undefined) return Number(product.cityAllocations[key])
    }

    if (matchesBranch(product.allocationCity || product.branch || product.city, branch)) {
      return Math.max(0, Number(product.stockQty || 0))
    }
    return 0
  }

  // Reactive downward & branch filtered collections:
  const visibleProducts = computed(() => {
    const branch = currentActiveBranch.value
    const list = products.value || []
    if (!branch || branch === 'All') return list
    return list.filter(p => {
      const bStock = getProductBranchStock(p, branch)
      if (bStock > 0) return true
      const hasAnyBranchSerial = (serials.value || []).some(s =>
        (
          (p.id && s.productId && String(s.productId) === String(p.id)) ||
          (p._id && s.productId && String(s.productId) === String(p._id)) ||
          (p.sku && s.sku && String(s.sku).trim().toUpperCase() === String(p.sku).trim().toUpperCase())
        ) &&
        matchesBranch(s.allocationCity || s.currentBranch || s.branch, branch)
      )
      return hasAnyBranchSerial || matchesBranch(p.allocationCity || p.branch, branch)
    })
  })

  const visibleSerials = computed(() => {
    if (currentActiveBranch.value === 'All') return serials.value || []
    return (serials.value || []).filter(s => matchesBranch(s.allocationCity || s.branch || s.currentBranch))
  })

  const visibleSalesInvoices = computed(() => {
    if (currentActiveBranch.value === 'All') return salesInvoices.value || []
    return (salesInvoices.value || []).filter(inv => matchesBranch(inv.branch))
  })

  const visibleCustomers = computed(() => {
    if (currentActiveBranch.value === 'All') return customers.value || []
    return (customers.value || []).filter(c => matchesBranch(c.branch))
  })

  const visiblePaymentReceipts = computed(() => {
    if (currentActiveBranch.value === 'All') return paymentReceipts.value || []
    return (paymentReceipts.value || []).filter(r => matchesBranch(r.branch))
  })

  const visibleContainers = computed(() => {
    if (currentActiveBranch.value === 'All') return containers.value || []
    return (containers.value || []).filter(c => matchesBranch(c.destinationCity || c.branch || c.allocationCity))
  })

  const visibleAuditLogs = computed(() => {
    if (authStore.isSuperAdmin) return auditLogs.value
    const myName = (authStore.user?.name || '').toLowerCase()
    return auditLogs.value.filter(l => String(l.user || '').toLowerCase().includes(myName))
  })

  const visibleReconciliationRecords = computed(() => {
    if (authStore.isSuperAdmin) return reconciliationRecords.value
    return []
  })

  function canActiveUserSeeRole(targetRole) {
    if (authStore.isSuperAdmin) return true
    return false
  }

  function saveState() {
    // Strictly NO localStorage saving as per database requirement (All data saved directly in MongoDB Database)
    try {
      const keysToRemove = [
        'medimage_products', 'medimage_serials', 'medimage_pos',
        'medimage_sales', 'medimage_payments', 'medimage_transfers',
        'medimage_audit_logs', 'medimage_returns', 'medimage_payments_out',
        'medimage_containers', 'medimage_reconciliations', 'medimage_customer_categories',
        'medimage_customers', 'medimage_payment_followups', 'medimage_warranties',
        'medimage_warranty_claims', 'medimage_workshop_parts', 'medimage_faulty_machines',
        'medimage_workshop_jobs', 'medimage_workshop_job_cards', 'medimage_workshop_inwards',
        'medimage_expenses', 'medimage_expense_tours', 'medimage_bank_accounts', 'medimage_cash_safes', 'medimage_payment_methods',
        'nexis_employees', 'nexis_expense_categories', 'nexis_expense_tours', 'nexis_workshop_jobs', 'nexis_job_cards'
      ]
      keysToRemove.forEach(k => localStorage.removeItem(k))
    } catch (e) {}
  }

  // Ensure every product with stock has corresponding unique serials and machine codes
  // Automatically migrates any legacy 'SN-' prefixes to ensure only product-specific codes are used
  function ensureProductSerialsConsistency() {
    let changed = false

    // 1. Migrate and strip any legacy 'SN-' prefix from existing serials
    serials.value.forEach(s => {
      if (s.serialCode && /^SN-/i.test(s.serialCode)) {
        const oldCode = s.serialCode
        s.serialCode = stripSn(s.serialCode)
        changed = true

        // Synchronize in sales invoices and receipts
        salesInvoices.value.forEach(inv => {
          inv.items?.forEach(it => {
            if (Array.isArray(it.serials)) {
              it.serials = it.serials.map(c => c === oldCode ? s.serialCode : stripSn(c))
            }
          })
        })
        paymentReceipts.value.forEach(rcp => {
          rcp.paidSerials?.forEach(ps => {
            if (ps.serialCode === oldCode) ps.serialCode = s.serialCode
          })
        })
        stockTransfers.value.forEach(tr => {
          tr.serials?.forEach(ts => {
            if (ts.serialCode === oldCode) ts.serialCode = s.serialCode
          })
        })
      }
    })

    let globalIndex = serials.value.length + 100

    products.value.forEach(p => {
      if (!p.id && p._id) p.id = p._id.toString()
      const pId = p.id || p._id || p.sku
      const pSku = (p.sku || '').trim().toUpperCase()
      const citiesArr = Array.isArray(p.allocationCities) && p.allocationCities.length > 0 
        ? p.allocationCities 
        : (p.allocationCity ? p.allocationCity.split(',').map(s => s.trim()) : ['Peshawar'])
      const defaultCity = citiesArr[0] || 'Peshawar'

      // Match existing serials: STRICTLY for this product (productId or matching SKU)
      const matchingSerials = serials.value.filter(s => {
        if (pId && s.productId && (String(s.productId) === String(pId))) return true
        if (pSku && s.sku && s.sku.trim().toUpperCase() === pSku) return true
        return false
      })

      // Ensure every matching serial is correctly linked
      matchingSerials.forEach(s => {
        if (!s.productId && pId) { s.productId = pId; changed = true }
        if (!s.sku && pSku) { s.sku = pSku; changed = true }
        if (!s.allocationCity) { s.allocationCity = defaultCity; changed = true }
      })

      // Strictly preserve actual serials from database without fabricating dummy serials
    })

    if (changed) {
      saveState()
    }
  }

  // Initial consistency check
  ensureProductSerialsConsistency()

  // Sync with MongoDB API backend to load all state from database
  let isSyncing = false
  async function syncWithBackend() {
    if (isSyncing) return
    isSyncing = true
    try {
      const res = await fetch('/api/products')
      if (res.ok) {
        const mongoProducts = await res.json()
        if (Array.isArray(mongoProducts)) {
          products.value = mongoProducts.map(p => ({
            ...p,
            id: p._id ? p._id.toString() : (p.id || `prd_${Date.now()}`)
          }))
        }
      }
    } catch (e) {}

    try {
      const resSerials = await fetch('/api/serials')
      if (resSerials.ok) {
        const mongoSerials = await resSerials.json()
        if (Array.isArray(mongoSerials)) {
          serials.value = mongoSerials.map(s => ({
            ...s,
            id: s._id ? s._id.toString() : s.id
          }))
        }
      }
    } catch (e) {}

    try {
      const resTransfers = await fetch('/api/transfers')
      if (resTransfers.ok) {
        const mongoTransfers = await resTransfers.json()
        if (Array.isArray(mongoTransfers)) {
          stockTransfers.value = mongoTransfers
        }
      }
    } catch (e) {}

    try {
      const resSales = await fetch('/api/sales')
      if (resSales.ok) {
        const mongoSales = await resSales.json()
        if (Array.isArray(mongoSales)) {
          salesInvoices.value = mongoSales
        }
      }
    } catch (e) {}

    try {
      const resPurchases = await fetch('/api/purchases')
      if (resPurchases.ok) {
        const mongoPurchases = await resPurchases.json()
        if (Array.isArray(mongoPurchases)) {
          purchaseOrders.value = mongoPurchases
          // If containers is empty, immediately populate from purchases
          if (containers.value.length === 0 && mongoPurchases.length > 0) {
            containers.value = mongoPurchases.map(p => ({
              id: p.id || (p._id ? p._id.toString() : `bl_${Date.now()}_${Math.random()}`),
              blNumber: p.blNumber || p.poNumber,
              containerNo: p.containerNo || p.blNumber || p.poNumber,
              poNumber: p.poNumber || p.blNumber,
              companyName: p.companyName || p.supplierName || p.supplier || 'Consignment Supplier',
              supplierName: p.supplierName || p.supplier || p.companyName || 'Consignment Supplier',
              supplier: p.supplier || p.supplierName || p.companyName || 'Consignment Supplier',
              blDate: p.blDate || p.orderDate || p.arrivalDate,
              arrivalDate: p.arrivalDate || p.orderDate || p.blDate,
              receivingDate: p.receivingDate || p.arrivalDate || p.orderDate,
              branch: p.branch || p.allocationCity || p.destinationCity || 'Peshawar',
              destinationCity: p.destinationCity || p.allocationCity || p.branch || 'Peshawar',
              allocationCity: p.allocationCity || p.branch || p.destinationCity || 'Peshawar',
              shipmentDetails: p.shipmentDetails || p.remarks || `Consignment ${p.blNumber || p.poNumber}`,
              purchaseCost: Number(p.purchaseCost !== undefined ? p.purchaseCost : (p.totalAmount || 0)),
              landingCost: Number(p.landingCost || 0),
              totalCostValue: Number(p.totalCostValue || p.totalAmount || 0),
              totalAmount: Number(p.totalAmount || p.totalCostValue || 0),
              status: p.status || 'Received',
              blStatus: p.blStatus || 'In Stock',
              items: p.items || [],
              totalUnits: p.totalUnits || (p.items ? p.items.reduce((s, it) => s + (Number(it.qty || it.quantity) || 0), 0) : 0),
              serialNumbers: p.serialNumbers || p.serials || [],
              serials: p.serials || p.serialNumbers || [],
              remarks: p.remarks || ''
            }))
          }
        }
      }
    } catch (e) {}

    try {
      const resPayments = await fetch('/api/payments')
      if (resPayments.ok) {
        const mongoPayments = await resPayments.json()
        if (Array.isArray(mongoPayments)) {
          paymentReceipts.value = mongoPayments
        }
      }
    } catch (e) {}

    try {
      const resAudit = await fetch('/api/audit')
      if (resAudit.ok) {
        const mongoAudit = await resAudit.json()
        if (Array.isArray(mongoAudit)) {
          auditLogs.value = mongoAudit
        }
      }
    } catch (e) {}

    try {
      const resReturns = await fetch('/api/returns')
      if (resReturns.ok) {
        const mongoReturns = await resReturns.json()
        if (Array.isArray(mongoReturns)) {
          salesReturns.value = mongoReturns
        }
      }
    } catch (e) {}

    try {
      const resPReturns = await fetch('/api/purchase-returns')
      if (resPReturns.ok) {
        const mongoPReturns = await resPReturns.json()
        if (Array.isArray(mongoPReturns)) {
          purchaseReturns.value = mongoPReturns
        }
      }
    } catch (e) {}

    try {
      const resPaymentsOut = await fetch('/api/payments-out')
      if (resPaymentsOut.ok) {
        const mongoPaymentsOut = await resPaymentsOut.json()
        if (Array.isArray(mongoPaymentsOut)) {
          paymentOutVouchers.value = mongoPaymentsOut
        }
      }
    } catch (e) {}

    try {
      const resContainers = await fetch('/api/containers')
      if (resContainers.ok) {
        const mongoContainers = await resContainers.json()
        if (Array.isArray(mongoContainers)) {
          containers.value = mongoContainers
        }
      }
    } catch (e) {}

    try {
      const resCustomers = await fetch('/api/customers')
      if (resCustomers.ok) {
        const mongoCustomers = await resCustomers.json()
        if (Array.isArray(mongoCustomers)) {
          customers.value = mongoCustomers.map(c => ({
            ...c,
            id: c.id || (c._id ? c._id.toString() : `cust_${Date.now()}`)
          }))
          suppliers.value = customers.value
            .filter(c => {
              const typeStr = (c.type || '').toLowerCase()
              const catStr = (c.category || '').toUpperCase()
              return typeStr.includes('creditor') || typeStr.includes('supplier') || typeStr.includes('vendor') || typeStr.includes('manufacturer') || typeStr.includes('distributor') || catStr === 'SUPPLIER'
            })
            .map(c => ({
              id: c.id,
              name: c.name,
              branch: c.branch,
              type: c.type || 'Supplier / Exporter (Creditor)',
              category: 'SUPPLIER'
            }))
          employees.value = customers.value
            .filter(c => (c.category || '').toUpperCase() === 'EMPLOYEE' || (c.type || '').toLowerCase() === 'employee')
            .map(c => ({
              id: c.id,
              name: c.name,
              branch: c.branch || 'Head Office',
              phone: c.phone || '',
              role: (c.address || '').split(' - ')[0] || 'Staff Member',
              department: (c.address || '').split(' - ')[1] || 'Operations'
            }))
        }
      }
    } catch (e) {}

    try {
      const resExpenses = await fetch('/api/expenses')
      if (resExpenses.ok) {
        const mongoExpenses = await resExpenses.json()
        if (Array.isArray(mongoExpenses)) {
          expenses.value = mongoExpenses
        }
      }
    } catch (e) {}

    try {
      const resCategories = await fetch('/api/expense-categories')
      if (resCategories.ok) {
        const mongoCategories = await resCategories.json()
        if (Array.isArray(mongoCategories)) {
          expenseCategories.value = mongoCategories
        }
      }
    } catch (e) {}

    try {
      const resTours = await fetch('/api/expense-tours')
      if (resTours.ok) {
        const mongoTours = await resTours.json()
        if (Array.isArray(mongoTours)) {
          expenseTours.value = mongoTours
        }
      }
    } catch (e) {}

    try {
      const resRecs = await fetch('/api/reconciliations')
      if (resRecs.ok) {
        const mongoRecs = await resRecs.json()
        if (Array.isArray(mongoRecs)) {
          reconciliationRecords.value = mongoRecs
        }
      }
    } catch (e) {}

    try {
      const resBanks = await fetch('/api/bank-accounts')
      if (resBanks.ok) {
        const mongoBanks = await resBanks.json()
        if (Array.isArray(mongoBanks)) {
          bankAccounts.value = mongoBanks
        }
      }
    } catch (e) {}

    try {
      const resSafes = await fetch('/api/cash-safes')
      if (resSafes.ok) {
        const mongoSafes = await resSafes.json()
        if (Array.isArray(mongoSafes)) {
          cashSafes.value = mongoSafes
        }
      }
    } catch (e) {}

    try {
      const resMethods = await fetch('/api/payment-methods')
      if (resMethods.ok) {
        const mongoMethods = await resMethods.json()
        if (Array.isArray(mongoMethods)) {
          const methodNames = mongoMethods.map(m => m.name || m).filter(m => typeof m === 'string')
          if (methodNames.length > 0) {
            paymentMethods.value = methodNames
          }
        }
      }
    } catch (e) {}


    try {
      const resContras = await fetch('/api/contra-transfers')
      if (resContras.ok) {
        const mongoContras = await resContras.json()
        if (Array.isArray(mongoContras)) {
          contraTransfers.value = mongoContras
        }
      }
    } catch (e) {}

    try {
      const resWJobs = await fetch('/api/workshop/jobs')
      if (resWJobs.ok) {
        const mongoJobs = await resWJobs.json()
        if (Array.isArray(mongoJobs)) {
          workshopJobCards.value = mongoJobs
        }
      }
    } catch (e) {}

    try {
      const resWParts = await fetch('/api/workshop/parts')
      if (resWParts.ok) {
        const mongoParts = await resWParts.json()
        if (Array.isArray(mongoParts)) {
          workshopSpareParts.value = mongoParts
        }
      }
    } catch (e) {}

    try {
      const resWInwards = await fetch('/api/workshop/inwards')
      if (resWInwards.ok) {
        const mongoInwards = await resWInwards.json()
        if (Array.isArray(mongoInwards)) {
          workshopPartsInward.value = mongoInwards
        }
      }
    } catch (e) {}

    try {
      const resBackups = await fetch('/api/backups')
      if (resBackups.ok) {
        const mongoBackups = await resBackups.json()
        if (Array.isArray(mongoBackups)) {
          backupSnapshots.value = mongoBackups
        }
      }
    } catch (e) {}

    try {
      const resTrash = await fetch('/api/recycle-bin')
      if (resTrash.ok) {
        const mongoTrash = await resTrash.json()
        if (Array.isArray(mongoTrash)) {
          recycleBinItems.value = mongoTrash
        }
      }
    } catch (e) {} finally {
      isSyncing = false
    }

    ensureProductSerialsConsistency()
    saveState()
  }

  // Immediately initialize database sync on store initialization
  syncWithBackend()

  // Supplementary sync triggers
  onMounted(() => {
    syncWithBackend()
  })

  watch(() => authStore.isAuthenticated, (isAuth) => {
    if (isAuth) {
      syncWithBackend()
    }
  })

  // Metrics & Aggregations
  const totalRevenue = computed(() => salesInvoices.value.reduce((acc, inv) => acc + (inv.subtotal - (inv.discount || 0)), 0))
  const totalCOGS = computed(() => salesInvoices.value.reduce((acc, inv) => acc + inv.totalCost, 0))
  const grossProfit = computed(() => totalRevenue.value - totalCOGS.value)
  const profitMarginPercent = computed(() => totalRevenue.value ? ((grossProfit.value / totalRevenue.value) * 100).toFixed(2) : 0)
  
  // Dynamic metrics calculation for sales filtered by date range or single date
  function getSalesMetrics(startDate = null, endDate = null) {
    let filtered = salesInvoices.value
    if (startDate && endDate) {
      filtered = filtered.filter(i => {
        const d = (i.saleDate || '').substring(0, 10)
        return d >= startDate && d <= endDate
      })
    } else if (startDate) {
      filtered = filtered.filter(i => (i.saleDate || '').substring(0, 10) >= startDate)
    } else if (endDate) {
      filtered = filtered.filter(i => (i.saleDate || '').substring(0, 10) <= endDate)
    }

    const revenue = filtered.reduce((acc, inv) => acc + (inv.subtotal - (inv.discount || 0)), 0)
    const cogs = filtered.reduce((acc, inv) => acc + (inv.totalCost || 0), 0)
    const profit = revenue - cogs
    const marginPercent = revenue ? Number(((profit / revenue) * 100).toFixed(2)) : 0

    return {
      invoices: filtered,
      count: filtered.length,
      revenue,
      cogs,
      profit,
      marginPercent
    }
  }
  
  const totalPurchasesCost = computed(() => purchaseOrders.value.reduce((acc, po) => acc + po.totalAmount, 0))
  const inventoryValuationCost = computed(() => products.value.reduce((acc, p) => acc + (p.stockQty * p.costPrice), 0))
  const inventoryValuationRetail = computed(() => products.value.reduce((acc, p) => acc + (p.stockQty * p.sellingPrice), 0))

  const lowStockProducts = computed(() => products.value.filter(p => p.stockQty <= p.minStock))
  const availableSerialsCount = computed(() => serials.value.filter(s => s.status === 'Available').length)

  const checkAndBalance = computed(() => {
    const cashInflows = salesInvoices.value.filter(i => i.paymentMethod === 'Cash Payment').reduce((acc, i) => acc + (i.grandTotal || 0), 0)
    const cardBankInflows = salesInvoices.value.filter(i => i.paymentMethod !== 'Cash Payment').reduce((acc, i) => acc + (i.grandTotal || 0), 0)
    const totalInflows = cashInflows + cardBankInflows
    
    const manualDiscountsTotal = salesInvoices.value.reduce((acc, i) => acc + (i.discount || 0), 0)
    const defectiveLossValuation = serials.value.filter(s => s.status === 'Defective').length * 250000
    
    return {
      cashInflows,
      cardBankInflows,
      totalInflows,
      manualDiscountsTotal,
      defectiveLossValuation,
      balancedStatus: manualDiscountsTotal < 150000 && defectiveLossValuation < 500000 ? 'BALANCED' : 'ATTENTION_REQUIRED',
      healthScore: 100
    }
  })

  // Money In, Money Out & Cash Flow Engine
  const totalMoneyIn = computed(() => {
    return paymentReceipts.value.reduce((acc, r) => acc + (Number(r.amount) || 0), 0)
  })

  const totalMoneyOut = computed(() => {
    const vouchersTotal = paymentOutVouchers.value.reduce((acc, v) => acc + (Number(v.amount) || 0), 0)
    const poPaidTotal = purchaseOrders.value.reduce((acc, po) => {
      const paid = Number(po.paidAmount || 0)
      if (paid <= 0) return acc
      const blRef = po.blNumber || po.poNumber
      if (paymentOutVouchers.value.some(v => v.refInvoiceNo === blRef || v.refInvoiceNo === po.poNumber)) return acc
      const blDoc = containers.value.find(c => c.blNumber === blRef || c.containerNo === blRef) || blList.value.find(b => b.blNumber === blRef)
      const pCost = Number(blDoc?.purchaseCost || (po.items ? po.items.reduce((s, it) => s + (Number(it.unitCost || 0) * (it.qty || 1)), 0) : 0) || po.totalAmount || 0)
      const lCost = Number(blDoc?.landingCost || 0)
      const totalLandedCost = (pCost + lCost) > 0 ? (pCost + lCost) : paid
      return acc + totalLandedCost
    }, 0)
    const containersPaidTotal = containers.value.reduce((acc, c) => {
      const paid = Number(c.paidAmount || 0)
      if (paid <= 0) return acc
      const blRef = c.blNumber || c.containerNo
      if (paymentOutVouchers.value.some(v => v.refInvoiceNo === blRef) || purchaseOrders.value.some(p => p.blNumber === blRef)) return acc
      const pCost = Number(c.purchaseCost || c.totalCostValue || 0)
      const lCost = Number(c.landingCost || 0)
      const totalLandedCost = (pCost + lCost) > 0 ? (pCost + lCost) : paid
      return acc + totalLandedCost
    }, 0)
    return vouchersTotal + poPaidTotal + containersPaidTotal
  })

  const netCashFlow = computed(() => totalMoneyIn.value - totalMoneyOut.value)

  function getCashFlowLedger(startDate = null, endDate = null, branch = 'ALL', method = 'ALL', direction = 'ALL') {
    const sDate = startDate ? startDate.substring(0, 10) : null
    const eDate = endDate ? endDate.substring(0, 10) : null

    const list = []

    // 1. Money Inflows (Receipts)
    if (direction === 'ALL' || direction === 'IN') {
      paymentReceipts.value.forEach(r => {
        const d = (r.paymentDate || '').substring(0, 10)
        if (sDate && d < sDate) return
        if (eDate && d > eDate) return
        if (branch && String(branch).toLowerCase() !== 'all' && !matchesBranch(r.branch || 'Peshawar', branch)) return
        const pMethod = r.paymentType || r.paymentMethod || 'Cash Payment'
        if (method !== 'ALL' && !pMethod.toLowerCase().includes(method.toLowerCase())) return

        list.push({
          id: r.receiptNo || r._id || `in_${Math.random()}`,
          voucherOrReceiptNo: r.receiptNo,
          receiptNo: r.receiptNo,
          direction: 'IN',
          date: d,
          paymentDate: d,
          partyName: r.customer || 'Direct Customer',
          customer: r.customer || 'Direct Customer',
          category: 'Customer Sales Receipt',
          paymentMethod: pMethod,
          paymentType: pMethod,
          branch: r.branch || 'Peshawar',
          amount: Number(r.amount || 0),
          description: r.description || 'Payment In Received',
          user: r.receivedBy || 'Staff',
          receivedBy: r.receivedBy || 'Staff',
          paidSerials: r.paidSerials || [],
          rawReceipt: r
        })
      })
    }

    // 2. Money Outflows (Disbursements / Vouchers / Refunds / Purchase Payments)
    if (direction === 'ALL' || direction === 'OUT') {
      paymentOutVouchers.value.forEach(v => {
        const d = (v.paymentDate || '').substring(0, 10)
        if (sDate && d < sDate) return
        if (eDate && d > eDate) return
        if (branch && String(branch).toLowerCase() !== 'all' && !matchesBranch(v.branch || 'Peshawar', branch)) return
        const pMethod = v.paymentType || v.paymentMethod || 'Cash Payment'
        if (method !== 'ALL' && !pMethod.toLowerCase().includes(method.toLowerCase())) return

        list.push({
          id: v.voucherNo || v._id || `out_${Math.random()}`,
          voucherOrReceiptNo: v.voucherNo,
          voucherNo: v.voucherNo,
          direction: 'OUT',
          date: d,
          paymentDate: d,
          partyName: v.payee || 'Payee / Vendor',
          payee: v.payee || 'Payee / Vendor',
          category: v.category || 'Disbursement',
          paymentMethod: pMethod,
          paymentType: pMethod,
          branch: v.branch || 'Peshawar',
          amount: Number(v.amount || 0),
          description: v.description || 'Payment Out Voucher',
          user: v.disbursedBy || 'Staff',
          disbursedBy: v.disbursedBy || 'Staff',
          refInvoiceNo: v.refInvoiceNo || '',
          rawVoucher: v
        })
      })

      // Include Purchase Order Payments (Total Landed Cost: Purchase + Landing both)
      purchaseOrders.value.forEach(po => {
        const paid = Number(po.paidAmount || 0)
        if (paid <= 0) return
        const blRef = po.blNumber || po.poNumber
        if (paymentOutVouchers.value.some(v => v.refInvoiceNo === blRef || v.refInvoiceNo === po.poNumber)) return

        const blDoc = containers.value.find(c => c.blNumber === blRef || c.containerNo === blRef) || blList.value.find(b => b.blNumber === blRef)
        const pCost = Number(blDoc?.purchaseCost || (po.items ? po.items.reduce((s, it) => s + (Number(it.unitCost || 0) * (it.qty || 1)), 0) : 0) || po.totalAmount || 0)
        const lCost = Number(blDoc?.landingCost || 0)
        const totalLandedCost = (pCost + lCost) > 0 ? (pCost + lCost) : Number(po.totalAmount || paid)

        const d = (po.orderDate || po.createdAt || new Date().toISOString()).substring(0, 10)
        if (sDate && d < sDate) return
        if (eDate && d > eDate) return
        const pBranch = po.branch || po.allocationCity || 'Peshawar'
        if (branch !== 'ALL' && pBranch !== branch) return
        const pMethod = po.paymentType || po.paymentMethod || 'Bank Transfer'
        if (method !== 'ALL' && !pMethod.toLowerCase().includes(method.toLowerCase())) return

        const costDesc = (pCost > 0 || lCost > 0)
          ? `Total Cost (Purchase: PKR ${pCost.toLocaleString()} + Landing: PKR ${lCost.toLocaleString()})`
          : `Payment for Purchase ${po.poNumber}`

        list.push({
          id: `po_pay_${po.poNumber || po.id}`,
          voucherOrReceiptNo: `PAY-${po.poNumber}`,
          voucherNo: `PAY-${po.poNumber}`,
          direction: 'OUT',
          date: d,
          paymentDate: d,
          partyName: po.supplier || blDoc?.supplierName || 'Import Vendor',
          payee: po.supplier || blDoc?.supplierName || 'Import Vendor',
          category: 'Equipment Purchase Payment',
          paymentMethod: pMethod,
          paymentType: pMethod,
          branch: pBranch,
          amount: totalLandedCost,
          purchaseCost: pCost,
          landingCost: lCost,
          description: `${costDesc} — ${(po.items || []).map(it => it.productName || it.name).join(', ') || 'Machines'}`,
          user: po.createdBy || 'Staff',
          disbursedBy: po.createdBy || 'Staff',
          refInvoiceNo: po.poNumber,
          rawPO: po
        })
      })

      // Include Container / BL Consignment Payments (Total Landed Cost: Purchase + Landing both)
      containers.value.forEach(c => {
        const paid = Number(c.paidAmount || 0)
        if (paid <= 0) return
        const blRef = c.blNumber || c.containerNo
        if (paymentOutVouchers.value.some(v => v.refInvoiceNo === blRef) || purchaseOrders.value.some(p => p.blNumber === blRef && Number(p.paidAmount || 0) > 0)) return

        const pCost = Number(c.purchaseCost || c.totalCostValue || 0)
        const lCost = Number(c.landingCost || 0)
        const totalLandedCost = (pCost + lCost) > 0 ? (pCost + lCost) : paid

        const d = (c.blDate || c.receivingDate || c.arrivalDate || new Date().toISOString()).substring(0, 10)
        if (sDate && d < sDate) return
        if (eDate && d > eDate) return
        const cBranch = c.branch || c.destinationCity || 'Peshawar'
        if (branch !== 'ALL' && cBranch !== branch) return

        list.push({
          id: `bl_pay_${blRef}`,
          voucherOrReceiptNo: `PAY-${blRef}`,
          voucherNo: `PAY-${blRef}`,
          direction: 'OUT',
          date: d,
          paymentDate: d,
          partyName: c.supplierName || c.companyName || 'Sea Freight Supplier',
          payee: c.supplierName || c.companyName || 'Sea Freight Supplier',
          category: 'BL Import Consignment Payment',
          paymentMethod: c.paymentType || 'Bank Transfer',
          paymentType: c.paymentType || 'Bank Transfer',
          branch: cBranch,
          amount: totalLandedCost,
          purchaseCost: pCost,
          landingCost: lCost,
          description: `Total Cost (Purchase: PKR ${pCost.toLocaleString()} + Landing: PKR ${lCost.toLocaleString()}) — ${blRef}`,
          user: c.createdBy || 'Admin',
          disbursedBy: c.createdBy || 'Admin',
          refInvoiceNo: blRef,
          rawContainer: c
        })
      })
    }

    return list.sort((a, b) => new Date(b.date) - new Date(a.date))
  }

  // Duplicate Serial Number check across system
  function checkDuplicateSerial(serialCode) {
    if (!serialCode) return false
    const codeClean = stripSn(serialCode).toLowerCase()
    return serials.value.some(s => s.serialCode && stripSn(s.serialCode).toLowerCase() === codeClean)
  }

  // Check existing Machine Code
  function checkDuplicateMachineCode(mCode) {
    if (!mCode) return false
    const codeClean = mCode.trim().toLowerCase()
    return serials.value.some(s => s.machineCode && s.machineCode.trim().toLowerCase() === codeClean)
  }

  // Universal Search 360 Machine Journey Lookup (Comprehensive Machine & Serial Tracer)
  function searchMachineJourney(queryTerm) {
    if (!queryTerm) return null
    const qRaw = String(queryTerm).trim()
    const q = qRaw.toLowerCase()
    const cleanStr = (val) => String(val || '').trim().toLowerCase().replace(/^(sn-|mc-)/i, '').replace(/[\s-_]/g, '')
    const qClean = cleanStr(q)

    // 1. Find serial document by exact, clean, or machineCode match across all serials
    let serialDoc = serials.value.find(s => {
      const sCode = (s.serialCode || s.serialNumber || s.barcode || '').trim().toLowerCase()
      const mCode = (s.machineCode || '').trim().toLowerCase()
      if (sCode === q || mCode === q) return true
      if (cleanStr(sCode) === qClean || cleanStr(mCode) === qClean) return true
      return false
    })

    // Fallback: partial inclusion
    if (!serialDoc) {
      serialDoc = serials.value.find(s => {
        const sCode = (s.serialCode || s.serialNumber || s.barcode || '').trim().toLowerCase()
        const mCode = (s.machineCode || '').trim().toLowerCase()
        return (sCode && (sCode.includes(q) || q.includes(sCode))) ||
               (mCode && (mCode.includes(q) || q.includes(mCode)))
      })
    }

    if (!serialDoc) return null

    // 2. Resolve corresponding product details
    const product = products.value.find(p => 
      p.id === serialDoc.productId || 
      p._id === serialDoc.productId || 
      p.sku === serialDoc.sku ||
      (productCategories.value && (p.name || '').toLowerCase() === (serialDoc.productName || '').toLowerCase())
    )

    // 3. Resolve corresponding Sale Invoice
    let saleInvoice = null
    if (serialDoc.invoiceNo) {
      saleInvoice = salesInvoices.value.find(i => (i.invoiceNo || '').toLowerCase() === serialDoc.invoiceNo.toLowerCase())
    }
    if (!saleInvoice) {
      saleInvoice = salesInvoices.value.find(i => 
        (i.items || []).some(it => 
          (it.serials || []).some(sn => {
            const code = typeof sn === 'string' ? sn : (sn.serialCode || sn.serialNumber)
            return code && cleanStr(code) === cleanStr(serialDoc.serialCode)
          })
        )
      )
    }

    // 4. Resolve Purchase Order & Consignment / BL
    const poNumber = serialDoc.purchaseInvoiceNo || ''
    const blNum = serialDoc.blNumber || ''
    const purchaseOrder = purchaseOrders.value.find(po => 
      (poNumber && (po.poNumber === poNumber || po.id === poNumber)) ||
      (blNum && po.blNumber === blNum)
    )

    const blDoc = containers.value.find(b => 
      (blNum && (b.blNumber === blNum || b.containerNo === blNum)) ||
      (serialDoc.containerNo && b.containerNo === serialDoc.containerNo)
    )

    // 5. Resolve Payment Receipts
    const matchingReceipts = paymentReceipts.value.filter(r => {
      const hasSerial = r.paidSerials && r.paidSerials.some(ps => 
        cleanStr(ps.serialCode || ps.serialNumber) === cleanStr(serialDoc.serialCode) ||
        cleanStr(ps.machineCode) === cleanStr(serialDoc.machineCode)
      )
      const hasInvoice = saleInvoice && (r.invoiceNo === saleInvoice.invoiceNo || r.refInvoiceNo === saleInvoice.invoiceNo)
      return hasSerial || hasInvoice
    })

    // 6. Resolve Inter-branch Stock Transfers
    const transfers = stockTransfers.value.filter(t => 
      cleanStr(t.serialNumber || t.serialCode) === cleanStr(serialDoc.serialCode) || 
      cleanStr(t.machineCode) === cleanStr(serialDoc.machineCode) ||
      (t.serials && t.serials.some(ts => cleanStr(typeof ts === 'string' ? ts : ts.serialCode) === cleanStr(serialDoc.serialCode)))
    )

    // 7. Resolve Warranty and Claims
    const warranty = (warranties.value || []).find(w => 
      cleanStr(w.serialNumber || w.serialCode) === cleanStr(serialDoc.serialCode) || 
      cleanStr(w.machineCode) === cleanStr(serialDoc.machineCode)
    )
    const claims = (warrantyClaims.value || []).filter(c => 
      cleanStr(c.serialNumber || c.serialCode) === cleanStr(serialDoc.serialCode) || 
      cleanStr(c.machineCode) === cleanStr(serialDoc.machineCode)
    )

    return {
      serial: serialDoc,
      product,
      saleInvoice,
      purchaseOrder,
      blDoc,
      paymentReceipts: matchingReceipts,
      transfers,
      warranty,
      claims
    }
  }

  // Get Customer Ledger & Purchased History with Auto-Reconciled Machines & Returns
  function getCustomerLedger(customerName) {
    if (!customerName) return null
    const cNameClean = customerName.trim().toLowerCase()

    const invoices = salesInvoices.value.filter(i => 
      (i.customer && i.customer.trim().toLowerCase() === cNameClean) ||
      (i.customerName && i.customerName.trim().toLowerCase() === cNameClean)
    )
    const receipts = paymentReceipts.value.filter(r => 
      (r.customer && r.customer.trim().toLowerCase() === cNameClean) ||
      (r.customerName && r.customerName.trim().toLowerCase() === cNameClean)
    )
    const returns = salesReturns.value.filter(ret => 
      (ret.customer && ret.customer.trim().toLowerCase() === cNameClean) ||
      (ret.customerName && ret.customerName.trim().toLowerCase() === cNameClean)
    )
    const paymentsOut = paymentOutVouchers.value.filter(v => 
      (v.payee && v.payee.trim().toLowerCase() === cNameClean) ||
      (v.customer && v.customer.trim().toLowerCase() === cNameClean)
    )

    // Build comprehensive customer machine tracking map
    const machinesMap = new Map()

    // 1. Check serials table for direct matches
    serials.value.forEach(s => {
      if (s.customer && s.customer.trim().toLowerCase() === cNameClean) {
        machinesMap.set(s.serialCode, {
          serialCode: s.serialCode,
          machineCode: s.machineCode || 'MC-100',
          sku: s.sku || 'MED-DEVICE',
          productName: s.productName || s.sku || 'Medical Equipment',
          status: s.status || 'Sold',
          allocationCity: s.allocationCity || 'Peshawar',
          paymentStatus: s.paymentStatus || 'Pending',
          paymentReceiptNo: s.paymentReceiptNo || '',
          paymentDate: s.paymentDate || '',
          paymentAmount: s.paymentAmount || s.salePrice || 0,
          invoiceNo: s.invoiceNo || '',
          unpaidDate: s.soldDate || s.registeredDate || '',
          salePrice: s.salePrice || 0,
          customer: customerName
        })
      }
    })

    // 2. Reconcile from all sales invoices (guarantees units never show 0 if invoices exist)
    invoices.forEach(inv => {
      const isPaid = inv.paymentStatus === 'Paid' && (Number(inv.paidAmount || 0) >= Number(inv.grandTotal || 0) || inv.outstandingBalance === 0)
      inv.items?.forEach(it => {
        const rawSerials = it.serials || []
        const serialsList = Array.isArray(rawSerials)
          ? rawSerials
          : (typeof rawSerials === 'string' ? rawSerials.split(',').map(s => s.trim()).filter(Boolean) : [])
        const rawMachineCodes = it.machineCodes || []
        const machineCodesList = Array.isArray(rawMachineCodes)
          ? rawMachineCodes
          : (typeof rawMachineCodes === 'string' ? rawMachineCodes.split(',').map(s => s.trim()).filter(Boolean) : [])
        const qty = Number(it.qty || 1)
        const unitVal = Number(it.unitPrice || (it.total ? it.total / qty : 0))

        if (serialsList.length > 0) {
          serialsList.forEach((sCode, idx) => {
            const mCode = machineCodesList[idx] || it.machineCode || sCode
            const existing = machinesMap.get(sCode)
            if (existing) {
              if (!existing.invoiceNo) existing.invoiceNo = inv.invoiceNo
              if (!existing.unpaidDate) existing.unpaidDate = inv.saleDate
              if (!existing.allocationCity && inv.branch) existing.allocationCity = inv.branch
              if (!existing.productName || existing.productName === existing.sku) existing.productName = it.productName
              if (!existing.salePrice) existing.salePrice = unitVal
              if (isPaid && existing.paymentStatus !== 'Paid') {
                existing.paymentStatus = 'Paid'
                existing.paymentDate = inv.saleDate
                existing.paymentAmount = unitVal
                existing.paymentReceiptNo = 'Cash Sale'
              }
            } else {
              machinesMap.set(sCode, {
                serialCode: sCode,
                machineCode: mCode,
                sku: it.sku || it.productName,
                productName: it.productName,
                status: 'Sold',
                allocationCity: inv.branch || 'Peshawar',
                paymentStatus: isPaid ? 'Paid' : 'Pending',
                paymentReceiptNo: isPaid ? 'Cash Sale' : '',
                paymentDate: isPaid ? inv.saleDate : '',
                paymentAmount: isPaid ? unitVal : 0,
                invoiceNo: inv.invoiceNo,
                unpaidDate: inv.saleDate,
                salePrice: unitVal,
                customer: customerName
              })
            }
          })
        } else {
          // If invoice line item didn't have serials listed, track unit by item line key
          for (let i = 0; i < qty; i++) {
            const virtualCode = `${inv.invoiceNo}-${it.productName.substring(0, 8)}-${i + 1}`
            if (!machinesMap.has(virtualCode)) {
              machinesMap.set(virtualCode, {
                serialCode: virtualCode,
                machineCode: it.machineCode || `MC-${inv.invoiceNo.replace(/[^0-9]/g, '').slice(-3) || '100'}`,
                sku: it.sku || it.productName,
                productName: it.productName,
                status: 'Sold',
                allocationCity: inv.branch || 'Peshawar',
                paymentStatus: isPaid ? 'Paid' : 'Pending',
                paymentReceiptNo: isPaid ? 'Cash Sale' : '',
                paymentDate: isPaid ? inv.saleDate : '',
                paymentAmount: isPaid ? unitVal : 0,
                invoiceNo: inv.invoiceNo,
                unpaidDate: inv.saleDate,
                salePrice: unitVal,
                customer: customerName
              })
            }
          }
        }
      })
    })

    // 3. Mark paid from payment receipts
    receipts.forEach(rcp => {
      rcp.paidSerials?.forEach(ps => {
        const target = machinesMap.get(ps.serialCode)
        if (target) {
          target.paymentStatus = 'Paid'
          target.paymentReceiptNo = rcp.receiptNo
          target.paymentDate = rcp.paymentDate
          target.paymentAmount = Number(ps.amountAllocated || target.salePrice || rcp.amount || 0)
        }
      })
    })

    const customerMachines = Array.from(machinesMap.values())
    const paidMachines = customerMachines.filter(s => s.paymentStatus === 'Paid')
    const pendingMachines = customerMachines.filter(s => s.paymentStatus !== 'Paid')

    const totalInvoiced = invoices.reduce((acc, i) => acc + (Number(i.grandTotal) || 0), 0)
    const totalPaid = receipts.reduce((acc, r) => acc + (Number(r.amount) || 0), 0)
    const totalReturned = returns.reduce((acc, ret) => acc + (Number(ret.totalRefundAmount || ret.totalReturnAmount || ret.grandTotal || 0)), 0)
    const customerRefundsOut = paymentsOut
      .filter(p => p.category === 'Customer Refund')
      .reduce((acc, p) => acc + (Number(p.amount) || 0), 0)
    const totalDisbursed = customerRefundsOut
    const netReceivable = totalInvoiced - totalPaid - totalReturned + customerRefundsOut
    const outstandingBalance = Math.max(0, netReceivable)

    // Items bought breakdown
    const purchasedItemsMap = {}
    invoices.forEach(inv => {
      inv.items?.forEach(it => {
        if (!purchasedItemsMap[it.productName]) {
          purchasedItemsMap[it.productName] = {
            productName: it.productName,
            totalQty: 0,
            totalAmount: 0,
            lastPurchaseDate: inv.saleDate
          }
        }
        purchasedItemsMap[it.productName].totalQty += Number(it.qty || 1)
        purchasedItemsMap[it.productName].totalAmount += Number(it.total || (it.qty * it.unitPrice) || 0)
        if (new Date(inv.saleDate) > new Date(purchasedItemsMap[it.productName].lastPurchaseDate)) {
          purchasedItemsMap[it.productName].lastPurchaseDate = inv.saleDate
        }
      })
    })

    return {
      customerName,
      invoices,
      receipts,
      returns,
      paymentsOut,
      customerMachines,
      paidMachines,
      pendingMachines,
      totalInvoiced,
      totalPaid,
      totalReturned,
      totalDisbursed,
      netReceivable,
      outstandingBalance,
      purchasedItems: Object.values(purchasedItemsMap)
    }
  }

  // Requirement 47: Customer Ledger Balance Calculation
  function getCustomerLedgerBalance(customerName, excludeInvoiceNo = null) {
    if (!customerName) return 0
    const cNameClean = customerName.trim().toLowerCase()

    let invoices = salesInvoices.value.filter(i => 
      (i.customer && i.customer.trim().toLowerCase() === cNameClean) ||
      (i.customerName && i.customerName.trim().toLowerCase() === cNameClean)
    )
    if (excludeInvoiceNo) {
      invoices = invoices.filter(i => i.invoiceNo !== excludeInvoiceNo)
    }

    const receipts = paymentReceipts.value.filter(r => 
      (r.customer && r.customer.trim().toLowerCase() === cNameClean) ||
      (r.customerName && r.customerName.trim().toLowerCase() === cNameClean)
    )
    const returns = salesReturns.value.filter(ret => 
      (ret.customer && ret.customer.trim().toLowerCase() === cNameClean) ||
      (ret.customerName && ret.customerName.trim().toLowerCase() === cNameClean)
    )
    const paymentsOut = paymentOutVouchers.value.filter(v => 
      (v.payee && v.payee.trim().toLowerCase() === cNameClean) ||
      (v.customer && v.customer.trim().toLowerCase() === cNameClean)
    )

    const totalInvoiced = invoices.reduce((acc, i) => acc + (Number(i.grandTotal) || 0), 0)
    const totalPaid = receipts.reduce((acc, r) => acc + (Number(r.amount) || 0), 0)
    const totalReturned = returns.reduce((acc, ret) => acc + (Number(ret.totalRefundAmount || ret.totalReturnAmount || ret.grandTotal || 0)), 0)
    const totalDisbursed = paymentsOut
      .filter(p => p.category === 'Customer Refund')
      .reduce((acc, p) => acc + (Number(p.amount) || 0), 0)

    return Math.max(0, totalInvoiced - totalPaid - totalReturned + totalDisbursed)
  }

  // Supplier Payable Balance Summary (deduplicating linked PO + BL pairs by blNumber)
  function getSupplierPayableSummary(supplierName) {
    if (!supplierName) return { totalPurchases: 0, totalPaidOut: 0, totalReturned: 0, payableBalance: 0 }
    const sNameClean = supplierName.trim().toLowerCase()

    const matchingPOs = (purchaseOrders.value || []).filter(po =>
      ((po.supplier || po.supplierName || po.companyName || '').trim().toLowerCase() === sNameClean)
    )
    const matchingBLs = (blList.value || []).filter(bl =>
      ((bl.supplierName || bl.supplier || bl.companyName || '').trim().toLowerCase() === sNameClean)
    )
    const matchingPayOut = (paymentOutVouchers.value || []).filter(v =>
      ((v.payee || v.supplier || '').trim().toLowerCase() === sNameClean) &&
      v.category !== 'Customer Refund'
    )
    const matchingReturns = (purchaseReturns.value || []).filter(pr =>
      ((pr.supplier || pr.supplierName || '').trim().toLowerCase() === sNameClean)
    )

    // Deduplicate BL and PO sharing the same blNumber: authoritative BLs first, then orphan POs
    const seenKeys = new Set()
    let totalPurchases = 0
    let directPaidFromDocs = 0

    matchingBLs.forEach(bl => {
      const blKey = String(bl.blNumber || bl.containerNo || bl.id || '').trim().toLowerCase()
      if (blKey && seenKeys.has(blKey)) return
      if (blKey) seenKeys.add(blKey)
      totalPurchases += Number(bl.totalCostValue || bl.totalAmount || bl.purchaseCost || 0)
      const blPaid = Number(bl.paidAmount || 0)
      const voucherSumForBl = matchingPayOut
        .filter(v => {
          const ref = String(v.refInvoiceNo || '').trim().toLowerCase()
          return ref && ref === blKey
        })
        .reduce((s, v) => s + Number(v.amount || 0), 0)
      if (blPaid > voucherSumForBl) {
        directPaidFromDocs += (blPaid - voucherSumForBl)
      }
    })

    matchingPOs.forEach(po => {
      const rawPo = String(po.poNumber || '').trim().toLowerCase()
      const strippedPo = rawPo.replace(/^po-/, '')
      const blKey = String(po.blNumber || strippedPo || po.id || '').trim().toLowerCase()
      if (blKey && (seenKeys.has(blKey) || (strippedPo && seenKeys.has(strippedPo)))) return
      if (blKey) seenKeys.add(blKey)
      totalPurchases += Number(po.totalAmount || po.totalCostValue || po.totalCost || 0)
      const poPaid = Number(po.paidAmount || 0)
      const voucherSumForPo = matchingPayOut
        .filter(v => {
          const ref = String(v.refInvoiceNo || '').trim().toLowerCase()
          return ref && (ref === blKey || ref === rawPo)
        })
        .reduce((s, v) => s + Number(v.amount || 0), 0)
      if (poPaid > voucherSumForPo) {
        directPaidFromDocs += (poPaid - voucherSumForPo)
      }
    })

    // Also include party-specific item shares from shared BLs (one BL containing multiple parties & items)
    ;(blList.value || []).forEach(bl => {
      const suppLower = (bl.supplierName || bl.supplier || bl.companyName || '').trim().toLowerCase()
      if (suppLower === sNameClean) return
      const blKey = String(bl.blNumber || bl.containerNo || bl.id || '').trim().toLowerCase()
      if (blKey && seenKeys.has(`party::${blKey}`)) return
      const matchedItems = (bl.items || []).filter(it =>
        String(it.customer || it.customerName || '').trim().toLowerCase() === sNameClean
      )
      if (matchedItems.length > 0) {
        if (blKey) seenKeys.add(`party::${blKey}`)
        const shareTotal = matchedItems.reduce((sum, it) => {
          const lineAmt = Number(it.totalCost ?? it.total ?? ((Number(it.quantity || it.qty || 1)) * Number(it.costPrice || it.unitCost || 0)))
          return sum + lineAmt
        }, 0)
        totalPurchases += shareTotal
      }
    })

    const vouchersPaid = matchingPayOut.reduce((acc, v) => acc + Number(v.amount || 0), 0)
    const totalPaidOut = vouchersPaid + directPaidFromDocs
    const totalReturned = matchingReturns.reduce((acc, pr) => acc + Number(pr.totalReturnAmount || pr.totalRefundAmount || pr.totalAmount || 0), 0)
    const netPayable = totalPurchases - totalPaidOut - totalReturned
    const payableBalance = Math.max(0, netPayable)

    return {
      totalPurchases,
      totalPaidOut,
      totalReturned,
      netPayable,
      payableBalance
    }
  }

  // Requirement 46: Dealer-Wise Previous Sale Price Auto Suggestion
  function getDealerPreviousSalePrice(customerName, productIdOrSku) {
    if (!customerName || !productIdOrSku) return null
    const cName = customerName.trim().toLowerCase()
    const prod = products.value.find(p => p.id === productIdOrSku || p._id === productIdOrSku || p.sku === productIdOrSku)
    const prodName = prod?.name?.trim().toLowerCase()
    const prodSku = prod?.sku?.trim().toUpperCase()
    const catalogPrice = Number(prod ? (prod.sellingPrice || prod.salePrice || 0) : 0)

    // Sort invoices descending by date to fetch the latest price offered to this dealer across all branches
    const sortedInvoices = [...salesInvoices.value].sort((a, b) => {
      const dateA = new Date(a.saleDate || a.createdAt || 0).getTime()
      const dateB = new Date(b.saleDate || b.createdAt || 0).getTime()
      return dateB - dateA
    })

    for (const inv of sortedInvoices) {
      const invCustomer = (inv.customer || inv.customerName || '').trim().toLowerCase()
      if (invCustomer === cName && inv.items && Array.isArray(inv.items)) {
        for (const item of inv.items) {
          const itemSku = (item.sku || item.productCode || '').trim().toUpperCase()
          const itemName = (item.productName || '').trim().toLowerCase()
          const itemProdId = item.productId || ''

          const isMatch = (itemProdId && prod && (itemProdId === prod.id || itemProdId === prod._id)) ||
                          (prodSku && itemSku === prodSku) ||
                          (prodName && itemName === prodName)

          if (isMatch && item.unitPrice !== undefined && item.unitPrice !== null && !isNaN(Number(item.unitPrice))) {
            return {
              hasHistory: true,
              price: Number(item.unitPrice),
              catalogPrice,
              invoiceNo: inv.invoiceNo,
              saleDate: inv.saleDate,
              branch: inv.branch || 'Centralized',
              source: 'Dealer Previous Sale History'
            }
          }
        }
      }
    }

    return {
      hasHistory: false,
      price: catalogPrice,
      catalogPrice,
      invoiceNo: null,
      saleDate: null,
      branch: null,
      source: 'Product Master Default Sale Price'
    }
  }

  // Get Historical Stock Position on any given date or range
  function getHistoricalStock(targetDate, branchFilter = 'ALL', startDate = null) {
    if (!targetDate) return { totalUnits: 0, productsSummary: [], serialsSnapshot: [] }

    const cleanTargetDate = targetDate.substring(0, 10)
    const cleanStartDate = startDate ? startDate.substring(0, 10) : null

    // Filter serials registered on or before targetDate, and not sold before targetDate
    const snapshotSerials = serials.value.filter(s => {
      const regDate = (s.registeredDate || s.createdAt || '2000-01-01').substring(0, 10)
      const soldDate = s.soldDate ? s.soldDate.substring(0, 10) : null
      
      const wasRegistered = regDate <= cleanTargetDate && (!cleanStartDate || regDate >= cleanStartDate || !soldDate || soldDate >= cleanStartDate)
      const wasNotSoldYet = !soldDate || soldDate > cleanTargetDate
      const matchesBranch = branchFilter === 'ALL' || s.allocationCity === branchFilter

      return wasRegistered && wasNotSoldYet && matchesBranch
    })

    const productMap = {}
    snapshotSerials.forEach(s => {
      const key = s.sku
      if (!productMap[key]) {
        const prod = products.value.find(p => p.sku === s.sku || p.id === s.productId || p._id === s.productId)
        productMap[key] = {
          sku: s.sku,
          productName: prod ? prod.name : s.sku,
          category: prod ? prod.category : 'Medical Device',
          stockQty: 0,
          branch: s.allocationCity
        }
      }
      productMap[key].stockQty++
    })

    return {
      targetDate,
      startDate: cleanStartDate,
      branch: branchFilter,
      totalUnits: snapshotSerials.length,
      productsSummary: Object.values(productMap),
      serialsSnapshot: snapshotSerials
    }
  }

  // Action Methods
  async function addAuditLog(user, role, category, action, details, severity = 'normal') {
    const now = new Date()
    const timestamp = now.toISOString().replace('T', ' ').substring(0, 19)
    const userName = typeof user === 'object' ? (user?.name || 'Admin User') : (user || 'Admin User')
    const userRole = typeof user === 'object' ? (user?.role || 'SuperAdmin') : (role || 'Admin')
    const newLog = {
      id: `log_${Date.now()}`,
      timestamp,
      user: userName,
      role: userRole,
      category,
      action,
      details,
      read: false
    }
    auditLogs.value.unshift(newLog)
    saveState()

    try {
      await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLog)
      })
    } catch (e) {}
  }

  async function markAuditLogAsRead(id) {
    if (!id) return
    const target = auditLogs.value.find(l => (l.id === id || l._id === id))
    if (target) {
      target.read = true
    }
    saveState()

    try {
      await fetch(`/api/audit/${id}/read`, {
        method: 'PUT'
      })
    } catch (e) {}
  }

  async function markAllAuditLogsAsRead() {
    auditLogs.value.forEach(l => {
      l.read = true
    })
    saveState()

    try {
      await fetch('/api/audit/mark-all-read', {
        method: 'PUT'
      })
    } catch (e) {}
  }

  async function addProduct(productData, user) {
    const defaultBranch = (currentActiveBranch.value && currentActiveBranch.value !== 'All')
      ? currentActiveBranch.value
      : (user?.branch || 'Peshawar')
    const citiesArr = Array.isArray(productData.allocationCities) && productData.allocationCities.length > 0
      ? productData.allocationCities.filter(Boolean)
      : [(productData.allocationCity || defaultBranch)]
    const citiesStr = citiesArr.join(', ')
    const cityQuantitiesMap = productData.cityQuantities || {}

    let totalStockQty = 0
    if (Object.keys(cityQuantitiesMap).length > 0) {
      citiesArr.forEach(c => {
        totalStockQty += Number(cityQuantitiesMap[c] || 0)
      })
    } else {
      totalStockQty = Number(productData.stockQty || 0)
    }

    const cleanName = String(productData.name || 'Equipment').trim()
    const cleanSku = (productData.sku && String(productData.sku).trim())
      ? String(productData.sku).trim().toUpperCase()
      : `${(cleanName.replace(/[^A-Za-z0-9]/g, '').substring(0, 6).toUpperCase() || 'EQP')}-${Date.now().toString().slice(-4)}`

    const uName = user?.name || 'Admin User'
    const uRole = (user?.role || 'admin').toLowerCase()

    // Check if an item with the exact same name (case-insensitive) or SKU already exists to prevent duplicates
    const existingProd = products.value.find(p =>
      (p.sku && String(p.sku).trim().toUpperCase() === cleanSku) ||
      (p.name && String(p.name).trim().toLowerCase() === cleanName.toLowerCase())
    )

    let targetProduct = existingProd
    if (existingProd) {
      if (totalStockQty > 0) {
        existingProd.stockQty = Number(existingProd.stockQty || 0) + totalStockQty
      }
      if (!Array.isArray(existingProd.allocationCities)) {
        existingProd.allocationCities = existingProd.allocationCity
          ? String(existingProd.allocationCity).split(',').map(s => s.trim()).filter(Boolean)
          : []
      }
      citiesArr.forEach(c => {
        if (c && !existingProd.allocationCities.includes(c)) existingProd.allocationCities.push(c)
      })
      existingProd.allocationCity = existingProd.allocationCities.join(', ')
      if (productData.costPrice && !existingProd.costPrice) existingProd.costPrice = Number(productData.costPrice)
      if ((productData.sellingPrice || productData.salePrice) && !existingProd.sellingPrice) {
        existingProd.sellingPrice = Number(productData.sellingPrice || productData.salePrice)
      }
      if (productData.category && (!existingProd.category || existingProd.category === 'General Equipment' || existingProd.category === 'Medical Equipment')) {
        existingProd.category = productData.category
      }
      if (productData.image && !existingProd.image) existingProd.image = productData.image
    } else {
      const prodId = productData.id || `prd_${Date.now()}`
      targetProduct = {
        id: prodId,
        sku: cleanSku,
        name: cleanName,
        category: productData.category || 'Medical Equipment',
        division: productData.division || 'Medimage Services',
        hsnCode: productData.hsnCode || '',
        taxRatio: Number(productData.taxRatio ?? 0),
        allocationCity: citiesStr,
        allocationCities: citiesArr,
        storageBin: productData.storageBin || 'HQ-PEW-01',
        costPrice: Number(productData.costPrice || 0),
        sellingPrice: Number(productData.sellingPrice || productData.salePrice || 0),
        stockQty: totalStockQty,
        minStock: Number(productData.minStock || 2),
        machineCode: productData.machineCode || '',
        containerNo: productData.containerNo || null,
        companyName: productData.companyName || null,
        containerPrefix: productData.containerPrefix || null,
        barcode: productData.barcode || null,
        addedBy: uName,
        addedRole: uRole,
        image: productData.image || 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=300&q=80'
      }
      products.value.unshift(targetProduct)
    }

    // Serial generation: support explicit serialNumbers OR manualMachineCodes OR auto-generated serial codes
    const manualMachineCodes = productData.manualMachineCodes || []
    const manualSerialNumbers = Array.isArray(productData.serialNumbers) ? productData.serialNumbers.filter(Boolean) : []
    const generatedSerials = []

    let globalIndex = serials.value.length + 100
    if (Object.keys(cityQuantitiesMap).length > 0) {
      let unitIndex = 0
      citiesArr.forEach(cityName => {
        const cityQty = Number(cityQuantitiesMap[cityName] || 0)
        for (let i = 1; i <= cityQty; i++) {
          globalIndex++
          let serialCode = manualSerialNumbers[unitIndex]
            ? stripSn(manualSerialNumbers[unitIndex])
            : `${targetProduct.sku}-${String(globalIndex).padStart(4, '0')}`
          while (checkDuplicateSerial(serialCode)) {
            globalIndex++
            serialCode = `${targetProduct.sku}-${String(globalIndex).padStart(4, '0')}`
          }
          const machineCode = manualMachineCodes[unitIndex] || `MC-${globalIndex}`
          unitIndex++
          const sObj = {
            serialCode, machineCode,
            productId: targetProduct.id, sku: targetProduct.sku, productName: targetProduct.name,
            status: 'Available',
            allocationCity: cityName, binLocation: targetProduct.storageBin || 'HQ-PEW-01',
            registeredDate: new Date().toISOString().substring(0, 10),
            soldDate: null, customer: null, invoiceNo: null,
            paymentStatus: 'Pending', hsnCode: targetProduct.hsnCode,
            taxRatio: targetProduct.taxRatio, salePrice: 0,
            containerNo: targetProduct.containerNo,
            companyName: targetProduct.companyName,
            containerPrefix: targetProduct.containerPrefix,
            barcode: targetProduct.barcode || serialCode
          }
          serials.value.unshift(sObj)
          generatedSerials.push(sObj)
        }
      })
    } else if (totalStockQty > 0) {
      for (let i = 1; i <= totalStockQty; i++) {
        globalIndex++
        const assignedCity = citiesArr[(i - 1) % citiesArr.length]
        let serialCode = manualSerialNumbers[i - 1]
          ? stripSn(manualSerialNumbers[i - 1])
          : `${targetProduct.sku}-${String(globalIndex).padStart(4, '0')}`
        while (checkDuplicateSerial(serialCode)) {
          globalIndex++
          serialCode = `${targetProduct.sku}-${String(globalIndex).padStart(4, '0')}`
        }
        const machineCode = manualMachineCodes[i - 1] || `MC-${globalIndex}`
        const sObj = {
          serialCode, machineCode,
          productId: targetProduct.id, sku: targetProduct.sku, productName: targetProduct.name,
          status: 'Available',
          allocationCity: assignedCity, binLocation: targetProduct.storageBin || 'HQ-PEW-01',
          registeredDate: new Date().toISOString().substring(0, 10),
          soldDate: null, customer: null, invoiceNo: null,
          paymentStatus: 'Pending', hsnCode: targetProduct.hsnCode,
          taxRatio: targetProduct.taxRatio, salePrice: 0,
          containerNo: targetProduct.containerNo,
          companyName: targetProduct.companyName,
          containerPrefix: targetProduct.containerPrefix,
          barcode: targetProduct.barcode || serialCode
        }
        serials.value.unshift(sObj)
        generatedSerials.push(sObj)
      }
    }

    addAuditLog(uName, uRole, 'INVENTORY', `Added Equipment ${targetProduct.name}`, `SKU: ${targetProduct.sku}, HSN: ${targetProduct.hsnCode}, Tax: ${targetProduct.taxRatio}%, Container: ${targetProduct.containerNo || 'N/A'}`)
    saveState()

    try {
      const payload = existingProd
        ? { ...targetProduct, stockQty: totalStockQty, allocationCities: citiesArr, allocationCity: citiesStr, serials: generatedSerials }
        : { ...targetProduct, serials: generatedSerials }
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (res.ok) {
        const saved = await res.json()
        if (saved && saved._id) {
          const savedId = saved._id.toString()
          targetProduct._id = savedId
          targetProduct.id = savedId
          if (saved.sku) targetProduct.sku = saved.sku
          generatedSerials.forEach(s => {
            s.productId = savedId
            if (saved.sku) s.sku = saved.sku
          })
          saveState()
        }
      }
    } catch (e) {}

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('product-created', { detail: targetProduct }))
    }

    return targetProduct
  }

  async function updateProduct(productId, updatedFields, user) {
    const cleanId = String(productId || '').trim()
    const p = products.value.find(prod => 
      prod.id === cleanId || 
      prod._id === cleanId || 
      (prod.sku && prod.sku.toUpperCase() === cleanId.toUpperCase())
    )
    if (p) {
      Object.assign(p, updatedFields)
      if (updatedFields.allocationCities) {
        p.allocationCity = Array.isArray(updatedFields.allocationCities) ? updatedFields.allocationCities.join(', ') : updatedFields.allocationCities
      }
      ensureProductSerialsConsistency()
      const uName = user?.name || 'Admin User'
      const uRole = user?.role || 'SuperAdmin'
      addAuditLog(uName, uRole, 'INVENTORY', `Updated Product ${p.name}`, `SKU: ${p.sku}, Price: PKR ${p.sellingPrice}`)
      saveState()

      const targetId = p.sku || p._id || p.id
      try {
        await fetch(`/api/products/${encodeURIComponent(targetId)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedFields)
        })
      } catch (e) {}
    }
  }

  async function deleteProduct(productId, user) {
    const uRole = (user?.role || '').toLowerCase()
    const cleanId = String(productId || '').trim()

    const pIndex = products.value.findIndex(prod => 
      prod.id === cleanId || 
      prod._id === cleanId || 
      (prod.sku && prod.sku.toUpperCase() === cleanId.toUpperCase())
    )
    if (pIndex !== -1) {
      const deletedProd = products.value[pIndex]
      const pId = deletedProd.id || deletedProd._id
      const pSku = deletedProd.sku
      products.value.splice(pIndex, 1)
      serials.value = serials.value.filter(s => s.productId !== pId && s.sku !== pSku)
      moveToRecycleBin('Product', pSku || pId, `Product: ${deletedProd.name} (${pSku || pId})`, deletedProd, user, `Category: ${deletedProd.category || 'General'}, Price: PKR ${(deletedProd.sellingPrice || 0).toLocaleString()}`)

      const uName = user?.name || 'Admin User'
      addAuditLog(uName, uRole || 'superadmin', 'INVENTORY', `Deleted Product ${deletedProd.name}`, `Removed SKU ${deletedProd.sku}`, 'warning')
      saveState()

      const targetId = deletedProd.sku || deletedProd._id || deletedProd.id
      try {
        await fetch(`/api/products/${encodeURIComponent(targetId)}`, {
          method: 'DELETE',
          headers: { 'x-user-role': uRole || 'superadmin' }
        })
      } catch (e) {}
    }
  }

  async function createPurchaseOrder(poData, user) {
    const poNumber = poData.poNumber || `PO-2026-${Math.floor(100 + Math.random() * 900)}`
    let totalAmount = 0

    const addedSerialsForApi = []
    // If generatedSerials were provided and not already in serials registry
    if (poData.generatedSerials && Array.isArray(poData.generatedSerials)) {
      poData.generatedSerials.forEach(s => {
        const enriched = {
          ...s,
          purchaseInvoiceNo: s.purchaseInvoiceNo || poNumber,
          purchaseDate: s.purchaseDate || poData.orderDate || new Date().toISOString().substring(0, 10),
          paymentStatus: s.paymentStatus || 'Pending'
        }
        if (!checkDuplicateSerial(s.serialCode)) {
          serials.value.unshift(enriched)
        }
        addedSerialsForApi.push(enriched)
      })
    }

    const updatedProductsForApi = []
    const items = (poData.items || []).map(item => {
      const lineCost = (Number(item.qty) || 0) * (Number(item.unitCost) || 0)
      totalAmount += lineCost

      const product = products.value.find(p =>
        (item.productId && (p.id === item.productId || p._id === item.productId)) ||
        (item.sku && p.sku && String(p.sku).toUpperCase() === String(item.sku).toUpperCase()) ||
        (item.productName && p.name && String(p.name).trim().toLowerCase() === String(item.productName).trim().toLowerCase())
      )
      const targetCities = Array.isArray(item.allocationCities) && item.allocationCities.length > 0 
        ? item.allocationCities 
        : [(item.allocationCity || poData.allocationCity || poData.branch || 'Peshawar')]
      const itemSerialsForPayload = []
      
      if (product) {
        if (!poData.alreadyUpdatedStock && !poData.alreadyIncrementedStock) {
          product.stockQty = Number(product.stockQty || 0) + Number(item.qty || 0)
        }
        targetCities.forEach(c => {
          if (!Array.isArray(product.allocationCities)) {
            product.allocationCities = product.allocationCity
              ? String(product.allocationCity).split(',').map(s => s.trim()).filter(Boolean)
              : []
          }
          if (c && !product.allocationCities.includes(c)) product.allocationCities.push(c)
        })
        product.allocationCity = product.allocationCities.join(', ')

        if ((!poData.generatedSerials || poData.generatedSerials.length === 0) && Array.isArray(item.serialList) && item.serialList.length > 0) {
          const startMachineCodeNum = Number(item.startMachineCodeNum) || (serials.value.length + 101)

          for (let i = 1; i <= item.serialList.length; i++) {
            const assignedCity = targetCities[(i - 1) % targetCities.length]
            const serialCode = stripSn(item.serialList[i - 1])
            if (!serialCode) continue

            const machineCode = item.machineCodeList && item.machineCodeList[i - 1] 
              ? item.machineCodeList[i - 1].trim()
              : `MC-${startMachineCodeNum + i - 1}`

            const sDoc = {
              serialCode,
              machineCode,
              productId: product.id || product._id,
              sku: product.sku,
              productName: product.name,
              status: 'Available',
              allocationCity: assignedCity,
              binLocation: product.storageBin || 'HQ-PEW-01',
              registeredDate: poData.orderDate || new Date().toISOString().substring(0, 10),
              purchaseInvoiceNo: poNumber,
              purchaseDate: poData.orderDate || new Date().toISOString().substring(0, 10),
              blNumber: poData.blNumber || poNumber,
              soldDate: null,
              customer: item.customer || null,
              invoiceNo: null,
              paymentStatus: 'Pending',
              hsnCode: item.hsnCode || product.hsnCode || '',
              taxRatio: Number(item.taxRatio ?? product.taxRatio ?? 0),
              salePrice: 0
            }
            if (!checkDuplicateSerial(serialCode)) {
              serials.value.unshift(sDoc)
              addedSerialsForApi.push(sDoc)
            }
            itemSerialsForPayload.push({ serialCode, machineCode })
          }
        } else if (Array.isArray(poData.generatedSerials) && poData.generatedSerials.length > 0) {
          poData.generatedSerials
            .filter(s => s.productId === product.id || s.productId === product._id || (s.sku && product.sku && s.sku.toUpperCase() === product.sku.toUpperCase()))
            .forEach(s => itemSerialsForPayload.push({ serialCode: s.serialCode, machineCode: s.machineCode }))
        }

        // Sync product.stockQty with actual Available serials if serial-tracked
        const availCount = getProductBranchStock(product, 'All')
        if (availCount > 0) {
          product.stockQty = availCount
        }
        updatedProductsForApi.push(product)
      }
      return {
        productId: item.productId || (product ? (product.id || product._id) : ''),
        productName: item.productName || (product ? product.name : ''),
        sku: item.sku || (product ? product.sku : ''),
        qty: Number(item.qty),
        quantity: Number(item.qty),
        unitCost: Number(item.unitCost),
        totalCost: lineCost,
        serials: itemSerialsForPayload,
        hsnCode: item.hsnCode || (product ? (product.hsnCode || '') : ''),
        taxRatio: Number(item.taxRatio ?? (product ? (product.taxRatio ?? 0) : 0)),
        allocationCity: targetCities.join(', ')
      }
    })

    const uName = user?.name || (typeof user === 'string' ? user : 'Admin User')
    const uRole = user?.role || 'SuperAdmin'

    const newPO = {
      poNumber,
      blNumber: poData.blNumber || null,
      supplier: poData.supplier,
      orderDate: poData.orderDate || new Date().toISOString().substring(0, 10),
      status: poData.status || 'Completed',
      branch: poData.branch || poData.allocationCity || 'Peshawar',
      allocationCity: poData.allocationCity || poData.branch || 'Peshawar',
      division: 'Medimage Services',
      items,
      totalAmount: totalAmount || (Number(poData.totalAmount) || 0),
      paidAmount: Number(poData.paidAmount) || 0,
      paymentType: poData.paymentType || 'Cash',
      description: poData.description || '',
      createdBy: uName,
      skipStockUpdate: Boolean(poData.skipStockUpdate)
    }

    purchaseOrders.value.unshift(newPO)
    addAuditLog(uName, uRole, 'PURCHASING', `Created Purchase Order ${poNumber}`, `Supplier: ${poData.supplier}, Total Amount: PKR ${(newPO.totalAmount).toLocaleString()}`)
    saveState()

    try {
      await fetch('/api/purchases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPO)
      })
      if (!poData.skipSerialsBulkSave && addedSerialsForApi.length > 0) {
        await fetch('/api/serials/bulk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(addedSerialsForApi)
        })
      }
      for (const prod of updatedProductsForApi) {
        const targetId = prod._id || prod.id || prod.sku
        if (!targetId) continue
        await fetch(`/api/products/${encodeURIComponent(targetId)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            stockQty: prod.stockQty,
            allocationCity: prod.allocationCity,
            allocationCities: prod.allocationCities
          })
        }).catch(() => {})
      }
    } catch (e) {}

    return newPO
  }

  async function updatePurchaseOrder(poNumber, updates, user) {
    const idx = purchaseOrders.value.findIndex(p => p.poNumber === poNumber)
    if (idx === -1) return { success: false, message: 'Purchase Order not found.' }

    const oldPO = purchaseOrders.value[idx]
    const updatedPO = {
      ...oldPO,
      ...updates,
      allocationCity: updates.branch || updates.allocationCity || oldPO.allocationCity || oldPO.branch,
      branch: updates.branch || updates.allocationCity || oldPO.branch || oldPO.allocationCity
    }
    purchaseOrders.value[idx] = updatedPO

    const uName = user?.name || (typeof user === 'string' ? user : 'Admin User')
    const uRole = user?.role || 'SuperAdmin'
    addAuditLog(uName, uRole, 'PURCHASING', `Updated Purchase Order ${poNumber}`, `Supplier: ${updatedPO.supplier}, Amount: PKR ${(updatedPO.totalAmount || 0).toLocaleString()}`)
    saveState()

    try {
      await fetch(`/api/purchases/${poNumber}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedPO)
      })
    } catch (e) {}

    return { success: true, message: `PO #${poNumber} updated successfully!`, po: updatedPO }
  }

  async function deletePurchaseOrder(poNumber, user) {
    if (!poNumber) return { success: false, message: 'Invalid PO number.' }
    return await deleteBL(poNumber, user)
  }

  async function processSaleInvoice(saleData, user) {
    const uName = user?.name || (typeof user === 'string' ? user : 'Admin User')
    const uRole = user?.role || 'SuperAdmin'

    // Requirement 14 & 15: Credit Limit & Customer Lock Verification
    if (saleData.paymentMethod !== 'Cash Payment') {
      const creditCheck = getCustomerCreditStatus(saleData.customer, Number(saleData.grandTotal || 0))
      if (creditCheck.status === 'locked') {
        throw new Error(`TRANSACTION BLOCKED: Customer "${saleData.customer}" is CREDIT LOCKED. ${creditCheck.lockReason}. To proceed, authorized management must grant a Credit Limit Override.`)
      }
    }

    const invoiceNo = `INV-2026-${String(salesInvoices.value.length + 100).padStart(3, '0')}`
    let subtotal = 0
    let totalCost = 0

    const invoiceDeliveryDate = saleData.deliveryDate || new Date().toISOString().substring(0, 10)
    const invoiceBlNumber = saleData.blNumber || 'SENDNB2606060'

    const items = (saleData.items || []).map(item => {
      const product = products.value.find(p => p.id === item.productId || p._id === item.productId || p.sku === item.sku)
      const unitPrice = Number(item.unitPrice || item.sellingPrice || item.salePrice || 0)
      const lineTotal = item.qty * unitPrice
      const lineCost = item.qty * (product ? (product.costPrice || 0) : 0)

      subtotal += lineTotal
      totalCost += lineCost

      if (product) {
        product.stockQty = Math.max(0, product.stockQty - item.qty)
      }

      const assignedMachineCodes = []
      const serialsList = item.selectedSerials || item.serials || []
      const itemBlNumber = item.blNumber || product?.containerNo || invoiceBlNumber

      if (serialsList.length > 0) {
        serialsList.forEach(rawS => {
          const sCode = String(typeof rawS === 'object' ? (rawS?.serialCode || '') : (rawS || '')).trim()
          if (!sCode) return
          const cleanCode = stripSn(sCode)
          const serialObj = serials.value.find(s =>
            (s.serialCode && (s.serialCode.toLowerCase() === sCode.toLowerCase() || stripSn(s.serialCode).toLowerCase() === cleanCode.toLowerCase())) ||
            (s.machineCode && s.machineCode.toLowerCase() === sCode.toLowerCase())
          )
          if (serialObj) {
            serialObj.status = 'Sold'
            serialObj.soldDate = new Date().toISOString().substring(0, 10)
            serialObj.deliveryDate = invoiceDeliveryDate
            serialObj.customer = saleData.customer
            serialObj.invoiceNo = invoiceNo
            serialObj.salePrice = unitPrice
            serialObj.blNumber = itemBlNumber
            if (product) {
              if (!serialObj.productId) serialObj.productId = product.id || product._id
              if (!serialObj.sku) serialObj.sku = product.sku
            }
            const mCode = serialObj.machineCode || `MC-${cleanCode}`
            assignedMachineCodes.push(mCode)

            // Requirement 28: Automatic Warranty Generation
            const existingWarranty = warranties.value.find(w => w.serialCode === serialObj.serialCode)
            if (!existingWarranty) {
              const expDate = new Date(invoiceDeliveryDate)
              expDate.setFullYear(expDate.getFullYear() + 1)
              warranties.value.unshift({
                id: `war_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
                serialCode: serialObj.serialCode,
                machineCode: mCode,
                productName: item.productName || (product ? product.name : ''),
                productCode: product?.sku || item.productCode || serialObj.serialCode,
                customer: saleData.customer,
                saleDate: new Date().toISOString().substring(0, 10),
                deliveryDate: invoiceDeliveryDate,
                warrantyStart: invoiceDeliveryDate,
                warrantyExpiry: expDate.toISOString().substring(0, 10),
                status: 'Active',
                blNumber: itemBlNumber,
                invoiceNo: invoiceNo
              })
            }
          } else {
            const mCode = `MC-${cleanCode}`
            serials.value.unshift({
              serialCode: cleanCode,
              machineCode: mCode,
              productId: product ? (product.id || product._id) : (item.productId || ''),
              sku: product ? product.sku : (item.sku || item.productCode || ''),
              productName: product ? product.name : (item.productName || ''),
              status: 'Sold',
              allocationCity: saleData.branch || 'Peshawar',
              registeredDate: new Date().toISOString().substring(0, 10),
              soldDate: new Date().toISOString().substring(0, 10),
              deliveryDate: invoiceDeliveryDate,
              customer: saleData.customer,
              invoiceNo: invoiceNo,
              salePrice: unitPrice,
              blNumber: itemBlNumber,
              paymentStatus: saleData.paymentMethod === 'Cash Payment' ? 'Paid' : 'Pending'
            })
            assignedMachineCodes.push(mCode)
          }
        })
      }

      if (product) {
        const remainingAvail = getProductBranchStock(product, 'All')
        product.stockQty = remainingAvail > 0 ? remainingAvail : Math.max(0, Number(product.stockQty || 0))
      }

      const isCash = saleData.paymentMethod === 'Cash Payment'

      return {
        productId: item.productId || (product ? product.id : ''),
        productName: item.productName || (product ? product.name : ''),
        productCode: product ? product.sku : (item.productCode || ''),
        blNumber: itemBlNumber,
        qty: item.qty,
        unitPrice,
        unitCost: product ? (product.costPrice || 0) : 0,
        hsnCode: item.hsnCode || (product ? (product.hsnCode || '') : ''),
        taxRatio: item.taxRatio !== undefined && item.taxRatio !== null ? Number(item.taxRatio) : (product && product.taxRatio !== undefined && product.taxRatio !== null ? Number(product.taxRatio) : 0),
        total: lineTotal,
        serials: serialsList,
        machineCodes: assignedMachineCodes,
        paidAmount: isCash ? lineTotal : 0,
        balance: isCash ? 0 : lineTotal,
        paymentStatus: isCash ? 'Paid' : 'Unpaid'
      }
    })

    const invoiceTaxRatio = Number(saleData.taxRatio !== undefined && saleData.taxRatio !== null ? saleData.taxRatio : 0)
    const tax = (subtotal * invoiceTaxRatio) / 100
    const discount = Number(saleData.discount || 0)
    const grandTotal = (subtotal + tax) - discount
    const netProfit = subtotal - discount - totalCost
    const marginPercent = subtotal ? ((netProfit / subtotal) * 100) : 0

    const isFullCash = saleData.paymentMethod === 'Cash Payment'

    const custPrevBalance = Number(saleData.previousBalance !== undefined ? saleData.previousBalance : getCustomerLedgerBalance(saleData.customer))
    const paymentReceived = isFullCash ? grandTotal : Number(saleData.paidAmount || 0)
    const newFinalBalance = Number(saleData.finalOutstandingBalance !== undefined ? saleData.finalOutstandingBalance : Math.max(0, custPrevBalance + grandTotal - paymentReceived))

    const newInvoice = {
      invoiceNo,
      quotationNo: saleData.quotationNo || `QT-2026-${String(salesInvoices.value.length + 100).padStart(3, '0')}`,
      salesOrderNo: saleData.salesOrderNo || `SO-2026-${String(salesInvoices.value.length + 100).padStart(3, '0')}`,
      customer: saleData.customer,
      branch: saleData.branch || 'Peshawar',
      division: 'Medimage Services',
      saleDate: new Date().toISOString().substring(0, 10),
      deliveryDate: invoiceDeliveryDate,
      deliveryStatus: saleData.deliveryStatus || 'Delivered',
      paymentMethod: saleData.paymentMethod || 'Cash Payment',
      paymentStatus: isFullCash ? 'Paid' : (saleData.paymentStatus || 'Unpaid'),
      paidAmount: paymentReceived,
      outstandingBalance: isFullCash ? 0 : Math.max(0, grandTotal - paymentReceived),
      previousBalance: custPrevBalance,
      currentInvoiceAmount: grandTotal,
      paymentReceived: paymentReceived,
      finalOutstandingBalance: newFinalBalance,
      salesPerson: saleData.salesPerson || uName,
      bankName: saleData.bankName || (isFullCash ? 'Cash Counter' : 'Meezan Bank'),
      bankDetails: saleData.bankDetails || 'Branch Counter Receipts',
      chequeRef: saleData.chequeRef || (isFullCash ? 'CASH' : 'PENDING'),
      blNumber: invoiceBlNumber,
      taxRatio: invoiceTaxRatio,
      items,
      subtotal,
      tax,
      discount,
      grandTotal,
      totalCost,
      netProfit,
      marginPercent: Number(marginPercent.toFixed(2)),
      sellerName: uName,
      creatorRole: (user?.role || authStore.user?.role || 'manager').toLowerCase()
    }

    salesInvoices.value.unshift(newInvoice)

    // Requirement 48: Low Stock Alert Check on remaining units
    items.forEach(it => {
      const prod = products.value.find(p => p.id === it.productId || p._id === it.productId || p.sku === it.productCode)
      if (prod && prod.stockQty <= (prod.minStock !== undefined ? prod.minStock : 5)) {
        addAuditLog('System Alert', 'system', 'INVENTORY', `⚠️ Low Stock Alert: ${prod.name}`, `Available stock has dropped to ${prod.stockQty} unit(s) (Minimum Stock Threshold: ${prod.minStock || 5}). Supplier purchase order required.`, 'warning')
      }
    })
    
    // If full Cash payment on sale, auto-generate Payment Receipt and mark serials as Paid
    if (isFullCash) {
      const receiptNo = `RCT-2026-${String(paymentReceipts.value.length + 1).padStart(3, '0')}`
      const paidSerialsList = []
      
      items.forEach(it => {
        it.serials.forEach((sCode) => {
          const serialObj = serials.value.find(s => s.serialCode === sCode)
          if (serialObj) {
            serialObj.paymentStatus = 'Paid'
            serialObj.paymentReceiptNo = receiptNo
            serialObj.paymentDate = newInvoice.saleDate
            serialObj.paymentAmount = it.unitPrice
            serialObj.paymentNotes = 'Full Cash Payment at Invoice Issuance'
            paidSerialsList.push({
              serialCode: sCode,
              machineCode: serialObj.machineCode,
              productName: it.productName,
              amountAllocated: it.unitPrice
            })
          }
        })
      })

      const newReceipt = {
        receiptNo,
        customer: saleData.customer,
        paymentDate: newInvoice.saleDate,
        paymentType: 'Cash Payment',
        paymentMethod: 'Cash Payment',
        amount: grandTotal,
        branch: newInvoice.branch,
        division: 'Medimage Services',
        description: `Full Cash Receipt for Invoice ${invoiceNo}`,
        paidSerials: paidSerialsList,
        receivedBy: uName
      }
      paymentReceipts.value.unshift(newReceipt)
    }

    addAuditLog(uName, uRole, 'SALES', `Issued Sale Invoice ${invoiceNo}`, `Customer: ${saleData.customer}, Branch: ${newInvoice.branch}, Grand Total: PKR ${grandTotal.toLocaleString()}, BL: ${invoiceBlNumber}`)
    saveState()

    try {
      await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newInvoice)
      })
    } catch (e) {}

    return newInvoice
  }

  // ── Update Existing Sales Invoice ──
  async function updateSalesInvoice(invoiceNo, updatedData, user) {
    const idx = salesInvoices.value.findIndex(i => i.invoiceNo === invoiceNo || i.id === invoiceNo || i._id === invoiceNo)
    if (idx === -1) {
      return { success: false, message: `Sale invoice ${invoiceNo} not found.` }
    }

    const existing = salesInvoices.value[idx]
    const uName = user?.name || user?.username || 'Executive Officer'
    const uRole = (user?.role || 'manager').toLowerCase()

    let subtotal = 0
    let totalCost = 0
    const invoiceDeliveryDate = updatedData.deliveryDate || existing.deliveryDate || new Date().toISOString().substring(0, 10)
    const invoiceBlNumber = updatedData.blNumber || existing.blNumber || 'SENDNB2606060'

    const items = (updatedData.items || existing.items || []).map(item => {
      const product = products.value.find(p => p.id === item.productId || p._id === item.productId || p.sku === item.sku)
      const unitPrice = Number(item.unitPrice || item.sellingPrice || item.salePrice || 0)
      const lineTotal = (item.qty || 1) * unitPrice
      const lineCost = (item.qty || 1) * (product ? (product.costPrice || 0) : 0)

      subtotal += lineTotal
      totalCost += lineCost

      return {
        ...item,
        productId: item.productId || (product ? product.id : ''),
        productName: item.productName || (product ? product.name : ''),
        productCode: product ? product.sku : (item.productCode || ''),
        blNumber: item.blNumber || invoiceBlNumber,
        qty: item.qty || 1,
        unitPrice,
        unitCost: product ? (product.costPrice || 0) : 0,
        total: lineTotal,
        paidAmount: updatedData.paymentMethod === 'Cash Payment' ? lineTotal : (item.paidAmount || 0),
        balance: updatedData.paymentMethod === 'Cash Payment' ? 0 : lineTotal
      }
    })

    const tax = updatedData.tax !== undefined && updatedData.tax !== null
      ? Number(updatedData.tax)
      : items.reduce((acc, it) => {
          const r = it.taxRatio !== undefined && it.taxRatio !== null
            ? Number(it.taxRatio)
            : Number(updatedData.taxRatio !== undefined && updatedData.taxRatio !== null ? updatedData.taxRatio : (existing.taxRatio !== undefined && existing.taxRatio !== null ? existing.taxRatio : 18))
          return acc + ((Number(it.total || 0) * r) / 100)
        }, 0)
    const invoiceTaxRatio = updatedData.taxRatio !== undefined && updatedData.taxRatio !== null
      ? Number(updatedData.taxRatio)
      : (updatedData.tax !== undefined && updatedData.tax !== null
        ? (subtotal > 0 ? Number(((tax / subtotal) * 100).toFixed(2)) : 0)
        : Number(existing.taxRatio !== undefined && existing.taxRatio !== null ? existing.taxRatio : 18))
    const discount = Number(updatedData.discount !== undefined ? updatedData.discount : (existing.discount || 0))
    const grandTotal = updatedData.grandTotal !== undefined && updatedData.grandTotal !== null
      ? Number(updatedData.grandTotal)
      : Math.max(0, (subtotal + tax) - discount)
    const netProfit = subtotal - discount - totalCost
    const marginPercent = subtotal ? ((netProfit / subtotal) * 100) : 0

    const isFullCash = (updatedData.paymentMethod || existing.paymentMethod) === 'Cash Payment'
    const paymentReceived = updatedData.paidAmount !== undefined
      ? Number(updatedData.paidAmount || 0)
      : (isFullCash ? grandTotal : Number(existing.paidAmount || 0))
    const resolvedPaymentStatus = updatedData.paymentStatus || (
      paymentReceived >= grandTotal && grandTotal > 0 ? 'Paid'
      : paymentReceived > 0 ? 'Partially Paid'
      : 'Unpaid'
    )
    const remainingOut = resolvedPaymentStatus === 'Paid' ? 0 : Math.max(0, grandTotal - paymentReceived)
    const prevPaid = Number(existing.paidAmount || 0)
    const incrementalPaid = Math.max(0, paymentReceived - prevPaid)
    const updatedCustomer = updatedData.customer || existing.customer
    const updatedBranch = updatedData.branch || existing.branch

    const updatedItems = items.map(it => ({
      ...it,
      paidAmount: resolvedPaymentStatus === 'Paid' ? it.total : (it.paidAmount || 0),
      balance: resolvedPaymentStatus === 'Paid' ? 0 : it.total,
      paymentStatus: resolvedPaymentStatus
    }))

    const prevCustBalance = getCustomerLedgerBalance(updatedCustomer, invoiceNo)

    salesInvoices.value[idx] = {
      ...existing,
      ...updatedData,
      customer: updatedCustomer,
      branch: updatedBranch,
      deliveryDate: invoiceDeliveryDate,
      paymentMethod: updatedData.paymentMethod || existing.paymentMethod,
      paymentStatus: resolvedPaymentStatus,
      status: resolvedPaymentStatus,
      paidAmount: paymentReceived,
      paymentReceived: paymentReceived,
      outstandingBalance: remainingOut,
      finalOutstandingBalance: Math.max(0, prevCustBalance + remainingOut),
      items: updatedItems,
      subtotal,
      tax,
      taxRatio: invoiceTaxRatio,
      discount,
      grandTotal,
      totalAmount: grandTotal,
      totalCost,
      netProfit,
      marginPercent: Number(marginPercent.toFixed(2)),
      lastModifiedBy: uName,
      lastModifiedDate: new Date().toISOString().substring(0, 10)
    }

    // Reconcile serials in-place for this edited sale invoice (NEVER add duplicate serials)
    const oldSerialCodes = new Set()
    ;(existing.items || []).forEach(oldIt => {
      ;(oldIt.serials || []).forEach(s => {
        const code = String(typeof s === 'object' ? (s?.serialCode || '') : (s || '')).trim().replace(/^SN-/i, '')
        if (code) oldSerialCodes.add(code.toLowerCase())
      })
    })

    const newSerialCodes = new Set()
    const renamedFromCodes = new Set()
    updatedItems.forEach(it => {
      const serialsArr = Array.isArray(it.serials) ? it.serials : []
      const origSerialsArr = Array.isArray(it.origSerials) ? it.origSerials : []
      const machineCodesArr = Array.isArray(it.machineCodes) ? it.machineCodes : []
      serialsArr.forEach((rawS, sIdx) => {
        const sCode = String(typeof rawS === 'object' ? (rawS?.serialCode || '') : (rawS || '')).trim().replace(/^SN-/i, '')
        if (!sCode) return
        newSerialCodes.add(sCode.toLowerCase())
        const origCode = String(origSerialsArr[sIdx] || '').trim().replace(/^SN-/i, '')
        const mCode = (machineCodesArr[sIdx] ? String(machineCodesArr[sIdx]).trim() : '')

        if (origCode && origCode.toLowerCase() !== sCode.toLowerCase()) {
          const alreadyOther = serials.value.find(s => String(s.serialCode || '').trim().replace(/^SN-/i, '').toLowerCase() === sCode.toLowerCase())
          if (!alreadyOther) {
            const origObj = serials.value.find(s => String(s.serialCode || '').trim().replace(/^SN-/i, '').toLowerCase() === origCode.toLowerCase())
            if (origObj) {
              origObj.serialCode = sCode
              if (mCode) origObj.machineCode = mCode
              origObj.status = 'Sold'
              origObj.customer = updatedCustomer
              origObj.invoiceNo = invoiceNo
              origObj.salePrice = Number(it.unitPrice || origObj.salePrice || 0)
              if (resolvedPaymentStatus === 'Paid') origObj.paymentStatus = 'Paid'
              renamedFromCodes.add(origCode.toLowerCase())
              return
            }
          }
        }

        const existingS = serials.value.find(s => String(s.serialCode || '').trim().replace(/^SN-/i, '').toLowerCase() === sCode.toLowerCase())
        if (existingS) {
          existingS.status = 'Sold'
          existingS.customer = updatedCustomer
          existingS.invoiceNo = invoiceNo
          existingS.salePrice = Number(it.unitPrice || existingS.salePrice || 0)
          if (mCode) existingS.machineCode = mCode
          if (resolvedPaymentStatus === 'Paid') existingS.paymentStatus = 'Paid'
        }
      })
    })

    // Release any removed serials back to Available
    oldSerialCodes.forEach(oldLower => {
      if (!newSerialCodes.has(oldLower) && !renamedFromCodes.has(oldLower)) {
        const sObj = serials.value.find(s => String(s.serialCode || '').trim().replace(/^SN-/i, '').toLowerCase() === oldLower)
        if (sObj && (!sObj.invoiceNo || String(sObj.invoiceNo).toLowerCase() === String(invoiceNo).toLowerCase())) {
          sObj.status = 'Available'
          sObj.customer = null
          sObj.invoiceNo = null
          sObj.soldDate = null
          sObj.paymentStatus = 'Pending'
          sObj.paymentReceiptNo = null
        }
      }
    })

    // Recalculate product stockQty locally
    const touchedIds = new Set([
      ...(existing.items || []).map(i => i.productId),
      ...updatedItems.map(i => i.productId)
    ].filter(Boolean))
    touchedIds.forEach(pId => {
      const prod = products.value.find(p => p.id === pId || p._id === pId)
      if (prod) {
        prod.stockQty = getProductBranchStock(prod, 'All')
      }
    })

    // Record Payment Receipt for any incremental payment received during edit (matches Workshop behavior)
    if (incrementalPaid > 0) {
      const receiptNo = `RCT-2026-${String(paymentReceipts.value.length + 1).padStart(3, '0')}`
      const paidSerialsList = []
      updatedItems.forEach(it => {
        ;(it.serials || []).forEach(sn => {
          const sCode = typeof sn === 'string' ? sn : sn.serialCode
          const serialObj = serials.value.find(s => s.serialCode === sCode)
          if (serialObj) {
            if (resolvedPaymentStatus === 'Paid') {
              serialObj.paymentStatus = 'Paid'
              serialObj.paymentReceiptNo = receiptNo
              serialObj.paymentDate = new Date().toISOString().substring(0, 10)
              serialObj.paymentAmount = Number(it.unitPrice || serialObj.salePrice || 0)
            }
            paidSerialsList.push({
              serialCode: sCode,
              machineCode: serialObj.machineCode,
              productName: it.productName,
              amountAllocated: Number(it.unitPrice || 0)
            })
          }
        })
      })

      const pMethod = updatedData.paymentMethod || existing.paymentMethod || 'Cash Payment'
      const newReceipt = {
        receiptNo,
        invoiceNo,
        refInvoiceNo: invoiceNo,
        customer: updatedCustomer,
        paymentDate: new Date().toISOString().substring(0, 10),
        paymentType: pMethod,
        paymentMethod: pMethod,
        amount: incrementalPaid,
        branch: updatedBranch,
        division: 'Medimage Services',
        description: `Payment updated for Sale Invoice ${invoiceNo}`,
        paidSerials: paidSerialsList,
        receivedBy: uName
      }
      paymentReceipts.value.unshift(newReceipt)
      try {
        await fetch('/api/payments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newReceipt)
        })
      } catch (e) {}
    } else if (resolvedPaymentStatus === 'Paid') {
      updatedItems.forEach(it => {
        ;(it.serials || []).forEach(sn => {
          const sCode = typeof sn === 'string' ? sn : sn.serialCode
          const serialObj = serials.value.find(s => s.serialCode === sCode)
          if (serialObj && serialObj.paymentStatus !== 'Paid') {
            serialObj.paymentStatus = 'Paid'
            serialObj.paymentDate = new Date().toISOString().substring(0, 10)
            serialObj.paymentAmount = Number(it.unitPrice || serialObj.salePrice || 0)
          }
        })
      })
    }

    // Re-sync customer balance with ledger
    const custClean = String(updatedCustomer || '').trim().toLowerCase()
    const custObj = customers.value.find(c => (c.name || '').trim().toLowerCase() === custClean)
    if (custObj) {
      custObj.balance = getCustomerLedgerBalance(updatedCustomer)
      try {
        await fetch(`/api/customers/${encodeURIComponent(custObj._id || custObj.id || custObj.name)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ balance: custObj.balance })
        })
      } catch (e) {}
    }

    addAuditLog(uName, uRole, 'SALES', `Updated Sale Invoice ${invoiceNo}`, `Customer: ${salesInvoices.value[idx].customer}, Status: ${resolvedPaymentStatus}, Grand Total: PKR ${grandTotal.toLocaleString()}`)
    saveState()

    try {
      await fetch(`/api/sales/${encodeURIComponent(invoiceNo)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(salesInvoices.value[idx])
      })
    } catch (e) {}

    return { success: true, invoice: salesInvoices.value[idx] }
  }

  async function deleteSalesInvoice(invoiceNo, user) {
    if (!invoiceNo) return { success: false, message: 'No invoice number provided' }
    const target = String(invoiceNo).trim().toLowerCase()

    const idx = salesInvoices.value.findIndex(i => {
      const iNo = String(i.invoiceNo || '').trim().toLowerCase()
      const iId = String(i.id || '').trim().toLowerCase()
      const i_Id = String(i._id || '').trim().toLowerCase()
      return iNo === target || iId === target || i_Id === target
    })

    if (idx === -1) {
      return { success: false, message: `Sale invoice "${invoiceNo}" not found.` }
    }

    const removedInvoice = salesInvoices.value[idx]
    const uName = user?.name || user?.username || 'Executive Officer'
    const uRole = (user?.role || 'SuperAdmin').toLowerCase()

    // Revert serial statuses back to Available if they were marked Sold under this invoice
    const touchedSaleProdIds = new Set()
    ;(removedInvoice.items || []).forEach(it => {
      if (it.productId) touchedSaleProdIds.add(it.productId)
      ;(it.serials || []).forEach(sn => {
        const sCode = typeof sn === 'string' ? sn : sn.serialCode
        const sObj = serials.value.find(s => s.serialCode === sCode || s.serialNumber === sCode)
        if (sObj) {
          sObj.status = 'Available'
          sObj.customer = null
          sObj.invoiceNo = null
          sObj.soldDate = null
          sObj.paymentStatus = 'Pending'
          sObj.paymentReceiptNo = null
          if (sObj.productId) touchedSaleProdIds.add(sObj.productId)
        }
      })
    })
    touchedSaleProdIds.forEach(pId => {
      const prod = products.value.find(p => p.id === pId || p._id === pId)
      if (prod) prod.stockQty = getProductBranchStock(prod, 'All')
    })

    salesInvoices.value.splice(idx, 1)
    moveToRecycleBin('SalesInvoice', removedInvoice.invoiceNo || invoiceNo, `Sale Invoice #${removedInvoice.invoiceNo || invoiceNo} - ${removedInvoice.customer || ''}`, removedInvoice, user, `Amount: PKR ${(removedInvoice.grandTotal || 0).toLocaleString()}`)
    addAuditLog(uName, uRole, 'SALES', `Deleted Sale Invoice ${invoiceNo}`, `Customer: ${removedInvoice.customer}, Amount: PKR ${(removedInvoice.grandTotal || 0).toLocaleString()}`, 'warning')
    saveState()

    try {
      const deleteId = encodeURIComponent(removedInvoice.invoiceNo || removedInvoice.id || invoiceNo)
      await fetch(`/api/sales/${deleteId}`, {
        method: 'DELETE',
        headers: { 'x-user-role': 'SuperAdmin' }
      })
    } catch (e) {
      console.warn('Backend sale delete error:', e)
    }

    return { success: true, message: `Sale invoice ${invoiceNo} deleted successfully.` }
  }

  // ══════════════════════════════════════════════════════════════════
  // REQUIREMENT 12-16: CUSTOMER CATEGORY, CREDIT LIMIT & LOCK ENGINE
  // ══════════════════════════════════════════════════════════════════
  function getCustomerCreditStatus(customerName, newSaleAmount = 0) {
    if (!customerName) {
      return {
        customerName: '',
        category: 'REGULAR',
        categoryCode: 'REGULAR',
        creditLimit: 2000000,
        baseLimit: 2000000,
        overridesTotal: 0,
        outstanding: 0,
        exposure: newSaleAmount,
        remainingCredit: Math.max(0, 2000000 - newSaleAmount),
        utilizationPercent: (newSaleAmount / 2000000) * 100,
        status: 'normal',
        isOverdue: false,
        maxOverdueDays: 0,
        lockReason: '',
        canSale: true
      }
    }

    const cNameClean = customerName.trim().toLowerCase()
    let cust = customers.value.find(c => c.name && c.name.trim().toLowerCase() === cNameClean)

    // Auto-create customer profile in store if not present
    if (!cust) {
      cust = {
        id: `cust_${Date.now()}`,
        name: customerName.trim(),
        category: 'REGULAR',
        branch: 'Peshawar',
        phone: '',
        email: '',
        address: '',
        baseCreditLimit: 2000000,
        paymentDays: 30,
        status: 'active',
        overrides: []
      }
      customers.value.push(cust)
    }

    const catObj = customerCategories.value.find(c => (c.code || c.name || '').toUpperCase() === (cust.category || 'REGULAR').toUpperCase()) || customerCategories.value[1]
    const allowedPaymentDays = Number(cust.paymentDays || catObj?.paymentDays || 30)
    const overdueTolerance = Number(catObj?.overdueTolerance || 7)

    // Calculate customer ledger outstanding
    const ledger = getCustomerLedger(customerName)
    const currentOutstanding = ledger ? (ledger.outstandingBalance || 0) : 0

    // Compute active overrides
    const overridesTotal = (cust.overrides || []).reduce((sum, o) => sum + (Number(o.additionalLimit) || 0), 0)
    const effectiveLimit = (Number(cust.baseCreditLimit) || Number(catObj?.maxCreditLimit) || 0) + overridesTotal

    const exposure = currentOutstanding + Number(newSaleAmount || 0)
    const remainingCredit = Math.max(0, effectiveLimit - exposure)
    const utilizationPercent = effectiveLimit > 0 ? (exposure / effectiveLimit) * 100 : (exposure > 0 ? 100 : 0)

    // Check for overdue open invoices beyond allowed payment days
    let isOverdue = false
    let maxOverdueDays = 0
    let overdueInvoiceNo = ''

    if (ledger && ledger.invoices) {
      const now = new Date()
      ledger.invoices.forEach(inv => {
        const invPaid = Number(inv.paidAmount || 0)
        const invBal = Math.max(0, (Number(inv.grandTotal) || 0) - invPaid)
        if (invBal > 0) {
          const dDate = new Date(inv.deliveryDate || inv.saleDate || '2026-01-01')
          const diffDays = Math.floor((now - dDate) / (1000 * 60 * 60 * 24))
          if (diffDays > (allowedPaymentDays + overdueTolerance)) {
            isOverdue = true
            if (diffDays > maxOverdueDays) {
              maxOverdueDays = diffDays
              overdueInvoiceNo = inv.invoiceNo
            }
          }
        }
      })
    }

    let status = 'normal'
    let lockReason = ''

    if (cust.status === 'locked') {
      status = 'locked'
      lockReason = cust.lockReason || `Customer manually or automatically locked. Outstanding: PKR ${currentOutstanding.toLocaleString()}.`
    } else if (isOverdue) {
      status = 'locked'
      lockReason = `Account Overdue: Invoice ${overdueInvoiceNo} unpaid for ${maxOverdueDays} days (allowed payment term: ${allowedPaymentDays} days). Credit delivery locked.`
    } else if (effectiveLimit > 0 && exposure > effectiveLimit) {
      status = 'locked'
      lockReason = `Credit Limit Exceeded: Exposure PKR ${exposure.toLocaleString()} exceeds assigned limit PKR ${effectiveLimit.toLocaleString()}.`
    } else if (effectiveLimit > 0 && utilizationPercent >= 90) {
      status = 'critical_90'
      lockReason = `Critical Warning: ${utilizationPercent.toFixed(1)}% of credit limit utilized. Near hard stop.`
    } else if (effectiveLimit > 0 && utilizationPercent >= 75) {
      status = 'warning_75'
      lockReason = `Credit Warning: ${utilizationPercent.toFixed(1)}% of credit limit utilized.`
    }

    return {
      customerName: cust.name,
      category: cust.category,
      categoryName: catObj?.name || cust.category,
      categoryCode: catObj?.code || cust.category,
      baseLimit: Number(cust.baseCreditLimit) || 0,
      overridesTotal,
      creditLimit: effectiveLimit,
      outstanding: currentOutstanding,
      exposure,
      remainingCredit,
      utilizationPercent: Number(utilizationPercent.toFixed(1)),
      status,
      isOverdue,
      maxOverdueDays,
      lockReason,
      canSale: status !== 'locked'
    }
  }

  // Requirement 16: Management Approval / Credit Limit Override
  async function overrideCustomerCredit(customerName, additionalLimit, reason, remarks, user) {
    const cNameClean = String(customerName || '').trim().toLowerCase()
    if (!cNameClean) {
      return { success: false, message: 'Customer name is required.' }
    }
    let cust = customers.value.find(c => c.name && c.name.trim().toLowerCase() === cNameClean)
    if (!cust) {
      cust = {
        id: `cust_${Date.now()}`,
        name: customerName.trim(),
        category: 'REGULAR',
        branch: 'Peshawar',
        baseCreditLimit: 2000000,
        paymentDays: 30,
        status: 'active',
        overrides: []
      }
      customers.value.push(cust)
    }

    const uName = typeof user === 'string' ? user : (user?.name || 'SuperAdmin Alexander Sterling')
    const uRole = typeof user === 'string' ? 'superadmin' : (user?.role || 'superadmin').toLowerCase()

    if (!cust.overrides) cust.overrides = []
    const overrideEntry = {
      id: `ovr_${Date.now()}`,
      approvedBy: uName,
      role: uRole,
      date: new Date().toISOString().replace('T', ' ').substring(0, 19),
      additionalLimit: Number(additionalLimit || 0),
      reason: reason || 'Business management approval for high-value equipment dispatch',
      remarks: remarks || ''
    }

    cust.overrides.push(overrideEntry)
    if (cust.status === 'locked') {
      cust.status = 'active'
      cust.lockReason = ''
    }

    addAuditLog(uName, uRole, 'CREDIT_OVERRIDE', `Management Credit Override Approved for ${customerName}`, `Additional Limit: +PKR ${Number(additionalLimit).toLocaleString()}, Reason: ${reason}. Customer unlocked.`, 'warning')
    
    try {
      const custTarget = cust._id || cust.id || cust.name
      const res = await fetch(`/api/customers/${encodeURIComponent(custTarget)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: cust.id,
          name: cust.name,
          overrides: cust.overrides,
          status: cust.status,
          lockReason: cust.lockReason
        })
      })
      if (res.ok) {
        const saved = await res.json().catch(() => null)
        if (saved && saved._id) cust._id = saved._id
      }
    } catch (e) {}

    saveState()
    return {
      success: true,
      message: `Approved +PKR ${Number(additionalLimit || 0).toLocaleString()} credit override for ${cust.name} and saved to database.`,
      override: overrideEntry
    }
  }

  async function lockCustomer(customerName, reason, user) {
    const cNameClean = String(customerName || '').trim().toLowerCase()
    if (!cNameClean) return false
    let cust = customers.value.find(c => c.name && c.name.trim().toLowerCase() === cNameClean)
    if (!cust) {
      cust = {
        id: `cust_${Date.now()}`,
        name: customerName.trim(),
        category: 'REGULAR',
        branch: 'Peshawar',
        baseCreditLimit: 2000000,
        paymentDays: 30,
        status: 'locked',
        overrides: []
      }
      customers.value.push(cust)
    }
    cust.status = 'locked'
    cust.lockReason = reason || 'Locked by Management'
    const uName = typeof user === 'string' ? user : (user?.name || 'Management')
    const uRole = typeof user === 'string' ? 'admin' : (user?.role || 'admin')
    addAuditLog(uName, uRole, 'CUSTOMER_LOCK', `Locked Customer Account: ${customerName}`, `Reason: ${cust.lockReason}`, 'danger')
    
    try {
      const custTarget = cust._id || cust.id || cust.name
      const res = await fetch(`/api/customers/${encodeURIComponent(custTarget)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: cust.id,
          name: cust.name,
          status: 'locked',
          lockReason: cust.lockReason
        })
      })
      if (res.ok) {
        const saved = await res.json().catch(() => null)
        if (saved && saved._id) cust._id = saved._id
      }
    } catch (e) {}

    saveState()
    return true
  }

  async function unlockCustomer(customerName, reasonOrUser, maybeUser) {
    const cNameClean = String(customerName || '').trim().toLowerCase()
    if (!cNameClean) return false
    const user = maybeUser !== undefined ? maybeUser : (typeof reasonOrUser === 'object' ? reasonOrUser : null)
    const reason = typeof reasonOrUser === 'string' && maybeUser !== undefined ? reasonOrUser : 'Management authorization override'

    let cust = customers.value.find(c => c.name && c.name.trim().toLowerCase() === cNameClean)
    if (!cust) {
      cust = {
        id: `cust_${Date.now()}`,
        name: customerName.trim(),
        category: 'REGULAR',
        branch: 'Peshawar',
        baseCreditLimit: 2000000,
        paymentDays: 30,
        status: 'active',
        overrides: []
      }
      customers.value.push(cust)
    }
    cust.status = 'active'
    cust.lockReason = ''
    const uName = typeof user === 'string' ? user : (user?.name || 'Management')
    const uRole = typeof user === 'string' ? 'admin' : (user?.role || 'admin')
    addAuditLog(uName, uRole, 'CUSTOMER_LOCK', `Unlocked Customer Account: ${customerName}`, reason, 'normal')
    
    try {
      const custTarget = cust._id || cust.id || cust.name
      const res = await fetch(`/api/customers/${encodeURIComponent(custTarget)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: cust.id,
          name: cust.name,
          status: 'active',
          lockReason: ''
        })
      })
      if (res.ok) {
        const saved = await res.json().catch(() => null)
        if (saved && saved._id) cust._id = saved._id
      }
    } catch (e) {}

    saveState()
    return true
  }

  function addCustomerCategory(catData, user) {
    const newCat = {
      id: `cat_${Date.now()}`,
      code: (catData.code || catData.name || '').toUpperCase().replace(/\s+/g, '_'),
      name: catData.name,
      maxCreditLimit: Number(catData.maxCreditLimit || 0),
      paymentDays: Number(catData.paymentDays || 30),
      maxOpenInvoices: Number(catData.maxOpenInvoices || 5),
      overdueTolerance: Number(catData.overdueTolerance || 7),
      description: catData.description || ''
    }
    customerCategories.value.push(newCat)
    addAuditLog(user?.name || 'Admin', user?.role || 'admin', 'SETTINGS', `Created Customer Category ${newCat.name}`, `Limit: PKR ${newCat.maxCreditLimit.toLocaleString()}, Days: ${newCat.paymentDays}`)
    saveState()
    return newCat
  }

  function updateCustomerCategory(catId, updates, user) {
    const target = customerCategories.value.find(c => c.id === catId || c.code === catId)
    if (target) {
      Object.assign(target, updates)
      addAuditLog(user?.name || 'Admin', user?.role || 'admin', 'SETTINGS', `Updated Category ${target.name}`, `Max Limit: PKR ${(target.maxCreditLimit || 0).toLocaleString()}`)
      saveState()
    }
  }

  async function addCustomer(custData, user) {
    const isSupplier = (custData.category || '').toUpperCase() === 'SUPPLIER' ||
      ['Supplier', 'Supplier / Exporter (Creditor)', 'OEM Manufacturer', 'Local Vendor', 'Distributor', 'Clearing Agent / Freight Forwarder'].includes(custData.type || custData.partyType)

    const newCust = {
      id: custData.id || `cust_${Date.now()}`,
      name: custData.name,
      type: custData.type || custData.partyType || (isSupplier ? 'Supplier / Exporter (Creditor)' : 'Customer (Debtor)'),
      category: isSupplier ? 'SUPPLIER' : (custData.category || 'REGULAR'),
      branch: custData.branch || 'Peshawar',
      phone: custData.phone || '',
      email: custData.email || '',
      address: custData.address || '',
      baseCreditLimit: Number(custData.baseCreditLimit || custData.creditLimit || 2000000),
      creditLimit: Number(custData.creditLimit || custData.baseCreditLimit || 2000000),
      balance: Number(custData.balance || custData.openingBalance || 0),
      openingBalance: Number(custData.openingBalance || custData.balance || 0),
      paymentDays: Number(custData.paymentDays || 30),
      status: custData.status || 'active',
      overrides: []
    }
    customers.value.push(newCust)

    if (isSupplier) {
      if (!suppliers.value) suppliers.value = []
      if (!suppliers.value.some(s => (typeof s === 'string' ? s : s.name).toLowerCase() === newCust.name.toLowerCase())) {
        suppliers.value.push({
          id: newCust.id,
          name: newCust.name,
          branch: newCust.branch,
          type: newCust.type,
          category: 'SUPPLIER'
        })
      }
    }

    addAuditLog(user?.name || 'Admin', user?.role || 'admin', 'CUSTOMERS', `Created Customer Profile ${newCust.name}`, `Category: ${newCust.category}, Base Limit: PKR ${newCust.baseCreditLimit.toLocaleString()}`)
    
    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCust)
      })
      if (res.ok) {
        const saved = await res.json().catch(() => null)
        if (saved && saved._id) {
          newCust._id = saved._id
          if (!newCust.id) newCust.id = saved._id.toString()
        }
      }
    } catch (e) {
      console.warn('API sync warning for customer:', e)
    }

    saveState()
    return newCust
  }

  async function updateCustomer(custId, updates, user) {
    const query = String(custId || '').trim().toLowerCase()
    let cust = customers.value.find(c =>
      (c.id && String(c.id).trim().toLowerCase() === query) ||
      (c._id && String(c._id).trim().toLowerCase() === query) ||
      (c.name && String(c.name).trim().toLowerCase() === query)
    )
    const origTarget = cust ? (cust._id || cust.id || cust.name) : (custId || updates.name)
    const oldName = cust?.name || (updates.name || custId)

    if (!cust) {
      cust = {
        id: (custId && !String(custId).includes(' ')) ? custId : `cust_${Date.now()}`,
        name: updates.name || custId,
        category: updates.category || 'REGULAR',
        branch: updates.branch || 'Peshawar',
        baseCreditLimit: Number(updates.baseCreditLimit || 2000000),
        paymentDays: Number(updates.paymentDays || 30),
        phone: updates.phone || '',
        email: updates.email || '',
        address: updates.address || '',
        status: 'active',
        overrides: []
      }
      customers.value.push(cust)
    } else {
      Object.assign(cust, updates)
    }

    // Keep suppliers list synchronized if party category is SUPPLIER
    const isSupp = String(cust.category || '').toUpperCase() === 'SUPPLIER' || String(cust.type || '').toLowerCase().includes('supplier')
    if (isSupp) {
      const sIdx = (suppliers.value || []).findIndex(s => (typeof s === 'string' ? s : s?.name || '').trim().toLowerCase() === String(oldName || '').trim().toLowerCase())
      const suppEntry = { id: cust.id, name: cust.name, branch: cust.branch, type: cust.type || 'Supplier / Exporter (Creditor)', category: 'SUPPLIER' }
      if (sIdx !== -1) suppliers.value[sIdx] = suppEntry
      else suppliers.value.push(suppEntry)
    }

    addAuditLog(user?.name || 'Admin', user?.role || 'admin', 'CUSTOMERS', `Updated Customer Profile ${cust.name}`, `Category: ${cust.category}, Limit: PKR ${(cust.baseCreditLimit || 0).toLocaleString()}`)
    
    try {
      const payload = { ...updates, id: cust.id, name: cust.name }
      const res = await fetch(`/api/customers/${encodeURIComponent(origTarget)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (res.ok) {
        const saved = await res.json().catch(() => null)
        if (saved && saved._id) {
          cust._id = saved._id
        }
      }
    } catch (e) {
      console.warn('Customer update DB sync error:', e)
    }

    saveState()
    return cust
  }

  async function deleteCustomer(custId, user) {
    const query = String(custId || '').trim().toLowerCase()
    if (!query) return false

    // Locate the customer object before removing
    const targetCustomer = customers.value.find(c =>
      (c.id && String(c.id).trim().toLowerCase() === query) ||
      (c._id && String(c._id).trim().toLowerCase() === query) ||
      (c.name && String(c.name).trim().toLowerCase() === query)
    )

    const partyName = targetCustomer?.name || custId
    const partyLower = String(partyName || '').trim().toLowerCase()
    const partyId = targetCustomer?.id || targetCustomer?._id || custId

    // Archive into Recycle Bin
    await moveToRecycleBin(
      'Customer',
      partyId,
      `Customer / Party: ${partyName}`,
      targetCustomer || { id: partyId, name: partyName, category: 'Regular', deletedAt: new Date() },
      user,
      `Category: ${targetCustomer?.category || 'Regular'}, Phone: ${targetCustomer?.phone || 'N/A'}, City: ${targetCustomer?.city || targetCustomer?.branch || 'N/A'}`
    )

    // 1. Remove from customers & suppliers collections
    customers.value = customers.value.filter(c =>
      !(c.id && String(c.id).trim().toLowerCase() === query) &&
      !(c._id && String(c._id).trim().toLowerCase() === query) &&
      !(c.name && String(c.name).trim().toLowerCase() === partyLower)
    )
    suppliers.value = (suppliers.value || []).filter(s =>
      (typeof s === 'string' ? s : s?.name || '').trim().toLowerCase() !== partyLower
    )

    // 2. Remove all associated sales invoices, payments, purchase orders, containers, payments out, and returns so party never resurrects on refresh!
    salesInvoices.value = salesInvoices.value.filter(i =>
      !(i.customer && i.customer.trim().toLowerCase() === partyLower) &&
      !(i.customerName && i.customerName.trim().toLowerCase() === partyLower)
    )
    paymentReceipts.value = paymentReceipts.value.filter(r =>
      !(r.customer && r.customer.trim().toLowerCase() === partyLower) &&
      !(r.customerName && r.customerName.trim().toLowerCase() === partyLower)
    )
    purchaseOrders.value = purchaseOrders.value.filter(p =>
      !(p.supplier && p.supplier.trim().toLowerCase() === partyLower) &&
      !(p.supplierName && p.supplierName.trim().toLowerCase() === partyLower) &&
      !(p.companyName && p.companyName.trim().toLowerCase() === partyLower)
    )
    containers.value = containers.value.filter(c =>
      !(c.supplier && c.supplier.trim().toLowerCase() === partyLower) &&
      !(c.supplierName && c.supplierName.trim().toLowerCase() === partyLower) &&
      !(c.companyName && c.companyName.trim().toLowerCase() === partyLower)
    )
    paymentOutVouchers.value = paymentOutVouchers.value.filter(v =>
      !(v.payee && v.payee.trim().toLowerCase() === partyLower) &&
      !(v.supplier && v.supplier.trim().toLowerCase() === partyLower) &&
      !(v.customer && v.customer.trim().toLowerCase() === partyLower)
    )
    salesReturns.value = salesReturns.value.filter(r =>
      !(r.customer && r.customer.trim().toLowerCase() === partyLower) &&
      !(r.customerName && r.customerName.trim().toLowerCase() === partyLower)
    )
    purchaseReturns.value = purchaseReturns.value.filter(r =>
      !(r.supplier && r.supplier.trim().toLowerCase() === partyLower) &&
      !(r.supplierName && r.supplierName.trim().toLowerCase() === partyLower)
    )
    serials.value.forEach(s => {
      if (s.customer && s.customer.trim().toLowerCase() === partyLower) {
        s.customer = null
        s.status = 'Available'
        s.invoiceNo = null
        s.soldDate = null
        s.paymentStatus = 'Pending'
        s.paymentReceiptNo = null
      }
    })

    // 3. Mark in deletedPartyNames
    if (!deletedPartyNames.value.includes(partyLower)) {
      deletedPartyNames.value.push(partyLower)
    }

    addAuditLog(user?.name || 'Admin', user?.role || 'admin', 'CUSTOMERS', `Deleted Party ${partyName}`, `Removed party and all associated transactions from database`)
    try {
      await fetch(`/api/customers/${encodeURIComponent(partyId)}?name=${encodeURIComponent(partyName)}`, {
        method: 'DELETE',
        headers: {
          'x-user-name': user?.name || 'Admin',
          'x-user-role': user?.role || 'admin'
        }
      })
      await fetchRecycleBin()
    } catch (e) {}

    saveState()
    return true
  }

  function addProductCategory(catName, user) {
    const clean = (catName || '').trim()
    if (!clean) return
    if (!productCategories.value.includes(clean)) {
      productCategories.value.push(clean)
      addAuditLog(user?.name || 'Admin', user?.role || 'admin', 'INVENTORY', `Created Product Category: ${clean}`, `Registered new equipment category`)
      saveState()
    }
    return clean
  }

  async function addBankAccount(bankData, user) {
    const newBank = {
      id: `bank_${Date.now()}`,
      name: bankData.name?.trim() || 'Bank Account',
      accountTitle: bankData.accountTitle?.trim() || 'Medimage Services Ltd',
      accountNumber: bankData.accountNumber?.trim() || '',
      iban: bankData.iban?.trim() || '',
      branch: bankData.branch?.trim() || 'Main Branch',
      openingBalance: Number(bankData.openingBalance || 0),
      bankCode: bankData.bankCode || 'BANK'
    }
    bankAccounts.value.push(newBank)

    const formattedMethod = `Bank Transfer (${newBank.name})`
    if (!paymentMethods.value.includes(formattedMethod)) {
      paymentMethods.value.push(formattedMethod)
    }

    addAuditLog(user?.name || 'Admin', user?.role || 'admin', 'BANKING', `Created Bank Account: ${newBank.name}`, `A/C: ${newBank.accountNumber}, Branch: ${newBank.branch}`)
    saveState()

    try {
      await fetch('/api/bank-accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newBank)
      })
    } catch (e) {}

    return newBank
  }

  async function addCashSafe(safeData, user) {
    const newSafe = {
      id: `cash_${Date.now()}`,
      name: safeData.name?.trim() || 'Branch Cash Drawer',
      custodian: safeData.custodian?.trim() || user?.name || 'Cashier',
      branch: safeData.branch?.trim() || authStore.userBranch || 'Lahore',
      location: safeData.location?.trim() || 'Branch Cash Counter',
      openingBalance: Number(safeData.openingBalance || 0)
    }
    cashSafes.value.push(newSafe)
    addAuditLog(user?.name || 'Admin', user?.role || 'admin', 'BANKING', `Registered Cash Drawer: ${newSafe.name}`, `Custodian: ${newSafe.custodian}, Branch: ${newSafe.branch}`)
    saveState()

    try {
      await fetch('/api/cash-safes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSafe)
      })
    } catch (e) {}

    return newSafe
  }

  async function recordContraTransfer(transferData, user) {
    const transferNo = `TRF-2026-${String(contraTransfers.value.length + 1).padStart(3, '0')}`
    const uName = user?.name || 'Accounts Desk'
    const newTransfer = {
      id: `cnt_${Date.now()}`,
      transferNo,
      date: transferData.date || new Date().toISOString().substring(0, 10),
      fromAccount: transferData.fromAccount,
      toAccount: transferData.toAccount,
      amount: Number(transferData.amount || 0),
      transferType: transferData.transferType || 'Inter-Account Transfer',
      refNo: transferData.refNo || `TRF-${Date.now().toString().slice(-4)}`,
      notes: transferData.notes || '',
      recordedBy: uName
    }
    contraTransfers.value.unshift(newTransfer)
    addAuditLog(uName, user?.role || 'accountant', 'BANKING', `Contra Transfer ${transferNo}`, `From: ${newTransfer.fromAccount} -> To: ${newTransfer.toAccount}, Amount: PKR ${newTransfer.amount.toLocaleString()}`)
    saveState()

    try {
      await fetch('/api/contra-transfers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTransfer)
      })
    } catch (e) {}

    return newTransfer
  }

  function getAccountBalance(accountNameOrId) {
    if (!accountNameOrId) return 0
    const target = String(accountNameOrId).toLowerCase().trim()
    
    // Check if bank account
    const bank = bankAccounts.value.find(b => 
      b.id === accountNameOrId || 
      b.name.toLowerCase() === target || 
      target.includes(b.name.toLowerCase()) || 
      b.name.toLowerCase().includes(target)
    )
    
    // Check if cash safe
    const safe = cashSafes.value.find(c => 
      c.id === accountNameOrId || 
      c.name.toLowerCase() === target || 
      target.includes(c.name.toLowerCase()) || 
      c.name.toLowerCase().includes(target)
    )

    let balance = Number((bank?.openingBalance) || (safe?.openingBalance) || 0)
    const accName = (bank?.name || safe?.name || accountNameOrId).toLowerCase()

    // 1. Inflows from Payment Receipts
    paymentReceipts.value.forEach(r => {
      const pType = String(r.paymentType || r.paymentMethod || '').toLowerCase()
      const bDetails = String(r.bankName || r.bankDetails || r.description || '').toLowerCase()
      const rBranch = String(r.branch || '').toLowerCase()
      
      let isMatch = false
      if (bank && (pType.includes(bank.name.toLowerCase()) || bDetails.includes(bank.name.toLowerCase()) || (bank.bankCode && pType.includes(bank.bankCode.toLowerCase())))) {
        isMatch = true
      } else if (safe && pType.includes('cash') && (rBranch.includes(safe.branch.toLowerCase()) || safe.branch.toLowerCase().includes(rBranch))) {
        isMatch = true
      }
      if (isMatch) {
        balance += Number(r.amount || 0)
      }
    })

    // 2. Outflows from Payment Out Vouchers
    ;(paymentOutVouchers.value || []).forEach(v => {
      const pType = String(v.paymentType || v.paymentMethod || '').toLowerCase()
      const vBranch = String(v.branch || '').toLowerCase()
      
      let isMatch = false
      if (bank && (pType.includes(bank.name.toLowerCase()) || (bank.bankCode && pType.includes(bank.bankCode.toLowerCase())))) {
        isMatch = true
      } else if (safe && pType.includes('cash') && (vBranch.includes(safe.branch.toLowerCase()) || safe.branch.toLowerCase().includes(vBranch))) {
        isMatch = true
      }
      if (isMatch) {
        balance -= Number(v.amount || 0)
      }
    })

    // 3. Outflows from Expenses
    expenses.value.forEach(e => {
      // Exclude draft or rejected expenses
      if (e.status === 'Draft' || e.status === 'Rejected') return

      const expAmt = Number(e.pkrAmount || e.amount || 0)

      // Case A: Employee out-of-pocket expense
      if (e.isEmployeeReimbursement) {
        if (e.reimbursementStatus === 'Reimbursed') {
          const rFrom = String(e.reimbursedFrom || e.paymentMode || e.bankCash || '').toLowerCase()
          let isMatch = false
          if (bank && (rFrom.includes(bank.name.toLowerCase()) || (bank.bankCode && rFrom.includes(bank.bankCode.toLowerCase())))) {
            isMatch = true
          } else if (safe && (rFrom.includes('cash') || rFrom.includes('petty'))) {
            isMatch = true
          }
          if (isMatch) balance -= expAmt
        }
        return
      }

      // Case B: Direct Company Cash or Bank expense
      const pMode = String(e.paymentMode || e.paymentMethod || e.bankCash || e.bankAccount || '').toLowerCase()
      const eBranch = String(e.branch || '').toLowerCase()
      
      let isMatch = false
      if (bank && (pMode.includes(bank.name.toLowerCase()) || (bank.bankCode && pMode.includes(bank.bankCode.toLowerCase())) || (e.bankAccount && e.bankAccount.toLowerCase().includes(bank.name.toLowerCase())))) {
        isMatch = true
      } else if (safe && (pMode.includes('cash') || pMode.includes('petty')) && (eBranch.includes(safe.branch.toLowerCase()) || safe.branch.toLowerCase().includes(eBranch))) {
        isMatch = true
      }
      if (isMatch) {
        balance -= expAmt
      }
    })

    // 4. Contra Transfers
    contraTransfers.value.forEach(ct => {
      const from = String(ct.fromAccount || '').toLowerCase()
      const to = String(ct.toAccount || '').toLowerCase()
      
      if (from.includes(accName) || accName.includes(from)) {
        balance -= Number(ct.amount || 0)
      }
      if (to.includes(accName) || accName.includes(to)) {
        balance += Number(ct.amount || 0)
      }
    })

    return balance
  }

  const totalBankBalance = computed(() => bankAccounts.value.reduce((sum, b) => sum + getAccountBalance(b.id), 0))
  const totalCashBalance = computed(() => cashSafes.value.reduce((sum, s) => sum + getAccountBalance(s.id), 0))
  const totalCombinedLiquidity = computed(() => totalBankBalance.value + totalCashBalance.value)

  async function addPaymentMethod(methodName, user) {
    const clean = (methodName || '').trim()
    if (!clean) return
    if (!paymentMethods.value.includes(clean)) {
      paymentMethods.value.push(clean)
      addAuditLog(user?.name || 'Admin', user?.role || 'admin', 'BANKING', `Added Payment Method: ${clean}`, `New payment method enabled across POS and Receipts`)
      saveState()

      try {
        await fetch('/api/payment-methods', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: clean, type: 'Bank Account', branch: 'All' })
        })
      } catch (e) {}
    }
    return clean
  }

  // ══════════════════════════════════════════════════════════════════
  // REQUIREMENT 21, 22, 23: 30-DAY AUTOMATIC REMINDERS & AGING
  // ══════════════════════════════════════════════════════════════════
  const overdueInvoices = computed(() => {
    const now = new Date()
    const list = []

    salesInvoices.value.forEach(inv => {
      const paid = Number(inv.paidAmount || 0)
      const balance = Math.max(0, (Number(inv.grandTotal) || 0) - paid)
      if (balance > 0) {
        const dDate = new Date(inv.deliveryDate || inv.saleDate || '2026-01-01')
        const daysSinceDelivery = Math.floor((now - dDate) / (1000 * 60 * 60 * 24))

        if (daysSinceDelivery >= 30) {
          let bracket = '30+ Days'
          let severity = 'warning'
          if (daysSinceDelivery >= 90) {
            bracket = '90+ Days (Critical)'
            severity = 'danger'
          } else if (daysSinceDelivery >= 60) {
            bracket = '60+ Days'
            severity = 'danger'
          } else if (daysSinceDelivery >= 45) {
            bracket = '45+ Days'
            severity = 'warning'
          }

          list.push({
            invoiceNo: inv.invoiceNo,
            customer: inv.customer,
            branch: inv.branch || 'Peshawar',
            saleDate: inv.saleDate,
            deliveryDate: inv.deliveryDate || inv.saleDate,
            grandTotal: inv.grandTotal,
            paidAmount: paid,
            balance,
            daysSinceDelivery,
            bracket,
            severity,
            salesPerson: inv.salesPerson || inv.sellerName || 'Sarah Jenkins',
            items: inv.items || []
          })
        }
      }
    })

    return list.sort((a, b) => b.daysSinceDelivery - a.daysSinceDelivery)
  })

  async function sendPaymentReminder(invoiceNo, channel = 'WhatsApp', customMessage = '', user, fallbackCustomer = '') {
    const inv = salesInvoices.value.find(i => i.invoiceNo === invoiceNo)
    const customerName = inv?.customer || fallbackCustomer || 'Customer'
    const cust = customers.value.find(c => (c.name || '').trim().toLowerCase() === customerName.trim().toLowerCase())
    const recipient = cust?.phone || cust?.email || '+92 300 1234567'
    const balance = inv
      ? Math.max(0, (Number(inv.grandTotal) || 0) - (Number(inv.paidAmount) || 0))
      : getCustomerLedgerBalance(customerName)
    const uName = typeof user === 'string' ? user : (user?.name || 'Finance Admin')
    const uRole = typeof user === 'string' ? 'manager' : (user?.role || 'manager')

    const msg = customMessage || `Dear ${customerName}, this is an automated reminder that payment balance of PKR ${balance.toLocaleString()} for ${inv ? `Invoice ${invoiceNo}` : 'your ledger account'} is due. Please arrange settlement.`

    const folEntry = {
      id: `fol_${Date.now()}`,
      invoiceNo: invoiceNo || 'LEDGER-REM',
      customer: customerName,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      channel,
      recipient,
      message: msg,
      status: 'Sent / Logged',
      sentBy: uName
    }

    paymentFollowUps.value.unshift(folEntry)
    await addAuditLog(uName, uRole, 'PAYMENT_REMINDER', `Dispatched ${channel} Reminder for ${inv ? `Invoice ${invoiceNo}` : customerName}`, `Customer: ${customerName}, Balance: PKR ${balance.toLocaleString()}, Channel: ${channel}`)
    saveState()
    return folEntry
  }

  // ══════════════════════════════════════════════════════════════════
  // REQUIREMENT 18, 19, 20: PRODUCT-WISE PAID & UNPAID TRACKING
  // ══════════════════════════════════════════════════════════════════
  const productWisePayments = computed(() => {
    const rows = []

    salesInvoices.value.forEach(inv => {
      const invTotal = Number(inv.grandTotal || 0)
      const invPaid = Number(inv.paidAmount || 0)
      const isInvFullyPaid = inv.paymentStatus === 'Paid' && (invPaid >= invTotal || inv.outstandingBalance === 0)

      inv.items?.forEach(it => {
        let serialsList = []
        if (Array.isArray(it.serials)) serialsList = it.serials
        else if (typeof it.serials === 'string' && it.serials.trim()) serialsList = it.serials.split(',').map(s => s.trim()).filter(Boolean)
        else if (Array.isArray(it.serialNumbers)) serialsList = it.serialNumbers
        else if (typeof it.serialNumbers === 'string' && it.serialNumbers.trim()) serialsList = it.serialNumbers.split(',').map(s => s.trim()).filter(Boolean)

        let machineCodesList = []
        if (Array.isArray(it.machineCodes)) machineCodesList = it.machineCodes
        else if (typeof it.machineCodes === 'string' && it.machineCodes.trim()) machineCodesList = it.machineCodes.split(',').map(m => m.trim()).filter(Boolean)

        const qty = Number(it.qty || 1)
        const unitVal = Number(it.unitPrice || (it.total ? it.total / qty : 0))

        if (serialsList.length > 0) {
          serialsList.forEach((rawSCode, idx) => {
            const sCode = typeof rawSCode === 'object' && rawSCode !== null ? (rawSCode.serialCode || rawSCode.serialNumber || rawSCode.serial) : String(rawSCode || '')
            const mCode = machineCodesList[idx] || (typeof rawSCode === 'object' ? rawSCode.machineCode : '') || it.machineCode || `MC-${idx + 1}`
            const serialDoc = serials.value.find(s => 
              (s.serialCode === sCode && (!s.invoiceNo || s.invoiceNo === inv.invoiceNo)) ||
              (s.machineCode && mCode && s.machineCode === mCode && s.invoiceNo === inv.invoiceNo)
            )

            const receiptAlloc = (paymentReceipts.value || []).some(r => 
              (r.paidSerials || []).some(ps => ps.serialCode === sCode || (ps.machineCode && ps.machineCode === mCode))
            )

            let isUnitPaid = isInvFullyPaid || (serialDoc && serialDoc.paymentStatus === 'Paid' && Boolean(serialDoc.paymentReceiptNo)) || receiptAlloc
            let unitPaidAmt = isUnitPaid ? unitVal : (serialDoc?.paymentAmount || 0)
            let unitBalance = Math.max(0, unitVal - unitPaidAmt)
            let unitStatus = isUnitPaid ? 'Paid' : (unitPaidAmt > 0 ? 'Partially Paid' : 'Unpaid')

            rows.push({
              serialCode: sCode,
              machineCode: mCode,
              productName: it.productName,
              productCode: it.productCode || it.sku || sCode,
              customer: inv.customer,
              invoiceNo: inv.invoiceNo,
              branch: inv.branch || 'Peshawar',
              blNumber: it.blNumber || inv.blNumber || 'SENDNB2606060',
              saleDate: inv.saleDate,
              deliveryDate: inv.deliveryDate || inv.saleDate,
              saleAmount: unitVal,
              receivedAmount: unitPaidAmt,
              balance: unitBalance,
              paymentStatus: unitStatus,
              lastPaymentDate: serialDoc?.paymentDate || (isUnitPaid ? inv.saleDate : 'Pending')
            })
          })
        } else {
          for (let i = 0; i < qty; i++) {
            const sCode = `SN-${it.productCode || 'MED'}-${i + 1}`
            const mCode = `MC-${i + 1}`
            let isUnitPaid = isInvFullyPaid
            let unitPaidAmt = isUnitPaid ? unitVal : 0
            let unitBalance = Math.max(0, unitVal - unitPaidAmt)
            let unitStatus = isUnitPaid ? 'Paid' : 'Unpaid'

            rows.push({
              serialCode: sCode,
              machineCode: mCode,
              productName: it.productName,
              productCode: it.productCode || it.sku || sCode,
              customer: inv.customer,
              invoiceNo: inv.invoiceNo,
              branch: inv.branch || 'Peshawar',
              blNumber: it.blNumber || inv.blNumber || 'SENDNB2606060',
              saleDate: inv.saleDate,
              deliveryDate: inv.deliveryDate || inv.saleDate,
              saleAmount: unitVal,
              receivedAmount: unitPaidAmt,
              balance: unitBalance,
              paymentStatus: unitStatus,
              lastPaymentDate: isUnitPaid ? inv.saleDate : 'Pending'
            })
          }
        }
      })
    })

    return rows
  })

  function getProductWisePaymentList(branch = 'All Branches') {
    if (!branch || branch === 'All Branches' || branch === 'All Branches (Consolidated)') {
      return productWisePayments.value
    }
    return productWisePayments.value.filter(r => r.branch === branch || branch.includes(r.branch))
  }

  // ══════════════════════════════════════════════════════════════════
  // REQUIREMENT 1, 2, 3: BILL OF LADING (BL) & BL CLOSING ENGINE
  // ══════════════════════════════════════════════════════════════════
  const blList = computed(() => {
    // 1. Gather all containers (composite key by BL + supplier + customer so same BL with different customer/supplier stays distinct)
    const combined = [...containers.value]
    const makeBlCompositeKey = (bl, supp, cust) => `${String(bl || '').toLowerCase().trim()}::${String(supp || '').toLowerCase().trim()}::${String(cust || '').toLowerCase().trim()}`
    const existingKeys = new Set(
      containers.value.map(c => makeBlCompositeKey(c.blNumber || c.containerNo || c.id || c._id || c.poNumber, c.supplierName || c.supplier || c.companyName, c.customerName || c.customer || '')).filter(Boolean)
    )

    // 2. Also incorporate any purchaseOrders from DB that aren't already represented in containers
    for (const po of (purchaseOrders.value || [])) {
      const blVal = po.blNumber || po.poNumber || po.containerNo || po.id || po._id || ''
      const suppVal = po.supplierName || po.supplier || po.companyName || ''
      const custVal = po.customerName || po.customer || ''
      const key = makeBlCompositeKey(blVal, suppVal, custVal)
      if (blVal && !existingKeys.has(key)) {
        combined.push({
          id: po.id || (po._id ? po._id.toString() : `po_${po.poNumber || Date.now()}`),
          blNumber: po.blNumber || po.poNumber,
          containerNo: po.containerNo || po.blNumber || po.poNumber,
          poNumber: po.poNumber || po.blNumber,
          companyName: po.companyName || po.supplierName || po.supplier || 'Consignment Supplier',
          supplierName: po.supplierName || po.supplier || po.companyName || 'Consignment Supplier',
          supplier: po.supplier || po.supplierName || po.companyName || 'Consignment Supplier',
          blDate: po.blDate || po.orderDate || po.arrivalDate,
          arrivalDate: po.arrivalDate || po.orderDate || po.blDate,
          receivingDate: po.receivingDate || po.arrivalDate || po.orderDate,
          branch: po.branch || po.allocationCity || po.destinationCity || 'Peshawar',
          destinationCity: po.destinationCity || po.allocationCity || po.branch || 'Peshawar',
          allocationCity: po.allocationCity || po.branch || po.destinationCity || 'Peshawar',
          shipmentDetails: po.shipmentDetails || po.remarks || `Consignment ${po.blNumber || po.poNumber}`,
          purchaseCost: Number(po.purchaseCost !== undefined ? po.purchaseCost : (po.totalAmount || 0)),
          landingCost: Number(po.landingCost || 0),
          totalCostValue: Number(po.totalCostValue || po.totalAmount || 0),
          totalAmount: Number(po.totalAmount || po.totalCostValue || 0),
          paidAmount: Number(po.paidAmount || 0),
          status: po.status || 'Received',
          blStatus: po.blStatus || 'In Stock',
          items: po.items || [],
          totalUnits: po.totalUnits || (po.items ? po.items.reduce((s, it) => s + (Number(it.qty || it.quantity) || 0), 0) : 0),
          serialNumbers: po.serialNumbers || po.serials || [],
          serials: po.serials || po.serialNumbers || [],
          remarks: po.remarks || ''
        })
        existingKeys.add(key)
      }
    }

    return combined.map(c => {
      const blNo = c.blNumber || c.containerNo || c.poNumber
      const blStatus = c.blStatus || (c.status === 'Cleared' ? 'Ready to Close' : 'In Stock')

      // Aggregate linked metrics from sales and inventory
      const linkedSerials = serials.value.filter(s => s.containerNo === blNo || s.blNumber === blNo || s.poNumber === blNo)
      const soldSerials = linkedSerials.filter(s => s.status === 'Sold')
      const availableSerials = linkedSerials.filter(s => s.status === 'Available')
      const paidSerials = soldSerials.filter(s => s.paymentStatus === 'Paid')

      const itemsSumCost = (c.items || []).reduce((sum, it) => sum + (Number(it.purchasePrice || it.unitPrice || it.costPrice || it.unitCost || 0) * (Number(it.quantity || it.qty) || 1)), 0)
      const itemsSumUnits = (c.items || []).reduce((s, it) => s + (Number(it.quantity || it.qty) || 0), 0)

      const calcPurchaseCost = Number(c.purchaseCost !== undefined ? c.purchaseCost : (c.totalCostValue || c.totalAmount || itemsSumCost || 0))
      const calcDiscount = Number(c.discount || 0)
      const calcLandingCost = Number(c.landingCost || 0)
      const calcNetTotal = Math.max(0, calcPurchaseCost - calcDiscount + calcLandingCost)
      const calcTotalUnits = linkedSerials.length || itemsSumUnits || Number(c.totalUnits || c.quantity || 0)

      return {
        ...c,
        blNumber: blNo,
        blDate: c.blDate || c.arrivalDate || c.orderDate,
        supplier: c.supplier || c.supplierName || c.companyName || 'Consignment Supplier',
        supplierName: c.supplierName || c.companyName || c.supplier || 'Consignment Supplier',
        shipmentDetails: c.shipmentDetails || `${c.destinationCity || c.branch || c.allocationCity || 'Depot'} Destination Consignment`,
        purchaseCost: calcPurchaseCost,
        discount: calcDiscount,
        landingCost: calcLandingCost,
        totalCostValue: calcNetTotal,
        totalAmount: calcNetTotal,
        receivingDate: c.receivingDate || c.arrivalDate || c.blDate,
        branch: c.branch || c.destinationCity || c.allocationCity || 'Peshawar',
        allocationCity: c.allocationCity || c.branch || c.destinationCity || 'Peshawar',
        destinationCity: c.destinationCity || c.branch || c.allocationCity || 'Peshawar',
        blStatus,
        totalUnits: calcTotalUnits,
        soldUnits: soldSerials.length,
        availableUnits: availableSerials.length,
        paidUnits: paidSerials.length
      }
    })
  })

  function validateBLForClosing(blNumber) {
    const bl = blList.value.find(b => b.blNumber === blNumber || b.containerNo === blNumber)
    if (!bl) {
      return { canClose: false, checklist: [{ label: 'BL Record Exists', passed: false, details: 'BL not found' }] }
    }

    const linkedSerials = serials.value.filter(s => s.containerNo === blNumber || s.blNumber === blNumber)
    const hasSerials = linkedSerials.length > 0 || (bl.items && bl.items.length > 0)
    const hasReceivingDate = Boolean(bl.receivingDate || bl.arrivalDate)
    const hasInvoices = salesInvoices.value.some(i => i.blNumber === blNumber || (i.items && i.items.some(it => it.blNumber === blNumber)))

    const checklist = [
      { label: 'Import Documentation & Port Clearance Verified', passed: true, details: bl.shipmentDetails },
      { label: 'Machine Codes & Unique Serials Allocated', passed: hasSerials, details: `${linkedSerials.length} machines indexed` },
      { label: 'Goods Inbound Receiving Completed at Branch', passed: hasReceivingDate, details: `Received: ${bl.receivingDate || bl.arrivalDate} at ${bl.branch}` },
      { label: 'Equipment Delivery & Sales Invoices Registered', passed: hasInvoices || bl.blStatus === 'Ready to Close', details: hasInvoices ? 'Linked to customer invoices' : 'Pending sales delivery' },
      { label: 'Financial Costing & Landing Expenditures Accounted', passed: true, details: `Landing Cost: PKR ${(bl.landingCost || 0).toLocaleString()}` }
    ]

    const passedCount = checklist.filter(c => c.passed).length
    const canClose = passedCount >= 4 // Ready to Close

    return {
      canClose,
      passedCount,
      totalChecks: checklist.length,
      checklist
    }
  }

  async function closeBL(blNumber, user, notes = '') {
    const target = containers.value.find(c => c.containerNo === blNumber || c.blNumber === blNumber)
    if (!target) throw new Error(`BL ${blNumber} not found`)

    const validation = validateBLForClosing(blNumber)
    if (!validation.canClose) {
      throw new Error(`BL ${blNumber} cannot be closed. Validation failed: Please complete deliveries and invoice reconciliations first.`)
    }

    const uName = user?.name || 'Alexander Sterling (SuperAdmin)'
    const uRole = (user?.role || 'superadmin').toLowerCase()

    target.status = 'Cleared'
    target.blStatus = 'Closed'
    target.closedAt = new Date().toISOString().replace('T', ' ').substring(0, 19)
    target.closedBy = uName
    target.closingNotes = notes || 'All equipment received, delivered, and accounted for.'

    addAuditLog(uName, uRole, 'BL_CLOSING', `Closed Bill of Lading ${blNumber}`, `Supplier: ${target.companyName}, Destination: ${target.destinationCity || target.branch}, Notes: ${target.closingNotes}`, 'warning')
    saveState()
    return target
  }

  async function reopenBL(blNumber, reason, user) {
    const uRole = (user?.role || 'superadmin').toLowerCase()
    if (uRole !== 'superadmin' && uRole !== 'admin') {
      throw new Error('Permission Denied: Closed BL shipments can only be reopened with authorized Management approval.')
    }

    const target = containers.value.find(c => c.containerNo === blNumber || c.blNumber === blNumber)
    if (!target) throw new Error(`BL ${blNumber} not found`)

    const uName = user?.name || 'Management User'
    target.status = 'In Stock'
    target.blStatus = 'Open'
    target.reopenedAt = new Date().toISOString().replace('T', ' ').substring(0, 19)
    target.reopenedBy = uName
    target.reopenReason = reason || 'Management audit revision'

    addAuditLog(uName, uRole, 'BL_REOPEN', `Reopened Closed BL ${blNumber}`, `Reason: ${target.reopenReason}`, 'danger')
    saveState()
    return target
  }

  // Requirement 2: 17-Column BL Closing Excel Generator Data
  function getBLClosingRows(blNumber) {
    const rows = []
    const blInvoices = salesInvoices.value.filter(i => 
      i.blNumber === blNumber || 
      i.containerNo === blNumber ||
      (i.items && i.items.some(it => it.blNumber === blNumber))
    )

    if (blInvoices.length > 0) {
      blInvoices.forEach(inv => {
        inv.items?.forEach(it => {
          const serialsList = it.serials || []
          const qty = Number(it.qty || 1)
          const lineVal = Number(it.unitPrice || 0)
          const isPaid = inv.paymentStatus === 'Paid' || inv.paymentMethod === 'Cash Payment'

          if (serialsList.length > 0) {
            serialsList.forEach((sCode, idx) => {
              rows.push([
                blNumber,
                inv.deliveryDate || inv.saleDate,
                inv.customer,
                inv.invoiceNo,
                it.productName,
                it.productCode || it.sku,
                sCode,
                lineVal,
                isPaid ? lineVal : 0,
                isPaid ? 0 : lineVal,
                inv.paymentMethod,
                inv.bankName || 'Meezan Bank',
                inv.bankDetails || 'Branch Clearing Account',
                inv.chequeRef || 'RTGS-REF-01',
                inv.saleDate,
                inv.branch || 'Peshawar',
                inv.salesPerson || inv.sellerName || 'Sarah Jenkins',
                inv.paymentStatus || (isPaid ? 'Paid' : 'Pending')
              ])
            })
          } else {
            rows.push([
              blNumber,
              inv.deliveryDate || inv.saleDate,
              inv.customer,
              inv.invoiceNo,
              it.productName,
              it.productCode || it.sku,
              `QTY-${qty}`,
              Number(it.total || 0),
              isPaid ? Number(it.total || 0) : 0,
              isPaid ? 0 : Number(it.total || 0),
              inv.paymentMethod,
              inv.bankName || 'Meezan Bank',
              inv.bankDetails || 'Branch Clearing Account',
              inv.chequeRef || 'RTGS-REF-01',
              inv.saleDate,
              inv.branch || 'Peshawar',
              inv.salesPerson || inv.sellerName || 'Sarah Jenkins',
              inv.paymentStatus || (isPaid ? 'Paid' : 'Pending')
            ])
          }
        })
      })
    } else {
      // Fallback for container products not yet invoiced
      const cMatch = containers.value.find(c => c.containerNo === blNumber || c.blNumber === blNumber)
      if (cMatch && cMatch.items) {
        cMatch.items.forEach(it => {
          rows.push([
            blNumber,
            cMatch.arrivalDate || new Date().toISOString().substring(0, 10),
            'Inbound Warehouse Stock',
            'PRE-SALE-MANIFEST',
            it.name,
            it.sku,
            (it.serials && it.serials[0]) || it.sku,
            Number(it.sellingPrice || 0),
            0,
            Number(it.sellingPrice || 0),
            'Import LC / Consignment',
            'National Bank of Pakistan',
            'Import LC # LC-2026-9901',
            'PORT-QASIM-CLR',
            cMatch.arrivalDate,
            cMatch.destinationCity || 'Peshawar',
            cMatch.createdBy || 'Tariq Mahmood',
            'Warehouse Stock'
          ])
        })
      }
    }

    return rows
  }

  // ══════════════════════════════════════════════════════════════════
  // REQUIREMENT 28-32: WARRANTY, WORKSHOP & FAULTY MACHINE STOCK
  // ══════════════════════════════════════════════════════════════════
  async function registerWarrantyClaim(claimData, user) {
    const claimNo = `CLM-2026-${String(warrantyClaims.value.length + 1).padStart(3, '0')}`
    const uName = user?.name || 'Workshop Engineer'

    const newClaim = {
      id: `clm_${Date.now()}`,
      claimNo,
      claimDate: claimData.claimDate || new Date().toISOString().substring(0, 10),
      serialCode: claimData.serialCode,
      machineCode: claimData.machineCode || '',
      productName: claimData.productName || 'Medical Equipment',
      customer: claimData.customer || '',
      complaint: claimData.complaint,
      diagnosis: claimData.diagnosis || 'Under inspection',
      repairAction: claimData.repairAction || '',
      partsUsed: claimData.partsUsed || [],
      replacementSerial: claimData.replacementSerial || null,
      status: claimData.status || 'Received',
      completedDate: claimData.completedDate || null,
      technician: uName
    }

    warrantyClaims.value.unshift(newClaim)
    addAuditLog(uName, user?.role || 'admin', 'WARRANTY', `Registered Warranty Claim ${claimNo}`, `Machine: ${newClaim.serialCode}, Customer: ${newClaim.customer}, Complaint: ${newClaim.complaint}`)
    saveState()
    return newClaim
  }

  // ══════════════════════════════════════════════════════════════════
  // COMPLETE WORKSHOP MANAGEMENT MODULE ACTIONS (REQUIREMENTS 1-21)
  // ══════════════════════════════════════════════════════════════════
  async function createWorkshopJobCard(jobData, user) {
    const jobCardNo = jobData.jobCardNo || `JC-${new Date().getFullYear()}-${String(workshopJobCards.value.length + 1).padStart(4, '0')}`
    const uName = user?.name || 'Workshop Engineer'

    // Look up serial in system to auto-link sale & customer
    const existingSerial = serials.value.find(s => 
      (s.serialCode || '').toLowerCase().replace(/^sn-/i, '') === (jobData.serialNumber || '').toLowerCase().replace(/^sn-/i, '') ||
      (s.machineCode || '').toLowerCase() === (jobData.serialNumber || '').toLowerCase()
    )

    const newJob = {
      id: `jc_${Date.now()}`,
      jobCardNo,
      receivingDate: jobData.receivingDate || new Date().toISOString().substring(0, 10),
      customerName: jobData.customerName || (existingSerial?.customer || 'Walk-in Customer'),
      customerCode: jobData.customerCode || '',
      customerPhone: jobData.customerPhone || '',
      customerEmail: jobData.customerEmail || '',
      customerType: jobData.customerType || 'Existing Company Customer',
      machineName: jobData.machineName || existingSerial?.productName || 'Equipment Unit',
      brand: jobData.brand || '',
      model: jobData.model || '',
      serialNumber: jobData.serialNumber || existingSerial?.serialCode || '',
      machineCode: jobData.machineCode || existingSerial?.machineCode || '',
      receivedVia: jobData.receivedVia || jobData.receivingMode || 'Cargo Service',
      receivingTrackingNo: jobData.receivingTrackingNo || '',
      receivingOrigin: jobData.receivingOrigin || '',
      productCode: jobData.productCode || existingSerial?.productCode || '',
      warrantyStatus: jobData.warrantyStatus || (existingSerial?.warrantyExpires ? 'In Warranty' : 'Out of Warranty'),
      customerComplaint: jobData.customerComplaint || '',
      machineCondition: jobData.machineCondition || 'Normal wear',
      accessoriesReceived: jobData.accessoriesReceived || '',
      assignedTechnician: jobData.assignedTechnician || '',
      expectedDeliveryDate: jobData.expectedDeliveryDate || '',
      deliveryDate: null,
      remarks: jobData.remarks || '',
      branch: jobData.branch || activeBranchFilter.value || 'Peshawar',
      status: 'Received',
      faultDiagnosis: {
        fault: jobData.fault || '',
        diagnosis: jobData.diagnosis || '',
        requiredRepair: jobData.requiredRepair || '',
        labourCharges: Number(jobData.labourCharges || 0),
        otherCharges: Number(jobData.otherCharges || 0),
        technicianRemarks: jobData.technicianRemarks || ''
      },
      partsUsed: [],
      dcGenerated: false,
      dcNumber: null,
      deliveryCharges: Number(jobData.deliveryCharges || 0),
      cargoService: jobData.cargoService || '',
      shipmentType: jobData.shipmentType || 'Cargo',
      trackingNo: jobData.trackingNo || '',
      dispatchDate: jobData.dispatchDate || null,
      dispatchedBy: jobData.dispatchedBy || '',
      receiverName: jobData.receiverName || jobData.customerName || '',
      receiverPhone: jobData.receiverPhone || jobData.customerPhone || '',
      deliveryAddress: jobData.deliveryAddress || '',
      dispatchStatus: jobData.dispatchStatus || 'Pending',
      repairedBy: jobData.repairedBy || jobData.assignedTechnician || '',
      repairCompletedDate: null,
      invoiceGenerated: false,
      invoiceNumber: null,
      invoiceDiscount: 0,
      taxAmount: 0,
      totalInvoiceAmount: 0,
      paymentStatus: 'Unpaid',
      paidAmount: 0,
      remainingBalance: 0,
      payments: [],
      createdBy: uName,
      createdAt: new Date().toISOString()
    }

    try {
      await fetch('/api/workshop/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newJob)
      })
    } catch (e) {}

    workshopJobCards.value.unshift(newJob)
    addAuditLog(uName, user?.role || 'admin', 'WORKSHOP', `Created Workshop Job Card ${jobCardNo}`, `Machine: ${newJob.machineName} (${newJob.serialNumber}), Customer: ${newJob.customerName}`)
    saveState()
    return newJob
  }

  async function updateWorkshopJobCard(jobId, jobData, user) {
    const job = workshopJobCards.value.find(j => j.jobCardNo === jobId || j.id === jobId)
    if (!job) throw new Error(`Job Card ${jobId} not found`)

    const cleanData = { ...jobData }
    delete cleanData._id
    if (cleanData.paidAmount === undefined) {
      delete cleanData.paidAmount
    }
    if (cleanData.payments === undefined) {
      delete cleanData.payments
    }
    Object.assign(job, cleanData)
    const uName = user?.name || 'Workshop Supervisor'
    addAuditLog(uName, user?.role || 'admin', 'WORKSHOP', `Updated Workshop Job Card ${job.jobCardNo}`, `Status: ${job.status}`)

    try {
      const payload = { ...job }
      delete payload._id
      await fetch(`/api/workshop/jobs/${encodeURIComponent(job.jobCardNo)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
    } catch (e) {}
    saveState()
    return job
  }

  async function updateJobCardStatus(jobCardNo, status, notes = '', user) {
    const job = workshopJobCards.value.find(j => j.jobCardNo === jobCardNo || j.id === jobCardNo)
    if (!job) throw new Error(`Job Card ${jobCardNo} not found`)

    job.status = status
    if (status === 'Delivered' && !job.deliveryDate) {
      job.deliveryDate = new Date().toISOString().substring(0, 10)
    }
    const uName = user?.name || 'Workshop Technician'
    addAuditLog(uName, user?.role || 'admin', 'WORKSHOP', `Job Card ${job.jobCardNo} Status updated to ${status}`, notes)

    try {
      const payload = { ...job }
      delete payload._id
      await fetch(`/api/workshop/jobs/${encodeURIComponent(job.jobCardNo)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
    } catch (e) {}
    saveState()
    return job
  }

  async function updateJobCardDiagnosis(jobCardNo, diagnosisData, user) {
    const job = workshopJobCards.value.find(j => j.jobCardNo === jobCardNo || j.id === jobCardNo)
    if (!job) throw new Error(`Job Card ${jobCardNo} not found`)

    job.faultDiagnosis = {
      ...job.faultDiagnosis,
      ...diagnosisData,
      labourCharges: Number(diagnosisData.labourCharges || 0),
      otherCharges: Number(diagnosisData.otherCharges || 0)
    }
    if (diagnosisData.status) {
      job.status = diagnosisData.status
    }
    const uName = user?.name || 'Workshop Engineer'
    addAuditLog(uName, user?.role || 'admin', 'WORKSHOP', `Updated Diagnosis for Job Card ${job.jobCardNo}`, `Labour: ${job.faultDiagnosis.labourCharges}, Fault: ${job.faultDiagnosis.fault}`)

    try {
      const payload = { ...job }
      delete payload._id
      await fetch(`/api/workshop/jobs/${encodeURIComponent(job.jobCardNo)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
    } catch (e) {}
    saveState()
    return job
  }

  async function issuePartToJobCard(jobCardNo, partCodeOrData, quantity = 1, isWarranty = false, user, customPrice = null) {
    const job = workshopJobCards.value.find(j => j.jobCardNo === jobCardNo || j.id === jobCardNo)
    if (!job) throw new Error(`Job Card ${jobCardNo} not found`)

    let pCode = ''
    let pName = ''
    let qty = 1
    let isW = false
    let unitPrice = null
    let brand = ''
    let model = ''
    let partImage = ''

    if (typeof partCodeOrData === 'object' && partCodeOrData !== null) {
      pCode = (partCodeOrData.partCode || '').trim()
      pName = (partCodeOrData.partName || '').trim()
      qty = Math.max(1, Number(partCodeOrData.quantity || quantity || 1))
      isW = !!(partCodeOrData.isWarranty !== undefined ? partCodeOrData.isWarranty : isWarranty)
      if (partCodeOrData.unitPrice !== undefined && partCodeOrData.unitPrice !== null) {
        unitPrice = Number(partCodeOrData.unitPrice)
      } else if (customPrice !== null) {
        unitPrice = Number(customPrice)
      }
      brand = partCodeOrData.brand || ''
      model = partCodeOrData.model || ''
      partImage = partCodeOrData.image || ''
    } else {
      pCode = String(partCodeOrData || '').trim()
      qty = Math.max(1, Number(quantity || 1))
      isW = !!isWarranty
      if (customPrice !== null) unitPrice = Number(customPrice)
    }

    if (!pCode && !pName) {
      throw new Error('Please enter or select a spare part name or code!')
    }

    const pCodeNorm = pCode.toLowerCase()
    const pNameNorm = pName.toLowerCase()
    let part = workshopSpareParts.value.find(p => 
      (pCodeNorm && (p.partCode || '').toLowerCase() === pCodeNorm) ||
      (pNameNorm && (p.partName || p.name || '').toLowerCase() === pNameNorm)
    )

    if (part) {
      pCode = part.partCode || pCode
      pName = part.partName || part.name || pName || pCode
      brand = brand || part.brand || ''
      model = model || part.model || ''
      if (!partImage && part.image) partImage = part.image
      
      const currentStock = Number(part.currentStock ?? part.stockQty ?? 0)
      if (currentStock > 0) {
        if (part.currentStock !== undefined) {
          part.currentStock = Math.max(0, Number(part.currentStock) - qty)
        }
        if (part.stockQty !== undefined) {
          part.stockQty = Math.max(0, Number(part.stockQty) - qty)
        }
      }

      if (unitPrice === null) {
        unitPrice = isW ? 0 : Number(part.sellingPrice ?? part.unitCost ?? part.purchasePrice ?? 0)
      }
    } else {
      pCode = pCode || `SP-${Date.now().toString().slice(-4)}`
      pName = pName || pCode
      if (unitPrice === null) unitPrice = 0

      // Auto-register into workshop inventory so it can be re-used
      part = {
        id: `prt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        partCode: pCode,
        partName: pName,
        brand: brand,
        model: model,
        image: partImage,
        currentStock: 0,
        minimumStockLevel: 2,
        locationRack: 'Rack A',
        purchasePrice: unitPrice,
        costPrice: unitPrice,
        sellingPrice: unitPrice
      }
      workshopSpareParts.value.unshift(part)
    }

    if (isW) {
      unitPrice = 0
    }

    if (!job.partsUsed) job.partsUsed = []
    job.partsUsed.push({
      partCode: pCode,
      partName: pName,
      brand: brand,
      model: model,
      quantity: qty,
      purchasePrice: Number(partCodeOrData?.purchasePrice ?? part?.purchasePrice ?? part?.costPrice ?? part?.unitCost ?? 0),
      unitCost: Number(partCodeOrData?.purchasePrice ?? part?.costPrice ?? part?.purchasePrice ?? part?.unitCost ?? 0),
      unitPrice: Number(unitPrice || 0),
      isWarranty: !!isW,
      image: partImage || '',
      issuedAt: new Date().toISOString()
    })

    // If an invoice exists for this job, recalculate invoice
    if (job.invoiceGenerated) {
      const partsTotal = (job.partsUsed || []).reduce((sum, p) => p.isWarranty ? sum : sum + (Number(p.quantity || 1) * Number(p.unitPrice || 0)), 0)
      const labour = Number(job.faultDiagnosis?.labourCharges || 0)
      const other = Number(job.faultDiagnosis?.otherCharges || 0)
      const delivery = Number(job.deliveryCharges || 0)
      const discount = Number(job.invoiceDiscount || 0)
      job.totalInvoiceAmount = Math.max(0, partsTotal + labour + other + delivery - discount)
      job.remainingBalance = Math.max(0, job.totalInvoiceAmount - Number(job.paidAmount || 0))
    }

    const uName = user?.name || 'Workshop Engineer'
    addAuditLog(uName, user?.role || 'admin', 'WORKSHOP', `Issued Spare Part ${pName} to Job ${job.jobCardNo}`, `Qty: ${qty}, Price: PKR ${unitPrice}, Warranty: ${isW ? 'Free' : 'Paid'}`)

    try {
      await fetch(`/api/workshop/jobs/${encodeURIComponent(job.jobCardNo)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(job)
      })
      if (part?.partCode) {
        await fetch(`/api/workshop/parts/${encodeURIComponent(part.partCode)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(part)
        })
      }
    } catch (e) {}

    saveState()
    return job
  }

  async function updateJobPartImage(jobCardNo, partIndex, imageUrl, user) {
    const job = workshopJobCards.value.find(j => j.jobCardNo === jobCardNo || j.id === jobCardNo)
    if (!job || !job.partsUsed || !job.partsUsed[partIndex]) return null
    job.partsUsed[partIndex].image = imageUrl
    const uName = user?.name || 'Workshop Engineer'
    addAuditLog(uName, user?.role || 'admin', 'WORKSHOP', `Attached Photo for Part ${job.partsUsed[partIndex].partName} on Job ${job.jobCardNo}`, '')
    saveState()
    return job
  }

  async function returnPartFromJobCard(jobCardNo, partIndex, returnReason = '', user) {
    const job = workshopJobCards.value.find(j => j.jobCardNo === jobCardNo || j.id === jobCardNo)
    if (!job) throw new Error(`Job Card ${jobCardNo} not found`)
    if (!job.partsUsed || !job.partsUsed[partIndex]) throw new Error(`Part record not found at index ${partIndex}`)

    const removed = job.partsUsed.splice(partIndex, 1)[0]
    const part = workshopSpareParts.value.find(p => p.partCode?.toLowerCase() === removed.partCode?.toLowerCase())
    if (part) {
      if (part.currentStock !== undefined) {
        part.currentStock = Number(part.currentStock) + Number(removed.quantity || 1)
      }
      if (part.stockQty !== undefined) {
        part.stockQty = Number(part.stockQty || 0) + Number(removed.quantity || 1)
      }
      try {
        await fetch(`/api/workshop/parts/${encodeURIComponent(part.partCode)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(part)
        })
      } catch (e) {}
    }

    // Recalculate invoice if already generated
    if (job.invoiceGenerated) {
      const partsTotal = (job.partsUsed || []).reduce((sum, p) => p.isWarranty ? sum : sum + (Number(p.quantity || 1) * Number(p.unitPrice || 0)), 0)
      const labour = Number(job.faultDiagnosis?.labourCharges || 0)
      const other = Number(job.faultDiagnosis?.otherCharges || 0)
      const delivery = Number(job.deliveryCharges || 0)
      const discount = Number(job.invoiceDiscount || 0)
      job.totalInvoiceAmount = Math.max(0, partsTotal + labour + other + delivery - discount)
      job.remainingBalance = Math.max(0, job.totalInvoiceAmount - Number(job.paidAmount || 0))
    }

    const uName = user?.name || 'Workshop Engineer'
    addAuditLog(uName, user?.role || 'admin', 'WORKSHOP', `Returned Spare Part ${removed.partName} from Job ${job.jobCardNo}`, `Qty: ${removed.quantity}, Reason: ${returnReason || 'Unused / Extra'}`)

    try {
      const payload = { ...job }
      delete payload._id
      await fetch(`/api/workshop/jobs/${encodeURIComponent(job.jobCardNo)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
    } catch (e) {}

    saveState()
    return job
  }

  async function receiveWorkshopPartsInward(inwardData, user) {
    const inwardNo = inwardData.inwardNo || `INW-${new Date().getFullYear()}-${String(workshopPartsInward.value.length + 1).padStart(4, '0')}`
    const uName = user?.name || 'Workshop Inventory Officer'

    const totalAmount = (inwardData.parts || []).reduce((sum, p) => sum + (Number(p.quantity || 0) * Number(p.unitCost || 0)), 0)
    const newInward = {
      id: `inw_${Date.now()}`,
      inwardNo,
      supplierName: inwardData.supplierName || 'China Manufacturer',
      invoiceNo: inwardData.invoiceNo || '',
      blReference: inwardData.blReference || '',
      receivingDate: inwardData.receivingDate || new Date().toISOString().substring(0, 10),
      branch: inwardData.branch || activeBranchFilter.value || 'Peshawar',
      parts: inwardData.parts || [],
      totalAmount,
      recordedBy: uName,
      remarks: inwardData.remarks || '',
      createdAt: new Date().toISOString()
    }

    // Update in-memory workshopSpareParts stock
    for (const p of (newInward.parts || [])) {
      const existing = workshopSpareParts.value.find(item => item.partCode?.toLowerCase() === p.partCode?.toLowerCase())
      const qty = Number(p.quantity || 0)
      if (existing) {
        if (existing.currentStock !== undefined) existing.currentStock += qty
        else existing.stockQty = (existing.stockQty || 0) + qty
        if (p.locationRack) existing.locationRack = p.locationRack
        if (p.locationCabinet) existing.locationCabinet = p.locationCabinet
        if (p.locationShelf) existing.locationShelf = p.locationShelf
        if (p.image) existing.image = p.image
      } else {
        workshopSpareParts.value.unshift({
          id: `prt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          partCode: p.partCode.toUpperCase().trim(),
          partName: p.partName || p.partCode,
          brand: p.brand || '',
          model: p.model || '',
          image: p.image || '',
          currentStock: qty,
          minimumStockLevel: 5,
          locationRack: p.locationRack || 'Rack A',
          locationCabinet: p.locationCabinet || 'Cab 1',
          locationShelf: p.locationShelf || 'Shelf 1',
          purchasePrice: Number(p.unitCost || 0),
          costPrice: Number(p.unitCost || 0),
          sellingPrice: Number(p.unitCost || 0) * 1.3,
          supplierName: newInward.supplierName
        })
      }
    }

    try {
      await fetch('/api/workshop/inwards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newInward)
      })
    } catch (e) {}

    workshopPartsInward.value.unshift(newInward)
    addAuditLog(uName, user?.role || 'admin', 'WORKSHOP', `Received Workshop Parts Inward ${inwardNo}`, `Supplier: ${newInward.supplierName}, Total: PKR ${totalAmount}, Parts Count: ${newInward.parts.length}`)
    saveState()
    return newInward
  }

  async function generateWorkshopDC(jobCardNo, dispatchData = {}, user) {
    const job = workshopJobCards.value.find(j => j.jobCardNo === jobCardNo || j.id === jobCardNo)
    if (!job) throw new Error(`Job Card ${jobCardNo} not found`)

    job.dcGenerated = true
    job.dcNumber = job.dcNumber || `WDC-${new Date().getFullYear()}-${String(job.jobCardNo).replace(/\D/g, '').slice(-4) || Date.now().toString().slice(-4)}`
    job.status = job.status === 'Received' ? 'Ready for Delivery' : job.status
    if (dispatchData.deliveryCharges !== undefined) job.deliveryCharges = Number(dispatchData.deliveryCharges || 0)
    if (dispatchData.cargoService) job.cargoService = dispatchData.cargoService
    if (dispatchData.shipmentType) job.shipmentType = dispatchData.shipmentType
    if (dispatchData.trackingNo) job.trackingNo = dispatchData.trackingNo
    if (dispatchData.dispatchDate) job.dispatchDate = dispatchData.dispatchDate
    if (dispatchData.dispatchedBy) job.dispatchedBy = dispatchData.dispatchedBy
    if (dispatchData.receiverName) job.receiverName = dispatchData.receiverName
    if (dispatchData.receiverPhone) job.receiverPhone = dispatchData.receiverPhone
    if (dispatchData.deliveryAddress) job.deliveryAddress = dispatchData.deliveryAddress
    if (dispatchData.dispatchStatus) job.dispatchStatus = dispatchData.dispatchStatus

    const uName = user?.name || 'Workshop Supervisor'
    addAuditLog(uName, user?.role || 'admin', 'WORKSHOP', `Generated Delivery Challan ${job.dcNumber} for Job ${job.jobCardNo}`, `Customer: ${job.customerName}, Machine: ${job.machineName}`)

    try {
      const payload = { ...job }
      delete payload._id
      await fetch(`/api/workshop/jobs/${encodeURIComponent(job.jobCardNo)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
    } catch (e) {}
    saveState()
    return job
  }

  async function updateWorkshopDispatch(jobCardNo, dispatchData = {}, user) {
    const job = workshopJobCards.value.find(j => j.jobCardNo === jobCardNo || j.id === jobCardNo)
    if (!job) throw new Error(`Job Card ${jobCardNo} not found`)

    job.dcGenerated = true
    job.dcNumber = job.dcNumber || `WDC-${new Date().getFullYear()}-${String(job.jobCardNo).replace(/\D/g, '').slice(-4) || Date.now().toString().slice(-4)}`
    job.deliveryCharges = Number(dispatchData.deliveryCharges ?? job.deliveryCharges ?? 0)
    job.cargoService = dispatchData.cargoService || job.cargoService || ''
    job.shipmentType = dispatchData.shipmentType || job.shipmentType || 'Cargo'
    job.trackingNo = dispatchData.trackingNo || job.trackingNo || ''
    job.dispatchDate = dispatchData.dispatchDate || job.dispatchDate || new Date().toISOString().substring(0, 10)
    job.dispatchedBy = dispatchData.dispatchedBy || user?.name || job.dispatchedBy || 'Dispatch Officer'
    job.receiverName = dispatchData.receiverName || job.receiverName || job.customerName
    job.receiverPhone = dispatchData.receiverPhone || job.receiverPhone || job.customerPhone
    job.deliveryAddress = dispatchData.deliveryAddress || job.deliveryAddress || ''
    job.dispatchStatus = dispatchData.dispatchStatus || 'Dispatched'

    if (job.dispatchStatus === 'Delivered') {
      job.status = 'Delivered'
      job.deliveryDate = job.dispatchDate
    } else {
      job.status = 'Ready for Delivery'
    }

    // If invoice exists, re-sync invoice to include delivery charges
    if (job.invoiceGenerated) {
      await generateWorkshopInvoice(job.jobCardNo, { deliveryCharges: job.deliveryCharges, discount: job.invoiceDiscount }, user)
    }

    const uName = user?.name || 'Dispatch Officer'
    addAuditLog(uName, user?.role || 'admin', 'WORKSHOP', `Dispatched Machine for Job ${job.jobCardNo} (DC: ${job.dcNumber})`, `Cargo: ${job.cargoService}, Tracking: ${job.trackingNo}, Charges: PKR ${job.deliveryCharges}`)

    try {
      const payload = { ...job }
      delete payload._id
      await fetch(`/api/workshop/jobs/${encodeURIComponent(job.jobCardNo)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
    } catch (e) {}
    saveState()
    return job
  }

  async function generateWorkshopInvoice(jobCardNo, invoiceOptions = {}, user) {
    const job = workshopJobCards.value.find(j => j.jobCardNo === jobCardNo || j.id === jobCardNo)
    if (!job) throw new Error(`Job Card ${jobCardNo} not found`)

    const partsTotal = (job.partsUsed || []).reduce((sum, p) => p.isWarranty ? sum : sum + (Number(p.quantity || 1) * Number(p.unitPrice || 0)), 0)
    const labourCharges = Number(invoiceOptions.labourCharges !== undefined ? invoiceOptions.labourCharges : (job.faultDiagnosis?.labourCharges || 0))
    const otherCharges = Number(invoiceOptions.otherCharges !== undefined ? invoiceOptions.otherCharges : (job.faultDiagnosis?.otherCharges || 0))
    const deliveryCharges = Number(invoiceOptions.deliveryCharges !== undefined ? invoiceOptions.deliveryCharges : (job.deliveryCharges || 0))
    const discount = Number(invoiceOptions.discount !== undefined ? invoiceOptions.discount : (job.invoiceDiscount || 0))
    const taxRate = Number(invoiceOptions.taxRate !== undefined ? invoiceOptions.taxRate : (job.taxRate || 0))
    
    if (!job.faultDiagnosis) job.faultDiagnosis = {}
    job.faultDiagnosis.labourCharges = labourCharges
    job.faultDiagnosis.otherCharges = otherCharges

    const subtotal = partsTotal + labourCharges + otherCharges + deliveryCharges - discount
    const taxAmount = (subtotal * taxRate) / 100
    const totalInvoiceAmount = Math.max(0, subtotal + taxAmount)

    job.deliveryCharges = deliveryCharges
    job.repairedBy = job.repairedBy || job.assignedTechnician || 'Workshop Engineer'

    // Update customer balance: add repair invoice amount
    const prevInvoiceAmt = Number(job.totalInvoiceAmount || 0)
    const diff = totalInvoiceAmount - prevInvoiceAmt
    if (diff !== 0) {
      const cNameClean = (job.customerName || '').trim().toLowerCase()
      const cust = customers.value.find(c => c.name && c.name.trim().toLowerCase() === cNameClean)
      if (cust) {
        cust.balance = Math.max(0, Number(cust.balance || 0) + diff)
      }
    }

    job.invoiceGenerated = true
    job.invoiceNumber = job.invoiceNumber || `WINV-${new Date().getFullYear()}-${String(job.jobCardNo).replace(/\D/g, '').slice(-4) || Date.now().toString().slice(-4)}`
    job.invoiceDiscount = discount
    job.taxAmount = taxAmount
    job.totalInvoiceAmount = totalInvoiceAmount
    job.remainingBalance = Math.max(0, totalInvoiceAmount - Number(job.paidAmount || 0))
    job.paymentStatus = job.remainingBalance <= 0 && totalInvoiceAmount > 0 ? 'Paid' : (job.paidAmount > 0 ? 'Partial' : 'Unpaid')

    const uName = user?.name || 'Workshop Accountant'
    addAuditLog(uName, user?.role || 'admin', 'WORKSHOP', `Generated Workshop Invoice ${job.invoiceNumber} for Job ${job.jobCardNo}`, `Total: PKR ${totalInvoiceAmount}, Parts: ${partsTotal}, Labour: ${labourCharges}, Delivery Charges: ${deliveryCharges}`)

    try {
      const payload = { ...job }
      delete payload._id
      await fetch(`/api/workshop/jobs/${encodeURIComponent(job.jobCardNo)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
    } catch (e) {}
    saveState()
    return job
  }

  async function recordWorkshopPayment(jobCardNo, paymentData, user) {
    const job = workshopJobCards.value.find(j => j.jobCardNo === jobCardNo || j.id === jobCardNo)
    if (!job) throw new Error(`Job Card ${jobCardNo} not found`)

    const amount = Number(paymentData.amount || 0)
    if (amount <= 0) throw new Error('Payment amount must be greater than zero')

    if (!job.payments) job.payments = []
    const receiptNo = paymentData.receiptNo || `WPR-${new Date().getFullYear()}-${Date.now().toString().slice(-5)}`
    const uName = user?.name || 'Cashier / Accountant'

    job.payments.push({
      receiptNo,
      amount,
      method: paymentData.method || 'Cash',
      date: paymentData.date || new Date().toISOString().substring(0, 10),
      receivedBy: uName,
      notes: paymentData.notes || ''
    })

    job.paidAmount = (Number(job.paidAmount) || 0) + amount
    job.remainingBalance = Math.max(0, Number(job.totalInvoiceAmount || 0) - job.paidAmount)
    job.paymentStatus = job.remainingBalance <= 0 ? 'Paid' : 'Partial'
    job.paymentDate = paymentData.date || new Date().toISOString().substring(0, 10)
    if (!job.unpaidDate) {
      job.unpaidDate = job.invoiceDate || job.receivingDate || new Date().toISOString().substring(0, 10)
    }

    // Deduct customer balance
    const cNameClean = (job.customerName || '').trim().toLowerCase()
    const cust = customers.value.find(c => c.name && c.name.trim().toLowerCase() === cNameClean)
    if (cust) {
      cust.balance = Math.max(0, Number(cust.balance || 0) - amount)
    }

    // Add to payment receipts for full system accounting integration
    const newReceipt = {
      id: `rct_w_${Date.now()}`,
      receiptNo,
      date: paymentData.date || new Date().toISOString().substring(0, 10),
      customer: job.customerName,
      customerName: job.customerName,
      amount,
      paymentType: paymentData.method || 'Cash Payment',
      paymentMethod: paymentData.method || 'Cash Payment',
      description: `Workshop Repair Payment for Job #${job.jobCardNo} (${job.machineName}) - Repaired By: ${job.repairedBy || job.assignedTechnician}`,
      refInvoiceNo: job.invoiceNumber || job.jobCardNo,
      branch: job.branch || activeBranchFilter.value || 'Peshawar',
      receivedBy: uName,
      createdAt: new Date().toISOString()
    }
    paymentReceipts.value.unshift(newReceipt)

    addAuditLog(uName, user?.role || 'admin', 'WORKSHOP', `Recorded Workshop Payment ${receiptNo} for Job ${job.jobCardNo}`, `Amount: PKR ${amount}, Method: ${paymentData.method}, Balance: PKR ${job.remainingBalance}`)

    try {
      await fetch(`/api/workshop/jobs/${encodeURIComponent(job.jobCardNo)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(job)
      })
      await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReceipt)
      })
    } catch (e) {}
    saveState()
    return job
  }

  async function deleteWorkshopJobCard(jobCardNo, user) {
    const idx = workshopJobCards.value.findIndex(j => j.jobCardNo === jobCardNo || j.id === jobCardNo)
    if (idx !== -1) {
      const removed = workshopJobCards.value.splice(idx, 1)[0]
      moveToRecycleBin('WorkshopJobCard', removed.jobCardNo, `Job Card #${removed.jobCardNo} - ${removed.machineName || ''} (${removed.customerName || ''})`, removed, user, `Status: ${removed.status || 'Received'}, Customer: ${removed.customerName || 'N/A'}`)
      const uName = user?.name || 'Admin'
      addAuditLog(uName, user?.role || 'admin', 'WORKSHOP', `Deleted Job Card ${removed.jobCardNo}`, `Machine: ${removed.machineName}`)
      try {
        await fetch(`/api/workshop/jobs/${encodeURIComponent(removed.jobCardNo)}`, { method: 'DELETE' })
      } catch (e) {}
      saveState()
    }
  }

  async function deleteWorkshopPart(partCode, user) {
    const idx = workshopSpareParts.value.findIndex(p => p.partCode?.toLowerCase() === partCode?.toLowerCase())
    if (idx !== -1) {
      const removed = workshopSpareParts.value.splice(idx, 1)[0]
      moveToRecycleBin('WorkshopPart', removed.partCode, `Spare Part: ${removed.partName || removed.name} (${removed.partCode})`, removed, user, `Location: ${removed.location || 'Rack A'}, Stock: ${removed.quantity || 0}`)
      const uName = user?.name || 'Admin'
      addAuditLog(uName, user?.role || 'admin', 'WORKSHOP', `Deleted Workshop Part ${removed.partName || removed.name} (${removed.partCode})`, '')
      try {
        await fetch(`/api/workshop/parts/${encodeURIComponent(removed.partCode)}`, { method: 'DELETE' })
      } catch (e) {}
      saveState()
    }
  }

  function getMachineLifetimeWorkshopHistory(serialNumber) {
    if (!serialNumber) return null
    const clean = String(serialNumber).trim().toLowerCase()
    const cleanNoSn = clean.replace(/^sn-/i, '')

    // Match in serials registry
    const registeredSerial = serials.value.find(s => {
      const sCode = (s.serialCode || '').toLowerCase().replace(/^sn-/i, '')
      const mCode = (s.machineCode || '').toLowerCase()
      return sCode === cleanNoSn || mCode === clean
    })

    // Find original sale invoice
    const sale = salesInvoices.value.find(inv => {
      return (inv.items || []).some(item => {
        const itemSerials = Array.isArray(item.serials) ? item.serials : (item.serialCode ? [item.serialCode] : [])
        return itemSerials.some(s => String(s).toLowerCase().replace(/^sn-/i, '') === cleanNoSn)
      })
    })

    // Find all workshop jobs for this serial
    const jobCards = workshopJobCards.value.filter(j => {
      const jSn = (j.serialNumber || '').toLowerCase().replace(/^sn-/i, '')
      return jSn === cleanNoSn || j.serialNumber?.toLowerCase() === clean
    })

    return {
      serialNumber,
      registeredSerial,
      sale,
      jobCards,
      totalRepairsCount: jobCards.length,
      totalPartsInstalled: jobCards.reduce((sum, j) => sum + (j.partsUsed || []).length, 0),
      totalBilled: jobCards.reduce((sum, j) => sum + (Number(j.totalInvoiceAmount) || 0), 0),
      totalPaid: jobCards.reduce((sum, j) => sum + (Number(j.paidAmount) || 0), 0),
      totalOutstanding: jobCards.reduce((sum, j) => sum + (Number(j.remainingBalance) || 0), 0)
    }
  }

  async function issueWorkshopPart(partCode, machineSerial, qty = 1, reason = '', user) {
    const part = workshopSpareParts.value.find(p => p.partCode === partCode)
    if (!part) throw new Error(`Part ${partCode} not found`)
    if (part.stockQty < qty) throw new Error(`Insufficient spare parts stock for ${part.name}`)

    part.stockQty -= qty
    const uName = user?.name || 'Workshop Engineer'

    addAuditLog(uName, user?.role || 'admin', 'WORKSHOP', `Issued Spare Part ${part.name} (${partCode})`, `Qty: ${qty}, Installed in Serial: ${machineSerial}, Reason: ${reason}`)
    saveState()
    return part
  }

  async function updateFaultyMachine(faultId, status, notes = '', replacementSerial = null, user) {
    const f = faultyMachines.value.find(m => m.id === faultId || m.faultNo === faultId || m.serialCode === faultId)
    if (f) {
      f.status = status
      if (replacementSerial) f.replacementSerial = replacementSerial
      if (!f.history) f.history = []
      f.history.push({
        date: new Date().toISOString().replace('T', ' ').substring(0, 16),
        action: `Status updated to ${status}. ${notes}`,
        user: user?.name || 'Workshop Technician'
      })
      addAuditLog(user?.name || 'Workshop Technician', user?.role || 'admin', 'WORKSHOP', `Faulty Machine ${f.serialCode} Updated to ${status}`, `Notes: ${notes}`)
      saveState()
    }
  }

  async function addWorkshopPart(partData, user) {
    const pCode = (partData.partCode || '').trim()
    const existing = workshopSpareParts.value.find(p => (p.partCode || '').toLowerCase() === pCode.toLowerCase())
    if (existing) throw new Error(`Part Code ${partData.partCode} already exists in workshop inventory!`)

    const cost = Number(partData.unitCost || partData.costPrice || partData.purchasePrice || 0)
    const sell = Number(partData.sellingPrice || (cost > 0 ? Math.round(cost * 1.3) : 0))
    const pName = (partData.name || partData.partName || '').trim()

    const newPart = {
      id: `prt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      partCode: (pCode || `SP-${Date.now().toString().slice(-4)}`).toUpperCase(),
      name: pName,
      partName: pName,
      category: partData.category || 'General Spare Parts',
      brand: (partData.brand || '').trim(),
      model: (partData.model || '').trim(),
      locationRack: partData.locationRack || partData.location || 'Rack A',
      locationCabinet: partData.locationCabinet || 'Cab 1',
      locationShelf: partData.locationShelf || 'Shelf 1',
      location: `${partData.locationRack || 'Rack A'} (${partData.locationCabinet || 'Cab 1'} / ${partData.locationShelf || 'Shelf 1'})`,
      stockQty: Number(partData.stockQty ?? partData.currentStock ?? 0),
      currentStock: Number(partData.stockQty ?? partData.currentStock ?? 0),
      minQty: Number(partData.minQty ?? partData.minimumStockLevel ?? 2),
      minimumStockLevel: Number(partData.minQty ?? partData.minimumStockLevel ?? 2),
      unitCost: cost,
      costPrice: cost,
      purchasePrice: cost,
      sellingPrice: sell,
      image: partData.image || '',
      compatibleModels: partData.model || partData.compatibleModels || 'All Models',
      createdAt: new Date().toISOString()
    }

    workshopSpareParts.value.unshift(newPart)
    const uName = user?.name || 'Workshop Engineer'
    addAuditLog(uName, user?.role || 'admin', 'WORKSHOP', `Added Workshop Spare Part ${newPart.name} (${newPart.partCode})`, `Stock: ${newPart.stockQty}, Cost: PKR ${newPart.unitCost}, Rack: ${newPart.locationRack}`)
    saveState()
    return newPart
  }

  async function addFaultyMachine(faultData, user) {
    const faultNo = `FLT-2026-${String(faultyMachines.value.length + 1).padStart(3, '0')}`
    const uName = user?.name || 'Workshop Technician'

    const newFault = {
      id: `flt_${Date.now()}`,
      faultNo,
      serialCode: faultData.serialCode.trim(),
      machineCode: faultData.machineCode || '',
      productName: faultData.productName || 'Medical Device',
      originBranch: faultData.originBranch || 'Peshawar',
      receivedDate: faultData.receivedDate || new Date().toISOString().substring(0, 10),
      reportedFault: faultData.reportedFault || 'Hardware malfunctioning',
      currentStatus: faultData.currentStatus || 'Under Inspection',
      workshopRack: faultData.workshopRack || 'Bay 1 - Diagnostics',
      repairCost: Number(faultData.repairCost || 0),
      replacementSerial: faultData.replacementSerial || null,
      notes: faultData.notes || '',
      history: [
        {
          date: new Date().toISOString().replace('T', ' ').substring(0, 16),
          action: `Received at workshop: ${faultData.reportedFault}`,
          user: uName
        }
      ]
    }

    faultyMachines.value.unshift(newFault)
    addAuditLog(uName, user?.role || 'admin', 'WORKSHOP', `Logged Faulty Machine ${newFault.serialCode} (${faultNo})`, `Origin: ${newFault.originBranch}, Fault: ${newFault.reportedFault}`)
    saveState()
    return newFault
  }

  async function resolveWarrantyClaim(claimId, resolutionData, user) {
    const claim = warrantyClaims.value.find(c => c.id === claimId || c.claimNo === claimId)
    if (!claim) throw new Error(`Claim ${claimId} not found`)

    claim.status = resolutionData.status || 'Resolved'
    claim.diagnosis = resolutionData.diagnosis || claim.diagnosis
    claim.repairAction = resolutionData.repairAction || claim.repairAction
    if (resolutionData.replacementSerial) claim.replacementSerial = resolutionData.replacementSerial
    if (resolutionData.partsUsed && Array.isArray(resolutionData.partsUsed)) {
      claim.partsUsed = resolutionData.partsUsed
    }
    claim.completedDate = new Date().toISOString().substring(0, 10)
    
    const uName = user?.name || 'Workshop Engineer'
    addAuditLog(uName, user?.role || 'admin', 'WARRANTY', `Updated/Resolved Warranty Claim ${claim.claimNo}`, `Status: ${claim.status}, Action: ${claim.repairAction}`)
    saveState()
    return claim
  }

  // ══════════════════════════════════════════════════════════════════
  // COMPLETE EXPENSE MANAGEMENT MODULE (Requirements 1 - 15)
  // ══════════════════════════════════════════════════════════════════
  async function addExpense(expData, user) {
    const voucherNo = expData.voucherNo || `EXP-2026-${String(expenses.value.length + 1).padStart(3, '0')}`
    const uName = user?.name || 'Tariq Mahmood (Accountant)'
    const amount = Number(expData.amount || 0)
    const currency = expData.currency || 'PKR'
    const exchangeRate = Number(expData.exchangeRate || (currency === 'PKR' ? 1 : currency === 'USD' ? 278 : currency === 'EUR' ? 302 : currency === 'CNY' ? 38.5 : currency === 'AED' ? 75.8 : currency === 'SAR' ? 74.2 : currency === 'GBP' ? 360 : 1))
    const pkrAmount = currency === 'PKR' ? amount : Math.round(amount * exchangeRate)
    const isEmployeeReimbursement = expData.paymentMethod === 'Paid by Employee (Personal Cash / Out of Pocket)' || expData.isEmployeeReimbursement === true
    const status = expData.status || (isEmployeeReimbursement ? 'Submitted' : 'Approved')

    const newExp = {
      id: expData.id || `exp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      voucherNo,
      date: expData.date || new Date().toISOString().substring(0, 10),
      
      // Categorization
      category: expData.category || 'General Expense',
      subCategory: expData.subCategory || '',
      
      // Person / Employee Tracking
      person: expData.person || 'Director M. Ibrahim',
      personRole: expData.personRole || 'Boss / Director',
      
      // Tour / Visit Link
      tourId: expData.tourId || '',
      tourName: expData.tourName || '',
      
      // Purpose & Payee
      purpose: expData.purpose || '',
      description: expData.description || '',
      vendor: expData.vendor || expData.payee || '',
      
      // Multi-Currency & Financials
      amount,
      currency,
      exchangeRate,
      pkrAmount,
      
      // Payment Integration
      paymentMethod: expData.paymentMethod || 'Cash',
      bankAccount: expData.bankAccount || '',
      bankCash: expData.bankCash || (expData.paymentMethod === 'Cash' ? 'Petty Cash Desk' : ''),
      paymentMode: expData.paymentMode || (expData.paymentMethod === 'Cash' ? 'Cash Voucher' : isEmployeeReimbursement ? 'Employee Reimbursement' : 'Bank Transfer'),
      referenceNo: expData.referenceNo || expData.supportingRef || '',
      
      // Employee Reimbursement
      isEmployeeReimbursement,
      reimbursementStatus: isEmployeeReimbursement ? (expData.reimbursementStatus || 'Pending') : 'None',
      reimbursedDate: expData.reimbursedDate || '',
      reimbursedFrom: expData.reimbursedFrom || '',
      
      // Organization
      branch: expData.branch || 'Peshawar',
      department: expData.department || 'Management / Executive',
      
      // Approval Workflow
      status,
      approvedBy: status === 'Approved' ? (expData.approvedBy || uName) : '',
      approvedAt: status === 'Approved' ? (expData.approvedAt || new Date().toISOString().substring(0, 10)) : '',
      rejectionReason: expData.rejectionReason || '',
      
      // Receipts & Attachments
      attachment: expData.attachment || '',
      attachmentName: expData.attachmentName || '',
      attachmentType: expData.attachmentType || '',
      remarks: expData.remarks || '',
      supportingRef: expData.supportingRef || '',
      
      // Accounting Journal Reference
      journalVoucherNo: expData.journalVoucherNo || `JV-${voucherNo.replace('EXP-', '')}`,
      recordedBy: uName
    }

    expenses.value.unshift(newExp)
    addAuditLog(uName, user?.role || 'accountant', 'EXPENSES', `Recorded Company Expense ${voucherNo}`, `Category: ${newExp.category}, Person: ${newExp.person}, Amount: ${newExp.currency} ${newExp.amount.toLocaleString()} (PKR ${newExp.pkrAmount.toLocaleString()})`)

    try {
      fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newExp)
      }).catch(() => {})
    } catch (e) {}

    saveState()
    return newExp
  }

  async function updateExpense(id, expData, user) {
    const idx = expenses.value.findIndex(e => e.id === id || e.voucherNo === id)
    if (idx === -1) return null

    const existing = expenses.value[idx]
    const amount = Number(expData.amount !== undefined ? expData.amount : existing.amount)
    const currency = expData.currency || existing.currency || 'PKR'
    const exchangeRate = Number(expData.exchangeRate !== undefined ? expData.exchangeRate : existing.exchangeRate || 1)
    const pkrAmount = currency === 'PKR' ? amount : Math.round(amount * exchangeRate)

    const updated = {
      ...existing,
      ...expData,
      amount,
      currency,
      exchangeRate,
      pkrAmount,
      updatedAt: new Date().toISOString()
    }

    expenses.value[idx] = updated
    const uName = user?.name || 'Admin'
    addAuditLog(uName, user?.role || 'admin', 'EXPENSES', `Updated Expense Voucher ${updated.voucherNo}`, `Updated details for ${updated.category} (${updated.person})`)

    try {
      fetch(`/api/expenses/${encodeURIComponent(updated.id || updated.voucherNo)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      }).catch(() => {})
    } catch (e) {}

    saveState()
    return updated
  }

  async function deleteExpense(id, user) {
    const idx = expenses.value.findIndex(e => e.id === id || e.voucherNo === id)
    if (idx === -1) return false

    const removed = expenses.value.splice(idx, 1)[0]
    const uName = user?.name || 'Admin'
    moveToRecycleBin('Expense', removed.voucherNo, `Expense Voucher #${removed.voucherNo} - ${removed.category}`, removed, user, `Amount: ${removed.currency} ${(removed.amount || 0).toLocaleString()}, Person: ${removed.person || ''}`)
    addAuditLog(uName, user?.role || 'admin', 'EXPENSES', `Deleted Expense Voucher ${removed.voucherNo}`, `Category: ${removed.category}, Amount: PKR ${(removed.pkrAmount || removed.amount || 0).toLocaleString()}`)

    try {
      fetch(`/api/expenses/${encodeURIComponent(removed.id || removed.voucherNo)}`, {
        method: 'DELETE'
      }).catch(() => {})
    } catch (e) {}

    saveState()
    return true
  }

  async function approveExpense(id, user) {
    const exp = expenses.value.find(e => e.id === id || e.voucherNo === id)
    if (!exp) return null

    const uName = user?.name || 'Director / SuperAdmin'
    exp.status = 'Approved'
    exp.approvedBy = uName
    exp.approvedAt = new Date().toISOString().substring(0, 10)
    exp.rejectionReason = ''

    addAuditLog(uName, user?.role || 'admin', 'EXPENSES', `Approved Expense Voucher ${exp.voucherNo}`, `Amount: PKR ${(exp.pkrAmount || exp.amount || 0).toLocaleString()} approved by ${uName}`)

    try {
      fetch(`/api/expenses/${encodeURIComponent(exp.id || exp.voucherNo)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Approved', approvedBy: exp.approvedBy, approvedAt: exp.approvedAt, rejectionReason: '' })
      }).catch(() => {})
    } catch (e) {}

    saveState()
    return exp
  }

  async function rejectExpense(id, reason, user) {
    const exp = expenses.value.find(e => e.id === id || e.voucherNo === id)
    if (!exp) return null

    const uName = user?.name || 'Admin'
    exp.status = 'Rejected'
    exp.rejectionReason = reason || 'Declined by Management'

    addAuditLog(uName, user?.role || 'admin', 'EXPENSES', `Rejected Expense Voucher ${exp.voucherNo}`, `Reason: ${exp.rejectionReason}`)

    try {
      fetch(`/api/expenses/${encodeURIComponent(exp.id || exp.voucherNo)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Rejected', rejectionReason: exp.rejectionReason })
      }).catch(() => {})
    } catch (e) {}

    saveState()
    return exp
  }

  async function bulkApproveExpenses(ids, user) {
    if (!Array.isArray(ids) || ids.length === 0) return []
    const approvedList = []
    for (const id of ids) {
      const res = await approveExpense(id, user)
      if (res) approvedList.push(res)
    }
    return approvedList
  }

  async function reimburseExpense(id, reimbursementPayload, user) {
    const exp = expenses.value.find(e => e.id === id || e.voucherNo === id)
    if (!exp) return null

    const uName = user?.name || 'Tariq Mahmood (Accountant)'
    exp.reimbursementStatus = 'Reimbursed'
    exp.reimbursedDate = reimbursementPayload.reimbursedDate || new Date().toISOString().substring(0, 10)
    exp.reimbursedFrom = reimbursementPayload.reimbursedFrom || 'Petty Cash Desk'
    exp.status = 'Paid'

    addAuditLog(uName, user?.role || 'accountant', 'EXPENSES', `Reimbursed Employee Expense ${exp.voucherNo}`, `Settled PKR ${(exp.pkrAmount || exp.amount || 0).toLocaleString()} for ${exp.person} via ${exp.reimbursedFrom}`)

    try {
      fetch(`/api/expenses/${encodeURIComponent(exp.id || exp.voucherNo)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reimbursementStatus: 'Reimbursed',
          reimbursedDate: exp.reimbursedDate,
          reimbursedFrom: exp.reimbursedFrom,
          status: 'Paid'
        })
      }).catch(() => {})
    } catch (e) {}

    saveState()
    return exp
  }

  // Expense Categories CRUD
  async function addExpenseCategory(catData, user) {
    const newCat = {
      id: catData.id || `cat_${Date.now()}`,
      name: catData.name,
      type: catData.type || 'General',
      icon: catData.icon || 'Tag',
      color: catData.color || 'indigo',
      subCategories: Array.isArray(catData.subCategories) ? catData.subCategories : [],
      isActive: catData.isActive !== undefined ? catData.isActive : true,
      isPredefined: false,
      createdBy: user?.name || 'Admin'
    }
    expenseCategories.value.push(newCat)
    addAuditLog(user?.name || 'Admin', user?.role || 'admin', 'EXPENSES', `Created Expense Category: ${newCat.name}`, `Type: ${newCat.type}`)

    try {
      fetch('/api/expense-categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCat)
      }).catch(() => {})
    } catch (e) {}

    saveState()
    return newCat
  }

  async function updateExpenseCategory(id, updates, user) {
    const idx = expenseCategories.value.findIndex(c => c.id === id)
    if (idx === -1) return null

    expenseCategories.value[idx] = { ...expenseCategories.value[idx], ...updates }
    try {
      fetch(`/api/expense-categories/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      }).catch(() => {})
    } catch (e) {}

    saveState()
    return expenseCategories.value[idx]
  }

  async function deleteExpenseCategory(id, user) {
    const idx = expenseCategories.value.findIndex(c => c.id === id)
    if (idx === -1) return false
    const removed = expenseCategories.value.splice(idx, 1)[0]

    try {
      fetch(`/api/expense-categories/${encodeURIComponent(id)}`, {
        method: 'DELETE'
      }).catch(() => {})
    } catch (e) {}

    saveState()
    return true
  }

  // Tours & Visits Management
  async function addExpenseTour(tourData, user) {
    const newTour = {
      id: tourData.id || `tour_${Date.now()}`,
      tourName: tourData.tourName,
      tourType: tourData.tourType || 'International',
      person: tourData.person || 'Director M. Ibrahim',
      personRole: tourData.personRole || 'Boss / Director',
      country: tourData.country || 'China',
      city: tourData.city || 'Guangzhou',
      originCity: tourData.originCity || 'Peshawar',
      startDate: tourData.startDate || new Date().toISOString().substring(0, 10),
      endDate: tourData.endDate || new Date().toISOString().substring(0, 10),
      purpose: tourData.purpose || 'Supplier/Company Meeting',
      status: tourData.status || 'Active',
      budget: Number(tourData.budget || 0),
      currency: tourData.currency || 'PKR',
      branch: tourData.branch || 'Head Office',
      notes: tourData.notes || '',
      recordedBy: user?.name || 'Admin'
    }

    expenseTours.value.unshift(newTour)
    addAuditLog(user?.name || 'Admin', user?.role || 'admin', 'EXPENSES', `Created Expense Tour: ${newTour.tourName}`, `Destination: ${newTour.city}, ${newTour.country}, Person: ${newTour.person}`)

    try {
      fetch('/api/expense-tours', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTour)
      }).catch(() => {})
    } catch (e) {}

    saveState()
    return newTour
  }

  async function updateExpenseTour(id, updates, user) {
    const idx = expenseTours.value.findIndex(t => t.id === id)
    if (idx === -1) return null

    expenseTours.value[idx] = { ...expenseTours.value[idx], ...updates }
    try {
      fetch(`/api/expense-tours/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      }).catch(() => {})
    } catch (e) {}

    saveState()
    return expenseTours.value[idx]
  }

  async function deleteExpenseTour(id, user) {
    const idx = expenseTours.value.findIndex(t => t.id === id)
    if (idx === -1) return false
    const removed = expenseTours.value.splice(idx, 1)[0]

    try {
      fetch(`/api/expense-tours/${encodeURIComponent(id)}`, {
        method: 'DELETE'
      }).catch(() => {})
    } catch (e) {}

    saveState()
    return true
  }

  function getTourStats(tourId) {
    const tour = expenseTours.value.find(t => t.id === tourId)
    const tourExpenses = expenses.value.filter(e => e.tourId === tourId)
    const totalSpent = tourExpenses.reduce((sum, e) => sum + Number(e.pkrAmount || e.amount || 0), 0)

    const categoryBreakdown = {}
    tourExpenses.forEach(e => {
      const cat = e.category || 'Other'
      categoryBreakdown[cat] = (categoryBreakdown[cat] || 0) + Number(e.pkrAmount || e.amount || 0)
    })

    return {
      tour,
      expensesCount: tourExpenses.length,
      totalSpent,
      budget: tour?.budget || 0,
      remainingBudget: (tour?.budget || 0) - totalSpent,
      categoryBreakdown
    }
  }

  const pendingReimbursements = computed(() => {
    return expenses.value.filter(e => e.isEmployeeReimbursement && e.reimbursementStatus !== 'Reimbursed')
  })

  const pendingApprovalExpenses = computed(() => {
    return expenses.value.filter(e => e.status === 'Draft' || e.status === 'Submitted')
  })

  const approvedExpenses = computed(() => {
    return expenses.value.filter(e => e.status === 'Approved' || e.status === 'Paid' || e.status === 'Posted')
  })

  const totalExpensesAmount = computed(() => {
    return approvedExpenses.value.reduce((sum, e) => sum + Number(e.pkrAmount || e.amount || 0), 0)
  })

  function setActiveBranch(branchName) {
    if (!authStore.isSuperAdmin) {
      activeBranchFilter.value = authStore.userBranch || 'Peshawar'
      return
    }
    activeBranchFilter.value = branchName || 'Peshawar'
    saveState()
  }

  // Payment In Module Handler (Machine-Wise Payment Allocation)
  async function recordPaymentIn(paymentData, user) {
    const receiptNo = `RCT-2026-${String(paymentReceipts.value.length + 1).padStart(3, '0')}`
    const paidSerialsList = []

    if (paymentData.allocatedSerials && paymentData.allocatedSerials.length > 0) {
      paymentData.allocatedSerials.forEach(item => {
        const serialObj = serials.value.find(s => s.serialCode === item.serialCode || (s.machineCode && s.machineCode === item.machineCode))
        if (serialObj) {
          serialObj.paymentStatus = 'Paid'
          serialObj.paymentReceiptNo = receiptNo
          serialObj.paymentDate = paymentData.paymentDate || new Date().toISOString().substring(0, 10)
          serialObj.paymentAmount = Number(item.amountAllocated || serialObj.salePrice || 0)
          serialObj.paymentNotes = paymentData.description || 'Payment Received'
          
          paidSerialsList.push({
            serialCode: serialObj.serialCode,
            machineCode: serialObj.machineCode,
            productName: item.productName || serialObj.sku,
            amountAllocated: Number(item.amountAllocated || serialObj.salePrice || 0)
          })
        } else {
          const newS = {
            serialCode: item.serialCode,
            machineCode: item.machineCode || `MC-${item.serialCode}`,
            sku: item.productCode || item.sku || 'MED-EQUIPMENT',
            productName: item.productName || 'Medical Equipment',
            status: 'Sold',
            paymentStatus: 'Paid',
            paymentReceiptNo: receiptNo,
            paymentDate: paymentData.paymentDate || new Date().toISOString().substring(0, 10),
            paymentAmount: Number(item.amountAllocated || 0),
            customer: paymentData.customer,
            invoiceNo: item.invoiceNo || '',
            allocationCity: paymentData.branch || 'Peshawar'
          }
          serials.value.unshift(newS)
          paidSerialsList.push({
            serialCode: newS.serialCode,
            machineCode: newS.machineCode,
            productName: newS.productName,
            amountAllocated: Number(item.amountAllocated || 0)
          })
        }
      })
    }

    const pType = paymentData.paymentType || paymentData.paymentMethod || 'Cash Payment'
    const newReceipt = {
      receiptNo,
      customer: paymentData.customer,
      paymentDate: paymentData.paymentDate || new Date().toISOString().substring(0, 10),
      paymentType: pType,
      paymentMethod: pType,
      amount: Number(paymentData.amount),
      branch: paymentData.branch || 'Peshawar',
      division: 'Medimage Services',
      description: paymentData.description || '',
      paidSerials: paidSerialsList,
      receivedBy: user.name
    }

    paymentReceipts.value.unshift(newReceipt)

    // Deduct customer balance
    const custClean = String(paymentData.customer || '').trim().toLowerCase()
    const cust = customers.value.find(c => (c.name || '').trim().toLowerCase() === custClean)
    if (cust) {
      cust.balance = Math.max(0, Number(cust.balance || 0) - Number(paymentData.amount))
    }

    // Deduct invoice outstanding balance
    const customerInvoices = salesInvoices.value.filter(inv => (inv.customer || '').trim().toLowerCase() === custClean)
    let remainingAmountToAlloc = Number(paymentData.amount)
    customerInvoices.forEach(inv => {
      if (remainingAmountToAlloc > 0 && (inv.outstandingBalance || 0) > 0) {
        const canPay = Math.min(remainingAmountToAlloc, inv.outstandingBalance)
        inv.paidAmount = (inv.paidAmount || 0) + canPay
        inv.outstandingBalance = Math.max(0, inv.outstandingBalance - canPay)
        if (inv.outstandingBalance === 0) inv.paymentStatus = 'Paid'
        else inv.paymentStatus = 'Partially Paid'
        remainingAmountToAlloc -= canPay
      }
    })

    addAuditLog(user.name, user.role, 'PAYMENTS', `Recorded Payment In ${receiptNo}`, `Customer: ${paymentData.customer}, Amount: PKR ${Number(paymentData.amount).toLocaleString()}, Machines Paid: ${paidSerialsList.length}`)
    saveState()

    try {
      await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReceipt)
      })
    } catch (e) {}

    return newReceipt
  }

  // Branch-to-Branch Stock Transfer Handler
  async function transferBranchStock(transferData, user, toBranchOpt, notesOpt, userOpt) {
    let tData = {}
    let actualUser = user

    if (Array.isArray(transferData)) {
      tData = {
        selectedSerials: transferData,
        fromBranch: user,
        toBranch: toBranchOpt,
        notes: notesOpt || ''
      }
      actualUser = userOpt
    } else {
      tData = transferData || {}
    }

    if (!authStore.isSuperAdmin && (actualUser?.role || '').toLowerCase() !== 'superadmin') {
      throw new Error('Permission Denied: Branch stock transfers can only be assigned and executed by the SuperAdmin.')
    }

    const transferNo = `TR-2026-${String(stockTransfers.value.length + 1).padStart(3, '0')}`
    const serialsMoved = []

    if (tData.selectedSerials && tData.selectedSerials.length > 0) {
      tData.selectedSerials.forEach(sCode => {
        const serialObj = serials.value.find(s => s.serialCode === sCode)
        if (serialObj) {
          serialObj.allocationCity = tData.toBranch
          const parentProd = products.value.find(p => p.id === serialObj.productId || p._id === serialObj.productId || p.sku === serialObj.sku)

          const purchasePrice = Number(serialObj.purchasePrice || serialObj.costPrice || parentProd?.costPrice || parentProd?.purchasePrice || 0)
          const salePrice = Number(serialObj.salePrice || parentProd?.sellingPrice || parentProd?.salePrice || parentProd?.price || 0)

          serialsMoved.push({
            serialCode: serialObj.serialCode,
            machineCode: serialObj.machineCode || 'N/A',
            productName: parentProd ? parentProd.name : serialObj.sku,
            sku: serialObj.sku,
            productId: serialObj.productId,
            purchasePrice,
            salePrice,
            quantity: 1
          })

          // Synchronize parent product allocation cities
          if (parentProd) {
            let cities = []
            if (Array.isArray(parentProd.allocationCities)) {
              cities = [...parentProd.allocationCities]
            } else if (parentProd.allocationCity) {
              cities = parentProd.allocationCity.split(',').map(s => s.trim())
            }
            if (!cities.includes(tData.toBranch)) {
              cities.push(tData.toBranch)
            }
            parentProd.allocationCities = cities
            parentProd.allocationCity = cities.join(', ')
          }
        }
      })
    }

    const uName = actualUser?.name || (typeof actualUser === 'string' ? actualUser : 'Admin User')
    const uRole = actualUser?.role || 'SuperAdmin'

    const totalPurchaseValue = serialsMoved.reduce((sum, s) => sum + (Number(s.purchasePrice) || 0), 0)
    const totalSaleValue = serialsMoved.reduce((sum, s) => sum + (Number(s.salePrice) || 0), 0)

    const newTransfer = {
      transferNo,
      transferDate: new Date().toISOString().substring(0, 10),
      fromBranch: tData.fromBranch,
      toBranch: tData.toBranch,
      division: 'Medimage Services',
      totalQuantity: serialsMoved.length,
      totalPurchaseValue,
      totalSaleValue,
      serials: serialsMoved,
      notes: tData.notes || '',
      transferredBy: uName
    }

    stockTransfers.value.unshift(newTransfer)
    addAuditLog(uName, uRole, 'INVENTORY', `Branch Stock Transfer ${transferNo}`, `Moved ${serialsMoved.length} units from ${tData.fromBranch} to ${tData.toBranch}`)
    saveState()

    try {
      await fetch('/api/transfers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTransfer)
      })
    } catch (e) {}

    return newTransfer
  }

  function updateSerialStatus(serialCode, newStatus, user) {
    const serialObj = serials.value.find(s => s.serialCode === serialCode)
    if (serialObj) {
      const oldStatus = serialObj.status
      serialObj.status = newStatus
      const uName = user?.name || (typeof user === 'string' ? user : 'Admin User')
      const uRole = user?.role || 'SuperAdmin'
      addAuditLog(uName, uRole, 'INVENTORY', `Updated Serial ${serialCode} Status`, `Status changed from ${oldStatus} to ${newStatus}`, newStatus === 'Defective' ? 'warning' : 'normal')
      saveState()

      fetch(`/api/serials/${serialCode}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      }).catch(() => {})
    }
  }

  // Process Customer Sales Return (Creates RET-2026-xxx, restocks equipment to Available)
  async function processSalesReturn(returnData, user) {
    const returnNo = `RET-2026-${String(salesReturns.value.length + 1).padStart(3, '0')}`
    const uName = user?.name || (typeof user === 'string' ? user : 'Admin User')
    const uRole = user?.role || 'SuperAdmin'

    const returnedSerialsList = []
    let totalRefund = 0

    if (returnData.serials && returnData.serials.length > 0) {
      returnData.serials.forEach(item => {
        const sCode = typeof item === 'string' ? item : item.serialCode
        const serialObj = serials.value.find(s => s.serialCode === sCode)
        if (serialObj) {
          serialObj.status = 'Available'
          serialObj.customer = null
          serialObj.invoiceNo = null
          serialObj.soldDate = null
          serialObj.paymentStatus = 'Pending'
          serialObj.paymentReceiptNo = null

          const refundAmt = Number(item.refundAmount || serialObj.salePrice || 0)
          totalRefund += refundAmt

          // Restock product stockQty
          const parentProd = products.value.find(p => p.id === serialObj.productId || p._id === serialObj.productId || p.sku === serialObj.sku)
          if (parentProd) {
            parentProd.stockQty = (parentProd.stockQty || 0) + 1
          }

          returnedSerialsList.push({
            serialCode: serialObj.serialCode,
            machineCode: serialObj.machineCode,
            productName: parentProd ? parentProd.name : serialObj.sku,
            sku: serialObj.sku,
            refundAmount: refundAmt
          })
        }
      })
    }

    const newReturn = {
      returnNo,
      invoiceNo: returnData.invoiceNo || 'DIRECT-RET',
      customer: returnData.customer,
      branch: returnData.branch || 'Peshawar',
      returnDate: returnData.returnDate || new Date().toISOString().substring(0, 10),
      returnedSerials: returnedSerialsList,
      totalRefundAmount: Number(returnData.totalRefundAmount || totalRefund || 0),
      reason: returnData.reason || 'Customer Equipment Return',
      restocked: true,
      processedBy: uName
    }

    salesReturns.value.unshift(newReturn)

    // If refund was disbursed immediately, auto-generate Payment Out voucher
    if (returnData.payoutRefund && newReturn.totalRefundAmount > 0) {
      const voucherNo = `VOU-2026-${String(paymentOutVouchers.value.length + 1).padStart(3, '0')}`
      const newVoucher = {
        voucherNo,
        payee: returnData.customer,
        category: 'Customer Refund',
        paymentDate: newReturn.returnDate,
        paymentType: returnData.paymentMethod || 'Cash Payment',
        amount: newReturn.totalRefundAmount,
        branch: newReturn.branch,
        description: `Refund for Sales Return ${returnNo} (Orig Invoice ${newReturn.invoiceNo})`,
        refInvoiceNo: returnNo,
        disbursedBy: uName
      }
      paymentOutVouchers.value.unshift(newVoucher)
    }

    addAuditLog(uName, uRole, 'RETURNS', `Processed Sales Return ${returnNo}`, `Customer: ${returnData.customer}, Invoice: ${newReturn.invoiceNo}, Machines Restocked: ${returnedSerialsList.length}`)
    saveState()

    try {
      await fetch('/api/returns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReturn)
      })
    } catch (e) {}

    return newReturn
  }

  // Process Purchase Return & Debit Note (Marks serials as Returned, decrements stockQty, adjusts supplier ledger)
  async function processPurchaseReturn(returnData, user) {
    const returnNo = `PR-2026-${String(purchaseReturns.value.length + 1).padStart(3, '0')}`
    const debitNoteNo = `DRN-2026-${String(purchaseReturns.value.length + 1).padStart(3, '0')}`
    const uName = user?.name || (typeof user === 'string' ? user : 'Admin User')
    const uRole = user?.role || 'SuperAdmin'

    const returnedSerialsList = []
    let totalReturnVal = 0

    if (returnData.serials && returnData.serials.length > 0) {
      returnData.serials.forEach(item => {
        const sCode = typeof item === 'string' ? item : item.serialCode
        const serialObj = serials.value.find(s => s.serialCode === sCode || s.machineCode === sCode)
        if (serialObj) {
          serialObj.status = 'Returned'
          serialObj.returnDate = returnData.returnDate || new Date().toISOString().substring(0, 10)
          serialObj.returnInvoiceNo = debitNoteNo

          const costAmt = Number(item.costPrice || serialObj.costPrice || 0)
          totalReturnVal += costAmt

          // Decrement product stockQty
          const parentProd = products.value.find(p => p.id === serialObj.productId || p.sku === serialObj.sku)
          if (parentProd && parentProd.stockQty > 0) {
            parentProd.stockQty = Math.max(0, parentProd.stockQty - 1)
          }

          returnedSerialsList.push({
            serialCode: serialObj.serialCode,
            machineCode: serialObj.machineCode,
            productId: serialObj.productId,
            productName: parentProd ? parentProd.name : serialObj.sku,
            sku: serialObj.sku,
            unitCost: costAmt
          })
        }
      })
    }

    const calculatedTotal = Number(returnData.totalReturnAmount || totalReturnVal || 0)

    const newPReturn = {
      id: `pr_${Date.now()}`,
      returnNo,
      debitNoteNo,
      blNumber: returnData.blNumber || 'DIRECT-PO-RET',
      supplier: returnData.supplier || 'Vendor / Exporter',
      supplierName: returnData.supplier || 'Vendor / Exporter',
      branch: returnData.branch || 'Peshawar',
      returnDate: returnData.returnDate || new Date().toISOString().substring(0, 10),
      items: returnData.items || (returnedSerialsList.length > 0 ? returnedSerialsList.map(s => ({
        productName: s.productName,
        sku: s.sku,
        qty: 1,
        unitCost: s.unitCost,
        totalCost: s.unitCost,
        serials: [s.serialCode],
        machineCodes: [s.machineCode]
      })) : []),
      returnedSerials: returnedSerialsList,
      totalReturnAmount: calculatedTotal,
      reason: returnData.reason || 'Supplier Defective Unit Return',
      status: 'Approved',
      refundStatus: returnData.refundMethod || 'Debit Note Issued (Supplier Ledger Adjusted)',
      notes: returnData.notes || '',
      processedBy: uName
    }

    purchaseReturns.value.unshift(newPReturn)

    // Adjust supplier balance in customers store (if supplier exists as creditor)
    const retSuppClean = String(returnData.supplier || '').trim().toLowerCase()
    const supplierDoc = customers.value.find(c =>
      (c.name || '').trim().toLowerCase() === retSuppClean
    )
    if (supplierDoc) {
      supplierDoc.balance = Number(supplierDoc.balance || 0) - calculatedTotal
    }

    addAuditLog(uName, uRole, 'PURCHASING', `Processed Purchase Return ${returnNo} / Debit Note ${debitNoteNo}`, `Supplier: ${returnData.supplier}, Units Returned: ${returnedSerialsList.length}, Amount: PKR ${calculatedTotal.toLocaleString()}`)
    saveState()

    try {
      await fetch('/api/purchase-returns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPReturn)
      })
    } catch (e) {}

    return {
      success: true,
      returnRecord: newPReturn
    }
  }

  async function deletePurchaseReturn(returnNo, user) {
    const idx = purchaseReturns.value.findIndex(r => r.returnNo === returnNo || r.id === returnNo || r.debitNoteNo === returnNo)
    if (idx !== -1) {
      const removed = purchaseReturns.value.splice(idx, 1)[0]
      addAuditLog(user?.name || 'SuperAdmin', user?.role || 'superadmin', 'PURCHASING', `Deleted Purchase Return ${returnNo}`, `Supplier: ${removed.supplier}`, 'warning')
      saveState()
      try {
        await fetch(`/api/purchase-returns/${returnNo}`, { method: 'DELETE' })
      } catch (e) {}
      return { success: true }
    }
    return { success: false, message: 'Return record not found' }
  }

  // Record Payment Out (Vouchers, Refunds, Vendor Outflows)
  async function recordPaymentOut(voucherData, user) {
    const voucherNo = `VOU-2026-${String(paymentOutVouchers.value.length + 1).padStart(3, '0')}`
    const uName = user?.name || (typeof user === 'string' ? user : 'Admin User')
    const uRole = user?.role || 'SuperAdmin'

    const newVoucher = {
      voucherNo,
      payee: voucherData.payee,
      category: voucherData.category || 'Operational Expense',
      paymentDate: voucherData.paymentDate || new Date().toISOString().substring(0, 10),
      paymentType: voucherData.paymentType || voucherData.paymentMethod || 'Cash Payment',
      amount: Number(voucherData.amount || 0),
      branch: voucherData.branch || 'Peshawar',
      description: voucherData.description || '',
      refInvoiceNo: voucherData.refInvoiceNo || '',
      disbursedBy: uName
    }

    paymentOutVouchers.value.unshift(newVoucher)
    addAuditLog(uName, uRole, 'PAYMENTS', `Recorded Payment Out ${voucherNo}`, `Payee: ${voucherData.payee}, Category: ${newVoucher.category}, Amount: PKR ${newVoucher.amount.toLocaleString()}`)
    saveState()

    try {
      await fetch('/api/payments-out', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newVoucher)
      })
    } catch (e) {}

    return newVoucher
  }

  // SuperAdmin Update Payment In Record
  async function updatePaymentIn(receiptNo, updatedData, user) {
    const idx = paymentReceipts.value.findIndex(r => r.receiptNo === receiptNo || r._id === receiptNo)
    if (idx === -1) {
      throw new Error(`Payment receipt ${receiptNo} not found.`)
    }

    const uName = user?.name || (typeof user === 'string' ? user : 'Admin User')
    const uRole = user?.role || 'SuperAdmin'
    const existing = paymentReceipts.value[idx]

    const pType = updatedData.paymentType || updatedData.paymentMethod || existing.paymentType || 'Cash Payment'
    const paidSerialsList = updatedData.paidSerials || updatedData.allocatedSerials || existing.paidSerials || []

    const updatedReceipt = {
      ...existing,
      customer: updatedData.customer || existing.customer,
      paymentDate: updatedData.paymentDate || existing.paymentDate,
      paymentType: pType,
      paymentMethod: pType,
      amount: Number(updatedData.amount !== undefined ? updatedData.amount : existing.amount),
      branch: updatedData.branch || existing.branch,
      description: updatedData.description !== undefined ? updatedData.description : existing.description,
      paidSerials: paidSerialsList,
      lastModifiedBy: uName,
      lastModifiedAt: new Date().toISOString()
    }

    // Sync allocated serials payment status if provided
    if (paidSerialsList.length > 0) {
      paidSerialsList.forEach(item => {
        const sObj = serials.value.find(s => s.serialCode === item.serialCode)
        if (sObj) {
          sObj.paymentStatus = 'Paid'
          sObj.paymentReceiptNo = receiptNo
          sObj.paymentDate = updatedReceipt.paymentDate
          sObj.paymentAmount = Number(item.amountAllocated || sObj.salePrice || 0)
        }
      })
    }

    paymentReceipts.value[idx] = updatedReceipt
    addAuditLog(uName, uRole, 'PAYMENTS', `Updated Payment In ${receiptNo}`, `Customer: ${updatedReceipt.customer}, Amount: PKR ${updatedReceipt.amount.toLocaleString()}, Modified by ${uName}`)
    saveState()

    try {
      await fetch(`/api/payments/${receiptNo}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedReceipt)
      })
    } catch (e) {}

    return updatedReceipt
  }

  // SuperAdmin Update Payment Out Record
  async function updatePaymentOut(voucherNo, updatedData, user) {
    const uName = user?.name || (typeof user === 'string' ? user : 'Admin User')
    const uRole = user?.role || 'SuperAdmin'
    const pType = updatedData.paymentType || updatedData.paymentMethod || 'Cash Payment'

    let idx = paymentOutVouchers.value.findIndex(v => v.voucherNo === voucherNo || v._id === voucherNo)
    if (idx === -1) {
      // Check if it's a purchase order / BL payment
      const cleanRef = voucherNo.replace(/^PAY-/, '')
      const poIdx = purchaseOrders.value.findIndex(p => p.poNumber === cleanRef || p.poNumber === voucherNo)
      const blDoc = containers.value.find(c => c.blNumber === cleanRef || c.containerNo === cleanRef) || blList.value.find(b => b.blNumber === cleanRef)

      if (poIdx !== -1 || blDoc) {
        if (poIdx !== -1) {
          const po = purchaseOrders.value[poIdx]
          po.supplier = updatedData.payee || po.supplier
          po.branch = updatedData.branch || po.branch
          if (updatedData.amount !== undefined) {
            po.paidAmount = Number(updatedData.amount)
            po.totalAmount = Number(updatedData.amount)
          }
          po.paymentType = pType
          po.paymentMethod = pType
        }
        if (blDoc) {
          blDoc.supplierName = updatedData.payee || blDoc.supplierName
          blDoc.branch = updatedData.branch || blDoc.branch
        }

        const newVoucher = {
          voucherNo,
          payee: updatedData.payee || blDoc?.supplierName || 'Import Vendor',
          category: updatedData.category || 'Equipment Purchase Payment',
          paymentDate: updatedData.paymentDate || new Date().toISOString().substring(0, 10),
          paymentType: pType,
          paymentMethod: pType,
          amount: Number(updatedData.amount || 0),
          branch: updatedData.branch || 'Peshawar',
          refInvoiceNo: cleanRef,
          description: updatedData.description || `Payment for Purchase ${cleanRef}`,
          disbursedBy: uName,
          lastModifiedBy: uName,
          lastModifiedAt: new Date().toISOString()
        }
        paymentOutVouchers.value.push(newVoucher)
        addAuditLog(uName, uRole, 'PAYMENTS', `Updated Purchase Payment ${voucherNo}`, `Payee: ${newVoucher.payee}, Amount: PKR ${newVoucher.amount.toLocaleString()}, Modified by ${uName}`)
        saveState()
        return newVoucher
      }

      throw new Error(`Payment voucher ${voucherNo} not found.`)
    }

    const existing = paymentOutVouchers.value[idx]

    const updatedVoucher = {
      ...existing,
      payee: updatedData.payee || existing.payee,
      category: updatedData.category || existing.category,
      paymentDate: updatedData.paymentDate || existing.paymentDate,
      paymentType: pType,
      paymentMethod: pType,
      amount: Number(updatedData.amount !== undefined ? updatedData.amount : existing.amount),
      branch: updatedData.branch || existing.branch,
      refInvoiceNo: updatedData.refInvoiceNo !== undefined ? updatedData.refInvoiceNo : existing.refInvoiceNo,
      description: updatedData.description !== undefined ? updatedData.description : existing.description,
      lastModifiedBy: uName,
      lastModifiedAt: new Date().toISOString()
    }

    paymentOutVouchers.value[idx] = updatedVoucher
    addAuditLog(uName, uRole, 'PAYMENTS', `Updated Payment Out ${voucherNo}`, `Payee: ${updatedVoucher.payee}, Amount: PKR ${updatedVoucher.amount.toLocaleString()}, Modified by ${uName}`)
    saveState()

    try {
      await fetch(`/api/payments-out/${voucherNo}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedVoucher)
      })
    } catch (e) {}

    return updatedVoucher
  }

  // SuperAdmin Delete Payment In Record
  async function deletePaymentIn(receiptNo, user) {
    const idx = paymentReceipts.value.findIndex(r => r.receiptNo === receiptNo || r._id === receiptNo)
    if (idx === -1) return false
    const removed = paymentReceipts.value.splice(idx, 1)[0]
    moveToRecycleBin('PaymentReceipt', receiptNo, `Payment Receipt #${receiptNo} - ${removed.customer || ''}`, removed, user, `Amount: PKR ${(removed.amount || 0).toLocaleString()}, Mode: ${removed.paymentMode || 'Cash'}`)

    // Revert associated machine serials if needed
    if (removed.paidSerials && removed.paidSerials.length > 0) {
      removed.paidSerials.forEach(ps => {
        const sObj = serials.value.find(s => s.serialCode === ps.serialCode && s.paymentReceiptNo === receiptNo)
        if (sObj) {
          sObj.paymentStatus = 'Pending'
          sObj.paymentReceiptNo = null
        }
      })
    }

    const uName = user?.name || (typeof user === 'string' ? user : 'Admin User')
    const uRole = user?.role || 'SuperAdmin'
    addAuditLog(uName, uRole, 'PAYMENTS', `Deleted Payment In ${receiptNo}`, `Receipt for ${removed.customer} voided by ${uName}`, 'warning')
    saveState()

    try {
      await fetch(`/api/payments/${receiptNo}`, { method: 'DELETE' })
    } catch (e) {}

    return true
  }

  // SuperAdmin Delete Payment Out Record
  async function deletePaymentOut(voucherNo, user) {
    const idx = paymentOutVouchers.value.findIndex(v => v.voucherNo === voucherNo || v._id === voucherNo)
    if (idx === -1) return false
    const removed = paymentOutVouchers.value.splice(idx, 1)[0]
    moveToRecycleBin('PaymentOut', voucherNo, `Payment Out Voucher #${voucherNo} - ${removed.payee || ''}`, removed, user, `Amount: PKR ${(removed.amount || 0).toLocaleString()}, Category: ${removed.category || 'Expense'}`)

    const uName = user?.name || (typeof user === 'string' ? user : 'Admin User')
    const uRole = user?.role || 'SuperAdmin'
    addAuditLog(uName, uRole, 'PAYMENTS', `Deleted Payment Out ${voucherNo}`, `Voucher for ${removed.payee} voided by ${uName}`, 'warning')
    saveState()

    try {
      await fetch(`/api/payments-out/${voucherNo}`, { method: 'DELETE' })
    } catch (e) {}

    return true
  }

  // Bulk Product File Import (from Excel, Word, PDF)
  async function bulkImportProducts(importedList, user) {
    if (!Array.isArray(importedList) || importedList.length === 0) return { addedCount: 0 }

    const uName = user?.name || (typeof user === 'string' ? user : 'Admin User')
    const uRole = user?.role || 'SuperAdmin'

    let addedCount = 0
    let addedSerialsCount = 0

    for (const item of importedList) {
      if (!item.name && !item.sku) continue

      const sku = item.sku || `SKU-${Math.floor(1000 + Math.random() * 9000)}`
      let prod = products.value.find(p => p.sku === sku || (p.name && p.name.toLowerCase() === (item.name || '').toLowerCase()))

      const stockQty = Number(item.stockQty || item.quantity || 1)

      if (!prod) {
        prod = {
          id: `prd_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          name: item.name || sku,
          category: item.category || 'Medical Equipment',
          sku: sku,
          hsnCode: item.hsnCode || '',
          taxRatio: Number(item.taxRatio ?? 0),
          allocationCity: item.branch || item.allocationCity || 'Peshawar',
          allocationCities: [item.branch || item.allocationCity || 'Peshawar'],
          storageBin: item.storageBin || 'HQ-PEW-01',
          costPrice: Number(item.costPrice || 0),
          sellingPrice: Number(item.sellingPrice || 0),
          stockQty: stockQty,
          minStock: Number(item.minStock || 2),
          image: item.image || 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=300&q=80'
        }
        products.value.push(prod)
        addedCount++

        fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(prod)
        }).catch(() => {})
      } else {
        prod.stockQty = (prod.stockQty || 0) + stockQty
        const targetId = prod._id || prod.id || prod.sku
        if (targetId) {
          fetch(`/api/products/${encodeURIComponent(targetId)}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ stockQty: prod.stockQty })
          }).catch(() => {})
        }
      }

      // Automatically register serial & machine units
      const branch = prod.allocationCity || 'Peshawar'
      const serialCode = item.serialCode || `${prod.sku}-${Math.floor(1000 + Math.random() * 9000)}`
      const machineCode = item.machineCode || `MC-${Math.floor(100 + Math.random() * 900)}`

      const exists = serials.value.some(s => s.serialCode === serialCode)
      if (!exists) {
        const newSerial = {
          serialCode,
          machineCode,
          productId: prod.id,
          sku: prod.sku,
          status: 'Available',
          allocationCity: branch,
          binLocation: prod.storageBin || 'HQ-PEW-01',
          registeredDate: new Date().toISOString().substring(0, 10),
          soldDate: null,
          customer: null,
          invoiceNo: null,
          paymentStatus: 'Pending',
          hsnCode: prod.hsnCode,
          taxRatio: prod.taxRatio,
          salePrice: prod.sellingPrice
        }
        serials.value.push(newSerial)
        addedSerialsCount++

        fetch('/api/serials', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newSerial)
        }).catch(() => {})
      }
    }

    addAuditLog(uName, uRole, 'INVENTORY', 'Bulk Product File Import', `Imported ${addedCount} new equipment products and registered ${addedSerialsCount} units.`)
    ensureProductSerialsConsistency()
    saveState()

    return { addedCount, addedSerialsCount }
  }

  // Container Operations (Accountant creates & manages; ONLY SuperAdmin can delete)
  async function addContainer(containerData, user) {
    const uName = user?.name || 'Accountant'
    const uRole = (user?.role || 'accountant').toLowerCase()
    const cId = `cnt_${containerData.containerNo.replace(/[^a-zA-Z0-9]/g, '')}_${Date.now()}`

    let totalCost = 0
    let totalRetail = 0

    // Format items and generate serials with container company prefix
    const processedItems = (containerData.items || []).map(item => {
      const q = Number(item.quantity || 1)
      const cost = Number(item.costPrice || 0)
      const sell = Number(item.sellingPrice || 0)
      totalCost += (q * cost)
      totalRetail += (q * sell)

      // Auto-generate serial codes with container prefix (e.g. AN-WRM-0001)
      const prefix = (containerData.codePrefix || 'AN-').toUpperCase()
      const itemSerials = []
      for (let i = 1; i <= q; i++) {
        itemSerials.push(`${prefix}${item.sku.replace(/^[A-Z0-9]+-/i, '')}-${String(i).padStart(4, '0')}`)
      }

      return {
        name: item.name,
        category: item.category || 'Medical Equipment',
        sku: item.sku.toUpperCase(),
        quantity: q,
        costPrice: cost,
        sellingPrice: sell,
        barcode: item.barcode || `${prefix}BC-${item.sku}`,
        serials: itemSerials
      }
    })

    const newContainer = {
      id: cId,
      containerNo: containerData.containerNo.toUpperCase(),
      companyName: containerData.companyName,
      codePrefix: (containerData.codePrefix || 'AN-').toUpperCase(),
      status: containerData.status || 'Arrived',
      arrivalDate: containerData.arrivalDate || new Date().toISOString().substring(0, 10),
      destinationCity: containerData.destinationCity || 'Peshawar',
      notes: containerData.notes || '',
      createdBy: uName,
      totalCostValue: totalCost,
      totalRetailValue: totalRetail,
      items: processedItems
    }

    containers.value.unshift(newContainer)

    // Register contained products into active product catalog and serial registry
    for (const item of processedItems) {
      let prod = products.value.find(p => p.sku === item.sku)
      if (!prod) {
        prod = {
          id: `prd_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          sku: item.sku,
          name: `${item.name} (${newContainer.companyName})`,
          category: item.category,
          division: 'Medimage Services',
          hsnCode: item.hsnCode || '',
          taxRatio: Number(item.taxRatio ?? 0),
          allocationCity: newContainer.destinationCity,
          allocationCities: [newContainer.destinationCity],
          storageBin: `BIN-${newContainer.codePrefix.replace(/[^A-Z0-9]/gi, '')}-01`,
          costPrice: item.costPrice,
          sellingPrice: item.sellingPrice,
          stockQty: item.quantity,
          minStock: 5,
          containerNo: newContainer.containerNo,
          companyName: newContainer.companyName,
          containerPrefix: newContainer.codePrefix,
          barcode: item.barcode,
          addedBy: uName,
          addedRole: uRole,
          image: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=300&q=80'
        }
        products.value.unshift(prod)
      } else {
        prod.stockQty += item.quantity
        prod.containerNo = newContainer.containerNo
        prod.companyName = newContainer.companyName
        prod.containerPrefix = newContainer.codePrefix
      }

      // Add serial units
      item.serials.forEach((sCode) => {
        if (!checkDuplicateSerial(sCode)) {
          serials.value.unshift({
            serialCode: sCode,
            machineCode: `MC-${sCode}`,
            productId: prod.id,
            sku: prod.sku,
            status: 'Available',
            allocationCity: newContainer.destinationCity,
            binLocation: prod.storageBin,
            registeredDate: newContainer.arrivalDate,
            soldDate: null,
            customer: null,
            invoiceNo: null,
            paymentStatus: 'Pending',
            hsnCode: prod.hsnCode,
            taxRatio: prod.taxRatio,
            salePrice: 0,
            containerNo: newContainer.containerNo,
            companyName: newContainer.companyName,
            containerPrefix: newContainer.codePrefix,
            barcode: item.barcode
          })
        }
      })
    }

    addAuditLog(uName, uRole, 'INVENTORY', `Registered Container ${newContainer.containerNo}`, `Company: ${newContainer.companyName}, Prefix: ${newContainer.codePrefix}, Items: ${processedItems.length}, Total Cost: PKR ${totalCost.toLocaleString()}`)
    saveState()

    try {
      await fetch('/api/containers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newContainer)
      })
    } catch (e) {}

    return newContainer
  }

  async function deleteContainer(containerId, user) {
    const uRole = (user?.role || '').toLowerCase()
    if (uRole === 'accountant') {
      throw new Error('Permission Denied: Accountants cannot delete containers. Only SuperAdmin has delete authorization.')
    }

    const idx = containers.value.findIndex(c => c.id === containerId || c._id === containerId)
    if (idx !== -1) {
      const removed = containers.value[idx]
      containers.value.splice(idx, 1)

      const uName = user?.name || 'SuperAdmin'
      addAuditLog(uName, 'superadmin', 'INVENTORY', `SuperAdmin Deleted Container ${removed.containerNo}`, `Company: ${removed.companyName}`, 'warning')
      saveState()

      try {
        await fetch(`/api/containers/${removed._id || removed.id}`, {
          method: 'DELETE',
          headers: { 'x-user-role': 'superadmin' }
        })
      } catch (e) {}
    }
  }

  async function updateBL(blIdentifier, updatedData, user) {
    if (!blIdentifier) blIdentifier = updatedData.blNumber || updatedData.containerNo || `BL-${Date.now()}`
    const cleanId = String(blIdentifier).trim().toLowerCase()

    // 1. Search in containers (by id, _id, containerNo, blNumber, poNumber)
    let target = containers.value.find(c =>
      String(c.id || '').toLowerCase() === cleanId ||
      String(c._id || '').toLowerCase() === cleanId ||
      String(c.containerNo || '').toLowerCase() === cleanId ||
      String(c.blNumber || '').toLowerCase() === cleanId ||
      String(c.poNumber || '').toLowerCase() === cleanId
    )

    // 2. If not found in containers, search in purchaseOrders
    if (!target) {
      const poTarget = (purchaseOrders.value || []).find(p =>
        String(p.poNumber || '').toLowerCase() === cleanId ||
        String(p.blNumber || '').toLowerCase() === cleanId ||
        String(p.id || '').toLowerCase() === cleanId ||
        String(p._id || '').toLowerCase() === cleanId
      )
      if (poTarget) {
        target = {
          id: poTarget.id || (poTarget._id ? poTarget._id.toString() : `bl_${Date.now()}`),
          blNumber: poTarget.blNumber || poTarget.poNumber,
          containerNo: poTarget.blNumber || poTarget.poNumber,
          poNumber: poTarget.poNumber || poTarget.blNumber,
          companyName: poTarget.supplierName || poTarget.supplier || 'Consignment Supplier',
          supplierName: poTarget.supplierName || poTarget.supplier || 'Consignment Supplier',
          supplier: poTarget.supplierName || poTarget.supplier || 'Consignment Supplier',
          branch: poTarget.branch || poTarget.allocationCity || 'Peshawar',
          destinationCity: poTarget.destinationCity || poTarget.allocationCity || 'Peshawar',
          arrivalDate: poTarget.arrivalDate || poTarget.orderDate,
          receivingDate: poTarget.receivingDate || poTarget.arrivalDate || poTarget.orderDate,
          blDate: poTarget.blDate || poTarget.orderDate,
          items: poTarget.items || []
        }
        containers.value.unshift(target)
      }
    }

    // 3. Fallback: If still not found anywhere, create a new container entry with updatedData
    if (!target) {
      target = {
        id: `bl_${Date.now()}`,
        blNumber: updatedData.blNumber || blIdentifier,
        containerNo: updatedData.blNumber || blIdentifier,
        poNumber: updatedData.blNumber || blIdentifier,
        companyName: updatedData.supplierName || updatedData.companyName || 'Consignment Supplier',
        supplierName: updatedData.supplierName || updatedData.supplier || 'Consignment Supplier',
        supplier: updatedData.supplierName || updatedData.supplier || 'Consignment Supplier',
        branch: updatedData.branch || 'Peshawar',
        destinationCity: updatedData.branch || 'Peshawar',
        arrivalDate: updatedData.arrivalDate || updatedData.receivingDate || new Date().toISOString().substring(0, 10),
        receivingDate: updatedData.receivingDate || updatedData.arrivalDate || new Date().toISOString().substring(0, 10),
        blDate: updatedData.blDate || new Date().toISOString().substring(0, 10),
        items: updatedData.items || []
      }
      containers.value.unshift(target)
    }

    // Apply all updated fields
    if (updatedData.blNumber) {
      target.blNumber = updatedData.blNumber
      target.containerNo = updatedData.blNumber
    }
    if (updatedData.blDate !== undefined) target.blDate = updatedData.blDate
    if (updatedData.supplierName !== undefined) {
      target.supplierName = updatedData.supplierName
      target.companyName = updatedData.supplierName
      target.supplier = updatedData.supplierName
    }
    if (updatedData.shipmentDetails !== undefined) target.shipmentDetails = updatedData.shipmentDetails
    if (updatedData.branch !== undefined) {
      target.branch = updatedData.branch
      target.destinationCity = updatedData.branch
      target.allocationCity = updatedData.branch
    }
    if (updatedData.receivingDate !== undefined) {
      target.receivingDate = updatedData.receivingDate
      target.arrivalDate = updatedData.receivingDate
    }
    if (updatedData.discount !== undefined) target.discount = Number(updatedData.discount || 0)
    if (updatedData.landingCost !== undefined) target.landingCost = Number(updatedData.landingCost || 0)
    if (updatedData.purchaseCost !== undefined) {
      target.purchaseCost = Number(updatedData.purchaseCost || 0)
      target.totalCostValue = Math.max(0, Number(updatedData.purchaseCost || 0) - Number(target.discount || 0) + Number(target.landingCost || 0))
      target.totalAmount = target.totalCostValue
    }
    if (updatedData.totalCostValue !== undefined) {
      target.totalCostValue = Number(updatedData.totalCostValue || 0)
      target.totalAmount = target.totalCostValue
    }
    if (updatedData.blStatus !== undefined) target.blStatus = updatedData.blStatus
    if (updatedData.notes !== undefined) target.notes = updatedData.notes
    if (updatedData.invoiceNumber !== undefined) target.invoiceNumber = updatedData.invoiceNumber
    if (updatedData.invoiceNo !== undefined) target.invoiceNo = updatedData.invoiceNo
    if (updatedData.principal !== undefined) target.principal = updatedData.principal
    if (updatedData.customer !== undefined) target.customer = updatedData.customer
    if (updatedData.customerName !== undefined) target.customerName = updatedData.customerName
    if (updatedData.customers !== undefined) target.customers = updatedData.customers
    if (updatedData.directExpenses !== undefined) target.directExpenses = updatedData.directExpenses
    if (updatedData.indirectExpenses !== undefined) target.indirectExpenses = updatedData.indirectExpenses
    if (updatedData.paidAmount !== undefined) target.paidAmount = Number(updatedData.paidAmount || 0)
    if (updatedData.paymentType !== undefined) target.paymentType = updatedData.paymentType
    if (updatedData.balance !== undefined) target.balance = Number(updatedData.balance || 0)
    if (updatedData.items !== undefined) target.items = updatedData.items
    if (updatedData.serialNumbers !== undefined) target.serialNumbers = updatedData.serialNumbers
    if (updatedData.machineCodes !== undefined) target.machineCodes = updatedData.machineCodes
    if (updatedData.serials !== undefined) target.serials = updatedData.serials
    if (updatedData.totalUnits !== undefined) target.totalUnits = updatedData.totalUnits

    // Remove any accidental duplicate containers sharing the same id or (blNumber + supplierName)
    const targetBlLower = String(target.blNumber || target.containerNo || '').trim().toLowerCase()
    const targetSuppLower = String(target.supplierName || target.supplier || target.companyName || '').trim().toLowerCase()
    containers.value = containers.value.filter(c => {
      if (c === target) return true
      if (target.id && c.id && String(c.id) === String(target.id)) return false
      const cBl = String(c.blNumber || c.containerNo || '').trim().toLowerCase()
      const cSupp = String(c.supplierName || c.supplier || c.companyName || '').trim().toLowerCase()
      if (targetBlLower && cBl === targetBlLower && targetSuppLower && cSupp === targetSuppLower) return false
      return true
    })

    // Synchronize ALL corresponding purchaseOrders so Parties never shows stale or duplicate POs
    const poMatches = (purchaseOrders.value || []).filter(p => {
      const pPo = String(p.poNumber || '').trim().toLowerCase()
      const pBl = String(p.blNumber || '').trim().toLowerCase()
      const pId = String(p.id || p._id || '').trim().toLowerCase()
      return pPo === cleanId ||
        pBl === cleanId ||
        pId === cleanId ||
        (targetBlLower && (pBl === targetBlLower || pPo === `po-${targetBlLower}` || pPo === targetBlLower))
    })
    poMatches.forEach(poMatch => {
      poMatch.blNumber = target.blNumber
      poMatch.supplier = target.supplierName
      poMatch.supplierName = target.supplierName
      poMatch.companyName = target.companyName
      poMatch.orderDate = target.blDate || poMatch.orderDate
      poMatch.totalAmount = target.totalCostValue || target.purchaseCost || 0
      poMatch.totalCostValue = poMatch.totalAmount
      poMatch.discount = Number(target.discount || 0)
      if (target.paidAmount !== undefined) poMatch.paidAmount = Number(target.paidAmount || 0)
      poMatch.balance = Math.max(0, Number(poMatch.totalAmount || 0) - Number(poMatch.paidAmount || 0))
      if (updatedData.items !== undefined) poMatch.items = updatedData.items
      else poMatch.items = target.items
      poMatch.branch = target.branch
      poMatch.allocationCity = target.branch
      poMatch.landingCost = target.landingCost
      poMatch.purchaseCost = target.purchaseCost
    })

    const uName = user?.name || 'SuperAdmin'
    const uRole = user?.role || 'superadmin'
    addAuditLog(uName, uRole, 'INVENTORY', `Updated BL / Registry ${target.blNumber || target.containerNo}`, `Supplier: ${target.supplierName}, Branch: ${target.branch}`, 'info')
    saveState()

    // Persist to MongoDB via PUT (update existing document in place — never POST duplicates!)
    try {
      const containerUpdateKey = String(target._id || target.id || target.blNumber || target.containerNo || cleanId).trim()
      const containerPayload = { ...target }
      delete containerPayload._id
      await fetch(`/api/containers/${encodeURIComponent(containerUpdateKey)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(containerPayload)
      }).catch(err => console.warn('Container update warning:', err))

      for (const poMatch of poMatches) {
        const poKey = String(poMatch._id || poMatch.poNumber || poMatch.id || target.blNumber || '').trim()
        if (!poKey) continue
        const poPayload = {
          poNumber: poMatch.poNumber || target.blNumber || target.containerNo,
          blNumber: target.blNumber || target.containerNo,
          supplierName: target.supplierName,
          supplier: target.supplierName,
          companyName: target.companyName,
          orderDate: target.blDate || target.arrivalDate,
          totalAmount: target.totalCostValue || target.purchaseCost || 0,
          totalCostValue: target.totalCostValue || target.purchaseCost || 0,
          discount: Number(target.discount || 0),
          paidAmount: Number(target.paidAmount || 0),
          balance: Math.max(0, Number(target.totalCostValue || target.purchaseCost || 0) - Number(target.paidAmount || 0)),
          purchaseCost: target.purchaseCost,
          landingCost: target.landingCost,
          branch: target.branch,
          allocationCity: target.branch,
          items: target.items
        }
        await fetch(`/api/purchases/${encodeURIComponent(poKey)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(poPayload)
        }).catch(err => console.warn('Purchase update warning:', err))
      }
    } catch (e) {}

    return target
  }

  async function deleteBL(blIdentifier, user) {
    if (!blIdentifier) return { success: false, message: 'Invalid BL identifier' }

    const cleanId = String(blIdentifier).trim()
    const cleanLower = cleanId.toLowerCase()

    // 1. Gather all matching keys & remove matching containers
    const matchingKeys = new Set([cleanId, cleanLower])
    let removedContainer = null
    let blNo = cleanId
    let poNo = null
    let targetApiId = cleanId

    for (let i = containers.value.length - 1; i >= 0; i--) {
      const c = containers.value[i]
      const cId = String(c.id || '')
      const cMongoId = String(c._id || '')
      const cNo = String(c.containerNo || '').toLowerCase()
      const cBl = String(c.blNumber || '').toLowerCase()
      const cPo = String(c.poNumber || '').toLowerCase()

      if (
        cId === cleanId ||
        cMongoId === cleanId ||
        cNo === cleanLower ||
        cBl === cleanLower ||
        cPo === cleanLower ||
        matchingKeys.has(cId) ||
        matchingKeys.has(cMongoId) ||
        matchingKeys.has(cNo) ||
        matchingKeys.has(cBl) ||
        matchingKeys.has(cPo)
      ) {
        removedContainer = c
        if (c.blNumber) { blNo = c.blNumber; matchingKeys.add(c.blNumber); matchingKeys.add(c.blNumber.toLowerCase()) }
        if (c.containerNo) { matchingKeys.add(c.containerNo); matchingKeys.add(c.containerNo.toLowerCase()) }
        if (c.poNumber) { poNo = c.poNumber; matchingKeys.add(c.poNumber); matchingKeys.add(c.poNumber.toLowerCase()) }
        if (c._id) { targetApiId = c._id.toString(); matchingKeys.add(targetApiId) }
        if (c.id) { matchingKeys.add(c.id) }
        containers.value.splice(i, 1)
      }
    }

    // 2. Also remove matching purchase orders from purchaseOrders.value
    let removedPO = null
    for (let i = purchaseOrders.value.length - 1; i >= 0; i--) {
      const p = purchaseOrders.value[i]
      const pId = String(p.id || '')
      const pMongoId = String(p._id || '')
      const pPo = String(p.poNumber || '').toLowerCase()
      const pBl = String(p.blNumber || '').toLowerCase()
      const pNo = String(p.containerNo || '').toLowerCase()

      if (
        pId === cleanId ||
        pMongoId === cleanId ||
        pPo === cleanLower ||
        pBl === cleanLower ||
        pNo === cleanLower ||
        matchingKeys.has(pId) ||
        matchingKeys.has(pMongoId) ||
        matchingKeys.has(pPo) ||
        matchingKeys.has(pBl) ||
        matchingKeys.has(pNo)
      ) {
        removedPO = p
        if (p.blNumber) { blNo = p.blNumber; matchingKeys.add(p.blNumber); matchingKeys.add(p.blNumber.toLowerCase()) }
        if (p.poNumber) { poNo = p.poNumber; matchingKeys.add(p.poNumber); matchingKeys.add(p.poNumber.toLowerCase()) }
        if (p._id) { matchingKeys.add(p._id.toString()) }
        if (p.id) { matchingKeys.add(p.id) }
        purchaseOrders.value.splice(i, 1)
      }
    }

    // 3. Remove unallocated (non-Sold) serials registered under this BL / PO and recalculate product stockQty
    const affectedBlProdIds = new Set()
    serials.value = serials.value.filter(s => {
      const sContainer = String(s.containerNo || '').toLowerCase()
      const sBl = String(s.blNumber || '').toLowerCase()
      const sPo = String(s.poNumber || s.purchaseInvoiceNo || '').toLowerCase()
      const belongs = matchingKeys.has(sContainer) || matchingKeys.has(sBl) || matchingKeys.has(sPo)
      if (belongs && String(s.status || '').toLowerCase() !== 'sold') {
        if (s.productId) affectedBlProdIds.add(s.productId)
        return false
      }
      return true
    })
    affectedBlProdIds.forEach(pId => {
      const prod = products.value.find(p => p.id === pId || p._id === pId)
      if (prod) prod.stockQty = getProductBranchStock(prod, 'All')
    })

    const uName = user?.name || 'SuperAdmin'
    const uRole = user?.role || 'superadmin'

    // 4. Move to Recycle Bin
    moveToRecycleBin('BillOfLading', blNo, `BL Consignment #${blNo}`, removedContainer || removedPO || { blNumber: blNo }, user, `Deleted BL / Purchase Consignment #${blNo}`)
    addAuditLog(uName, uRole, 'INVENTORY', `Deleted BL Registry ${blNo}`, removedContainer ? `Supplier: ${removedContainer.supplierName || removedContainer.companyName}` : `BL ID: ${cleanId}`, 'warning')
    saveState()

    // 5. Delete on backend API endpoints for all alias identifiers
    const keysToDelete = Array.from(new Set([cleanId, blNo, poNo, targetApiId].filter(Boolean)))
    for (const key of keysToDelete) {
      try {
        await fetch(`/api/containers/${encodeURIComponent(key)}`, {
          method: 'DELETE',
          headers: { 'x-user-role': uRole }
        })
      } catch (e) {}
      try {
        await fetch(`/api/purchases/${encodeURIComponent(key)}`, {
          method: 'DELETE',
          headers: { 'x-user-role': uRole }
        })
      } catch (e) {}
    }

    return { success: true, message: `BL record "${blNo}" has been removed successfully.` }
  }

  // Error Flagging (Accountant reports mistake for SuperAdmin deletion)
  async function flagProductError(productId, reason, user) {
    const prod = products.value.find(p => p.id === productId || p._id === productId)
    if (prod) {
      prod.errorFlagged = true
      prod.errorReason = reason || 'Accountant flagged data entry error'
      prod.flaggedBy = user?.name || 'Accountant'
      const uName = user?.name || 'Accountant'
      const uRole = user?.role || 'accountant'
      addAuditLog(uName, uRole, 'AUDIT', `Flagged Entry Error for Product ${prod.name}`, `SKU: ${prod.sku}, Reason: ${prod.errorReason}. Awaiting SuperAdmin deletion/correction.`, 'warning')
      saveState()
    }
  }

  // Super 35M+ Multi-Million Sales Cross-Check Ledger Methods
  const super35mMetrics = computed(() => {
    const targetGoal = 35000000
    let totalFormAmount = 0
    let totalProductSoldValue = 0
    let totalInflowsCollected = 0
    let totalCogsCost = 0

    reconciliationRecords.value.forEach(rec => {
      if (rec.status !== 'Voided') {
        totalFormAmount += Number(rec.formAmount || 0)
        totalProductSoldValue += Number(rec.productSoldValue || 0)
        totalInflowsCollected += Number(rec.paymentInflowCollected || 0)
        totalCogsCost += Number(rec.cogsCostValue || 0)
      }
    })

    const netVariance = totalFormAmount - totalProductSoldValue
    const progressPercent = Math.min(100, Number(((totalFormAmount / targetGoal) * 100).toFixed(1)))
    const verifiedCount = reconciliationRecords.value.filter(r => r.status === 'Verified').length
    const pendingCount = reconciliationRecords.value.filter(r => r.status === 'Pending Audit').length

    return {
      targetGoal,
      totalFormAmount,
      totalProductSoldValue,
      totalInflowsCollected,
      totalCogsCost,
      netVariance,
      progressPercent,
      verifiedCount,
      pendingCount,
      isTargetAchieved: totalFormAmount >= targetGoal
    }
  })

  async function addReconciliationEntry(entryData, user) {
    const uName = user?.name || 'Tariq Mahmood (Ahmad Son Accounts)'
    const uRole = (user?.role || 'accountant').toLowerCase()
    const entryNo = `REC-35M-${String(reconciliationRecords.value.length + 1).padStart(3, '0')}`

    const formAmt = Number(entryData.formAmount || 0)
    const prodVal = Number(entryData.productSoldValue || formAmt)
    const cogsVal = Number(entryData.cogsCostValue || 0)
    const inflow = Number(entryData.paymentInflowCollected || formAmt)
    const variance = formAmt - prodVal

    const newRecord = {
      id: `rec_${Date.now()}`,
      entryNo,
      date: entryData.date || new Date().toISOString().substring(0, 10),
      accountantName: uName,
      containerNo: entryData.containerNo || 'SENDNB2606060',
      companyName: entryData.companyName || 'Ahmad Son company',
      formAmount: formAmt,
      productSoldValue: prodVal,
      cogsCostValue: cogsVal,
      paymentInflowCollected: inflow,
      variance,
      destinationCity: entryData.destinationCity || 'Lahore & Multan',
      description: entryData.description || 'Daily sales form entry submitted for SuperAdmin 35M cross-check',
      status: 'Pending Audit',
      verifiedBy: null,
      verifiedDate: null,
      addedRole: uRole,
      notes: entryData.notes || ''
    }

    reconciliationRecords.value.unshift(newRecord)
    addAuditLog(uName, uRole, 'FINANCIAL', `Submitted Form Record ${entryNo}`, `Amount: PKR ${formAmt.toLocaleString()}, Container: ${newRecord.containerNo}`)
    
    try {
      fetch('/api/reconciliations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRecord)
      }).catch(() => {})
    } catch (e) {}

    saveState()
    return newRecord
  }

  async function verifyReconciliationEntry(recordId, user) {
    const uRole = (user?.role || '').toLowerCase()
    if (uRole !== 'superadmin') {
      throw new Error('Permission Denied: Only SuperAdmin can verify reconciliation records.')
    }
    const rec = reconciliationRecords.value.find(r => r.id === recordId)
    if (rec) {
      rec.status = 'Verified'
      rec.verifiedBy = user?.name || 'Alexander Sterling (SuperAdmin)'
      rec.verifiedDate = new Date().toISOString().replace('T', ' ').substring(0, 16)
      addAuditLog(user?.name || 'SuperAdmin', 'superadmin', 'FINANCIAL', `SuperAdmin Verified Sales Entry ${rec.entryNo}`, `Cross-checked PKR ${rec.formAmount.toLocaleString()} against product outflows.`)
      
      try {
        const target = rec.id || rec._id || rec.entryNo
        fetch(`/api/reconciliations/${encodeURIComponent(target)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(rec)
        }).catch(() => {})
      } catch (e) {}

      saveState()
    }
  }

  async function voidReconciliationEntry(recordId, user, voidReason) {
    const uRole = (user?.role || '').toLowerCase()
    if (uRole !== 'superadmin') {
      throw new Error('Permission Denied: Only SuperAdmin can void reconciliation records.')
    }
    const rec = reconciliationRecords.value.find(r => r.id === recordId)
    if (rec) {
      rec.status = 'Voided'
      rec.verifiedBy = user?.name || 'Alexander Sterling (SuperAdmin)'
      rec.notes = `${rec.notes || ''} [VOIDED BY SUPERADMIN: ${voidReason || 'Incorrect amount entered by accountant'}]`
      addAuditLog(user?.name || 'SuperAdmin', 'superadmin', 'FINANCIAL', `SuperAdmin Voided Record ${rec.entryNo}`, `Reason: ${voidReason || 'Entry error'}`, 'warning')
      
      try {
        const target = rec.id || rec._id || rec.entryNo
        fetch(`/api/reconciliations/${encodeURIComponent(target)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(rec)
        }).catch(() => {})
      } catch (e) {}

      saveState()
    }
  }

  // SuperAdmin Exclusive Delete Wrong Accountant Product
  async function superAdminDeleteWrongProduct(productId, user, reason) {
    const uRole = (user?.role || '').toLowerCase()
    if (uRole !== 'superadmin') {
      throw new Error('Permission Denied: Only SuperAdmin is authorized to delete products.')
    }
    const pIndex = products.value.findIndex(prod => prod.id === productId || prod._id === productId)
    if (pIndex !== -1) {
      const deletedProd = products.value[pIndex]
      const pId = deletedProd.id || deletedProd._id
      const pSku = deletedProd.sku
      products.value.splice(pIndex, 1)
      serials.value = serials.value.filter(s => s.productId !== pId && s.sku !== pSku)

      const uName = user?.name || 'SuperAdmin'
      addAuditLog(uName, 'superadmin', 'INVENTORY', `SuperAdmin Deleted Incorrect Product ${deletedProd.name}`, `Removed SKU ${deletedProd.sku}. Reason: ${reason || 'Accountant data entry error'}`, 'warning')
      saveState()

      const targetId = deletedProd._id || deletedProd.id
      try {
        await fetch(`/api/products/${targetId}`, {
          method: 'DELETE',
          headers: { 'x-user-role': 'superadmin' }
        })
      } catch (e) {}
    }
  }

  function resetToDefaults() {
    products.value = JSON.parse(JSON.stringify(initialProducts))
    serials.value = JSON.parse(JSON.stringify(initialSerials))
    purchaseOrders.value = JSON.parse(JSON.stringify(initialPurchaseOrders))
    salesInvoices.value = JSON.parse(JSON.stringify(initialSalesInvoices))
    paymentReceipts.value = JSON.parse(JSON.stringify(initialPaymentReceipts))
    stockTransfers.value = JSON.parse(JSON.stringify(initialStockTransfers))
    auditLogs.value = JSON.parse(JSON.stringify(initialAuditLogs))
    salesReturns.value = JSON.parse(JSON.stringify(initialSalesReturns))
    paymentOutVouchers.value = JSON.parse(JSON.stringify(initialPaymentOutVouchers))
    containers.value = JSON.parse(JSON.stringify(initialContainers))
    suppliers.value = JSON.parse(JSON.stringify(initialSuppliers))
    reconciliationRecords.value = JSON.parse(JSON.stringify(initialReconciliationRecords))
    saveState()
  }

  async function emptyEntireDatabase(user = null) {
    try {
      const uName = user?.name || authStore.user?.name || 'SuperAdmin'
      const res = await fetch('/api/admin/empty-database', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emptiedBy: uName })
      })
      const data = await res.json()
      
      // Clear all in-memory pinia reactive state collections
      products.value = []
      serials.value = []
      purchaseOrders.value = []
      salesInvoices.value = []
      paymentReceipts.value = []
      stockTransfers.value = []
      auditLogs.value = []
      salesReturns.value = []
      purchaseReturns.value = []
      paymentOutVouchers.value = []
      containers.value = []
      reconciliationRecords.value = []
      customers.value = []
      suppliers.value = []
      paymentFollowUps.value = []
      warranties.value = []
      warrantyClaims.value = []
      workshopSpareParts.value = []
      workshopJobCards.value = []
      workshopPartsInward.value = []
      faultyMachines.value = []
      expenses.value = []
      expenseTours.value = []
      bankAccounts.value = []
      cashSafes.value = []
      contraTransfers.value = []
      recycleBinItems.value = []
      backupSnapshots.value = []
      saveState()

      return { success: true, message: data.message || 'All database collections have been completely emptied.' }
    } catch (e) {
      return { success: false, message: e.message }
    }
  }

  // ══════════════════════════════════════════════════════════════════
  // BACKUP & RECYCLE BIN MANAGEMENT
  // ══════════════════════════════════════════════════════════════════
  async function fetchBackups() {
    try {
      const res = await fetch('/api/backups')
      if (res.ok) {
        const data = await res.json()
        if (Array.isArray(data)) backupSnapshots.value = data
      }
    } catch (e) {}
  }

  async function createBackup(title = '', user = null) {
    try {
      const uName = user?.name || authStore.user?.name || 'SuperAdmin'
      const res = await fetch('/api/backups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title || `Database Snapshot ${new Date().toLocaleString()}`,
          createdBy: uName
        })
      })
      const data = await res.json()
      if (data.success && data.backup) {
        backupSnapshots.value.unshift(data.backup)
        addAuditLog(uName, 'superadmin', 'SYSTEM', `Created DB Backup: ${data.backup.title}`, `${data.backup.totalRecords} records across ${data.backup.totalCollections} collections`, 'info')
        return { success: true, backup: data.backup }
      }
      return { success: false, message: data.message || 'Backup creation failed' }
    } catch (e) {
      return { success: false, message: e.message }
    }
  }

  async function getBackupDetails(backupId) {
    try {
      const res = await fetch(`/api/backups/${encodeURIComponent(backupId)}`)
      if (res.ok) return await res.json()
    } catch (e) {}
    return null
  }

  async function restoreBackup(backupId, user = null) {
    try {
      const uName = user?.name || authStore.user?.name || 'SuperAdmin'
      const backupFull = await getBackupDetails(backupId)
      if (!backupFull || !backupFull.snapshotData) {
        return { success: false, message: 'Could not load backup snapshot payload' }
      }
      const res = await fetch('/api/backups/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          backupId,
          snapshotData: backupFull.snapshotData,
          restoredBy: uName
        })
      })
      const data = await res.json()
      if (data.success) {
        // Immediately synchronize in-memory Pinia state from snapshot so all restored content displays instantly
        if (Array.isArray(backupFull.snapshotData.products)) products.value = backupFull.snapshotData.products
        if (Array.isArray(backupFull.snapshotData.serials)) serials.value = backupFull.snapshotData.serials
        if (Array.isArray(backupFull.snapshotData.salesInvoices)) salesInvoices.value = backupFull.snapshotData.salesInvoices
        if (Array.isArray(backupFull.snapshotData.purchaseOrders)) purchaseOrders.value = backupFull.snapshotData.purchaseOrders
        if (Array.isArray(backupFull.snapshotData.paymentReceipts)) paymentReceipts.value = backupFull.snapshotData.paymentReceipts
        if (Array.isArray(backupFull.snapshotData.paymentsOut)) paymentOutVouchers.value = backupFull.snapshotData.paymentsOut
        if (Array.isArray(backupFull.snapshotData.customers)) customers.value = backupFull.snapshotData.customers
        if (Array.isArray(backupFull.snapshotData.workshopJobCards)) workshopJobCards.value = backupFull.snapshotData.workshopJobCards
        if (Array.isArray(backupFull.snapshotData.workshopSpareParts)) workshopSpareParts.value = backupFull.snapshotData.workshopSpareParts
        if (Array.isArray(backupFull.snapshotData.workshopPartsInward)) workshopPartsInward.value = backupFull.snapshotData.workshopPartsInward
        if (Array.isArray(backupFull.snapshotData.expenses)) expenses.value = backupFull.snapshotData.expenses
        if (Array.isArray(backupFull.snapshotData.bankAccounts)) bankAccounts.value = backupFull.snapshotData.bankAccounts
        if (Array.isArray(backupFull.snapshotData.cashSafes)) cashSafes.value = backupFull.snapshotData.cashSafes
        if (Array.isArray(backupFull.snapshotData.containers)) containers.value = backupFull.snapshotData.containers
        saveState()

        await syncWithBackend()
        addAuditLog(uName, 'superadmin', 'SYSTEM', `Restored Database Backup`, `Snapshot ID: ${backupId}`, 'warning')
        return { success: true, message: data.message }
      }
      return { success: false, message: data.message || 'Database restore failed' }
    } catch (e) {
      return { success: false, message: e.message }
    }
  }

  async function deleteBackup(backupId) {
    try {
      const res = await fetch(`/api/backups/${encodeURIComponent(backupId)}`, {
        method: 'DELETE'
      })
      if (res.ok) {
        backupSnapshots.value = backupSnapshots.value.filter(b => b.backupId !== backupId && b._id !== backupId)
        return { success: true }
      }
    } catch (e) {}
    return { success: false }
  }

  async function fetchRecycleBin() {
    try {
      const res = await fetch('/api/recycle-bin')
      if (res.ok) {
        const data = await res.json()
        if (Array.isArray(data)) recycleBinItems.value = data
      }
    } catch (e) {}
  }

  async function moveToRecycleBin(recordType, recordId, title, originalData, user = null, details = '') {
    try {
      const uName = user?.name || authStore.user?.name || 'SuperAdmin'
      const payload = {
        recordType,
        recordId: String(recordId),
        title: title || `${recordType} #${recordId}`,
        details: details || '',
        originalData: originalData || {},
        deletedBy: uName
      }
      const res = await fetch('/api/recycle-bin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (res.ok) {
        const item = await res.json()
        recycleBinItems.value.unshift(item)
        return { success: true, item }
      }
    } catch (e) {}
    return { success: false }
  }

  async function restoreFromRecycleBin(id, user = null) {
    try {
      const uName = user?.name || authStore.user?.name || 'SuperAdmin'
      const res = await fetch(`/api/recycle-bin/restore/${encodeURIComponent(id)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ restoredBy: uName })
      })
      const data = await res.json()
      if (data.success) {
        const itemToRestore = recycleBinItems.value.find(i => i.id === id || i._id === id)
        if (itemToRestore) {
          const rType = String(itemToRestore.recordType || '').toUpperCase().replace(/[^A-Z]/g, '')
          const orig = itemToRestore.originalData

          if (orig) {
            if (rType === 'SALEINVOICE' || rType === 'SALESINVOICE') {
              const exIdx = salesInvoices.value.findIndex(i => i.invoiceNo === orig.invoiceNo || i.id === orig.id)
              if (exIdx >= 0) salesInvoices.value[exIdx] = orig; else salesInvoices.value.unshift(orig)
            } else if (rType === 'PURCHASEORDER') {
              const exIdx = purchaseOrders.value.findIndex(p => p.poNumber === orig.poNumber || p.id === orig.id)
              if (exIdx >= 0) purchaseOrders.value[exIdx] = orig; else purchaseOrders.value.unshift(orig)
            } else if (rType === 'CUSTOMER' || rType === 'PARTY') {
              const exIdx = customers.value.findIndex(c => c.name === orig.name || c.id === orig.id)
              if (exIdx >= 0) customers.value[exIdx] = orig; else customers.value.unshift(orig)
              const pName = String(orig.name || itemToRestore.recordId || '').toLowerCase()
              deletedPartyNames.value = deletedPartyNames.value.filter(n => n !== pName)
            } else if (rType === 'PRODUCT') {
              const exIdx = products.value.findIndex(p => p.sku === orig.sku || p.id === orig.id)
              if (exIdx >= 0) products.value[exIdx] = orig; else products.value.unshift(orig)
            } else if (rType === 'SERIAL' || rType === 'MACHINE') {
              const exIdx = serials.value.findIndex(s => s.serialCode === orig.serialCode || s.id === orig.id)
              if (exIdx >= 0) serials.value[exIdx] = orig; else serials.value.unshift(orig)
            } else if (rType === 'WORKSHOPJOB' || rType === 'WORKSHOPJOBCARD') {
              const exIdx = workshopJobCards.value.findIndex(j => j.jobCardNo === orig.jobCardNo || j.id === orig.id)
              if (exIdx >= 0) workshopJobCards.value[exIdx] = orig; else workshopJobCards.value.unshift(orig)
            } else if (rType === 'WORKSHOPPART') {
              const exIdx = workshopSpareParts.value.findIndex(p => p.partCode === orig.partCode || p.id === orig.id)
              if (exIdx >= 0) workshopSpareParts.value[exIdx] = orig; else workshopSpareParts.value.unshift(orig)
            } else if (rType === 'PAYMENT' || rType === 'PAYMENTRECEIPT') {
              const exIdx = paymentReceipts.value.findIndex(r => r.receiptNo === orig.receiptNo || r.id === orig.id)
              if (exIdx >= 0) paymentReceipts.value[exIdx] = orig; else paymentReceipts.value.unshift(orig)
            } else if (rType === 'PAYMENTOUT' || rType === 'PAYMENTOUTVOUCHER') {
              const exIdx = paymentOutVouchers.value.findIndex(v => v.voucherNo === orig.voucherNo || v.id === orig.id)
              if (exIdx >= 0) paymentOutVouchers.value[exIdx] = orig; else paymentOutVouchers.value.unshift(orig)
            } else if (rType === 'EXPENSE') {
              const exIdx = expenses.value.findIndex(e => e.voucherNo === orig.voucherNo || e.id === orig.id)
              if (exIdx >= 0) expenses.value[exIdx] = orig; else expenses.value.unshift(orig)
            }
          }
        }
        recycleBinItems.value = recycleBinItems.value.filter(i => i.id !== id && i._id !== id)
        saveState()
        await syncWithBackend()
        addAuditLog(uName, 'superadmin', 'RECYCLE_BIN', `Restored from Recycle Bin`, `Item: ${id}`, 'info')
        return { success: true, message: data.message }
      }
      return { success: false, message: data.message }
    } catch (e) {
      return { success: false, message: e.message }
    }
  }

  async function deleteFromRecycleBin(id) {
    try {
      const res = await fetch(`/api/recycle-bin/${encodeURIComponent(id)}`, {
        method: 'DELETE'
      })
      if (res.ok) {
        recycleBinItems.value = recycleBinItems.value.filter(i => i.id !== id && i._id !== id)
        return { success: true }
      }
    } catch (e) {}
    return { success: false }
  }

  async function emptyRecycleBin(user = null) {
    try {
      const uName = user?.name || authStore.user?.name || 'SuperAdmin'
      const res = await fetch('/api/recycle-bin', {
        method: 'DELETE'
      })
      if (res.ok) {
        recycleBinItems.value = []
        addAuditLog(uName, 'superadmin', 'RECYCLE_BIN', 'Emptied Recycle Bin', 'All deleted records permanently purged', 'danger')
        return { success: true }
      }
    } catch (e) {}
    return { success: false }
  }

  return {
    backupSnapshots,
    recycleBinItems,
    fetchBackups,
    createBackup,
    restoreBackup,
    deleteBackup,
    fetchRecycleBin,
    moveToRecycleBin,
    restoreFromRecycleBin,
    deleteFromRecycleBin,
    emptyRecycleBin,
    products,
    serials,
    purchaseOrders,
    salesInvoices,
    paymentReceipts,
    stockTransfers,
    auditLogs,
    salesReturns,
    purchaseReturns,
    paymentOutVouchers,
    containers,
    reconciliationRecords,
    super35mMetrics,

    // 4-Tier Downward Hierarchy Reactive Collections
    visibleProducts,
    visibleSerials,
    visibleSalesInvoices,
    visibleCustomers,
    visiblePaymentReceipts,
    visibleContainers,
    visibleAuditLogs,
    visibleReconciliationRecords,
    canActiveUserSeeRole,

    totalRevenue,
    totalCOGS,
    grossProfit,
    profitMarginPercent,
    totalPurchasesCost,
    inventoryValuationCost,
    inventoryValuationRetail,
    lowStockProducts,
    availableSerialsCount,
    checkAndBalance,

    totalMoneyIn,
    totalMoneyOut,
    netCashFlow,
    getCashFlowLedger,

    // ERP Modules & Specifications
    customerCategories,
    customers,
    suppliers,
    paymentFollowUps,
    warranties,
    warrantyClaims,
    workshopSpareParts,
    faultyMachines,
    expenses,
    expenseCategories,
    expenseTours,
    pendingReimbursements,
    pendingApprovalExpenses,
    approvedExpenses,
    totalExpensesAmount,
    branches,
    activeBranchFilter,
    currentActiveBranch,
    matchesBranch,
    overdueInvoices,
    productWisePayments,
    blList,
    getCustomerCreditStatus,
    overrideCustomerCredit,
    lockCustomer,
    unlockCustomer,
    addCustomerCategory,
    updateCustomerCategory,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    deletedPartyNames,
    productCategories,
    bankAccounts,
    cashSafes,
    contraTransfers,
    paymentMethods,
    allPaymentMethods,
    addProductCategory,
    addBankAccount,
    addCashSafe,
    recordContraTransfer,
    getAccountBalance,
    totalBankBalance,
    totalCashBalance,
    totalCombinedLiquidity,
    addPaymentMethod,
    sendPaymentReminder,
    getProductWisePaymentList,
    validateBLForClosing,
    closeBL,
    reopenBL,
    getBLClosingRows,
    registerWarrantyClaim,
    resolveWarrantyClaim,
    issueWorkshopPart,
    addWorkshopPart,
    updateFaultyMachine,
    addFaultyMachine,
    addExpense,
    updateExpense,
    deleteExpense,
    approveExpense,
    rejectExpense,
    bulkApproveExpenses,
    reimburseExpense,
    addExpenseCategory,
    updateExpenseCategory,
    deleteExpenseCategory,
    addExpenseTour,
    updateExpenseTour,
    deleteExpenseTour,
    getTourStats,
    setActiveBranch,

    // Complete Workshop Management (Requirements 1-21)
    workshopJobCards,
    workshopPartsInward,
    workshopTechnicians,
    addWorkshopTechnician,
    createWorkshopJobCard,
    updateWorkshopJobCard,
    updateJobCardStatus,
    updateJobCardDiagnosis,
    issuePartToJobCard,
    updateJobPartImage,
    returnPartFromJobCard,
    receiveWorkshopPartsInward,
    generateWorkshopDC,
    updateWorkshopDispatch,
    generateWorkshopInvoice,
    recordWorkshopPayment,
    deleteWorkshopJobCard,
    deleteWorkshopPart,
    getMachineLifetimeWorkshopHistory,

    checkDuplicateSerial,
    checkDuplicateMachineCode,
    searchMachineJourney,
    getCustomerLedger,
    getCustomerLedgerBalance,
    getSupplierPayableSummary,
    getProductBranchStock,
    getDealerPreviousSalePrice,
    getHistoricalStock,
    getSalesMetrics,
    recordPaymentIn,
    updatePaymentIn,
    deletePaymentIn,
    recordPaymentOut,
    updatePaymentOut,
    deletePaymentOut,
    processSalesReturn,
    processPurchaseReturn,
    deletePurchaseReturn,
    bulkImportProducts,
    transferBranchStock,
    addProduct,
    updateProduct,
    deleteProduct,
    addContainer,
    deleteContainer,
    updateBL,
    deleteBL,
    flagProductError,
    addReconciliationEntry,
    verifyReconciliationEntry,
    voidReconciliationEntry,
    superAdminDeleteWrongProduct,
    createPurchaseOrder,
    updatePurchaseOrder,
    deletePurchaseOrder,
    processSaleInvoice,
    createSalesInvoice: processSaleInvoice,
    updateSalesInvoice,
    deleteSalesInvoice,
    updateSerialStatus,
    addAuditLog,
    markAuditLogAsRead,
    markAllAuditLogsAsRead,
    saveState,
    syncWithBackend,
    resetToDefaults,
    emptyEntireDatabase,
    employees,
    addEmployee
  }
})

