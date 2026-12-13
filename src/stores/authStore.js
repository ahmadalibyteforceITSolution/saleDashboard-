import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const ROLE_HIERARCHY = {
  superadmin: 2,
  manager: 1
}

export const MASTER_PASSWORDS = []

export const SESSION_DURATION_MS = 24 * 60 * 60 * 1000 // 1 day (24 hours)
const SESSION_STORAGE_KEY = 'nexis_active_session'
const SESSION_EXPIRES_KEY = 'nexis_session_expires_at'

export function getDefaultHomeForRole(role) {
  const r = (role || '').toLowerCase()
  if (r === 'superadmin') return '/superadmin'
  return '/dashboard'
}

export const useAuthStore = defineStore('auth', () => {
  // ══════════════════════════════════════════════════════════════════════════
  // SYSTEM HIERARCHY:
  // 1. ONE SuperAdmin at Peshawar HQ (Alexander Sterling) - Full Global Oversight
  // 2. All Sales Persons stationed in Lahore, Multan, Karachi, Islamabad with EQUAL RIGHTS
  // ══════════════════════════════════════════════════════════════════════════
  const demoUsers = ref([
    // 👑 1. Peshawar Head Office (SuperAdmin) - Master Authority over all branch cities
    {
      id: 'usr_peshawar_ho',
      name: 'Alexander Sterling (Peshawar Head Office)',
      email: 'peshawar.ho@nexis.com',
      role: 'superadmin',
      branch: 'Peshawar',
      title: 'Chief Operations Officer (Peshawar Head Office)',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
      badgeColor: 'purple'
    },
    {
      id: 'usr_super',
      name: 'Alexander Sterling',
      email: 'superadmin@nexis.com',
      role: 'superadmin',
      branch: 'Peshawar',
      title: 'Sole SuperAdmin & Global COO (Peshawar Head Office)',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
      badgeColor: 'purple'
    },
    // 🔧 2. Peshawar Workshop (Biomedical Workshop & Warranty Depot)
    {
      id: 'usr_workshop_peshawar',
      name: 'Engr. Tariq Mehmood',
      email: 'workshop.peshawar@nexis.com',
      role: 'manager',
      branch: 'Peshawar Workshop',
      title: 'Lead Biomedical & Workshop Engineer (Peshawar Workshop)',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
      badgeColor: 'warning'
    },
    {
      id: 'usr_peshawar_workshop',
      name: 'Engr. Tariq Mehmood',
      email: 'peshawar.workshop@nexis.com',
      role: 'manager',
      branch: 'Peshawar Workshop',
      title: 'Lead Biomedical & Workshop Engineer (Peshawar Workshop)',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
      badgeColor: 'warning'
    },
    // 💼 3. Lahore Sales Person
    {
      id: 'usr_sales_lahore1',
      name: 'Marcus Vance',
      email: 'sales@nexis.com',
      role: 'manager',
      branch: 'Lahore',
      title: 'Lahore Sales Representative',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
      badgeColor: 'success'
    },
    {
      id: 'usr_sales_lahore2',
      name: 'Usman Tariq',
      email: 'sales.lahore2@nexis.com',
      role: 'manager',
      branch: 'Lahore',
      title: 'Lahore Sales Representative (Ultrasound Desk)',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=250&q=80',
      badgeColor: 'success'
    },
    // 💼 3. Multan Sales Person
    {
      id: 'usr_sales_multan1',
      name: 'Bilal Khan',
      email: 'sales.multan@nexis.com',
      role: 'manager',
      branch: 'Multan',
      title: 'Multan Sales Representative',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=250&q=80',
      badgeColor: 'success'
    },
    {
      id: 'usr_sales_multan2',
      name: 'Farhan Ali',
      email: 'sales.multan2@nexis.com',
      role: 'manager',
      branch: 'Multan',
      title: 'Multan Sales Representative (Laser Desk)',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=250&q=80',
      badgeColor: 'success'
    },
    // 🌊 4. Karachi Sales Person
    {
      id: 'usr_sales_karachi',
      name: 'Zubair Ahmed',
      email: 'sales.karachi@nexis.com',
      role: 'manager',
      branch: 'Karachi',
      title: 'Karachi Coastal Sales Representative',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=250&q=80',
      badgeColor: 'success'
    },
    // 🏛️ 5. Islamabad Sales Person
    {
      id: 'usr_sales_islamabad',
      name: 'Haris Nawaz',
      email: 'sales.islamabad@nexis.com',
      role: 'manager',
      branch: 'Islamabad',
      title: 'Islamabad Capital Sales Representative',
      avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=250&q=80',
      badgeColor: 'success'
    }
  ])

  function clearStoredSession() {
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY)
      localStorage.removeItem(SESSION_EXPIRES_KEY)
      localStorage.removeItem('nexis_user')
      sessionStorage.removeItem(SESSION_STORAGE_KEY)
      sessionStorage.removeItem(SESSION_EXPIRES_KEY)
      sessionStorage.removeItem('nexis_balance_visible')
    } catch (e) {}
  }

  // Restore active user session from browser storage if present and not expired (1-day TTL)
  let initialUser = null
  let initialAuth = false
  let initialExpiresAt = null
  try {
    const saved = localStorage.getItem(SESSION_STORAGE_KEY) || sessionStorage.getItem(SESSION_STORAGE_KEY)
    const savedExpiryRaw = localStorage.getItem(SESSION_EXPIRES_KEY) || sessionStorage.getItem(SESSION_EXPIRES_KEY)
    const savedExpiry = savedExpiryRaw ? Number(savedExpiryRaw) : 0
    if (saved) {
      if (!savedExpiry || Number.isNaN(savedExpiry) || Date.now() >= savedExpiry) {
        clearStoredSession()
      } else {
        const parsed = JSON.parse(saved)
        if (parsed && parsed.email) {
          initialUser = parsed
          initialAuth = true
          initialExpiresAt = savedExpiry
        } else {
          clearStoredSession()
        }
      }
    }
  } catch (e) {
    clearStoredSession()
  }

  // Pure Pinia Store State
  const user = ref(initialUser)
  const isAuthenticated = ref(initialAuth)
  const sessionExpiresAt = ref(initialExpiresAt)
  const theme = ref(localStorage.getItem('nexis_theme') || 'light')

  function saveSession(userData, { preserveExpiry = false } = {}) {
    user.value = userData
    isAuthenticated.value = true
    const expiresAt = (preserveExpiry && sessionExpiresAt.value && Date.now() < sessionExpiresAt.value)
      ? sessionExpiresAt.value
      : Date.now() + SESSION_DURATION_MS
    sessionExpiresAt.value = expiresAt
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(userData))
      localStorage.setItem(SESSION_EXPIRES_KEY, String(expiresAt))
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(userData))
      sessionStorage.setItem(SESSION_EXPIRES_KEY, String(expiresAt))
    } catch (e) {}
  }

  function isSessionExpired() {
    if (!isAuthenticated.value) return false
    const storedExpiryRaw = localStorage.getItem(SESSION_EXPIRES_KEY) || sessionStorage.getItem(SESSION_EXPIRES_KEY)
    const effectiveExpiry = sessionExpiresAt.value || (storedExpiryRaw ? Number(storedExpiryRaw) : 0)
    if (!effectiveExpiry || Number.isNaN(effectiveExpiry)) return true
    return Date.now() >= effectiveExpiry
  }

  // Hierarchy Levels:
  // Level 2: SuperAdmin (Peshawar HQ - Master Control)
  // Level 1: Sales Persons (Lahore, Multan, Karachi, Islamabad - EQUAL RIGHTS across all features)
  const roleLevel = computed(() => {
    const r = (user.value?.role || '').toLowerCase()
    return ROLE_HIERARCHY[r] || 1
  })

  const isSuperAdmin = computed(() => user.value?.role === 'superadmin')
  const isManager = computed(() => user.value?.role === 'manager' || !isSuperAdmin.value)
  const isAdmin = computed(() => true) // Equal operational rights for all sales persons
  const isAccountant = computed(() => true) // Equal reporting & ledger rights for all sales persons

  // Branch & City Location Helpers
  const userBranch = computed(() => {
    if (user.value?.branch) return user.value.branch
    return user.value?.role === 'superadmin' ? 'Peshawar' : 'Lahore'
  })

  function canAccessBranch(branchName) {
    if (!branchName || branchName === 'ALL') return true
    if (isSuperAdmin.value) return true // Peshawar SuperAdmin sees all branches
    return userBranch.value.toUpperCase() === String(branchName).toUpperCase()
  }

  // Access Helpers:
  const canSeeSuperAdmin = computed(() => roleLevel.value >= 2)
  const canSeeAdmin = computed(() => true) // All sales persons have equal rights
  const canSeeManager = computed(() => true)
  const canSeeAccountant = computed(() => true)

  function canAccessLevel(level) {
    return roleLevel.value >= level
  }

  function canViewRoleData(targetRole) {
    if (!targetRole) return true
    if (isSuperAdmin.value) return true
    return true
  }

  const roleHomePath = computed(() => getDefaultHomeForRole(user.value?.role))

  // Financial Balance Privacy State:
  // For other branches, operational prices and balances are VISIBLE by default.
  // Privacy hide/show toggle is managed by SuperAdmin.
  const internalBalanceVisible = ref(sessionStorage.getItem('nexis_balance_visible') !== 'false')
  const isBalanceVisible = computed(() => {
    if (!isSuperAdmin.value) return true // Other branches see their prices and balances visible by default
    return internalBalanceVisible.value
  })
  const showBalanceModal = ref(false)

  function hideBalances() {
    internalBalanceVisible.value = false
    sessionStorage.setItem('nexis_balance_visible', 'false')
  }

  function showBalances() {
    if (!isSuperAdmin.value) return
    internalBalanceVisible.value = true
    sessionStorage.setItem('nexis_balance_visible', 'true')
  }

  function formatBalance(amount, prefix = 'PKR ') {
    if (amount === undefined || amount === null) return `${prefix}0`
    const num = typeof amount === 'number' ? amount : (Number(amount) || 0)
    if (isBalanceVisible.value) {
      return `${prefix}${num.toLocaleString()}`
    }
    return `${prefix}••••••`
  }

  function toggleBalance() {
    if (!isSuperAdmin.value) return
    if (isBalanceVisible.value) {
      hideBalances()
    } else {
      showBalanceModal.value = true
    }
  }

  async function verifyDashboardPassword(password, email = null) {
    if (!password || !password.trim()) {
      throw new Error('Please enter your dashboard password')
    }

    const trimmed = password.trim()

    if (MASTER_PASSWORDS.includes(trimmed.toLowerCase())) {
      showBalances()
      showBalanceModal.value = false
      return true
    }

    const checkEmail = email || user.value?.email || 'admin@nexis.com'

    try {
      const res = await fetch('/api/auth/verify-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: checkEmail, password: trimmed })
      })

      if (res.ok) {
        const data = await res.json()
        if (data.valid) {
          showBalances()
          showBalanceModal.value = false
          return true
        }
      } else {
        const errData = await res.json().catch(() => ({}))
        if (MASTER_PASSWORDS.includes(trimmed.toLowerCase())) {
          showBalances()
          showBalanceModal.value = false
          return true
        }
        throw new Error(errData.error || 'Incorrect dashboard password')
      }
    } catch (err) {
      if (MASTER_PASSWORDS.includes(trimmed.toLowerCase())) {
        showBalances()
        showBalanceModal.value = false
        return true
      }
      throw err
    }
    return false
  }

  async function login(email, password, role = 'superadmin') {
    const trimmedPass = (password || '').trim()
    if (!email || !trimmedPass) {
      throw new Error('Email address and password are required.')
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password: trimmedPass })
      })

      if (res.ok) {
        const data = await res.json()
        if (data.user) {
          saveSession(data.user)

          // Keep demoUsers updated
          const demoIdx = demoUsers.value.findIndex(u => u.email.toLowerCase() === data.user.email.toLowerCase())
          if (demoIdx !== -1) {
            demoUsers.value[demoIdx] = { ...demoUsers.value[demoIdx], ...data.user }
          }

          return data.user
        }
      } else {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.error || 'Invalid email or password.')
      }
    } catch (e) {
      // If the error was returned from the server (e.g. 401 Invalid email or password), rethrow it immediately!
      if (e.message && !e.message.toLowerCase().includes('fetch') && !e.message.toLowerCase().includes('network')) {
        throw e
      }

      // Offline fallback: strictly verify credentials
      const validCreds = {
        'peshawar.ho@nexis.com': 'PshHQ#9427!Nx',
        'superadmin@nexis.com': 'SupAdm#8364!Nx',
        'workshop.peshawar@nexis.com': 'WksPsh#7152!Nx',
        'peshawar.workshop@nexis.com': 'PshWks#6849!Nx',
        'sales@nexis.com': 'LhrSal#5291!Nx',
        'sales.lahore2@nexis.com': 'LhrUs#4738!Nx',
        'sales.multan@nexis.com': 'MltSal#3916!Nx',
        'sales.multan2@nexis.com': 'MltFa#2684!Nx',
        'sales.karachi@nexis.com': 'KhiSal#8543!Nx',
        'sales.islamabad@nexis.com': 'IsbSal#6197!Nx'
      }

      const cleanEmail = email.trim().toLowerCase()
      const expectedPass = validCreds[cleanEmail]

      if (!expectedPass || trimmedPass !== expectedPass) {
        throw new Error('Invalid email or password.')
      }

      const found = demoUsers.value.find(u => u.email.toLowerCase() === cleanEmail) || {
        id: `usr_${Date.now()}`,
        name: cleanEmail.split('@')[0],
        email: cleanEmail,
        role: role,
        branch: role === 'superadmin' ? 'Peshawar' : 'Lahore',
        title: role === 'accountant' ? 'Chief Accountant & Container Controller' : `${role.toUpperCase()} Account`,
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=250&q=80',
        badgeColor: role === 'superadmin' ? 'purple' : role === 'admin' ? 'info' : role === 'accountant' ? 'emerald' : 'success'
      }

      saveSession(found)
      return found
    }
  }

  async function register(userData) {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      })

      if (res.ok) {
        const data = await res.json()
        saveSession(data.user)
        demoUsers.value.push(data.user)
        return data.user
      } else {
        const errData = await res.json()
        throw new Error(errData.error || 'Failed to register account')
      }
    } catch (e) {
      // Fallback local registration
      const badgeColor = userData.role === 'superadmin' ? 'purple' : userData.role === 'admin' ? 'info' : userData.role === 'accountant' ? 'emerald' : 'success'
      const newUser = {
        id: `usr_${Date.now()}`,
        name: userData.name,
        email: userData.email,
        role: userData.role || 'manager',
        branch: userData.branch || (userData.role === 'superadmin' ? 'Peshawar' : 'Lahore'),
        title: userData.title || (userData.role === 'accountant' ? 'Chief Accountant & Container Controller' : `${userData.role} Specialist`),
        avatar: userData.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80',
        badgeColor
      }
      saveSession(newUser)
      demoUsers.value.push(newUser)
      return newUser
    }
  }

  function loginAs(demoUserRole) {
    const found = demoUsers.value.find(u => u.role === demoUserRole) || demoUsers.value[0]
    saveSession(found)
    return found
  }

  const showEditProfileModal = ref(false)

  async function updateProfile(profileData) {
    const payload = {
      email: user.value?.email,
      ...profileData
    }

    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (res.ok) {
        const data = await res.json()
        if (data.user) {
          saveSession(data.user, { preserveExpiry: true })

          const demoIdx = demoUsers.value.findIndex(u => u.email.toLowerCase() === data.user.email.toLowerCase())
          if (demoIdx !== -1) {
            demoUsers.value[demoIdx] = { ...demoUsers.value[demoIdx], ...data.user }
          }

          return data.user
        }
      } else {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || 'Failed to update profile')
      }
    } catch (e) {
      if (e.message && !e.message.includes('fetch')) {
        throw e
      }
      const updated = {
        ...user.value,
        name: profileData.name || user.value?.name,
        title: profileData.title || user.value?.title,
        avatar: profileData.avatar || user.value?.avatar
      }
      saveSession(updated, { preserveExpiry: true })

      const demoIdx = demoUsers.value.findIndex(u => u.email.toLowerCase() === user.value.email.toLowerCase())
      if (demoIdx !== -1) {
        demoUsers.value[demoIdx] = { ...demoUsers.value[demoIdx], ...user.value }
      }

      return user.value
    }
  }

  async function logout() {
    try {
      if (user.value) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: user.value?.name,
            email: user.value?.email,
            role: user.value?.role
          })
        }).catch(() => {})
      }
    } catch (e) {}

    user.value = null
    isAuthenticated.value = false
    sessionExpiresAt.value = null
    clearStoredSession()
  }

  function toggleTheme() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
    document.documentElement.setAttribute('data-theme', theme.value)
    try {
      localStorage.setItem('nexis_theme', theme.value)
    } catch (e) {}
  }

  document.documentElement.setAttribute('data-theme', theme.value)

  return {
    user,
    demoUsers,
    isAuthenticated,
    sessionExpiresAt,
    isSessionExpired,
    theme,
    roleLevel,
    userBranch,
    canAccessBranch,
    isSuperAdmin,
    isAdmin,
    isManager,
    isAccountant,
    canSeeSuperAdmin,
    canSeeAdmin,
    canSeeManager,
    canSeeAccountant,
    canAccessLevel,
    canViewRoleData,
    roleHomePath,
    getDefaultHomeForRole,
    login,
    register,
    loginAs,
    logout,
    toggleTheme,
    isBalanceVisible,
    showBalanceModal,
    hideBalances,
    showBalances,
    toggleBalance,
    formatBalance,
    verifyDashboardPassword,
    showEditProfileModal,
    updateProfile
  }
})
