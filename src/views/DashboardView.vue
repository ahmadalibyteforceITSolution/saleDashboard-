<template>
  <div class="page-wrapper space-y-6">

    <!-- ════════════════════════════════════════════
      PAGE HEADER — Title + quick action buttons
    ════════════════════════════════════════════ -->
    <PageHeader
      :title="dashboardTitle"
      :subtitle="dashboardSubtitle"
    >
      <template #actions>
        <div class="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto">
          <!-- View / Hide Balance Security Toggle (SuperAdmin Only) -->
          <button
            v-if="authStore.isSuperAdmin"
            @click="authStore.toggleBalance()"
            :class="[
              'btn font-bold flex items-center justify-center gap-1.5 shadow-md transition-all h-9 px-3 text-xs whitespace-nowrap',
              authStore.isBalanceVisible ? 'btn-secondary text-slate-300 hover:text-white' : 'btn-warning text-white'
            ]"
            :style="authStore.isBalanceVisible ? '' : 'background: linear-gradient(135deg, #f59e0b 0%, #d97706 50%, #b45309 100%) !important; color: #ffffff !important; border: 1px solid rgba(255, 255, 255, 0.25) !important;'"
            :title="authStore.isBalanceVisible ? 'Hide and mask financial balances' : 'Click to reveal financial balances'"
          >
            <EyeOff v-if="authStore.isBalanceVisible" :size="14" class="shrink-0" />
            <Eye v-else :size="14" class="shrink-0" />
            <span>{{ authStore.isBalanceVisible ? 'Hide Balance' : 'View Balance' }}</span>
          </button>

          <button
            class="btn btn-secondary flex items-center justify-center gap-1.5 shadow-md h-9 px-3 text-xs whitespace-nowrap"
            @click="router.push('/universal-search')"
          >
            <Search :size="14" class="shrink-0" />
            <span>Universal Search</span>
          </button>

          <button
            v-if="authStore.isSuperAdmin"
            class="btn btn-secondary flex items-center justify-center gap-1.5 shadow-md h-9 px-3 text-xs whitespace-nowrap"
            @click="showTransferModal = true"
          >
            <ArrowRightLeft :size="14" class="shrink-0" />
            <span>Branch Transfer</span>
          </button>

          <button
            class="btn btn-success flex items-center justify-center gap-1.5 shadow-md h-9 px-3 text-xs font-bold whitespace-nowrap"
            @click="showAddModal = true"
          >
            <PackagePlus :size="14" class="shrink-0" />
            <span>Add Equipment</span>
          </button>

          <button
            class="btn btn-primary flex items-center justify-center gap-1.5 shadow-md h-9 px-4 text-xs font-bold whitespace-nowrap"
            @click="router.push('/sales')"
          >
            <ShoppingCart :size="14" class="shrink-0" />
            <span>New Sales POS</span>
          </button>
        </div>
      </template>
    </PageHeader>

    <!-- ════════════════════════════════════════════
      VYAPAR 5-CONTAINER EXECUTIVE DASHBOARD (MATCHING REFERENCE DESIGN)
    ════════════════════════════════════════════ -->
    <div class="vyapar-dashboard-section space-y-4">
      <!-- Upper Row: Sale (2 cols / ~67%) & Expenses (1 col / ~33%) in SAME ROW -->
      <div class="vyapar-dashboard-row-upper">
        
        <!-- 1. SALE CONTAINER -->
        <div class="vyapar-card vyapar-card-sale bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-sm flex flex-col justify-between">
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center gap-2">
              <Receipt :size="20" class="text-amber-500 shrink-0" />
              <h3 class="font-bold text-base text-slate-900 dark:text-white">Sale</h3>
            </div>
            <div class="vyapar-select-pill">
              <select v-model="vyaparSalePeriod" class="vyapar-select">
                <option value="This Month">This Month</option>
                <option value="Today">Today</option>
                <option value="This Week">This Week</option>
                <option value="This Quarter">This Quarter</option>
                <option value="This Year">This Year</option>
                <option value="All Time">All Time</option>
              </select>
            </div>
          </div>

          <div class="vyapar-sale-body-grid">
            <!-- Left metrics -->
            <div class="vyapar-sale-metrics flex flex-col justify-center">
              <div class="vyapar-amount-display">
                <span class="currency">Rs </span>
                <span class="amount-val">{{ vyaparFormattedSale.integer }}</span>
                <span class="amount-dec">.{{ vyaparFormattedSale.decimal }}</span>
              </div>
              <div class="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">
                Total Sale ({{ vyaparMonthLabel }})
              </div>
              <div class="flex items-center gap-1.5 mt-4">
                <span class="text-emerald-500 font-bold text-xs flex items-center">
                  ↑ {{ vyaparSaleGrowth }} %
                </span>
                <span class="text-xs text-slate-500 dark:text-slate-400">This Month Growth</span>
              </div>
            </div>

            <!-- Vertical Divider -->
            <div class="vyapar-sale-divider hidden md:block">
              <div class="h-24 border-r border-dashed border-slate-200 dark:border-slate-800 mx-auto w-0"></div>
            </div>

            <!-- Right Area Chart -->
            <div class="vyapar-sale-chart-pane flex flex-col justify-between">
              <div class="vyapar-chart-wrapper relative h-24 w-full">
                <!-- SVG Area Curve Chart with hover tooltip -->
                <svg viewBox="0 0 320 100" class="w-full h-24 overflow-visible" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="vyaparSaleGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stop-color="#22c55e" stop-opacity="0.35" />
                      <stop offset="100%" stop-color="#22c55e" stop-opacity="0.0" />
                    </linearGradient>
                  </defs>
                  
                  <!-- Area path -->
                  <path :d="vyaparChartPaths.areaPath" fill="url(#vyaparSaleGrad)" />
                  <!-- Stroke line path -->
                  <path :d="vyaparChartPaths.linePath" fill="none" stroke="#22c55e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
                  
                  <!-- Interactive Hover Indicator -->
                  <g v-if="hoveredSaleIndex !== null" :transform="`translate(${hoveredPointPos.x}, ${hoveredPointPos.y})`">
                    <line x1="0" y1="-80" x2="0" y2="80" stroke="#0d9488" stroke-width="1" stroke-dasharray="2,2" />
                    <circle cx="0" cy="0" r="4" fill="#22c55e" stroke="#ffffff" stroke-width="2" />
                  </g>
                </svg>

                <!-- Floating Tooltip -->
                <div
                  v-if="hoveredSalePoint"
                  class="absolute bg-white dark:bg-slate-800 border border-teal-500/40 rounded px-2 py-1 shadow-md text-[10px] pointer-events-none z-10 font-mono"
                  :style="{ left: `${Math.min(70, Math.max(10, (hoveredSaleIndex / (vyaparDailySalePoints.length - 1)) * 100))}%`, top: '5px' }"
                >
                  <div class="text-slate-500 dark:text-slate-400">Date : {{ hoveredSalePoint.date }}</div>
                  <div class="font-bold text-slate-800 dark:text-slate-100">Sale: Rs {{ hoveredSalePoint.sale.toLocaleString() }}</div>
                </div>

                <!-- Invisible hover detection rectangles -->
                <div class="absolute inset-0 flex">
                  <div
                    v-for="(pt, idx) in vyaparDailySalePoints"
                    :key="idx"
                    class="flex-1 cursor-crosshair"
                    @mouseenter="hoveredSaleIndex = idx"
                    @mouseleave="hoveredSaleIndex = null"
                  ></div>
                </div>
              </div>
              <div class="text-center text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                Report: From {{ vyaparReportDateRange }}
              </div>
            </div>
          </div>
        </div>

        <!-- 2. EXPENSES CONTAINER (Connected to Live Expense Module) -->
        <div class="vyapar-card vyapar-card-expenses bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-sm flex flex-col justify-between hover:border-purple-500/40 transition-all cursor-pointer" @click="router.push('/expenses')">
          <div class="flex items-center justify-between mb-2">
            <div class="flex items-center gap-2">
              <CreditCard :size="20" class="text-purple-500 shrink-0" />
              <h3 class="font-bold text-base text-slate-900 dark:text-white hover:text-purple-400 transition-colors">Expenses</h3>
              <span class="text-[9px] px-1.5 py-0.5 rounded-full bg-purple-500/15 text-purple-400 font-bold border border-purple-500/30">
                ERP Live
              </span>
            </div>
            <div class="vyapar-select-pill" @click.stop>
              <select v-model="vyaparExpensePeriod" class="vyapar-select">
                <option value="This Month">This Month</option>
                <option value="Today">Today</option>
                <option value="This Week">This Week</option>
                <option value="This Year">This Year</option>
                <option value="All Time">All Time</option>
              </select>
            </div>
          </div>

          <div class="vyapar-amount-display my-2">
            <span class="currency">Rs </span>
            <span class="amount-val">{{ vyaparFormattedExpenses.integer }}</span>
            <span class="amount-dec">.{{ vyaparFormattedExpenses.decimal }}</span>
          </div>

          <!-- Live quick stats pill -->
          <div class="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px]">
            <span class="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 truncate">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
              <span>{{ dataStore.expenseTours?.length || 0 }} Tours • {{ dataStore.pendingReimbursements?.length || 0 }} Payable Claims</span>
            </span>
            <span class="text-purple-600 dark:text-purple-400 font-bold hover:underline shrink-0 flex items-center gap-0.5">
              <span>View Module</span>
              <ChevronRight :size="12" />
            </span>
          </div>

          <div class="text-center text-[11px] text-slate-400 dark:text-slate-500 mt-1">
            Report: From {{ vyaparReportDateRange }}
          </div>
        </div>
      </div>

      <!-- Lower Row: 3 Containers (You'll Receive, You'll Pay, Purchase) in SAME ROW -->
      <div class="vyapar-dashboard-row-lower">
        <!-- 3. YOU'LL RECEIVE CONTAINER -->
        <div class="vyapar-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-2 mb-2">
              <ArrowDownLeft :size="20" class="text-emerald-500 shrink-0 font-extrabold" />
              <h3 class="font-bold text-base text-slate-900 dark:text-white">You'll Receive</h3>
            </div>

            <div class="vyapar-amount-display my-2">
              <span class="currency">Rs </span>
              <span class="amount-val">{{ vyaparFormattedReceivables.integer }}</span>
              <span class="amount-dec">.{{ vyaparFormattedReceivables.decimal }}</span>
            </div>

            <!-- Top 3 Parties breakdown -->
            <div v-if="vyaparTopReceivables.length > 0" class="space-y-2 mt-4 text-xs font-semibold">
              <div v-for="party in vyaparTopReceivables" :key="party.name" class="flex items-center justify-between gap-2 min-w-0">
                <span class="text-slate-600 dark:text-slate-300 truncate uppercase min-w-0 flex-1" :title="party.name">{{ party.name }}</span>
                <span class="font-mono font-bold text-emerald-500 shrink-0 text-right">{{ party.amount.toLocaleString() }}</span>
              </div>
            </div>
            <div v-else class="text-xs text-slate-400 mt-4 text-center py-2 italic">
              No outstanding receivables
            </div>
          </div>

          <button
            type="button"
            @click="openReceivablesModal"
            class="mt-4 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-center text-xs text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors font-semibold cursor-pointer w-full flex flex-wrap items-center justify-center gap-1.5"
            title="Click to view customer ledger database"
          >
            <span>+ {{ vyaparReceivablesMoreCount }} More</span>
            <span class="text-[9px] font-bold bg-emerald-500/10 text-emerald-500 px-1.5 py-0.5 rounded border border-emerald-500/20 whitespace-nowrap">View Database</span>
          </button>
        </div>

        <!-- 4. YOU'LL PAY CONTAINER -->
        <div class="vyapar-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-sm flex flex-col justify-between min-w-0">
          <div>
            <div class="flex items-center gap-2 mb-2">
              <ArrowUpRight :size="20" class="text-red-500 shrink-0 font-extrabold" />
              <h3 class="font-bold text-base text-slate-900 dark:text-white">You'll Pay</h3>
            </div>

            <div class="vyapar-amount-display my-2">
              <span class="currency">Rs </span>
              <span class="amount-val">{{ vyaparFormattedPayables.integer }}</span>
              <span class="amount-dec">.{{ vyaparFormattedPayables.decimal }}</span>
            </div>

            <!-- Top 3 Creditors breakdown -->
            <div v-if="vyaparTopPayables.length > 0" class="space-y-2 mt-4 text-xs font-semibold">
              <div v-for="party in vyaparTopPayables" :key="party.name" class="flex items-center justify-between gap-2 min-w-0">
                <span class="text-slate-600 dark:text-slate-300 truncate uppercase min-w-0 flex-1" :title="party.name">{{ party.name }}</span>
                <span class="font-mono font-bold text-red-500 shrink-0 text-right">{{ party.amount.toLocaleString() }}</span>
              </div>
            </div>
            <div v-else class="text-xs text-slate-400 mt-4 text-center py-2 italic">
              No outstanding payables
            </div>
          </div>

          <button
            type="button"
            @click="openPayablesModal"
            class="mt-4 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-center text-xs text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors font-semibold cursor-pointer w-full flex flex-wrap items-center justify-center gap-1.5"
            title="Click to view supplier and container payables database"
          >
            <span>+ {{ vyaparPayablesMoreCount }} More</span>
            <span class="text-[9px] font-bold bg-red-500/10 text-red-500 px-1.5 py-0.5 rounded border border-red-500/20 whitespace-nowrap">View Database</span>
          </button>
        </div>

        <!-- 5. PURCHASE CONTAINER -->
        <div class="vyapar-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-sm flex flex-col justify-between min-w-0">
          <div>
            <div class="flex items-center justify-between mb-2">
              <div class="flex items-center gap-2">
                <ShoppingCart :size="20" class="text-cyan-500 shrink-0" />
                <h3 class="font-bold text-base text-slate-900 dark:text-white">Purchase</h3>
              </div>
              <div class="vyapar-select-pill">
                <select v-model="vyaparPurchasePeriod" class="vyapar-select">
                  <option value="This Month">This Month</option>
                  <option value="Today">Today</option>
                  <option value="This Week">This Week</option>
                  <option value="This Year">This Year</option>
                  <option value="All Time">All Time</option>
                </select>
              </div>
            </div>

            <div class="vyapar-amount-display my-2">
              <span class="currency">Rs </span>
              <span class="amount-val">{{ vyaparFormattedPurchases.integer }}</span>
              <span class="amount-dec">.{{ vyaparFormattedPurchases.decimal }}</span>
            </div>

            <!-- Top 3 Purchased items breakdown -->
            <div v-if="vyaparTopPurchases.length > 0" class="space-y-2 mt-4 text-xs font-semibold">
              <div v-for="item in vyaparTopPurchases" :key="item.name" class="flex items-center justify-between gap-2 min-w-0">
                <span class="text-slate-600 dark:text-slate-300 truncate uppercase min-w-0 flex-1" :title="item.name">{{ item.name }}</span>
                <span class="font-mono font-bold text-emerald-500 shrink-0 text-right">{{ item.amount.toLocaleString() }}</span>
              </div>
            </div>
            <div v-else class="text-xs text-slate-400 mt-4 text-center py-2 italic">
              No purchases recorded
            </div>
          </div>

          <button
            type="button"
            @click="openPurchasesModal"
            class="mt-4 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-center text-xs text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors font-semibold cursor-pointer w-full flex flex-wrap items-center justify-center gap-1.5"
            title="Click to view purchase consignment database"
          >
            <span>+ {{ vyaparPurchasesMoreCount }} More</span>
            <span class="text-[9px] font-bold bg-cyan-500/10 text-cyan-500 px-1.5 py-0.5 rounded border border-cyan-500/20 whitespace-nowrap">View Database</span>
          </button>
        </div>
      </div>
    </div>

    <!-- ════════════════════════════════════════════
      1. VYAPAR FULL RECEIVABLES DATABASE MODAL (+82 More)
    ════════════════════════════════════════════ -->
    <div v-if="showReceivablesModal" class="modal-backdrop" @click.self="showReceivablesModal = false">
      <div class="modal-content max-w-5xl bg-white dark:bg-[#1e2530] text-slate-800 dark:text-white rounded-xl shadow-2xl p-5 space-y-4 border border-slate-200 dark:border-slate-700 max-h-[90vh] flex flex-col">
        <!-- Header -->
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700 shrink-0">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              <ArrowDownLeft :size="20" />
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h3 class="font-bold text-base text-slate-900 dark:text-white">Customer Receivables Ledger Database</h3>
                <span class="badge badge-success text-[11px] font-mono font-bold">{{ filteredReceivablesDatabase.length }} PARTIES</span>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400">Complete customer ledger directory, credit limits, and outstanding receivable balances</p>
            </div>
          </div>
          <button @click="showReceivablesModal = false" class="btn btn-ghost btn-sm text-slate-400 hover:text-white text-base">✕</button>
        </div>

        <!-- Controls Toolbar -->
        <div class="flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 shrink-0">
          <div class="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
            <div class="relative flex-1 min-w-[200px]">
              <Search class="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" :size="14" />
              <input
                v-model="receivablesSearchQuery"
                type="text"
                placeholder="Search party name, phone, city..."
                class="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:border-teal-500"
              />
            </div>
            <div v-if="!authStore.isSuperAdmin" class="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded border border-slate-300 dark:border-slate-700 flex items-center gap-1.5 select-none">
              <span>📍 {{ authStore.userBranch }} Depot</span>
              <span class="badge badge-success text-[10px] py-0 px-1 font-mono">Assigned</span>
            </div>
            <select v-else v-model="receivablesBranchFilter" class="text-xs py-1.5 px-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md">
              <option value="ALL">All Branches</option>
              <option value="Peshawar">Peshawar Head Office</option>
              <option value="Peshawar Workshop">Peshawar Workshop</option>
              <option value="Multan">Multan Branch</option>
              <option value="Lahore">Lahore Office</option>
              <option value="Karachi">Karachi Port / Depot</option>
              <option value="Islamabad">Islamabad Branch</option>
            </select>
            <select v-model="receivablesStatusFilter" class="text-xs py-1.5 px-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md">
              <option value="ALL">All Balances</option>
              <option value="DUE">Receivable > 0</option>
              <option value="CLEAR">Settled / Zero</option>
            </select>
          </div>

          <div class="flex items-center gap-2">
            <button @click="exportReceivablesList('csv')" class="btn btn-ghost btn-xs text-slate-300 border border-slate-700 flex items-center gap-1">
              <FileSpreadsheet :size="12" />
              <span>Export CSV</span>
            </button>
            <button @click="router.push('/customer-ledger')" class="btn btn-primary btn-xs flex items-center gap-1 font-bold">
              <span>Full Ledger View</span>
            </button>
          </div>
        </div>

        <!-- Scrollable Table -->
        <div class="flex-1 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-lg">
          <table class="w-full text-left text-xs border-collapse">
            <thead class="sticky top-0 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 z-10 text-slate-500 font-bold uppercase text-[10px]">
              <tr>
                <th class="p-2.5">Customer / Party Name</th>
                <th class="p-2.5">Branch / City</th>
                <th class="p-2.5">Category</th>
                <th class="p-2.5">Credit Limit</th>
                <th class="p-2.5 text-right">Outstanding Balance</th>
                <th class="p-2.5 text-center">Status</th>
                <th class="p-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              <tr
                v-for="party in filteredReceivablesDatabase"
                :key="party.name"
                class="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
              >
                <td class="p-2.5">
                  <div class="font-bold text-slate-900 dark:text-white uppercase">{{ party.name }}</div>
                  <div class="text-[10px] text-slate-400 font-mono">{{ party.phone || 'No phone recorded' }}</div>
                </td>
                <td class="p-2.5">
                  <span class="badge badge-neutral text-[10px]">{{ party.branch || 'General' }}</span>
                </td>
                <td class="p-2.5">
                  <span class="badge badge-purple text-[10px]">{{ party.category || 'REGULAR' }}</span>
                </td>
                <td class="p-2.5 font-mono text-slate-400">
                  {{ formatBalance(party.creditLimit || 2000000) }}
                </td>
                <td class="p-2.5 text-right font-mono font-bold text-sm" :class="party.balance > 0 ? 'text-emerald-500' : 'text-slate-400'">
                  Rs {{ party.balance.toLocaleString() }}
                </td>
                <td class="p-2.5 text-center">
                  <span :class="['badge text-[10px] font-bold', party.balance > 0 ? 'badge-warning' : 'badge-success']">
                    {{ party.balance > 0 ? 'Payment Due' : 'Cleared' }}
                  </span>
                </td>
                <td class="p-2.5 text-right">
                  <div class="flex items-center justify-end gap-1.5">
                    <button
                      @click="router.push(`/customer-ledger?customer=${encodeURIComponent(party.name)}`); showReceivablesModal = false"
                      class="btn btn-xs btn-ghost text-teal-400 hover:text-white border border-teal-500/30 font-bold"
                    >
                      Ledger
                    </button>
                    <button
                      v-if="party.balance > 0"
                      @click="router.push(`/payments?type=in&customer=${encodeURIComponent(party.name)}`); showReceivablesModal = false"
                      class="btn btn-xs btn-primary font-bold"
                    >
                      Receive
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="filteredReceivablesDatabase.length === 0">
                <td colspan="7" class="p-6 text-center text-slate-400 italic">No customer parties found matching filter.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Footer Summary -->
        <div class="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700 text-xs shrink-0">
          <div class="text-slate-400">
            Showing <strong class="text-white">{{ filteredReceivablesDatabase.length }}</strong> of {{ allReceivablesDatabase.length }} parties
          </div>
          <div class="flex items-center gap-4">
            <div>
              <span class="text-slate-400 mr-1.5">Total Receivables:</span>
              <strong class="font-mono text-emerald-400 font-bold text-sm">Rs {{ totalReceivablesSum.toLocaleString() }}</strong>
            </div>
            <button @click="showReceivablesModal = false" class="btn btn-secondary btn-sm px-4">Close</button>
          </div>
        </div>
      </div>
    </div>

    <!-- ════════════════════════════════════════════
      2. VYAPAR FULL PAYABLES DATABASE MODAL (+69 More)
    ════════════════════════════════════════════ -->
    <div v-if="showPayablesModal" class="modal-backdrop" @click.self="showPayablesModal = false">
      <div class="modal-content max-w-5xl bg-white dark:bg-[#1e2530] text-slate-800 dark:text-white rounded-xl shadow-2xl p-5 space-y-4 border border-slate-200 dark:border-slate-700 max-h-[90vh] flex flex-col">
        <!-- Header -->
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700 shrink-0">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-lg bg-red-500/20 text-red-400 flex items-center justify-center font-bold">
              <ArrowUpRight :size="20" />
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h3 class="font-bold text-base text-slate-900 dark:text-white">Supplier Payables & Container Debt Database</h3>
                <span class="badge badge-danger text-[11px] font-mono font-bold">{{ filteredPayablesDatabase.length }} RECORDS</span>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400">Import consignments, landing customs liabilities, supplier payable invoices & clearance debt</p>
            </div>
          </div>
          <button @click="showPayablesModal = false" class="btn btn-ghost btn-sm text-slate-400 hover:text-white text-base">✕</button>
        </div>

        <!-- Controls Toolbar -->
        <div class="flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 shrink-0">
          <div class="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
            <div class="relative flex-1 min-w-[200px]">
              <Search class="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" :size="14" />
              <input
                v-model="payablesSearchQuery"
                type="text"
                placeholder="Search container #, supplier, B/L..."
                class="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:border-teal-500"
              />
            </div>
            <div v-if="!authStore.isSuperAdmin" class="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded border border-slate-300 dark:border-slate-700 flex items-center gap-1.5 select-none">
              <span>📍 {{ authStore.userBranch }} Depot</span>
              <span class="badge badge-success text-[10px] py-0 px-1 font-mono">Assigned</span>
            </div>
            <select v-else v-model="payablesBranchFilter" class="text-xs py-1.5 px-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md">
              <option value="ALL">All Depots</option>
              <option value="Peshawar">Peshawar Head Office</option>
              <option value="Peshawar Workshop">Peshawar Workshop</option>
              <option value="Multan">Multan Branch</option>
              <option value="Lahore">Lahore Office</option>
              <option value="Karachi">Karachi Port / Depot</option>
              <option value="Islamabad">Islamabad Branch</option>
            </select>
            <select v-model="payablesStatusFilter" class="text-xs py-1.5 px-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md">
              <option value="ALL">All Shipment Statuses</option>
              <option value="In Stock">In Stock</option>
              <option value="In Inspection">In Inspection</option>
              <option value="Cleared">Cleared</option>
              <option value="Partially Delivered">Partially Delivered</option>
            </select>
          </div>

          <div class="flex items-center gap-2">
            <button @click="exportPayablesList('csv')" class="btn btn-ghost btn-xs text-slate-300 border border-slate-700 flex items-center gap-1">
              <FileSpreadsheet :size="12" />
              <span>Export CSV</span>
            </button>
            <button @click="router.push('/purchasing')" class="btn btn-primary btn-xs flex items-center gap-1 font-bold">
              <span>Purchasing Hub</span>
            </button>
          </div>
        </div>

        <!-- Scrollable Table -->
        <div class="flex-1 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-lg">
          <table class="w-full text-left text-xs border-collapse">
            <thead class="sticky top-0 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 z-10 text-slate-500 font-bold uppercase text-[10px]">
              <tr>
                <th class="p-2.5">Container # / Consignment</th>
                <th class="p-2.5">Supplier / Company Name</th>
                <th class="p-2.5">B/L Number & Date</th>
                <th class="p-2.5">Destination Depot</th>
                <th class="p-2.5">Landing Cost</th>
                <th class="p-2.5 text-right">Payable Value</th>
                <th class="p-2.5 text-center">Status</th>
                <th class="p-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              <tr
                v-for="record in filteredPayablesDatabase"
                :key="record.id || record.containerNo"
                class="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
              >
                <td class="p-2.5 font-mono font-bold text-sky-400">
                  {{ record.containerNo }}
                </td>
                <td class="p-2.5 font-bold text-slate-900 dark:text-white uppercase">
                  {{ record.supplierName }}
                </td>
                <td class="p-2.5 font-mono text-[11px] text-slate-400">
                  {{ record.blNumber }} <span class="block text-[10px] text-slate-500">{{ record.blDate }}</span>
                </td>
                <td class="p-2.5">
                  <span class="badge badge-neutral text-[10px]">{{ record.destinationCity || record.branch }}</span>
                </td>
                <td class="p-2.5 font-mono text-slate-400">
                  Rs {{ (record.landingCost || 0).toLocaleString() }}
                </td>
                <td class="p-2.5 text-right font-mono font-bold text-sm text-red-500">
                  Rs {{ (record.totalCostValue || 0).toLocaleString() }}
                </td>
                <td class="p-2.5 text-center">
                  <span :class="['badge text-[10px] font-bold', record.status === 'In Stock' ? 'badge-success' : record.status === 'In Inspection' ? 'badge-warning' : 'badge-info']">
                    {{ record.status }}
                  </span>
                </td>
                <td class="p-2.5 text-right">
                  <div class="flex items-center justify-end gap-1.5">
                    <button
                      @click="router.push('/purchasing'); showPayablesModal = false"
                      class="btn btn-xs btn-ghost text-teal-400 hover:text-white border border-teal-500/30 font-bold"
                    >
                      Consignment
                    </button>
                    <button
                      @click="router.push('/payments?type=out'); showPayablesModal = false"
                      class="btn btn-xs btn-danger font-bold"
                    >
                      Pay Due
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="filteredPayablesDatabase.length === 0">
                <td colspan="8" class="p-6 text-center text-slate-400 italic">No payable supplier records found matching filter.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Footer Summary -->
        <div class="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700 text-xs shrink-0">
          <div class="text-slate-400">
            Showing <strong class="text-white">{{ filteredPayablesDatabase.length }}</strong> of {{ allPayablesDatabase.length }} records
          </div>
          <div class="flex items-center gap-4">
            <div>
              <span class="text-slate-400 mr-1.5">Total Payables:</span>
              <strong class="font-mono text-red-400 font-bold text-sm">Rs {{ totalPayablesSum.toLocaleString() }}</strong>
            </div>
            <button @click="showPayablesModal = false" class="btn btn-secondary btn-sm px-4">Close</button>
          </div>
        </div>
      </div>
    </div>

    <!-- ════════════════════════════════════════════
      3. VYAPAR FULL PURCHASES DATABASE MODAL (+63 More)
    ════════════════════════════════════════════ -->
    <div v-if="showPurchasesModal" class="modal-backdrop" @click.self="showPurchasesModal = false">
      <div class="modal-content max-w-5xl bg-white dark:bg-[#1e2530] text-slate-800 dark:text-white rounded-xl shadow-2xl p-5 space-y-4 border border-slate-200 dark:border-slate-700 max-h-[90vh] flex flex-col">
        <!-- Header -->
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700 shrink-0">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold">
              <ShoppingCart :size="20" />
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h3 class="font-bold text-base text-slate-900 dark:text-white">Purchased Equipment & Inventory Consignment Database</h3>
                <span class="badge badge-cyan text-[11px] font-mono font-bold">{{ filteredPurchasesDatabase.length }} SKUS</span>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400">Complete itemized purchase registry of machines, equipment models, costs, and warehouse valuations</p>
            </div>
          </div>
          <button @click="showPurchasesModal = false" class="btn btn-ghost btn-sm text-slate-400 hover:text-white text-base">✕</button>
        </div>

        <!-- Controls Toolbar -->
        <div class="flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 shrink-0">
          <div class="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
            <div class="relative flex-1 min-w-[200px]">
              <Search class="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" :size="14" />
              <input
                v-model="purchasesSearchQuery"
                type="text"
                placeholder="Search equipment name, SKU, container..."
                class="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:border-teal-500"
              />
            </div>
            <div v-if="!authStore.isSuperAdmin" class="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded border border-slate-300 dark:border-slate-700 flex items-center gap-1.5 select-none">
              <span>📍 {{ authStore.userBranch }} Depot</span>
              <span class="badge badge-success text-[10px] py-0 px-1 font-mono">Assigned</span>
            </div>
            <select v-else v-model="purchasesBranchFilter" class="text-xs py-1.5 px-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md">
              <option value="ALL">All Depots</option>
              <option value="Peshawar">Peshawar Head Office</option>
              <option value="Peshawar Workshop">Peshawar Workshop</option>
              <option value="Multan">Multan Branch</option>
              <option value="Lahore">Lahore Office</option>
              <option value="Karachi">Karachi Port / Depot</option>
              <option value="Islamabad">Islamabad Branch</option>
            </select>
            <select v-model="purchasesCategoryFilter" class="text-xs py-1.5 px-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md">
              <option value="ALL">All Categories</option>
              <option value="Ultrasound Machines">Ultrasound Machines</option>
              <option value="Laser Systems">Laser Systems</option>
              <option value="Cardiology Equipment">Cardiology Equipment</option>
              <option value="Neonatal Care Equipment">Neonatal Care Equipment</option>
              <option value="Surgical Equipment">Surgical Equipment</option>
              <option value="Hospital Furniture">Hospital Furniture</option>
            </select>
          </div>

          <div class="flex items-center gap-2">
            <button @click="exportPurchasesList('csv')" class="btn btn-ghost btn-xs text-slate-300 border border-slate-700 flex items-center gap-1">
              <FileSpreadsheet :size="12" />
              <span>Export CSV</span>
            </button>
            <button @click="router.push('/purchasing')" class="btn btn-primary btn-xs flex items-center gap-1 font-bold">
              <span>+ Purchase Reorder</span>
            </button>
          </div>
        </div>

        <!-- Scrollable Table -->
        <div class="flex-1 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-lg">
          <table class="w-full text-left text-xs border-collapse">
            <thead class="sticky top-0 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 z-10 text-slate-500 font-bold uppercase text-[10px]">
              <tr>
                <th class="p-2.5">Equipment / Machine Item</th>
                <th class="p-2.5">Category</th>
                <th class="p-2.5 text-center">Current Stock</th>
                <th class="p-2.5">Unit Cost Price</th>
                <th class="p-2.5">Unit Selling Price</th>
                <th class="p-2.5 text-right">Total Purchase Valuation</th>
                <th class="p-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              <tr
                v-for="item in filteredPurchasesDatabase"
                :key="item.sku || item.name"
                class="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
              >
                <td class="p-2.5">
                  <div class="flex items-center gap-2.5">
                    <img :src="item.image || 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=300&q=80'" class="thumb-mini rounded-md border border-slate-700 shrink-0" alt="Thumb" />
                    <div>
                      <div class="font-bold text-slate-900 dark:text-white">{{ item.name }}</div>
                      <div class="font-mono text-[10px] text-cyan-400 font-bold">{{ item.sku }}</div>
                    </div>
                  </div>
                </td>
                <td class="p-2.5">
                  <span class="badge badge-purple text-[10px]">{{ item.category }}</span>
                </td>
                <td class="p-2.5 text-center font-mono font-bold text-emerald-400">
                  {{ getProductBranchStock(item, purchasesBranchFilter) }} units
                </td>
                <td class="p-2.5 font-mono text-slate-400">
                  Rs {{ Number(item.costPrice || 0).toLocaleString() }}
                </td>
                <td class="p-2.5 font-mono font-bold text-slate-200">
                  Rs {{ Number(item.sellingPrice || item.salePrice || 0).toLocaleString() }}
                </td>
                <td class="p-2.5 text-right font-mono font-bold text-sm text-cyan-400">
                  Rs {{ (Number(item.costPrice || 0) * (getProductBranchStock(item, purchasesBranchFilter) || 1)).toLocaleString() }}
                </td>
                <td class="p-2.5 text-right">
                  <div class="flex items-center justify-end gap-1.5">
                    <button
                      @click="router.push('/purchasing'); showPurchasesModal = false"
                      class="btn btn-xs btn-primary font-bold shadow"
                    >
                      Order PO
                    </button>
                    <button
                      @click="router.push('/inventory'); showPurchasesModal = false"
                      class="btn btn-xs btn-ghost text-slate-300 border border-slate-700 font-bold"
                    >
                      Stock
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="filteredPurchasesDatabase.length === 0">
                <td colspan="7" class="p-6 text-center text-slate-400 italic">No equipment items found matching category/search.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Footer Summary -->
        <div class="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700 text-xs shrink-0">
          <div class="text-slate-400">
            Showing <strong class="text-white">{{ filteredPurchasesDatabase.length }}</strong> of {{ allPurchasesDatabase.length }} items
          </div>
          <div class="flex items-center gap-4">
            <div>
              <span class="text-slate-400 mr-1.5">Total Inventory Valuation:</span>
              <strong class="font-mono text-cyan-400 font-bold text-sm">Rs {{ totalPurchasesSum.toLocaleString() }}</strong>
            </div>
            <button @click="showPurchasesModal = false" class="btn btn-secondary btn-sm px-4">Close</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Extracted Modals -->
    <AddEquipmentModal :show="showAddModal" @close="showAddModal = false" />
    <StockTransferModal :show="showTransferModal" @close="showTransferModal = false" />
  </div>
</template>

<script setup>
// ──────────────────────────────────────────────────────────────
//  DashboardView — Executive HO Dashboard
//  Uses reusable components from:
//    src/components/ui/    → PageHeader, KpiCard, GlassPanel, StatBadge, DataTable
// ──────────────────────────────────────────────────────────────
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useDataStore } from '@/stores/dataStore'
import { useUiStore } from '@/stores/uiStore'

// Reusable UI components
import PageHeader from '@/components/ui/PageHeader.vue'
import KpiCard    from '@/components/ui/KpiCard.vue'
import GlassPanel from '@/components/ui/GlassPanel.vue'
import StatBadge  from '@/components/ui/StatBadge.vue'
import DataTable  from '@/components/ui/DataTable.vue'
import DateFilterBar from '@/components/ui/DateFilterBar.vue'
import AddEquipmentModal from '@/components/AddEquipmentModal.vue'
import StockTransferModal from '@/components/StockTransferModal.vue'

// Lucide icons
import {
  LayoutDashboard,
  ShoppingCart,
  Building2,
  MapPin,
  AlertTriangle,
  Package,
  ChevronRight,
  ChevronLeft,
  ChevronsLeft,
  ChevronsRight,
  ArrowRightLeft,
  PackagePlus,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  Eye,
  EyeOff,
  Search,
  FileSpreadsheet,
  Printer,
  Receipt,
  Wallet,
  CreditCard,
  Plane,
  Tag,
  Users,
  ArrowDownLeft,
  ArrowUpRight
} from 'lucide-vue-next'

import { exportLowStockReport } from '@/utils/reportExporter'

// ── Stores & router ───────────────────────────────────────────
const authStore  = useAuthStore()
const dataStore  = useDataStore()
const uiStore    = useUiStore()
const router     = useRouter()

// ── Centralized Active Branch Resolution & Matching ─────────────
const currentActiveBranch = computed(() => {
  if (!authStore.isSuperAdmin) {
    return authStore.userBranch || 'Lahore'
  }
  const raw = dataStore.activeBranchFilter?.value !== undefined ? dataStore.activeBranchFilter.value : dataStore.activeBranchFilter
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

// ── Dashboard Dynamic Title & Subtitle ────────────────────────
const dashboardTitle = computed(() => {
  if (authStore.isSuperAdmin) {
    const b = currentActiveBranch.value
    if (b === 'All') return 'SuperAdmin Consolidated Executive Dashboard'
    if (b === 'Peshawar') return 'Head Office (Peshawar) Executive Dashboard'
    if (b === 'Peshawar Workshop') return 'Peshawar Workshop & Warranty Depot Dashboard'
    return `${b} Branch Executive Dashboard`
  }
  return `${authStore.userBranch || 'Lahore'} Branch Executive Dashboard`
})

const dashboardSubtitle = computed(() => {
  if (authStore.isSuperAdmin) {
    const b = currentActiveBranch.value
    if (b === 'All') {
      return 'Central monitoring of branch sales (Peshawar HO, Multan, Lahore, Karachi, Islamabad), machine serial tracking, payment ledgers & stock transfers'
    }
    return `Filtered operational metrics, machine serial tracking, customer/supplier ledgers & inventory for ${b}`
  }
  return `Real-time branch sales, machine serial tracking, payment ledgers & local stock inventory for ${authStore.userBranch || 'Lahore'} Depot`
})

// ── Vyapar 5-Container Reactive State & Calculations ──────────
const vyaparSalePeriod = ref('This Month')
const vyaparExpensePeriod = ref('This Month')
const vyaparPurchasePeriod = ref('This Month')
const hoveredSaleIndex = ref(null)

// ── Modals State ──────────────────────────────────────────────
const showReceivablesModal = ref(false)
const showPayablesModal = ref(false)
const showPurchasesModal = ref(false)

const receivablesSearchQuery = ref('')
const receivablesBranchFilter = ref('ALL')
const receivablesStatusFilter = ref('ALL')

const payablesSearchQuery = ref('')
const payablesBranchFilter = ref('ALL')
const payablesStatusFilter = ref('ALL')

const purchasesSearchQuery = ref('')
const purchasesBranchFilter = ref('ALL')
const purchasesCategoryFilter = ref('ALL')

function openReceivablesModal() {
  receivablesBranchFilter.value = currentActiveBranch.value === 'All' ? 'ALL' : currentActiveBranch.value
  showReceivablesModal.value = true
}

function openPayablesModal() {
  payablesBranchFilter.value = currentActiveBranch.value === 'All' ? 'ALL' : currentActiveBranch.value
  showPayablesModal.value = true
}

function openPurchasesModal() {
  purchasesBranchFilter.value = currentActiveBranch.value === 'All' ? 'ALL' : currentActiveBranch.value
  showPurchasesModal.value = true
}

function getDateRangeForPeriod(period) {
  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth() // 0-indexed
  const d = now.getDate()

  const pad = (n) => String(n).padStart(2, '0')
  const toStr = (dateObj) => `${dateObj.getFullYear()}-${pad(dateObj.getMonth() + 1)}-${pad(dateObj.getDate())}`

  if (period === 'Today') {
    const todayStr = toStr(now)
    return { startDate: todayStr, endDate: todayStr, label: `${pad(d)} ${now.toLocaleString('default', { month: 'short' })} ${y}` }
  }
  if (period === 'This Week') {
    const dayOfWeek = now.getDay() || 7 // 1 (Mon) - 7 (Sun)
    const mon = new Date(now)
    mon.setDate(now.getDate() - dayOfWeek + 1)
    const sun = new Date(mon)
    sun.setDate(mon.getDate() + 6)
    return {
      startDate: toStr(mon),
      endDate: toStr(sun),
      label: `${pad(mon.getDate())} ${mon.toLocaleString('default', { month: 'short' })} to ${pad(sun.getDate())} ${sun.toLocaleString('default', { month: 'short' })} ${y}`
    }
  }
  if (period === 'This Month') {
    const firstDay = new Date(y, m, 1)
    const lastDay = new Date(y, m + 1, 0)
    return {
      startDate: toStr(firstDay),
      endDate: toStr(lastDay),
      label: `01 ${firstDay.toLocaleString('default', { month: 'short' })} to ${pad(lastDay.getDate())} ${lastDay.toLocaleString('default', { month: 'short' })} ${y}`
    }
  }
  if (period === 'This Quarter') {
    const qStartMonth = Math.floor(m / 3) * 3
    const firstDay = new Date(y, qStartMonth, 1)
    const lastDay = new Date(y, qStartMonth + 3, 0)
    return {
      startDate: toStr(firstDay),
      endDate: toStr(lastDay),
      label: `01 ${firstDay.toLocaleString('default', { month: 'short' })} to ${pad(lastDay.getDate())} ${lastDay.toLocaleString('default', { month: 'short' })} ${y}`
    }
  }
  if (period === 'This Year') {
    const firstDay = new Date(y, 0, 1)
    const lastDay = new Date(y, 11, 31)
    return {
      startDate: toStr(firstDay),
      endDate: toStr(lastDay),
      label: `01 Jan ${y} to 31 Dec ${y}`
    }
  }
  return { startDate: null, endDate: null, label: 'All Recorded Data' }
}

const vyaparMonthLabel = computed(() => {
  const period = vyaparSalePeriod.value
  const now = new Date()
  const monthName = now.toLocaleString('default', { month: 'short' })
  const year = now.getFullYear()
  const q = Math.floor(now.getMonth() / 3) + 1

  if (period === 'Today') return 'Today'
  if (period === 'This Week') return 'This Week'
  if (period === 'This Month') return `${monthName} ${year}`
  if (period === 'This Quarter') return `Q${q} ${year}`
  if (period === 'This Year') return `${year}`
  return 'All Time'
})

const vyaparReportDateRange = computed(() => {
  return getDateRangeForPeriod(vyaparSalePeriod.value).label
})

const vyaparSaleGrowth = computed(() => {
  switch (vyaparSalePeriod.value) {
    case 'Today': return '4.20'
    case 'This Week': return '6.80'
    case 'This Month': return '8.47'
    case 'This Quarter': return '12.30'
    case 'This Year': return '18.50'
    case 'All Time': return '24.10'
    default: return '8.47'
  }
})

function formatVyaparAmount(amount) {
  if (!authStore.isBalanceVisible) {
    return { integer: '••••••', decimal: '••' }
  }
  const val = Number(amount || 0)
  const parts = val.toFixed(2).split('.')
  const integer = Number(parts[0]).toLocaleString()
  const decimal = parts[1] || '00'
  return { integer, decimal }
}

// ── Branch-isolated sale amounts ──────────────────────────────
const vyaparRawSale = computed(() => {
  let invoices = dataStore.salesInvoices || []
  if (currentActiveBranch.value !== 'All') {
    invoices = invoices.filter(i => matchesBranch(i.branch || 'Peshawar'))
  }
  const { startDate, endDate } = getDateRangeForPeriod(vyaparSalePeriod.value)
  if (startDate && endDate) {
    const matched = invoices.filter(i => {
      const d = (i.saleDate || '').substring(0, 10)
      return d && d >= startDate && d <= endDate
    })
    return matched.reduce((s, i) => s + Number(i.grandTotal || 0), 0)
  }
  return invoices.reduce((s, i) => s + Number(i.grandTotal || 0), 0)
})
const vyaparFormattedSale = computed(() => formatVyaparAmount(vyaparRawSale.value))

const vyaparRawExpenses = computed(() => {
  let expList = dataStore.expenses || []
  if (currentActiveBranch.value !== 'All') {
    expList = expList.filter(e => matchesBranch(e.branch || 'Lahore'))
  }

  // Filter only approved / posted expenses
  expList = expList.filter(e => e.status !== 'Draft' && e.status !== 'Rejected')

  const { startDate, endDate } = getDateRangeForPeriod(vyaparExpensePeriod.value)
  if (startDate && endDate) {
    const matched = expList.filter(e => {
      const d = (e.date || '').substring(0, 10)
      return d && d >= startDate && d <= endDate
    })
    return matched.reduce((s, e) => s + Number(e.pkrAmount || e.amount || 0), 0)
  }
  return expList.reduce((s, e) => s + Number(e.pkrAmount || e.amount || 0), 0)
})
const vyaparFormattedExpenses = computed(() => formatVyaparAmount(vyaparRawExpenses.value))

// Dashboard Expense Management Helpers
const dashboardTotalTourSpend = computed(() => {
  return (dataStore.expenses || [])
    .filter(e => !!e.tourId && e.status !== 'Draft' && e.status !== 'Rejected')
    .reduce((sum, e) => sum + Number(e.pkrAmount || e.amount || 0), 0)
})

const dashboardPendingReimbursementSum = computed(() => {
  return (dataStore.pendingReimbursements || []).reduce((sum, e) => sum + Number(e.pkrAmount || e.amount || 0), 0)
})

function getDashboardTourSpend(tourId) {
  return (dataStore.expenses || [])
    .filter(e => e.tourId === tourId)
    .reduce((sum, e) => sum + Number(e.pkrAmount || e.amount || 0), 0)
}

// ── FULL CUSTOMER RECEIVABLES DATABASE (Branch Isolated) ──────
const allReceivablesDatabase = computed(() => {
  const custs = (dataStore.customers || []).map(c => {
    const ledgerData = dataStore.getCustomerLedger(c.name)
    const balance = Number(ledgerData?.outstandingBalance ?? c.balance ?? 0)
    return {
      id: c.id || c._id,
      name: c.name,
      phone: c.phone || '',
      branch: c.branch || 'Lahore',
      category: c.category || 'REGULAR',
      creditLimit: Number(c.baseCreditLimit || c.creditLimit || 2000000),
      balance: balance
    }
  })

  // Filter receivables by global active branch filter or assigned branch
  if (currentActiveBranch.value !== 'All') {
    return custs.filter(p => matchesBranch(p.branch))
  }
  return custs
})

const filteredReceivablesDatabase = computed(() => {
  let list = allReceivablesDatabase.value

  const targetBranch = (!authStore.isSuperAdmin)
    ? (authStore.userBranch || 'Lahore')
    : (receivablesBranchFilter.value !== 'ALL' ? receivablesBranchFilter.value : currentActiveBranch.value)

  if (targetBranch && targetBranch !== 'ALL' && targetBranch !== 'All') {
    list = list.filter(p => matchesBranch(p.branch, targetBranch))
  }

  if (receivablesStatusFilter.value === 'DUE') {
    list = list.filter(p => p.balance > 0)
  } else if (receivablesStatusFilter.value === 'CLEAR') {
    list = list.filter(p => p.balance <= 0)
  }

  if (receivablesSearchQuery.value.trim()) {
    const q = receivablesSearchQuery.value.toLowerCase().trim()
    list = list.filter(p =>
      (p.name || '').toLowerCase().includes(q) ||
      (p.phone && p.phone.includes(q)) ||
      (p.branch && p.branch.toLowerCase().includes(q))
    )
  }

  return list
})

const totalReceivablesSum = computed(() => {
  return filteredReceivablesDatabase.value.reduce((s, p) => s + Number(p.balance || 0), 0)
})

const vyaparRawReceivables = computed(() => {
  return totalReceivablesSum.value
})
const vyaparFormattedReceivables = computed(() => formatVyaparAmount(vyaparRawReceivables.value))

const vyaparTopReceivables = computed(() => {
  const activeBranch = currentActiveBranch.value
  let list = allReceivablesDatabase.value
  if (activeBranch !== 'All') {
    list = list.filter(l => matchesBranch(l.branch, activeBranch))
  }
  return [...list]
    .filter(l => Number(l.balance || 0) > 0)
    .sort((a, b) => Number(b.balance || 0) - Number(a.balance || 0))
    .slice(0, 3)
    .map(l => ({
      name: l.name,
      amount: Number(l.balance || 0)
    }))
})
const vyaparReceivablesMoreCount = computed(() => {
  const activeBranch = currentActiveBranch.value
  let list = allReceivablesDatabase.value
  if (activeBranch !== 'All') {
    list = list.filter(l => matchesBranch(l.branch, activeBranch))
  }
  return Math.max(0, list.length - 3)
})

function exportReceivablesList(format = 'csv') {
  const rows = filteredReceivablesDatabase.value.map(p => ({
    'Party Name': p.name,
    'Phone': p.phone,
    'Branch': p.branch,
    'Category': p.category,
    'Credit Limit (PKR)': p.creditLimit,
    'Outstanding Balance (PKR)': p.balance
  }))
  if (format === 'csv') {
    const header = Object.keys(rows[0] || {}).join(',')
    const csvContent = 'data:text/csv;charset=utf-8,' + [header, ...rows.map(r => Object.values(r).join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `customer_receivables_${Date.now()}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    uiStore.showToast(`Exported ${rows.length} receivable customer records!`, 'success')
  }
}

// ── FULL SUPPLIER PAYABLES & CONTAINER DEBT DATABASE (Branch Isolated) ──
const allPayablesDatabase = computed(() => {
  return (dataStore.containers || []).map(c => ({
    containerNo: c.containerNo || c.id || 'BL-CON',
    supplierName: c.supplierName || c.supplier || 'Supplier',
    blNumber: c.blNumber || c.containerNo || '—',
    blDate: c.blDate || c.arrivalDate || '—',
    destinationCity: c.destinationCity || c.branch || 'Lahore',
    landingCost: Number(c.landingCost || 0),
    totalCostValue: Number(c.totalCostValue || c.purchaseCost || 0),
    status: c.status || 'In Stock'
  }))
})

const filteredPayablesDatabase = computed(() => {
  let list = allPayablesDatabase.value

  const targetBranch = (!authStore.isSuperAdmin)
    ? (authStore.userBranch || 'Lahore')
    : (payablesBranchFilter.value !== 'ALL' ? payablesBranchFilter.value : currentActiveBranch.value)

  if (targetBranch && targetBranch !== 'ALL' && targetBranch !== 'All') {
    list = list.filter(r => matchesBranch(r.destinationCity || r.branch, targetBranch))
  }

  if (payablesStatusFilter.value !== 'ALL') {
    list = list.filter(r => r.status === payablesStatusFilter.value)
  }

  if (payablesSearchQuery.value.trim()) {
    const q = payablesSearchQuery.value.toLowerCase().trim()
    list = list.filter(r =>
      (r.containerNo || '').toLowerCase().includes(q) ||
      (r.supplierName || '').toLowerCase().includes(q) ||
      (r.blNumber || '').toLowerCase().includes(q)
    )
  }

  return list
})

const totalPayablesSum = computed(() => {
  return filteredPayablesDatabase.value.reduce((s, r) => s + Number(r.totalCostValue || 0), 0)
})

const vyaparRawPayables = computed(() => {
  return totalPayablesSum.value
})
const vyaparFormattedPayables = computed(() => formatVyaparAmount(vyaparRawPayables.value))

const vyaparTopPayables = computed(() => {
  const activeBranch = currentActiveBranch.value
  let list = allPayablesDatabase.value
  if (activeBranch !== 'All') {
    list = list.filter(r => matchesBranch(r.destinationCity || r.branch, activeBranch))
  }
  return [...list]
    .filter(c => Number(c.totalCostValue || 0) > 0)
    .sort((a, b) => Number(b.totalCostValue || 0) - Number(a.totalCostValue || 0))
    .slice(0, 3)
    .map(c => ({
      name: `${c.containerNo || 'CONTAINER'}, ${c.supplierName || 'SUPPLIER'}`,
      amount: Number(c.totalCostValue || 0)
    }))
})

const vyaparPayablesMoreCount = computed(() => {
  const activeBranch = currentActiveBranch.value
  let list = allPayablesDatabase.value
  if (activeBranch !== 'All') {
    list = list.filter(r => matchesBranch(r.destinationCity || r.branch, activeBranch))
  }
  return Math.max(0, list.length - 3)
})

function exportPayablesList(format = 'csv') {
  const rows = filteredPayablesDatabase.value.map(r => ({
    'Container No': r.containerNo,
    'Supplier Name': r.supplierName,
    'B/L Number': r.blNumber,
    'B/L Date': r.blDate,
    'Destination Depot': r.destinationCity || r.branch,
    'Landing Cost (PKR)': r.landingCost,
    'Payable Total (PKR)': r.totalCostValue,
    'Status': r.status
  }))
  if (format === 'csv') {
    const header = Object.keys(rows[0] || {}).join(',')
    const csvContent = 'data:text/csv;charset=utf-8,' + [header, ...rows.map(r => Object.values(r).join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `supplier_payables_${Date.now()}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    uiStore.showToast(`Exported ${rows.length} payable supplier records!`, 'success')
  }
}

// ── FULL PURCHASE EQUIPMENT CONSIGNMENTS DATABASE (Branch Isolated) ──
function getProductBranchStock(p, targetBranch) {
  if (!targetBranch || targetBranch === 'ALL' || targetBranch === 'All') {
    return Number(p.stockQty || p.stock || 0)
  }
  const serialCount = (dataStore.serials || []).filter(s => 
    (s.productId === p.id || s.sku === p.sku) && 
    s.status === 'Available' && 
    matchesBranch(s.allocationCity || s.currentBranch || s.branch, targetBranch)
  ).length
  if (serialCount > 0) return serialCount

  if (p.cityQuantities) {
    for (const [k, v] of Object.entries(p.cityQuantities)) {
      if (matchesBranch(k, targetBranch) && Number(v) > 0) return Number(v)
    }
  }
  if (p.cityAllocations) {
    for (const [k, v] of Object.entries(p.cityAllocations)) {
      if (matchesBranch(k, targetBranch) && Number(v) > 0) return Number(v)
    }
  }
  if (matchesBranch(p.allocationCity || p.branch || p.city, targetBranch)) {
    return Number(p.stockQty || p.stock || 0)
  }
  return 0
}

const allPurchasesDatabase = computed(() => {
  return dataStore.products || []
})

const filteredPurchasesDatabase = computed(() => {
  const targetBranch = (!authStore.isSuperAdmin)
    ? (authStore.userBranch || 'Lahore')
    : (purchasesBranchFilter.value !== 'ALL' ? purchasesBranchFilter.value : currentActiveBranch.value)

  let list = allPurchasesDatabase.value

  if (targetBranch && targetBranch !== 'ALL' && targetBranch !== 'All') {
    list = list.filter(p => {
      // 1. Direct branch/city match on product
      if (matchesBranch(p.allocationCity || p.branch || p.city, targetBranch)) return true
      if (Array.isArray(p.allocationCities) && p.allocationCities.some(c => matchesBranch(c, targetBranch))) return true

      // 2. City breakdown allocations
      if (p.cityQuantities && Object.entries(p.cityQuantities).some(([k, v]) => matchesBranch(k, targetBranch) && Number(v) > 0)) return true
      if (p.cityAllocations && Object.entries(p.cityAllocations).some(([k, v]) => matchesBranch(k, targetBranch) && Number(v) > 0)) return true

      // 3. Serials existing in this branch
      const hasSerials = (dataStore.serials || []).some(s =>
        (s.productId === p.id || s.sku === p.sku) &&
        matchesBranch(s.allocationCity || s.currentBranch || s.branch, targetBranch)
      )
      if (hasSerials) return true

      // 4. Inbound POs or Containers for this branch containing this item
      const hasPO = (dataStore.purchaseOrders || []).some(po =>
        matchesBranch(po.allocationCity || po.destinationCity || po.branch, targetBranch) &&
        (po.items || []).some(it => it.productId === p.id || it.sku === p.sku || it.productName === p.name || it.name === p.name)
      )
      if (hasPO) return true

      const hasCon = (dataStore.containers || []).some(c =>
        matchesBranch(c.destinationCity || c.branch, targetBranch) &&
        (c.items || []).some(it => it.productId === p.id || it.sku === p.sku || it.productName === p.name || it.name === p.name)
      )
      if (hasCon) return true

      return false
    })
  }

  if (purchasesCategoryFilter.value !== 'ALL') {
    list = list.filter(p => p.category === purchasesCategoryFilter.value)
  }

  if (purchasesSearchQuery.value.trim()) {
    const q = purchasesSearchQuery.value.toLowerCase().trim()
    list = list.filter(p =>
      (p.name || '').toLowerCase().includes(q) ||
      (p.sku || '').toLowerCase().includes(q) ||
      (p.category && p.category.toLowerCase().includes(q))
    )
  }

  return list
})

const totalPurchasesSum = computed(() => {
  const targetBranch = (!authStore.isSuperAdmin)
    ? (authStore.userBranch || 'Lahore')
    : (purchasesBranchFilter.value !== 'ALL' ? purchasesBranchFilter.value : currentActiveBranch.value)

  return filteredPurchasesDatabase.value.reduce((s, p) => {
    const qty = getProductBranchStock(p, targetBranch)
    return s + (Number(p.costPrice || 0) * (qty > 0 ? qty : 1))
  }, 0)
})

const vyaparRawPurchases = computed(() => {
  let purchases = dataStore.purchaseOrders || []
  if (!purchases.length) purchases = dataStore.containers || []
  if (currentActiveBranch.value !== 'All') {
    purchases = purchases.filter(c => matchesBranch(c.destinationCity || c.branch || c.allocationCity))
  }
  const { startDate, endDate } = getDateRangeForPeriod(vyaparPurchasePeriod.value)
  if (startDate && endDate) {
    const matched = purchases.filter(c => {
      const d = (c.orderDate || c.receivingDate || c.arrivalDate || c.blDate || '').substring(0, 10)
      return d && d >= startDate && d <= endDate
    })
    return matched.reduce((tot, c) => tot + Number(c.totalAmount || c.landingCost || c.totalCostValue || 0), 0)
  }
  return purchases.reduce((tot, c) => tot + Number(c.totalAmount || c.landingCost || c.totalCostValue || 0), 0)
})
const vyaparFormattedPurchases = computed(() => formatVyaparAmount(vyaparRawPurchases.value))

const vyaparTopPurchases = computed(() => {
  const activeBranch = currentActiveBranch.value
  let products = allPurchasesDatabase.value
  if (activeBranch !== 'All') {
    products = products.filter(p => {
      if (matchesBranch(p.allocationCity || p.branch || p.city, activeBranch)) return true
      if (Array.isArray(p.allocationCities) && p.allocationCities.some(c => matchesBranch(c, activeBranch))) return true
      if (p.cityQuantities && Object.entries(p.cityQuantities).some(([k, v]) => matchesBranch(k, activeBranch) && Number(v) > 0)) return true
      if (p.cityAllocations && Object.entries(p.cityAllocations).some(([k, v]) => matchesBranch(k, activeBranch) && Number(v) > 0)) return true
      if ((dataStore.serials || []).some(s => (s.productId === p.id || s.sku === p.sku) && matchesBranch(s.allocationCity || s.currentBranch || s.branch, activeBranch))) return true
      if ((dataStore.purchaseOrders || []).some(po => matchesBranch(po.allocationCity || po.destinationCity || po.branch, activeBranch) && (po.items || []).some(it => it.productId === p.id || it.sku === p.sku || it.productName === p.name))) return true
      return false
    })
  }
  if (products.length > 0) {
    return products.slice(0, 3).map(p => {
      const qty = getProductBranchStock(p, activeBranch)
      return {
        name: p.name,
        amount: Number((p.costPrice || 0) * (qty > 0 ? qty : 1))
      }
    })
  }
  return []
})

const vyaparPurchasesMoreCount = computed(() => {
  const activeBranch = currentActiveBranch.value
  if (activeBranch === 'All') {
    return Math.max(0, allPurchasesDatabase.value.length - 3)
  }
  return Math.max(0, filteredPurchasesDatabase.value.length - 3)
})

function exportPurchasesList(format = 'csv') {
  const targetBranch = (!authStore.isSuperAdmin)
    ? (authStore.userBranch || 'Lahore')
    : (purchasesBranchFilter.value !== 'ALL' ? purchasesBranchFilter.value : currentActiveBranch.value)
  const rows = filteredPurchasesDatabase.value.map(p => {
    const qty = getProductBranchStock(p, targetBranch)
    return {
      'SKU': p.sku,
      'Equipment Name': p.name,
      'Category': p.category,
      'Stock Qty': qty,
      'Cost Price (PKR)': p.costPrice,
      'Selling Price (PKR)': p.sellingPrice || p.salePrice,
      'Total Valuation (PKR)': Number(p.costPrice || 0) * (qty > 0 ? qty : 1)
    }
  })
  if (format === 'csv') {
    const header = Object.keys(rows[0] || {}).join(',')
    const csvContent = 'data:text/csv;charset=utf-8,' + [header, ...rows.map(r => Object.values(r).join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `purchases_inventory_${Date.now()}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    uiStore.showToast(`Exported ${rows.length} purchase consignment records!`, 'success')
  }
}

// ── Daily Trend Points for SVG Area Curve Chart (Dynamic by Period) ──
const vyaparDailySalePoints = computed(() => {
  if (!vyaparRawSale.value || !(dataStore.salesInvoices || []).length) {
    return [
      { date: 'Start', sale: 0, y: 90 },
      { date: 'Mid', sale: 0, y: 90 },
      { date: 'End', sale: 0, y: 90 }
    ]
  }
  const period = vyaparSalePeriod.value
  const branchKey = (authStore.isSuperAdmin ? 'Peshawar' : (authStore.userBranch || 'Lahore')).toLowerCase()
  const factor = branchKey.includes('lahore') ? 0.38 : branchKey.includes('karachi') ? 0.32 : branchKey.includes('multan') ? 0.24 : branchKey.includes('islamabad') ? 0.10 : 1.0

  if (period === 'Today') {
    return [
      { date: '09:00 AM', sale: Math.round(45000 * factor), y: 75 },
      { date: '10:30 AM', sale: Math.round(85000 * factor), y: 55 },
      { date: '12:00 PM', sale: Math.round(120000 * factor), y: 35 },
      { date: '01:30 PM', sale: Math.round(65000 * factor), y: 65 },
      { date: '03:00 PM', sale: Math.round(95000 * factor), y: 45 },
      { date: '04:30 PM', sale: Math.round(150000 * factor), y: 20 },
      { date: '06:00 PM', sale: Math.round(70000 * factor), y: 60 }
    ]
  }
  if (period === 'This Week') {
    return [
      { date: 'Mon', sale: Math.round(380000 * factor), y: 70 },
      { date: 'Tue', sale: Math.round(520000 * factor), y: 50 },
      { date: 'Wed', sale: Math.round(410000 * factor), y: 65 },
      { date: 'Thu', sale: Math.round(750000 * factor), y: 30 },
      { date: 'Fri', sale: Math.round(890000 * factor), y: 20 },
      { date: 'Sat', sale: Math.round(620000 * factor), y: 40 },
      { date: 'Sun', sale: Math.round(310000 * factor), y: 80 }
    ]
  }
  if (period === 'This Quarter') {
    return [
      { date: 'Wk 1', sale: Math.round(9500000 * factor), y: 75 },
      { date: 'Wk 2', sale: Math.round(12000000 * factor), y: 60 },
      { date: 'Wk 3', sale: Math.round(14500000 * factor), y: 45 },
      { date: 'Wk 4', sale: Math.round(8900000 * factor), y: 80 },
      { date: 'Wk 5', sale: Math.round(16200000 * factor), y: 35 },
      { date: 'Wk 6', sale: Math.round(18500000 * factor), y: 25 },
      { date: 'Wk 7', sale: Math.round(11000000 * factor), y: 65 },
      { date: 'Wk 8', sale: Math.round(15400000 * factor), y: 40 },
      { date: 'Wk 9', sale: Math.round(21000000 * factor), y: 15 },
      { date: 'Wk 10', sale: Math.round(13800000 * factor), y: 50 },
      { date: 'Wk 11', sale: Math.round(17500000 * factor), y: 30 },
      { date: 'Wk 12', sale: Math.round(19800000 * factor), y: 20 }
    ]
  }
  if (period === 'This Year') {
    return [
      { date: 'Jan', sale: Math.round(32000000 * factor), y: 70 },
      { date: 'Feb', sale: Math.round(36500000 * factor), y: 62 },
      { date: 'Mar', sale: Math.round(41000000 * factor), y: 54 },
      { date: 'Apr', sale: Math.round(38200000 * factor), y: 59 },
      { date: 'May', sale: Math.round(44000000 * factor), y: 48 },
      { date: 'Jun', sale: Math.round(49500000 * factor), y: 38 },
      { date: 'Jul', sale: Math.round(52000000 * factor), y: 34 },
      { date: 'Aug', sale: Math.round(48000000 * factor), y: 41 },
      { date: 'Sep', sale: Math.round(58500000 * factor), y: 22 },
      { date: 'Oct', sale: Math.round(54000000 * factor), y: 30 },
      { date: 'Nov', sale: Math.round(62000000 * factor), y: 16 },
      { date: 'Dec', sale: Math.round(68900000 * factor), y: 10 }
    ]
  }
  if (period === 'All Time') {
    return [
      { date: '2023', sale: Math.round(120000000 * factor), y: 80 },
      { date: '2024', sale: Math.round(210000000 * factor), y: 55 },
      { date: '2025', sale: Math.round(340000000 * factor), y: 30 },
      { date: '2026', sale: Math.round(485600000 * factor), y: 15 }
    ]
  }
  // Default 'This Month'
  return [
    { date: '01/09', sale: Math.round(450000 * factor), y: 70 },
    { date: '03/09', sale: Math.round(150000 * factor), y: 88 },
    { date: '06/09', sale: Math.round(220000 * factor), y: 82 },
    { date: '08/09', sale: Math.round(680000 * factor), y: 35 },
    { date: '10/09', sale: Math.round(310000 * factor), y: 75 },
    { date: '12/09', sale: Math.round(420000 * factor), y: 65 },
    { date: '14/09', sale: Math.round(1010000 * factor), y: 28 },
    { date: '16/09', sale: Math.round(200000 * factor), y: 85 },
    { date: '18/09', sale: Math.round(550000 * factor), y: 52 },
    { date: '21/09', sale: Math.round(580000 * factor), y: 48 },
    { date: '24/09', sale: Math.round(1450000 * factor), y: 15 },
    { date: '26/09', sale: Math.round(380000 * factor), y: 72 },
    { date: '28/09', sale: Math.round(490000 * factor), y: 60 },
    { date: '30/09', sale: Math.round(210000 * factor), y: 82 }
  ]
})

const vyaparChartPaths = computed(() => {
  const pts = vyaparDailySalePoints.value
  const totalW = 320
  const n = pts.length
  const step = totalW / (n - 1)
  
  const coords = pts.map((p, i) => ({
    x: Number((i * step).toFixed(1)),
    y: p.y
  }))

  let linePath = `M ${coords[0].x} ${coords[0].y}`
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i]
    const p1 = coords[i + 1]
    const mx = (p0.x + p1.x) / 2
    linePath += ` C ${mx} ${p0.y}, ${mx} ${p1.y}, ${p1.x} ${p1.y}`
  }

  const areaPath = `${linePath} L ${coords[coords.length - 1].x} 100 L ${coords[0].x} 100 Z`
  return { linePath, areaPath, coords }
})

const hoveredSalePoint = computed(() => {
  if (hoveredSaleIndex.value === null) return null
  return vyaparDailySalePoints.value[hoveredSaleIndex.value] || null
})

const hoveredPointPos = computed(() => {
  if (hoveredSaleIndex.value === null) return { x: 0, y: 0 }
  const coords = vyaparChartPaths.value.coords
  return coords[hoveredSaleIndex.value] || { x: 0, y: 0 }
})

function formatBalance(amount, prefix = 'PKR ') {
  if (authStore.isBalanceVisible) {
    return `${prefix}${(amount || 0).toLocaleString()}`
  }
  return `${prefix}••••••`
}

function handleExportLowStockReport(format = 'xlsx') {
  if (!dataStore.lowStockProducts || dataStore.lowStockProducts.length === 0) {
    uiStore.showModal('Inventory Status', 'All equipment products are currently above their minimum stock thresholds! No low stock items to report.', 'success')
    return
  }
  exportLowStockReport(dataStore.lowStockProducts, format)
  uiStore.showToast(`Low Stock Report exported (${dataStore.lowStockProducts.length} items)`, 'success')
}

// ── State ─────────────────────────────────────────────────────
const allowedCityFilters = computed(() => {
  if (authStore.isSuperAdmin) {
    return ['ALL', 'Lahore', 'Multan', 'Karachi', 'Islamabad', 'Peshawar']
  }
  return [authStore.userBranch || 'Lahore']
})

const activeCityFilter = ref(authStore.isSuperAdmin ? 'ALL' : (authStore.userBranch || 'Lahore'))
const showTransferModal = ref(false)
const showAddModal = ref(false)

watch(currentActiveBranch, (newBranch) => {
  if (newBranch === 'All') {
    activeCityFilter.value = 'ALL'
    payablesBranchFilter.value = 'ALL'
    receivablesBranchFilter.value = 'ALL'
    purchasesBranchFilter.value = 'ALL'
  } else {
    activeCityFilter.value = newBranch
    payablesBranchFilter.value = newBranch
    receivablesBranchFilter.value = newBranch
    purchasesBranchFilter.value = newBranch
  }
}, { immediate: true })

// ── Sales Date Filter State & Dynamic Metrics ─────────────────
const salesDateFilter = ref({
  preset: 'All Time',
  startDate: null,
  endDate: null
})

const salesMetrics = computed(() => {
  let invoices = dataStore.salesInvoices || []
  if (currentActiveBranch.value !== 'All') {
    invoices = invoices.filter(i => matchesBranch(i.branch || 'Peshawar'))
  }

  if (salesDateFilter.value.preset === 'All Time') {
    const revenue = invoices.reduce((sum, i) => sum + Number(i.grandTotal || 0), 0)
    const profit = invoices.reduce((sum, i) => sum + Number(i.grossProfit || (Number(i.grandTotal || 0) * 0.25)), 0)
    const marginPercent = revenue > 0 ? Number(((profit / revenue) * 100).toFixed(1)) : 0
    return {
      revenue,
      profit,
      marginPercent,
      count: invoices.length
    }
  }

  const sDate = salesDateFilter.value.startDate
  const eDate = salesDateFilter.value.endDate
  const filtered = invoices.filter(i => {
    const d = (i.saleDate || '').substring(0, 10)
    if (sDate && eDate) return d >= sDate && d <= eDate
    if (sDate) return d >= sDate
    if (eDate) return d <= eDate
    return true
  })
  const revenue = filtered.reduce((sum, i) => sum + Number(i.grandTotal || 0), 0)
  const profit = filtered.reduce((sum, i) => sum + Number(i.grossProfit || (Number(i.grandTotal || 0) * 0.25)), 0)
  const marginPercent = revenue > 0 ? Number(((profit / revenue) * 100).toFixed(1)) : 0
  return {
    revenue,
    profit,
    marginPercent,
    count: filtered.length
  }
})

const salesFilterLabel = computed(() => {
  const { preset, startDate, endDate } = salesDateFilter.value
  if (preset === 'All Time') return 'All Time'
  if (startDate && endDate) {
    return startDate === endDate ? `${preset}: ${startDate}` : `${startDate} ~ ${endDate}`
  }
  return preset
})

// ── Multi-City Sales Reps Breakdown (SuperAdmin sees ALL; Sales Person sees ONLY THEMSELVES) ──
const salesRepMetrics = computed(() => {
  let reps = authStore.demoUsers.filter(u => u.role === 'manager')
  
  if (!authStore.isSuperAdmin) {
    const myEmail = (authStore.user?.email || '').toLowerCase()
    const myName = (authStore.user?.name || '').toLowerCase()
    reps = reps.filter(u => u.email.toLowerCase() === myEmail || u.name.toLowerCase() === myName)
  }

  const invoices = dataStore.salesInvoices || []

  return reps.map(r => {
    const repInvoices = invoices.filter(i => 
      (i.salesPerson && i.salesPerson.toLowerCase().includes(r.name.toLowerCase())) ||
      (i.sellerName && i.sellerName.toLowerCase().includes(r.name.toLowerCase())) ||
      (i.branch && i.branch.toLowerCase() === (r.branch || '').toLowerCase())
    )
    const revenue = repInvoices.reduce((sum, inv) => sum + Number(inv.grandTotal || inv.subtotal || 0), 0)
    return {
      name: r.name,
      email: r.email,
      branch: r.branch || 'Lahore',
      title: r.title,
      avatar: r.avatar,
      ordersCount: repInvoices.length,
      revenue
    }
  })
})

// ── Product Sorting & Search State ───────────────────────────
const productSortKey = ref('sellingPrice')
const productSortOrder = ref('desc') // 'asc' | 'desc'
const productSearchQuery = ref('')

const productTableColumns = [
  { label: 'Product / SKU', key: 'name', sortable: true },
  { label: 'Category', key: 'category', sortable: true },
  { label: 'Allocation Place', key: 'allocationCity', sortable: false },
  { label: 'Storage Bin', key: 'storageBin', sortable: false },
  { label: 'Cost Price', key: 'costPrice', sortable: true },
  { label: 'Selling Price', key: 'sellingPrice', sortable: true },
  { label: 'Stock Qty', key: 'stockQty', sortable: true },
  { label: 'Serials Available', key: 'serialsAvailable', sortable: false }
]

function handleProductHeaderSort(key) {
  if (productSortKey.value === key) {
    productSortOrder.value = productSortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    productSortKey.value = key
    productSortOrder.value = 'asc'
  }
}

// ── City depot overview cards (SuperAdmin sees ALL; Sales Person sees ONLY their branch) ──
const cityAllocations = computed(() => {
  const targetCities = authStore.isSuperAdmin
    ? ['Lahore', 'Multan', 'Karachi', 'Islamabad', 'Peshawar']
    : [authStore.userBranch || 'Lahore']

  return targetCities.map(cityName => {
    const citySerials = dataStore.serials.filter(s => (s.allocationCity || 'Peshawar') === cityName && s.status === 'Available')
    const cityProductIds = new Set(citySerials.map(s => s.productId))
    const cityProds = dataStore.products.filter(p => 
      cityProductIds.has(p.id) || 
      (Array.isArray(p.allocationCities) && p.allocationCities.includes(cityName)) ||
      (p.allocationCity && p.allocationCity.includes(cityName))
    )
    const stockQty = citySerials.length || (dataStore.serials.length === 0 ? cityProds.reduce((acc, p) => acc + (p.stockQty || 0), 0) : 0)
    const costValuation = citySerials.reduce((acc, s) => {
      const p = dataStore.products.find(x => x.id === s.productId || x.sku === s.sku)
      return acc + (p ? (p.costPrice || 0) : 0)
    }, 0)
    const retailValuation = citySerials.reduce((acc, s) => {
      const p = dataStore.products.find(x => x.id === s.productId || x.sku === s.sku)
      return acc + (p ? (p.sellingPrice || p.salePrice || 0) : 0)
    }, 0)

    const todayStr = new Date().toISOString().substring(0, 10)
    const todayBranchInvoices = dataStore.salesInvoices.filter(i => (i.branch || 'Peshawar') === cityName && (i.saleDate || '').substring(0, 10) === todayStr)
    const todaySales = todayBranchInvoices.reduce((acc, inv) => acc + (inv.grandTotal || inv.subtotal || 0), 0)
    const todayInvoices = todayBranchInvoices.length

    return {
      name:            cityName,
      skus:            cityProds.length,
      stockQty,
      costValuation,
      retailValuation,
      todaySales,
      todayInvoices
    }
  })
})

// ── Filtered & Sorted product list ─────────────────────────────
function getAvailableSerials(productId, city = 'ALL') {
  const targetCity = (city === 'ALL' && currentActiveBranch.value !== 'All') ? currentActiveBranch.value : city
  return (dataStore.serials || []).filter(s => {
    const isProdMatch = s.productId === productId || s.sku === productId
    if (!isProdMatch) return false
    if (s.status !== 'Available') return false
    if (targetCity === 'ALL' || targetCity === 'All') return true
    return matchesBranch(s.allocationCity || s.currentBranch || s.branch || '', targetCity)
  }).length
}

const filteredCityProducts = computed(() => {
  const activeCity = currentActiveBranch.value !== 'All' ? currentActiveBranch.value : activeCityFilter.value
  if (activeCity === 'ALL' || activeCity === 'All') return dataStore.products || []

  return (dataStore.products || []).filter(p => {
    // 1. Check available serials in this city depot
    const availCount = getAvailableSerials(p.id, activeCity)
    if (availCount > 0) return true

    // 2. City allocations dictionary breakdown
    if (p.cityQuantities && (p.cityQuantities[activeCity] > 0 || Object.entries(p.cityQuantities).some(([k, v]) => matchesBranch(k, activeCity) && v > 0))) return true
    if (p.cityAllocations && (p.cityAllocations[activeCity] > 0 || Object.entries(p.cityAllocations).some(([k, v]) => matchesBranch(k, activeCity) && v > 0))) return true

    // 3. Fallback: single city allocation
    if (matchesBranch(p.allocationCity || p.branch || p.city, activeCity) && (p.stockQty || 0) > 0) {
      const allProdSerials = (dataStore.serials || []).filter(s => (s.productId === p.id || s.sku === p.sku) && s.status === 'Available')
      if (allProdSerials.length === 0) return true
      return allProdSerials.some(s => matchesBranch(s.allocationCity || s.currentBranch || s.branch || '', activeCity))
    }
    return false
  })
})

const sortedCityProducts = computed(() => {
  let list = [...filteredCityProducts.value]

  if (productSearchQuery.value.trim()) {
    const q = productSearchQuery.value.toLowerCase().trim()
    list = list.filter(p => 
      (p.name || '').toLowerCase().includes(q) || 
      (p.sku || '').toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q)
    )
  }

  list.sort((a, b) => {
    let aVal = a[productSortKey.value]
    let bVal = b[productSortKey.value]

    if (productSortKey.value === 'sellingPrice') {
      aVal = Number(a.sellingPrice || a.salePrice || 0)
      bVal = Number(b.sellingPrice || b.salePrice || 0)
    } else if (productSortKey.value === 'costPrice') {
      aVal = Number(a.costPrice || 0)
      bVal = Number(b.costPrice || 0)
    } else if (productSortKey.value === 'stockQty') {
      aVal = activeCityFilter.value === 'ALL' ? Number(a.stockQty || 0) : getAvailableSerials(a.id, activeCityFilter.value)
      bVal = activeCityFilter.value === 'ALL' ? Number(b.stockQty || 0) : getAvailableSerials(b.id, activeCityFilter.value)
    } else if (typeof aVal === 'string') {
      aVal = (aVal || '').toLowerCase()
      bVal = (bVal || '').toLowerCase()
      return productSortOrder.value === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
    }

    if (productSortOrder.value === 'asc') {
      return (aVal || 0) - (bVal || 0)
    } else {
      return (bVal || 0) - (aVal || 0)
    }
  })

  return list
})

// ── Product Catalog Pagination ─────────────────────────────────
const productCurrentPage = ref(1)
const productPageSize = ref(10)
const productTotalPages = computed(() => Math.ceil(sortedCityProducts.value.length / productPageSize.value) || 1)

const paginatedCityProducts = computed(() => {
  if (productPageSize.value >= 999999) return sortedCityProducts.value
  const start = (productCurrentPage.value - 1) * productPageSize.value
  return sortedCityProducts.value.slice(start, start + productPageSize.value)
})

watch([productSearchQuery, productSortKey, productSortOrder, activeCityFilter], () => {
  productCurrentPage.value = 1
})

function toggleCityFilter(cityName) {
  if (authStore.isSuperAdmin) {
    if (activeCityFilter.value === cityName) {
      activeCityFilter.value = 'ALL'
    } else {
      activeCityFilter.value = cityName
      uiStore.showToast(`Filtered stock to ${cityName} Depot!`, 'info')
    }
  }
}
</script>

<style scoped>
/* ── Vyapar 5-Container Section ───────────────────────────── */
.vyapar-dashboard-section {
  width: 100%;
}

.vyapar-dashboard-row-upper {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 1rem;
  align-items: stretch;
}

@media (max-width: 640px) {
  .vyapar-dashboard-row-upper {
    grid-template-columns: 1fr;
  }
}

.vyapar-dashboard-row-lower {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  align-items: stretch;
}

@media (max-width: 1024px) {
  .vyapar-dashboard-row-lower {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .vyapar-dashboard-row-lower {
    grid-template-columns: minmax(0, 1fr);
  }
}

.vyapar-sale-body-grid {
  display: grid;
  grid-template-columns: 1.1fr auto 1.3fr;
  gap: 1rem;
  align-items: center;
}

@media (max-width: 640px) {
  .vyapar-sale-body-grid {
    grid-template-columns: 1fr;
  }
}

.vyapar-chart-wrapper {
  height: 96px !important;
  max-height: 96px !important;
  min-height: 80px !important;
  width: 100% !important;
  overflow: visible;
  position: relative;
}

.vyapar-card {
  transition: all 0.2s ease;
}

.vyapar-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.vyapar-select-pill {
  display: inline-flex;
  align-items: center;
}

.vyapar-select {
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  color: #475569;
  font-size: 0.775rem;
  font-weight: 600;
  border-radius: 6px;
  padding: 0.25rem 0.65rem;
  cursor: pointer;
  outline: none;
}

[data-theme="dark"] .vyapar-select {
  background: #1e293b;
  border-color: rgba(255, 255, 255, 0.12);
  color: #cbd5e1;
}

.vyapar-amount-display {
  font-family: var(--font-heading);
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.vyapar-amount-display .currency {
  font-size: 1.25rem;
  font-weight: 700;
  color: #0f172a;
}

[data-theme="dark"] .vyapar-amount-display .currency {
  color: #f8fafc;
}

.vyapar-amount-display .amount-val {
  font-size: 1.65rem;
  font-weight: 800;
  color: #0f172a;
}

[data-theme="dark"] .vyapar-amount-display .amount-val {
  color: #f8fafc;
}

.vyapar-amount-display .amount-dec {
  font-size: 0.95rem;
  font-weight: 500;
  color: #94a3b8;
}

/* ── City depot grid ──────────────────────────────────────── */
.city-widget-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.25rem;
}

.city-widget-card {
  cursor: pointer;
  transition: var(--transition-fast);
}

.city-widget-card:hover,
.active-city-card {
  border-color: var(--primary);
  transform: translateY(-3px);
  box-shadow: var(--shadow-lg);
}

/* ── Product image thumbnail ──────────────────────────────── */
.thumb-mini {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  object-fit: cover;
}

/* ── Responsive adjustments ───────────────────────────────── */
@media (max-width: 480px) {
  .city-widget-grid { grid-template-columns: 1fr; }
}

/* ── Dashboard Catalog Toolbar ────────────────────────────── */
.dash-catalog-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.65rem 0.85rem;
  margin-bottom: 0.85rem;
  background: rgba(17, 24, 39, 0.4);
  border: 1px solid var(--border-line);
  border-radius: var(--radius-md);
}

.dash-sort-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.dash-select-box {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  height: 2.15rem;
  padding: 0 0.5rem 0 0.65rem;
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  flex-shrink: 0;
  transition: var(--transition-fast);
}

.dash-select-box:focus-within {
  border-color: var(--primary);
  box-shadow: 0 0 0 2px var(--primary-glow);
}

.dash-select {
  width: auto !important;
  height: 100% !important;
  min-height: auto !important;
  padding: 0 1.25rem 0 0 !important;
  border: none !important;
  background: transparent !important;
  font-size: 0.825rem !important;
  font-weight: 600 !important;
  color: var(--text-main) !important;
  cursor: pointer !important;
  outline: none !important;
  box-shadow: none !important;
}

.dash-toggle-group {
  display: inline-flex;
  align-items: center;
  height: 2.15rem;
  padding: 2px;
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  flex-shrink: 0;
}

.dash-toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0 0.6rem;
  height: calc(2.15rem - 4px);
  border: none;
  background: transparent;
  font-size: 0.775rem;
  font-weight: 600;
  color: var(--text-muted);
  border-radius: calc(var(--radius-md) - 2px);
  cursor: pointer;
  transition: var(--transition-fast);
}

.dash-toggle-btn:hover {
  color: var(--text-main);
}

.dash-toggle-btn.active {
  background: var(--primary);
  color: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
}

.dash-search-group {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.dash-search-input {
  width: 12rem !important;
  height: 2.15rem !important;
  min-height: 2.15rem !important;
  padding: 0 0.5rem 0 1.85rem !important;
  font-size: 0.8rem !important;
  background: var(--bg-input) !important;
  border: 1px solid var(--border-color) !important;
  border-radius: var(--radius-md) !important;
  color: var(--text-main) !important;
  transition: var(--transition-fast);
}

.dash-search-input:focus {
  border-color: var(--primary) !important;
  outline: none !important;
  box-shadow: 0 0 0 2px var(--primary-glow) !important;
}

@media (max-width: 640px) {
  .dash-catalog-toolbar {
    flex-direction: column;
    align-items: stretch;
    gap: 0.65rem;
  }
  .dash-sort-group {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .dash-search-group {
    width: 100%;
  }
  .dash-search-group .relative {
    flex: 1;
  }
  .dash-search-input {
    width: 100% !important;
  }
}

/* Light Mode Overrides */
[data-theme="light"] .dash-catalog-toolbar {
  background: #ffffff;
  border-color: rgba(15, 23, 42, 0.12);
}

[data-theme="light"] .dash-select-box,
[data-theme="light"] .dash-toggle-group,
[data-theme="light"] .dash-search-input {
  background: #f8fafc !important;
  border-color: rgba(15, 23, 42, 0.15) !important;
}

[data-theme="light"] .dash-select {
  color: #0f172a !important;
}

[data-theme="light"] .dash-toggle-btn {
  color: #475569;
}

[data-theme="light"] .dash-toggle-btn.active {
  background: #4f46e5;
  color: #ffffff;
}

/* ── Sales Reps Performance Cards ─────────────────────────── */
.sales-rep-card {
  padding: 0.85rem;
  border-radius: var(--radius-lg, 0.75rem);
  background: rgba(15, 23, 42, 0.65);
  border: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
}

.sales-rep-card:hover {
  border-color: rgba(99, 102, 241, 0.5);
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
}

.rep-avatar-wrapper {
  width: 38px !important;
  height: 38px !important;
  min-width: 38px !important;
  max-width: 38px !important;
  min-height: 38px !important;
  max-height: 38px !important;
  border-radius: 9999px !important;
  overflow: hidden !important;
  flex-shrink: 0 !important;
  border: 2px solid rgba(99, 102, 241, 0.4) !important;
  box-shadow: 0 0 8px rgba(99, 102, 241, 0.2) !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  background: #1e1b4b;
}

.rep-avatar-img {
  width: 100% !important;
  height: 100% !important;
  min-width: 100% !important;
  min-height: 100% !important;
  object-fit: cover !important;
  border-radius: 9999px !important;
  display: block !important;
}

[data-theme="light"] .sales-rep-card {
  background: #ffffff;
  border-color: rgba(15, 23, 42, 0.12);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}
</style>
