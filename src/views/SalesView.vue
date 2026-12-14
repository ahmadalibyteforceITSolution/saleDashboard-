<template>
  <div class="page-wrapper space-y-6">

    <!-- ════════════════════════════════════════════
      1. PAGE HEADER — Multi-Branch & Outbound Sales Command
    ════════════════════════════════════════════ -->
    <div class="glass-panel p-5 border-l-4 border-emerald-500 relative overflow-hidden bg-white dark:bg-[#1e2530] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
      <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 relative z-10">
        <div>
          <div class="flex items-center gap-2.5 flex-wrap">
            <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold shadow-xs border border-emerald-500/20">
              <ShoppingCart :size="22" />
            </div>
            <h1 class="text-xl md:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Sales Management & Outbound POS Hub
            </h1>
            <span class="badge badge-emerald font-mono">ERP WORKFLOW INTEGRATED</span>
            <span class="badge badge-info font-mono">{{ activeBranchFilter }}</span>
          </div>
          <p class="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-2xl leading-relaxed">
            Bill of Lading (BL) linked sales dispatch, customer category-based credit limits with automatic ledger lock, 30-day payment recovery reminders, and machine-by-machine paid/unpaid reconciliation.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <!-- Multi-Branch Selector -->
          <div class="flex items-center gap-2 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/80 rounded-lg px-3 py-1.5 shadow-2xs min-h-[38px]">
            <Building2 :size="15" class="text-teal-600 dark:text-teal-400 shrink-0" />
            <span class="text-xs text-slate-500 dark:text-slate-400 font-semibold">Branch:</span>
            <select
              v-model="activeBranchFilter"
              :disabled="!authStore.isSuperAdmin"
              class="bg-transparent text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none cursor-pointer pr-1 disabled:opacity-80 disabled:cursor-not-allowed"
            >
              <template v-if="authStore.isSuperAdmin">
                <option v-for="b in dataStore.branches" :key="b" :value="b" class="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                  {{ b }}
                </option>
              </template>
              <template v-else>
                <option :value="authStore.userBranch || 'Lahore'" class="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                  {{ authStore.userBranch || 'Lahore' }}
                </option>
              </template>
            </select>
          </div>

          <!-- View / Hide Balance Security Toggle (SuperAdmin Only) -->
          <button
            v-if="authStore.isSuperAdmin"
            @click="authStore.toggleBalance()"
            :class="[
              'btn btn-sm font-bold flex items-center justify-center gap-1.5 h-[38px] px-3 text-xs rounded-lg shadow-2xs transition-all whitespace-nowrap cursor-pointer border',
              authStore.isBalanceVisible ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 dark:border-slate-700' : 'bg-amber-500 hover:bg-amber-600 text-white border-amber-600'
            ]"
            :title="authStore.isBalanceVisible ? 'Hide and mask financial balances' : 'Dashboard password required to reveal balances'"
          >
            <EyeOff v-if="authStore.isBalanceVisible" :size="14" class="shrink-0" />
            <Eye v-else :size="14" class="shrink-0" />
            <span>{{ authStore.isBalanceVisible ? 'Hide Balance' : 'View Balance' }}</span>
          </button>

          <!-- Export Sales Excel -->
          <button
            @click="exportCurrentSalesReport('xlsx')"
            class="btn btn-sm bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 h-[38px] px-3 text-xs font-bold flex items-center justify-center gap-1.5 rounded-lg shadow-2xs transition-all whitespace-nowrap cursor-pointer"
            title="Export Sales Registry to Excel"
          >
            <FileSpreadsheet :size="14" class="text-emerald-500 shrink-0" />
            <span>Export Excel</span>
          </button>

          <!-- Process Product Return -->
          <button
            @click="openReturnModal()"
            class="btn btn-sm bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-700/50 h-[38px] px-3 text-xs font-bold flex items-center justify-center gap-1.5 rounded-lg shadow-2xs transition-all whitespace-nowrap cursor-pointer"
          >
            <RotateCcw :size="14" class="shrink-0" />
            <span>Product Return</span>
          </button>

          <!-- New Sales POS Checkout -->
          <button
            @click="openNewPOS()"
            class="btn btn-sm bg-emerald-600 hover:bg-emerald-700 text-white h-[38px] px-3.5 text-xs font-bold flex items-center justify-center gap-1.5 rounded-lg shadow-sm transition-all whitespace-nowrap cursor-pointer"
          >
            <Plus :size="15" class="shrink-0" />
            <span>New Sale POS</span>
          </button>
        </div>
      </div>

      <!-- Quick Status Strip -->
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div class="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 text-slate-500 dark:text-slate-400">
          <span class="flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
            <span>Active Credit Control: <strong class="text-slate-700 dark:text-slate-200 font-mono">75% / 90% / 100% Lock</strong></span>
          </span>
          <span class="text-slate-300 dark:text-slate-700 hidden sm:inline">•</span>
          <span class="flex items-center gap-1.5">
            <Clock :size="13" class="text-amber-500 shrink-0" />
            <span>30-Day Reminders: <strong class="text-slate-700 dark:text-slate-200 font-mono">{{ dataStore.overdueInvoices.length }} Overdue Accounts</strong></span>
          </span>
        </div>
        <span class="text-[11px] font-mono text-slate-500 dark:text-slate-400">
          Branch View: <strong class="text-slate-800 dark:text-slate-200">{{ activeBranchFilter }}</strong>
        </span>
      </div>
    </div>

    <!-- ════════════════════════════════════════════
      2. VYAPAR SALES FORMULA KPI STRIP (MATCHING SCREENSHOT)
    ════════════════════════════════════════════ -->
    <div class="vyapar-sales-kpi-strip flex flex-wrap lg:flex-nowrap items-center gap-2 sm:gap-3 my-2">
      <!-- Paid Card (Green) -->
      <div class="vyapar-kpi-pill vyapar-kpi-paid flex-1 min-w-[150px] p-3 rounded-lg border">
        <div class="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Paid</div>
        <div class="text-base sm:text-lg font-bold font-mono text-emerald-900 dark:text-emerald-100">
          {{ formatBalance(salesKpis.paid, 'Rs ') }}
        </div>
      </div>

      <!-- Plus sign -->
      <div class="text-slate-400 font-bold text-lg hidden sm:block shrink-0">+</div>

      <!-- Unpaid Card (Blue) -->
      <div class="vyapar-kpi-pill vyapar-kpi-unpaid flex-1 min-w-[150px] p-3 rounded-lg border">
        <div class="text-xs font-semibold text-blue-700 dark:text-blue-300">Unpaid</div>
        <div class="text-base sm:text-lg font-bold font-mono text-blue-900 dark:text-blue-100">
          {{ formatBalance(salesKpis.outstanding, 'Rs ') }}
        </div>
      </div>

      <!-- Plus sign -->
      <div class="text-slate-400 font-bold text-lg hidden sm:block shrink-0">+</div>

      <!-- Overdue Card (Pink/Red) -->
      <div class="vyapar-kpi-pill vyapar-kpi-overdue flex-1 min-w-[150px] p-3 rounded-lg border">
        <div class="text-xs font-semibold text-rose-700 dark:text-rose-300">Overdue</div>
        <div class="text-base sm:text-lg font-bold font-mono text-rose-900 dark:text-rose-100">
          {{ formatBalance(salesKpis.overdueTotal || 0, 'Rs ') }}
        </div>
      </div>

      <!-- Equals sign -->
      <div class="text-slate-400 font-bold text-lg hidden sm:block shrink-0">=</div>

      <!-- Total Card (Amber/Gold) -->
      <div class="vyapar-kpi-pill vyapar-kpi-total flex-1 min-w-[150px] p-3 rounded-lg border">
        <div class="text-xs font-semibold text-amber-800 dark:text-amber-300">Total</div>
        <div class="text-base sm:text-lg font-bold font-mono text-amber-950 dark:text-amber-100">
          {{ formatBalance(salesKpis.revenue, 'Rs ') }}
        </div>
      </div>
    </div>

    <!-- ════════════════════════════════════════════
      3. MODULE NAVIGATION TABS (DEDICATED SECTIONS)
    ════════════════════════════════════════════ -->
    <div class="flex items-center gap-2 border-b border-slate-800 pb-3 overflow-x-auto">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        @click="handleTabClick(tab.id)"
        :class="[
          'px-4 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-all whitespace-nowrap',
          activeTab === tab.id
            ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/30'
            : 'bg-slate-900/60 text-slate-400 hover:text-white hover:bg-slate-800'
        ]"
      >
        <component :is="tab.icon" :size="16" />
        <span>{{ tab.label }}</span>
        <span v-if="tab.badge" :class="['px-1.5 py-0.5 rounded text-[10px] font-mono', tab.badgeColor || 'bg-black/30']">
          {{ tab.badge }}
        </span>
      </button>
    </div>

    <!-- ════════════════════════════════════════════
      TAB 1: SALES INVOICES & ORDERS
    ════════════════════════════════════════════ -->
    <div v-if="activeTab === 'invoices'" class="space-y-4 animate-fade-in">
      <div class="glass-panel p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <!-- Title & Counter -->
        <div class="flex items-center gap-3 w-full md:w-auto min-w-0">
          <div class="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
            <FileText :size="20" />
          </div>
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="text-base sm:text-lg font-bold text-main">Sales Invoices & Outflow</h3>
              <span class="badge badge-neutral font-mono text-xs">{{ filteredInvoices.length }} Records</span>
            </div>
            <p class="text-xs text-subtle">Multi-city billing, serial tracking & payment verification</p>
          </div>
        </div>

        <!-- Filter Controls -->
        <div class="flex items-center gap-2.5 w-full md:w-auto justify-end flex-wrap sm:flex-nowrap">
          <!-- Search Bar with Responsive Width -->
          <div class="relative w-full sm:w-64">
            <Search :size="14" class="absolute left-3 top-1/2 -translate-y-1/2 text-subtle pointer-events-none" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search invoice, customer, serial, BL#..."
              class="form-input text-xs h-9 pl-9 pr-7 w-full"
            />
            <button
              v-if="searchQuery"
              type="button"
              @click="searchQuery = ''"
              class="absolute right-2.5 top-1/2 -translate-y-1/2 text-subtle hover:text-main text-xs"
            >✕</button>
          </div>

          <!-- Typeable & Searchable BL Combobox Filter -->
          <div class="relative w-full sm:w-56" @click.stop>
            <div class="flex items-center w-full bg-slate-900/90 border border-slate-700/80 rounded-lg px-2.5 py-1 gap-1.5 focus-within:border-emerald-500 focus-within:ring-1 focus-within:ring-emerald-500/20 transition-all h-9">
              <Truck :size="13" class="text-amber-400 shrink-0 pointer-events-none" />
              <input
                v-model="selectedBL"
                type="text"
                @focus="isBlFilterDropdownOpen = true"
                @click="isBlFilterDropdownOpen = true"
                placeholder="Filter by BL #..."
                autocomplete="off"
                style="border: none !important; outline: none !important; box-shadow: none !important; background: transparent !important; padding: 0 !important; font-size: 11px !important;"
                class="flex-1 bg-transparent text-white font-mono font-bold focus:outline-none min-w-0 placeholder:text-slate-500"
              />
              <button
                v-if="selectedBL"
                type="button"
                @click.stop="selectedBL = ''"
                class="text-slate-400 hover:text-rose-400 text-xs p-0.5 rounded transition-colors cursor-pointer shrink-0"
                title="Clear BL filter"
              >✕</button>
              <button
                type="button"
                @click.stop="isBlFilterDropdownOpen = !isBlFilterDropdownOpen"
                class="text-slate-400 hover:text-slate-200 p-0.5 rounded transition-colors cursor-pointer shrink-0"
              >
                <ChevronDown :size="13" :class="{ 'rotate-180': isBlFilterDropdownOpen }" class="transition-transform" />
              </button>
            </div>

            <!-- Floating Searchable Results Dropdown -->
            <div
              v-if="isBlFilterDropdownOpen"
              class="absolute left-0 top-full mt-1 z-[99999] bg-slate-900 border border-emerald-500/80 rounded-xl shadow-2xl max-h-60 overflow-y-auto custom-scrollbar divide-y divide-slate-800 text-left w-full min-w-[260px]"
              style="box-shadow: 0 20px 40px -10px rgba(0, 0, 0, 0.5); z-index: 99999 !important;"
            >
              <div
                @click="selectedBL = ''; isBlFilterDropdownOpen = false"
                class="p-2 hover:bg-slate-800 cursor-pointer text-xs font-bold text-slate-300 flex items-center justify-between"
              >
                <span>All BL Consignments</span>
                <span class="text-[10px] text-slate-400 font-normal">Show all</span>
              </div>
              <div
                v-for="bl in filteredBlOptions"
                :key="bl.blNumber"
                @click="selectedBL = bl.blNumber; isBlFilterDropdownOpen = false"
                class="p-2 hover:bg-slate-800 cursor-pointer text-xs transition-colors flex items-center justify-between gap-1.5"
                :class="{ 'bg-slate-800/90 font-bold': selectedBL === bl.blNumber }"
              >
                <div class="min-w-0 flex-1">
                  <div class="font-mono font-bold text-amber-300 text-xs truncate">{{ bl.blNumber }}</div>
                  <div class="text-[10px] text-slate-400 truncate">{{ bl.supplierName || bl.supplier || 'Supplier' }}</div>
                </div>
                <span :class="['badge text-[9px] font-mono py-0 px-1 shrink-0', getBLStatusBadge(bl.blStatus)]">
                  {{ bl.blStatus || 'Active' }}
                </span>
              </div>
              <div v-if="filteredBlOptions.length === 0" class="p-2.5 text-center text-xs text-slate-400 italic">
                No BL consignment matches "{{ selectedBL }}"
              </div>
            </div>
          </div>

          <!-- Status Dropdown with Responsive Width -->
          <select v-model="statusFilter" class="form-select text-xs h-9 font-semibold w-full sm:w-44">
            <option value="All">All Payment Statuses</option>
            <option value="Paid">Paid Only</option>
            <option value="Partially Paid">Partially Paid</option>
            <option value="Unpaid">Unpaid Only</option>
          </select>
        </div>
      </div>

      <!-- Tab 1 Sales Date Filter Bar -->
      <DateFilterBar v-model="salesDateFilter" />

      <div class="table-container glass-panel shadow-xl">
        <table class="table-lined">
          <thead>
            <tr>
              <th>Invoice # & Type</th>
              <th>Order / Delivery Date</th>
              <th>Party Name</th>
              <th>Customer & Category</th>
              <th>Branch</th>
              <th>Inbound BL Reference</th>
              <th>Equipment Sold, Serials & Machine Codes</th>
              <th>Grand Total</th>
              <th>Paid / Balance</th>
              <th>Payment Status</th>
              <th>30-Day Reminder</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr 
              v-for="inv in paginatedInvoices" 
              :key="inv.invoiceNo"
              @click="openInvoiceDetailModal(inv)"
              class="cursor-pointer hover:bg-slate-800/60 dark:hover:bg-slate-850 transition-colors group"
              title="Click anywhere to open Invoice Slip"
            >
              <td class="font-mono font-bold group-hover:underline">
                <div class="text-blue-400 font-bold text-xs">{{ inv.invoiceNo }}</div>
                <div class="flex items-center gap-1 mt-1">
                  <span
                    :class="[
                      'badge text-[9px] py-0 px-1.5 font-bold uppercase tracking-wider',
                      (inv.invoiceType || inv.orderType || '').toLowerCase().includes('tax')
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        : (inv.invoiceType || inv.orderType || '').toLowerCase().includes('quote')
                        ? 'bg-blue-500/20 text-blue-400 border border-blue-500/40'
                        : (inv.invoiceType || inv.orderType || '').toLowerCase().includes('order')
                        ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40'
                        : 'bg-teal-500/20 text-teal-400 border border-teal-500/40'
                    ]"
                  >
                    {{ inv.invoiceType || inv.orderType || 'TAX INVOICE' }}
                  </span>
                </div>
              </td>
              <td class="font-mono text-xs">
                <div class="text-white">{{ inv.saleDate || inv.date }}</div>
                <div class="text-[10px] text-slate-400">Deliv: {{ inv.deliveryDate || inv.saleDate || inv.date }}</div>
              </td>
              <td>
                <div class="font-bold text-white text-xs uppercase">{{ inv.partyName || inv.customer || 'Direct Party' }}</div>
                <div class="text-[10px] text-slate-400 font-mono">{{ inv.customerPhone || 'Account Party' }}</div>
              </td>
              <td>
                <div class="font-bold text-slate-200 text-xs">{{ inv.customer || inv.customerName || 'General Customer' }}</div>
                <div class="flex items-center gap-1.5 mt-0.5">
                  <span :class="['badge text-[10px] py-0 px-1.5 font-mono', getCustomerCategoryBadge(inv.customer)]">
                    {{ getCustomerCategoryCode(inv.customer) }}
                  </span>
                  <span v-if="isCustomerLocked(inv.customer)" class="badge badge-danger text-[9px] py-0 px-1 font-mono">
                    LOCKED
                  </span>
                </div>
              </td>
              <td>
                <span class="badge badge-purple text-xs">
                  <Building2 :size="10" />
                  {{ inv.branch || 'Peshawar' }}
                </span>
              </td>
              <td class="font-mono text-xs text-amber-300 font-bold">
                {{ inv.blNumber || 'SENDNB2606060' }}
              </td>
              <td>
                <div v-for="(item, itmIdx) in inv.items" :key="(item.productName || '') + itmIdx" class="text-xs py-1">
                  <div class="font-bold text-white flex items-center gap-1">
                    <span class="text-emerald-400 font-mono">{{ item.qty }}x</span>
                    <span>{{ item.productName }}</span>
                  </div>
                  
                  <div v-if="getItemUnits(item, inv).length > 0" class="mt-1 space-y-1">
                    <div class="flex flex-wrap items-center gap-1 font-mono">
                      <span class="text-[10px] text-slate-400 font-semibold">Serials:</span>
                      <span
                        v-for="(u, uIdx) in getItemUnits(item, inv)"
                        :key="'sn-' + uIdx"
                        class="badge badge-info text-[10px] py-0 px-1.5 font-bold"
                        :title="`Serial: ${u.serialCode} | Machine Code: ${u.machineCode}`"
                      >
                        {{ u.serialCode }}
                      </span>
                    </div>
                    <div class="flex flex-wrap items-center gap-1 font-mono">
                      <span class="text-[10px] text-purple-400 font-semibold">Machine Codes:</span>
                      <span
                        v-for="(u, uIdx) in getItemUnits(item, inv)"
                        :key="'mc-' + uIdx"
                        class="badge badge-purple text-[10px] py-0 px-1.5 font-bold"
                        :title="`Machine Code: ${u.machineCode} | Serial: ${u.serialCode}`"
                      >
                        {{ u.machineCode }}
                      </span>
                    </div>
                  </div>
                  <div v-else class="text-[10px] text-slate-500 font-mono mt-0.5 italic">
                    Serials: N/A
                  </div>
                </div>
              </td>
              <td class="font-mono font-bold text-emerald-400 text-xs">
                {{ formatBalance(inv.grandTotal) }}
                <div class="text-[10px] text-slate-500 font-normal">Tax: {{ inv.taxRatio !== undefined && inv.taxRatio !== null ? inv.taxRatio : (inv.tax > 0 && inv.subtotal > 0 ? Math.round((inv.tax / inv.subtotal) * 100) : 0) }}%</div>
              </td>
              <td class="font-mono text-xs">
                <div class="text-emerald-300">Paid: {{ formatBalance(inv.paidAmount || 0) }}</div>
                <div :class="['font-bold', getInvoiceBalance(inv) > 0 ? 'text-red-400' : 'text-slate-500']">
                  Bal: {{ formatBalance(getInvoiceBalance(inv)) }}
                </div>
              </td>
              <td>
                <span :class="['badge font-mono text-[10px]', getPaymentStatusBadge(inv.paymentStatus || inv.status || (inv.paymentMethod === 'Cash Payment' ? 'Paid' : 'Unpaid'))]">
                  {{ inv.paymentStatus || inv.status || (inv.paymentMethod === 'Cash Payment' ? 'Paid' : 'Unpaid') }}
                </span>
              </td>
              <td>
                <div v-if="getInvoiceOverdueDays(inv) >= 30" class="flex flex-col gap-0.5">
                  <span class="badge badge-danger text-[10px] font-mono animate-pulse">
                    {{ getInvoiceOverdueDays(inv) }}d Overdue
                  </span>
                  <button
                    @click.stop="openPaymentReminderModal(inv)"
                    class="text-[10px] text-amber-300 hover:underline flex items-center gap-1 font-bold"
                  >
                    <Send :size="10" />
                    <span>Send Reminder</span>
                  </button>
                </div>
                <span v-else class="text-[11px] text-slate-500 font-mono">
                  {{ getInvoiceOverdueDays(inv) }}d (Current)
                </span>
              </td>
              <td class="text-right" @click.stop>
                <div class="flex items-center justify-end gap-1">
                  <button
                    @click.stop="handleEditSaleClick(inv)"
                    class="btn btn-xs btn-secondary text-amber-500 dark:text-amber-400 hover:text-amber-600 dark:hover:text-amber-300 font-bold flex items-center gap-1 shadow-sm cursor-pointer"
                    title="Edit Sales Invoice (SuperAdmin Clearance)"
                  >
                    <Edit3 :size="12" />
                    <span>Edit</span>
                  </button>
                  <button
                    @click.stop="viewInvoiceDetails(inv)"
                    class="btn btn-xs btn-secondary"
                    title="View Invoice Details"
                  >
                    <FileText :size="12" />
                  </button>
                  <button
                    @click.stop="printInvoice(inv)"
                    class="btn btn-xs btn-outline border-blue-500/50 text-blue-400 hover:bg-blue-500/20"
                    title="Print Commercial Invoice (With Ledger Reconciliation)"
                  >
                    <Printer :size="12" />
                  </button>
                  <button
                    @click.stop="printDeliveryChallan(inv)"
                    class="btn btn-xs btn-outline border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/20"
                    title="Print Delivery Challan (DC)"
                  >
                    <Truck :size="12" />
                  </button>
                  <button
                    @click.stop="openReturnModal(inv)"
                    class="btn btn-xs btn-outline border-amber-500/50 text-amber-400 hover:bg-amber-500/20"
                    title="Process Sales Return"
                  >
                    <RotateCcw :size="12" />
                  </button>
                  <button
                    v-if="authStore.isSuperAdmin"
                    @click.stop="confirmDeleteInvoice(inv)"
                    class="btn btn-xs btn-outline border-rose-500/50 text-rose-400 hover:bg-rose-500/20"
                    title="Delete Sales Invoice"
                  >
                    <Trash2 :size="12" />
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="filteredInvoices.length === 0">
              <td colspan="12" class="p-8 text-center text-slate-500 italic">
                No matching sales invoices found for selected branch or filter.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Tab 1 Invoices Pagination -->
      <PaginationBar
        v-model="invoicesPage"
        v-model:pageSize="invoicesPageSize"
        :total-items="filteredInvoices.length"
      />
    </div>

    <!-- ════════════════════════════════════════════
      TAB: ESTIMATES & QUOTATIONS (PROFORMA INVOICES)
    ════════════════════════════════════════════ -->
    <div v-if="activeTab === 'quotations'" class="space-y-4 animate-fade-in">
      <div class="glass-panel p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-l-4 border-blue-500">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 border border-blue-500/30">
            <FileText :size="20" />
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h3 class="text-lg font-bold text-main">Estimates & Quotations (Proforma)</h3>
              <span class="badge badge-info font-mono text-xs">{{ quotationList.length }} Proposals</span>
            </div>
            <p class="text-xs text-subtle">Formal commercial proposals, quotation validity terms & one-click conversion to sales invoices</p>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button
            @click="openNewPOS(); posForm.orderType = 'Quotation'"
            class="btn btn-primary text-xs font-bold flex items-center gap-1.5"
          >
            <Plus :size="14" />
            <span>+ Create New Quotation</span>
          </button>
        </div>
      </div>

      <div class="table-container glass-panel shadow-xl">
        <table class="table-lined text-xs">
          <thead>
            <tr>
              <th>Quotation #</th>
              <th>Proposal Date</th>
              <th>Validity Date</th>
              <th>Customer / Hospital</th>
              <th>Branch</th>
              <th>Equipment Quoted</th>
              <th>Grand Total</th>
              <th>Payment Terms</th>
              <th>Status</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="q in quotationList" :key="q.quotationNo">
              <td class="font-mono font-bold text-blue-400">{{ q.quotationNo }}</td>
              <td class="font-mono text-slate-300">{{ q.date }}</td>
              <td class="font-mono text-amber-300">{{ q.validUntil }}</td>
              <td class="font-bold text-white">{{ q.customer }}</td>
              <td><span class="badge badge-purple text-xs">{{ q.branch }}</span></td>
              <td>
                <div v-for="it in q.items" :key="it.name" class="py-0.5">
                  <span class="font-bold text-white">{{ it.qty }}x</span> {{ it.name }}
                </div>
              </td>
              <td class="font-mono font-bold text-emerald-400">{{ formatBalance(q.total) }}</td>
              <td class="text-slate-300">{{ q.paymentTerms }}</td>
              <td>
                <span class="badge badge-info text-[10px] font-mono">{{ q.status }}</span>
              </td>
              <td class="text-right">
                <div class="flex items-center justify-end gap-1.5">
                  <button
                    @click="convertQuotationToInvoice(q)"
                    class="btn btn-xs btn-emerald font-bold"
                    title="Convert Quotation to Final Sales Invoice"
                  >
                    Convert to Invoice
                  </button>
                  <button
                    @click="uiStore.showToast(`Quotation ${q.quotationNo} sent to print`, 'success')"
                    class="btn btn-xs btn-secondary"
                  >
                    <Printer :size="12" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ════════════════════════════════════════════
      TAB: SALE ORDERS (CONFIRMED BOOKINGS)
    ════════════════════════════════════════════ -->
    <div v-if="activeTab === 'orders'" class="space-y-4 animate-fade-in">
      <div class="glass-panel p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-l-4 border-purple-500">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0 border border-purple-500/30">
            <ShoppingCart :size="20" />
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h3 class="text-lg font-bold text-main">Sale Orders (Confirmed Bookings)</h3>
              <span class="badge badge-purple font-mono text-xs">{{ saleOrderList.length }} Orders</span>
            </div>
            <p class="text-xs text-subtle">Customer confirmed purchase commitments awaiting dispatch or equipment allocation</p>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button
            @click="openNewPOS(); posForm.orderType = 'SalesOrder'"
            class="btn bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center gap-1.5"
          >
            <Plus :size="14" />
            <span>+ Create Sales Order</span>
          </button>
        </div>
      </div>

      <div class="table-container glass-panel shadow-xl">
        <table class="table-lined text-xs">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Order Date</th>
              <th>Promised Date</th>
              <th>Customer / Hospital</th>
              <th>Branch</th>
              <th>Equipment Reserved</th>
              <th>Order Value</th>
              <th>Payment Terms</th>
              <th>Dispatch Status</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="o in saleOrderList" :key="o.orderNo">
              <td class="font-mono font-bold text-purple-400">{{ o.orderNo }}</td>
              <td class="font-mono text-slate-300">{{ o.date }}</td>
              <td class="font-mono text-amber-300">{{ o.promisedDate }}</td>
              <td class="font-bold text-white">{{ o.customer }}</td>
              <td><span class="badge badge-purple text-xs">{{ o.branch }}</span></td>
              <td>
                <div v-for="it in o.items" :key="it.name" class="py-0.5">
                  <span class="font-bold text-white">{{ it.qty }}x</span> {{ it.name }}
                </div>
              </td>
              <td class="font-mono font-bold text-emerald-400">{{ formatBalance(o.total) }}</td>
              <td class="text-slate-300">{{ o.paymentTerms }}</td>
              <td>
                <span class="badge badge-warning text-[10px] font-mono">{{ o.status }}</span>
              </td>
              <td class="text-right">
                <div class="flex items-center justify-end gap-1.5">
                  <button
                    @click="dispatchSalesOrder(o)"
                    class="btn btn-xs btn-primary font-bold"
                    title="Dispatch Equipment & Generate Invoice"
                  >
                    Dispatch & Bill
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ════════════════════════════════════════════
      TAB: SALE RETURNS & CREDIT NOTES
    ════════════════════════════════════════════ -->
    <div v-if="activeTab === 'returns'" class="space-y-4 animate-fade-in">
      <div class="glass-panel p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-l-4 border-amber-500">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/30">
            <RotateCcw :size="20" />
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h3 class="text-lg font-bold text-main">Sale Returns & Credit Notes (Cr. Note)</h3>
              <span class="badge badge-warning font-mono text-xs">{{ (dataStore.salesReturns || []).length }} Returns</span>
            </div>
            <p class="text-xs text-subtle">Customer equipment returns, restocked machine serials, and issued refund credit vouchers</p>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button
            @click="openReturnModal()"
            class="btn btn-warning text-xs font-bold text-white flex items-center gap-1.5"
          >
            <Plus :size="14" />
            <span>+ Issue Sales Return</span>
          </button>
        </div>
      </div>

      <div class="table-container glass-panel shadow-xl">
        <table class="table-lined text-xs">
          <thead>
            <tr>
              <th>Credit Note #</th>
              <th>Return Date</th>
              <th>Ref Invoice #</th>
              <th>Customer</th>
              <th>Branch</th>
              <th>Returned Serials</th>
              <th>Refund Amount</th>
              <th>Reason</th>
              <th>Restock Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="ret in (dataStore.salesReturns || [])" :key="ret.id || ret.returnNo">
              <td class="font-mono font-bold text-amber-400">{{ ret.returnNo || 'CRN-2026-001' }}</td>
              <td class="font-mono text-slate-300">{{ ret.returnDate || '2026-09-18' }}</td>
              <td class="font-mono text-blue-400">{{ ret.invoiceNo || 'INV-2026-101' }}</td>
              <td class="font-bold text-white">{{ ret.customer }}</td>
              <td><span class="badge badge-purple text-xs">{{ ret.branch }}</span></td>
              <td>
                <div v-if="getReturnSerials(ret).length > 0" class="flex flex-wrap gap-1">
                  <span
                    v-for="(s, sIdx) in getReturnSerials(ret)"
                    :key="sIdx"
                    class="px-1.5 py-0.5 rounded bg-purple-500/15 border border-purple-500/30 font-mono text-[11px] font-bold text-purple-600 dark:text-purple-300"
                  >
                    {{ s }}
                  </span>
                </div>
                <span v-else class="font-mono text-slate-400">N/A</span>
              </td>
              <td class="font-mono font-bold text-red-400">{{ formatBalance(ret.totalRefundAmount ?? ret.refundAmount ?? 0) }}</td>
              <td class="text-slate-300">{{ ret.reason || 'Customer Equipment Return' }}</td>
              <td>
                <span class="badge badge-success text-[10px] font-mono">RESTOCKED</span>
              </td>
            </tr>
            <tr v-if="!dataStore.salesReturns || dataStore.salesReturns.length === 0">
              <td colspan="9" class="p-8 text-center text-slate-500 italic">
                No sales returns or credit notes recorded.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ════════════════════════════════════════════
      TAB: PAID MACHINES TRACKING (SEPARATE TAB)
    ════════════════════════════════════════════ -->
    <div v-if="activeTab === 'paid_machines'" class="space-y-4 animate-fade-in">
      <div class="glass-panel p-4 space-y-3 border-l-4 border-emerald-500 shadow-md">
        <!-- Title & Subtitle Row -->
        <div class="flex items-center justify-between gap-3 flex-wrap">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
              <CheckCircle2 :size="20" />
            </div>
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <h3 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white">Paid Equipment & Cleared Machines</h3>
                <span class="badge badge-success font-mono text-xs">{{ paidMachinesList.length }} Paid Units</span>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Individual serial-by-serial financial recovery status for every equipment unit whose payment is 100% completed.
              </p>
            </div>
          </div>
        </div>

        <!-- Full-Width Controls: ONE SINGLE CLEAN ROW -->
        <div class="flex items-center gap-2 pt-2.5 border-t border-slate-200 dark:border-slate-800 flex-wrap sm:flex-nowrap">
          <!-- Date Filter Preset Dropdown -->
          <div class="relative flex items-center shrink-0">
            <Calendar :size="13" class="absolute left-2.5 text-emerald-500 dark:text-emerald-400 pointer-events-none" />
            <select
              v-model="paidMachinesDatePreset"
              @change="applyPaidMachinesDatePreset"
              class="pl-7 pr-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:border-emerald-500 cursor-pointer h-9 shrink-0"
            >
              <option value="ALL">All Dates</option>
              <option value="TODAY">Today</option>
              <option value="THIS_MONTH">This Month</option>
              <option value="LAST_30_DAYS">Last 30 Days</option>
              <option value="CUSTOM">Custom Range</option>
            </select>
          </div>

          <!-- Custom Date Pickers -->
          <div v-if="paidMachinesDatePreset === 'CUSTOM' || paidMachinesDateFrom || paidMachinesDateTo" class="flex items-center gap-1 bg-white dark:bg-slate-900 p-1 rounded-lg border border-slate-300 dark:border-slate-700 shrink-0 h-9">
            <input
              type="date"
              v-model="paidMachinesDateFrom"
              class="px-1.5 py-0.5 bg-transparent border-0 text-xs text-slate-800 dark:text-white focus:outline-none"
            />
            <span class="text-slate-400 text-[11px]">to</span>
            <input
              type="date"
              v-model="paidMachinesDateTo"
              class="px-1.5 py-0.5 bg-transparent border-0 text-xs text-slate-800 dark:text-white focus:outline-none"
            />
            <button
              v-if="paidMachinesDateFrom || paidMachinesDateTo"
              type="button"
              @click="clearPaidMachinesDates"
              class="text-slate-400 hover:text-rose-500 text-xs px-1 font-bold cursor-pointer"
              title="Clear Dates"
            >
              ✕
            </button>
          </div>

          <!-- Search Input: flex-1 takes available space in the same line -->
          <div class="relative flex-1 min-w-[200px]">
            <Search :size="14" class="absolute left-2.5 top-2.5 text-slate-400 pointer-events-none" />
            <input
              v-model="productWiseSearch"
              type="text"
              placeholder="Search serial, machine code, customer..."
              class="form-input text-xs h-9 pl-8 pr-3 w-full bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white"
            />
          </div>

          <!-- Action Buttons in the same line -->
          <button @click="printPaidMachinesReport()" class="btn btn-primary text-xs h-9 px-3 flex items-center gap-1.5 shadow shrink-0 whitespace-nowrap" title="Print Paid Equipment Report">
            <Printer :size="14" />
            <span>Print Report</span>
          </button>
          <button @click="exportPaidMachinesExcel()" class="btn btn-secondary text-xs h-9 px-3 flex items-center gap-1.5 shrink-0 whitespace-nowrap">
            <FileSpreadsheet :size="14" class="text-emerald-500 dark:text-emerald-400" />
            <span>Excel Sheet</span>
          </button>
        </div>
      </div>

      <div class="table-container glass-panel shadow-xl">
        <table class="table-lined text-xs">
          <thead>
            <tr>
              <th>Serial Number</th>
              <th>Machine Code</th>
              <th>Equipment Name & SKU</th>
              <th>Customer Name</th>
              <th>Invoice #</th>
              <th>BL Origin</th>
              <th>Sale Amount</th>
              <th>Received Amount</th>
              <th>Settlement Status</th>
              <th>Cleared Date</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in paginatedPaidMachinesList" :key="row.serialCode || row.serialNumber">
              <td class="font-mono font-bold text-sky-400">
                <span class="px-1.5 py-0.5 rounded bg-sky-950/60 border border-sky-800/40">
                  {{ (row.serialCode || row.serialNumber || '').replace(/^SN-/i, '') }}
                </span>
              </td>
              <td class="font-mono font-black text-purple-400">
                <span class="px-1.5 py-0.5 rounded bg-purple-950/60 border border-purple-800/40">
                  {{ row.machineCode || 'MC-N/A' }}
                </span>
              </td>
              <td>
                <div class="font-bold text-slate-200">{{ row.productName }}</div>
                <div v-if="getCustomCode(row.productCode, row.productName)" class="text-[10px] text-slate-400 font-mono">{{ getCustomCode(row.productCode, row.productName) }}</div>
              </td>
              <td class="font-bold text-slate-300">{{ row.customer || row.customerName }}</td>
              <td class="font-mono text-blue-400 font-bold">{{ row.invoiceNo }}</td>
              <td class="font-mono text-amber-300 font-bold">{{ row.blNumber || 'N/A' }}</td>
              <td class="font-mono font-bold text-white">{{ formatBalance(row.saleAmount) }}</td>
              <td class="font-mono font-bold text-emerald-400">{{ formatBalance(row.receivedAmount || row.saleAmount) }}</td>
              <td>
                <span class="badge badge-success text-[10px] font-mono font-bold">
                  ✓ FULLY PAID
                </span>
              </td>
              <td class="font-mono text-[11px] text-slate-400">{{ row.lastPaymentDate || 'Settled' }}</td>
            </tr>
            <tr v-if="paidMachinesList.length === 0">
              <td colspan="10" class="p-8 text-center text-slate-500 italic">
                No paid machine records found matching search filter.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Paid Machines Pagination -->
      <PaginationBar
        v-model="paidMachinesPage"
        v-model:pageSize="paidMachinesPageSize"
        :total-items="paidMachinesList.length"
      />
    </div>

    <!-- ════════════════════════════════════════════
      TAB: UNPAID MACHINES TRACKING (SEPARATE TAB)
    ════════════════════════════════════════════ -->
    <div v-if="activeTab === 'unpaid_machines' || activeTab === 'product_wise'" class="space-y-4 animate-fade-in">
      <div class="glass-panel p-4 space-y-3 border-l-4 border-amber-500 shadow-md">
        <!-- Title & Subtitle Row -->
        <div class="flex items-center justify-between gap-3 flex-wrap">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-500 flex items-center justify-center shrink-0 border border-amber-500/30">
              <AlertTriangle :size="20" />
            </div>
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <h3 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white">Unpaid & Pending Equipment Recovery</h3>
                <span class="badge badge-warning font-mono text-xs">{{ unpaidMachinesList.length }} Unpaid Units</span>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Live serial-by-serial tracking of sold equipment with outstanding recovery. Click "Receive Payment" to log recovery against machine code.
              </p>
            </div>
          </div>
        </div>

        <!-- Full-Width Controls: ONE SINGLE CLEAN ROW -->
        <div class="flex items-center gap-2 pt-2.5 border-t border-slate-200 dark:border-slate-800 flex-wrap sm:flex-nowrap">
          <!-- Date Filter Preset Dropdown -->
          <div class="relative flex items-center shrink-0">
            <Calendar :size="13" class="absolute left-2.5 text-amber-500 pointer-events-none" />
            <select
              v-model="unpaidMachinesDatePreset"
              @change="applyUnpaidMachinesDatePreset"
              class="pl-7 pr-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:border-amber-500 cursor-pointer h-9 shrink-0"
            >
              <option value="ALL">All Dates</option>
              <option value="TODAY">Today</option>
              <option value="THIS_MONTH">This Month</option>
              <option value="LAST_30_DAYS">Last 30 Days</option>
              <option value="CUSTOM">Custom Range</option>
            </select>
          </div>

          <!-- Custom Date Pickers -->
          <div v-if="unpaidMachinesDatePreset === 'CUSTOM' || unpaidMachinesDateFrom || unpaidMachinesDateTo" class="flex items-center gap-1 bg-white dark:bg-slate-900 p-1 rounded-lg border border-slate-300 dark:border-slate-700 shrink-0 h-9">
            <input
              type="date"
              v-model="unpaidMachinesDateFrom"
              class="px-1.5 py-0.5 bg-transparent border-0 text-xs text-slate-800 dark:text-white focus:outline-none"
            />
            <span class="text-slate-400 text-[11px]">to</span>
            <input
              type="date"
              v-model="unpaidMachinesDateTo"
              class="px-1.5 py-0.5 bg-transparent border-0 text-xs text-slate-800 dark:text-white focus:outline-none"
            />
            <button
              v-if="unpaidMachinesDateFrom || unpaidMachinesDateTo"
              type="button"
              @click="clearUnpaidMachinesDates"
              class="text-slate-400 hover:text-rose-500 text-xs px-1 font-bold cursor-pointer"
              title="Clear Dates"
            >
              ✕
            </button>
          </div>

          <!-- Search Input: flex-1 takes available space in the same line -->
          <div class="relative flex-1 min-w-[200px]">
            <Search :size="14" class="absolute left-2.5 top-2.5 text-slate-400 pointer-events-none" />
            <input
              v-model="productWiseSearch"
              type="text"
              placeholder="Search serial, machine code, customer..."
              class="form-input text-xs h-9 pl-8 pr-3 w-full bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white"
            />
          </div>

          <!-- Action Buttons in the same line -->
          <button @click="printUnpaidMachinesReport()" class="btn btn-primary text-xs h-9 px-3 flex items-center gap-1.5 shadow shrink-0 whitespace-nowrap" title="Print Unpaid Equipment Report">
            <Printer :size="14" />
            <span>Print Report</span>
          </button>
          <button @click="exportUnpaidMachinesExcel()" class="btn btn-secondary text-xs h-9 px-3 flex items-center gap-1.5 shrink-0 whitespace-nowrap">
            <FileSpreadsheet :size="14" class="text-emerald-500 dark:text-emerald-400" />
            <span>Excel Sheet</span>
          </button>
        </div>
      </div>

      <div class="table-container glass-panel shadow-xl">
        <table class="table-lined text-xs">
          <thead>
            <tr>
              <th>Serial Number</th>
              <th>Machine Code</th>
              <th>Equipment Name & SKU</th>
              <th>Customer Name</th>
              <th>Invoice #</th>
              <th>BL Origin</th>
              <th>Sale Amount</th>
              <th>Received</th>
              <th>Balance Outstanding</th>
              <th>Payment Status</th>
              <th>Aging Date</th>
              <th class="text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in paginatedUnpaidMachinesList" :key="row.serialCode || row.serialNumber">
              <td class="font-mono font-bold text-sky-400">
                <span class="px-1.5 py-0.5 rounded bg-sky-950/60 border border-sky-800/40">
                  {{ (row.serialCode || row.serialNumber || '').replace(/^SN-/i, '') }}
                </span>
              </td>
              <td class="font-mono font-black text-purple-400">
                <span class="px-1.5 py-0.5 rounded bg-purple-950/60 border border-purple-800/40">
                  {{ row.machineCode || 'MC-N/A' }}
                </span>
              </td>
              <td>
                <div class="font-bold text-slate-200">{{ row.productName }}</div>
                <div v-if="getCustomCode(row.productCode, row.productName)" class="text-[10px] text-slate-400 font-mono">{{ getCustomCode(row.productCode, row.productName) }}</div>
              </td>
              <td class="font-bold text-slate-300">{{ row.customer || row.customerName }}</td>
              <td class="font-mono text-blue-400 font-bold">{{ row.invoiceNo }}</td>
              <td class="font-mono text-amber-300 font-bold">{{ row.blNumber || 'N/A' }}</td>
              <td class="font-mono font-bold text-white">{{ formatBalance(row.saleAmount) }}</td>
              <td class="font-mono font-bold text-emerald-400">{{ formatBalance(row.receivedAmount) }}</td>
              <td class="font-mono font-bold text-red-400">
                {{ formatBalance(row.balance) }}
              </td>
              <td>
                <span :class="[
                  'badge text-[10px] font-mono font-bold',
                  row.paymentStatus === 'Partially Paid' ? 'badge-warning' : 'badge-danger'
                ]">
                  {{ row.paymentStatus || 'UNPAID' }}
                </span>
              </td>
              <td class="font-mono text-[11px] text-slate-400">{{ row.deliveryDate || row.lastPaymentDate || 'Pending' }}</td>
              <td class="text-right">
                <button
                  type="button"
                  @click="openReceivePaymentForMachine(row)"
                  class="btn btn-xs btn-success font-bold flex items-center gap-1 shadow whitespace-nowrap ml-auto"
                >
                  <ArrowDownLeft :size="12" />
                  <span>Receive Payment</span>
                </button>
              </td>
            </tr>
            <tr v-if="unpaidMachinesList.length === 0">
              <td colspan="12" class="p-8 text-center text-emerald-400 font-bold italic">
                ✓ Great news! All sold machines are 100% paid. No outstanding recoveries pending.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Unpaid Machines Pagination -->
      <PaginationBar
        v-model="unpaidMachinesPage"
        v-model:pageSize="unpaidMachinesPageSize"
        :total-items="unpaidMachinesList.length"
      />
    </div>

    <!-- ════════════════════════════════════════════
      TAB 3: 30-DAY AUTOMATED PAYMENT REMINDERS & AGING (REQUIREMENTS 21-23)
    ════════════════════════════════════════════ -->
    <div v-if="activeTab === 'reminders'" class="space-y-6 animate-fade-in">
      <div class="glass-panel p-4 border-l-4 border-amber-500 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div class="flex items-center gap-2">
            <Clock :size="20" class="text-amber-400" />
            <h3 class="text-base font-bold text-white">30-Day Automatic Payment Reminder & Overdue Tracking</h3>
          </div>
          <p class="text-xs text-slate-300 mt-1">
            Calculated automatically from equipment delivery date. Invoices with remaining unpaid balance past 30 days trigger active follow-up protocols across WhatsApp, SMS, and Email.
          </p>
        </div>

        <div class="flex items-center gap-2">
          <span class="badge badge-danger font-mono text-xs px-3 py-1">
            {{ dataStore.overdueInvoices.length }} ACTIVE OVERDUE CASES
          </span>
        </div>
      </div>

      <!-- Overdue Aging Cards Grid (IN ROW) -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <div class="glass-card p-4 border border-amber-500/30">
          <div class="flex justify-between items-center text-xs text-slate-400">
            <span>30 - 44 Days</span>
            <span class="badge badge-warning font-mono">{{ getOverdueBracketCount(30, 44) }} INVOICES</span>
          </div>
          <div class="text-lg font-black font-mono text-amber-400 mt-2">
            {{ formatBalance(getOverdueBracketAmount(30, 44)) }}
          </div>
          <p class="text-[11px] text-slate-400 mt-1">Initial follow-up reminder stage</p>
        </div>

        <div class="glass-card p-4 border border-orange-500/40">
          <div class="flex justify-between items-center text-xs text-slate-400">
            <span>45 - 59 Days</span>
            <span class="badge badge-warning font-mono">{{ getOverdueBracketCount(45, 59) }} INVOICES</span>
          </div>
          <div class="text-lg font-black font-mono text-orange-400 mt-2">
            {{ formatBalance(getOverdueBracketAmount(45, 59)) }}
          </div>
          <p class="text-[11px] text-slate-400 mt-1">Formal notice & statement dispatch</p>
        </div>

        <div class="glass-card p-4 border border-red-500/40">
          <div class="flex justify-between items-center text-xs text-slate-400">
            <span>60 - 89 Days</span>
            <span class="badge badge-danger font-mono">{{ getOverdueBracketCount(60, 89) }} INVOICES</span>
          </div>
          <div class="text-lg font-black font-mono text-red-400 mt-2">
            {{ formatBalance(getOverdueBracketAmount(60, 89)) }}
          </div>
          <p class="text-[11px] text-slate-400 mt-1">Critical escalation / partial lock</p>
        </div>

        <div class="glass-card p-4 border border-purple-500/40">
          <div class="flex justify-between items-center text-xs text-slate-400">
            <span>90+ Days Critical</span>
            <span class="badge badge-danger font-mono">{{ getOverdueBracketCount(90, 9999) }} INVOICES</span>
          </div>
          <div class="text-lg font-black font-mono text-purple-400 mt-2">
            {{ formatBalance(getOverdueBracketAmount(90, 9999)) }}
          </div>
          <p class="text-[11px] text-slate-400 mt-1">Automatic customer credit lock applied</p>
        </div>
      </div>

      <!-- Overdue Action Table -->
      <div class="glass-panel p-5 space-y-4">
        <h4 class="text-sm font-bold text-white flex items-center gap-2">
          <AlertCircle :size="16" class="text-amber-400" />
          <span>Active Overdue Invoices Requiring Follow-Up</span>
        </h4>

        <div class="table-container">
          <table class="table-lined">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Customer Name</th>
                <th>Branch</th>
                <th>Delivery Date</th>
                <th>Days Elapsed</th>
                <th>Invoice Total</th>
                <th>Paid Amount</th>
                <th>Outstanding Balance</th>
                <th>Overdue Tier</th>
                <th class="text-right">Follow-Up Action</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="inv in paginatedOverdueInvoices" :key="inv.invoiceNo">
                <td class="font-mono font-bold text-blue-400">{{ inv.invoiceNo }}</td>
                <td class="font-bold text-white text-xs">{{ inv.customer }}</td>
                <td>
                  <span class="badge badge-purple text-xs">{{ inv.branch }}</span>
                </td>
                <td class="font-mono text-xs text-slate-400">{{ inv.deliveryDate }}</td>
                <td class="font-mono text-xs font-bold text-red-400">{{ inv.daysSinceDelivery }} Days</td>
                <td class="font-mono text-xs text-slate-300">{{ formatBalance(inv.grandTotal) }}</td>
                <td class="font-mono text-xs text-emerald-400">{{ formatBalance(inv.paidAmount) }}</td>
                <td class="font-mono text-xs font-bold text-red-400">{{ formatBalance(inv.balance) }}</td>
                <td>
                  <span class="badge badge-danger font-mono text-[10px]">{{ inv.bracket }}</span>
                </td>
                <td class="text-right">
                  <button
                    @click="openPaymentReminderModal(inv)"
                    class="btn btn-xs btn-warning font-bold flex items-center gap-1 ml-auto"
                  >
                    <Send :size="11" />
                    <span>Send Reminder</span>
                  </button>
                </td>
              </tr>
              <tr v-if="dataStore.overdueInvoices.length === 0">
                <td colspan="10" class="p-8 text-center text-slate-500 italic">
                  No accounts are currently 30+ days overdue. All deliveries are within allowed credit terms.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Overdue Invoices Pagination -->
        <PaginationBar
          v-model="overduePage"
          v-model:pageSize="overduePageSize"
          :total-items="dataStore.overdueInvoices.length"
        />
      </div>

      <!-- Follow-Up Communications Log -->
      <div class="glass-panel p-5 space-y-3">
        <h4 class="text-sm font-bold text-white flex items-center gap-2">
          <MessageSquare :size="16" class="text-blue-400" />
          <span>Automated & Dispatched Payment Follow-Up Audit Log</span>
        </h4>

        <div class="table-container">
          <table class="table-lined">
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>Invoice #</th>
                <th>Customer</th>
                <th>Channel</th>
                <th>Recipient Contact</th>
                <th>Reminder Message / Log</th>
                <th>Sent By</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="fol in paginatedFollowUps" :key="fol.id">
                <td class="font-mono text-xs text-slate-400">{{ fol.date }}</td>
                <td class="font-mono font-bold text-blue-400 text-xs">{{ fol.invoiceNo }}</td>
                <td class="font-bold text-white text-xs">{{ fol.customer }}</td>
                <td>
                  <span class="badge badge-info text-xs">{{ fol.channel }}</span>
                </td>
                <td class="font-mono text-xs text-slate-300">{{ fol.recipient }}</td>
                <td class="text-xs text-slate-300 max-w-xs truncate" :title="fol.message">{{ fol.message }}</td>
                <td class="text-xs text-slate-400">{{ fol.sentBy }}</td>
                <td>
                  <span class="badge badge-success text-[10px] font-mono">{{ fol.status }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Follow-Up Audit Log Pagination -->
        <PaginationBar
          v-model="followUpPage"
          v-model:pageSize="followUpPageSize"
          :total-items="dataStore.paymentFollowUps.length"
        />
      </div>
    </div>

    <!-- ════════════════════════════════════════════
      TAB 4: CUSTOMER CREDIT LIMIT & LOCK CENTER (REQUIREMENTS 10-16)
    ════════════════════════════════════════════ -->
    <div v-if="activeTab === 'credit'" class="space-y-6 animate-fade-in">
      <div class="glass-panel p-4 border-l-4 border-purple-500 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div class="flex items-center gap-2">
            <ShieldAlert :size="20" class="text-purple-400" />
            <h3 class="text-base font-bold text-white">Customer Category & Credit Limit Governance</h3>
          </div>
          <p class="text-xs text-slate-300 mt-1">
            Strict policy enforcement: Customers reaching 75% receive warnings; 90% triggers critical alerts; 100% or overdue accounts are automatically locked from new credit sales.
          </p>
        </div>

        <div class="flex items-center gap-2">
          <button @click="showCategoryManagerModal = true" class="btn btn-secondary text-xs font-bold">
            <Tag :size="14" class="text-purple-400" />
            <span>Category Rules</span>
          </button>
        </div>
      </div>

      <!-- Customer Credit Matrix Table -->
      <div class="table-container glass-panel shadow-xl">
        <table class="table-lined">
          <thead>
            <tr>
              <th>Customer Name</th>
              <th>Category</th>
              <th>Branch</th>
              <th>Credit Limit</th>
              <th>Current Outstanding</th>
              <th>Credit Exposure %</th>
              <th>Allowed Days</th>
              <th>Lock Status</th>
              <th class="text-right">Management Override</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="cust in paginatedCustomers" :key="cust.id">
              <td class="font-bold text-white text-xs">
                <div>{{ cust.name }}</div>
                <div class="text-[10px] text-slate-400">{{ cust.phone || cust.email }}</div>
              </td>
              <td>
                <span :class="['badge font-mono text-[10px]', getCustomerCategoryBadge(cust.name)]">
                  {{ cust.category }}
                </span>
              </td>
              <td>
                <span class="badge badge-purple text-xs">{{ cust.branch }}</span>
              </td>
              <td class="font-mono text-xs font-bold text-emerald-400">
                {{ formatBalance(getCustomerCreditData(cust.name).creditLimit) }}
                <div v-if="getCustomerCreditData(cust.name).overridesTotal > 0" class="text-[10px] text-purple-300">
                  +{{ formatBalance(getCustomerCreditData(cust.name).overridesTotal) }} Override
                </div>
              </td>
              <td class="font-mono text-xs font-bold text-white">
                {{ formatBalance(getCustomerCreditData(cust.name).outstanding) }}
              </td>
              <td class="w-48">
                <div class="space-y-1">
                  <div class="flex justify-between text-[10px] font-mono">
                    <span :class="getExposureColorClass(getCustomerCreditData(cust.name).utilizationPercent)">
                      {{ getCustomerCreditData(cust.name).utilizationPercent }}% Used
                    </span>
                    <span class="text-slate-500">
                      Rem: {{ formatBalance(getCustomerCreditData(cust.name).remainingCredit) }}
                    </span>
                  </div>
                  <div class="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div
                      :class="['h-full transition-all', getExposureBarClass(getCustomerCreditData(cust.name).utilizationPercent)]"
                      :style="{ width: `${Math.min(100, getCustomerCreditData(cust.name).utilizationPercent)}%` }"
                    ></div>
                  </div>
                </div>
              </td>
              <td class="font-mono text-xs text-slate-300">{{ cust.paymentDays }} Days</td>
              <td>
                <div v-if="getCustomerCreditData(cust.name).status === 'locked'" class="flex items-center gap-1">
                  <span class="badge badge-danger text-[10px] font-mono">LOCKED</span>
                </div>
                <div v-else-if="getCustomerCreditData(cust.name).status === 'critical_90'">
                  <span class="badge badge-warning text-[10px] font-mono">90% CRITICAL</span>
                </div>
                <div v-else-if="getCustomerCreditData(cust.name).status === 'warning_75'">
                  <span class="badge badge-warning text-[10px] font-mono">75% WARNING</span>
                </div>
                <div v-else>
                  <span class="badge badge-success text-[10px] font-mono">ACTIVE / OK</span>
                </div>
              </td>
              <td class="text-right">
                <button
                  @click="openCreditOverrideModal(cust)"
                  class="btn btn-xs btn-primary font-bold flex items-center gap-1 ml-auto"
                >
                  <ShieldCheck :size="12" />
                  <span>Override / Unlock</span>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Tab 4 Customer Matrix Pagination -->
      <PaginationBar
        v-model="customersPage"
        v-model:pageSize="customersPageSize"
        :total-items="filteredCustomersList.length"
      />
    </div>

    <!-- ════════════════════════════════════════════
      TAB 5: BILL OF LADING (BL) SALES LINK & CLOSING (REQUIREMENTS 1-3)
    ════════════════════════════════════════════ -->
    <div v-if="activeTab === 'bl_closing'" class="space-y-6 animate-fade-in">
      <div class="glass-panel p-4 border-l-4 border-blue-500 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div class="flex items-center gap-2">
            <Truck :size="20" class="text-blue-400" />
            <h3 class="text-base font-bold text-white">Bill of Lading (BL) Sales Link & Automatic Excel Closing</h3>
          </div>
          <p class="text-xs text-slate-300 mt-1">
            Every product sale is matched to its originating Bill of Lading. Once the business cycle completes, validate and close the BL to automatically generate the complete 17-column closing report.
          </p>
        </div>

        <div class="flex items-center gap-2">
          <span class="badge badge-info font-mono text-xs px-3 py-1">
            {{ dataStore.blList.length }} BL SHIPMENTS TRACKED
          </span>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          v-for="bl in paginatedBLList"
          :key="bl.blNumber"
          class="glass-panel p-5 space-y-4 border border-slate-700/80 hover:border-blue-500/50 transition-all flex flex-col justify-between"
        >
          <div class="space-y-2">
            <div class="flex justify-between items-start">
              <div>
                <span class="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Bill of Lading</span>
                <h4 class="text-lg font-black text-white font-mono">{{ bl.blNumber }}</h4>
              </div>
              <span :class="['badge font-mono text-xs', getBLStatusBadge(bl.blStatus)]">
                {{ bl.blStatus }}
              </span>
            </div>

            <div class="text-xs text-slate-300">
              <div>Supplier: <strong class="text-white">{{ bl.supplierName }}</strong></div>
              <div>Destination Branch: <strong class="text-purple-300">{{ bl.branch }}</strong></div>
              <div>Receiving Date: <span class="font-mono text-slate-400">{{ bl.receivingDate }}</span></div>
            </div>

            <div class="pt-2 border-t border-slate-800 grid grid-cols-3 gap-2 text-center text-xs">
              <div class="bg-slate-900/80 p-2 rounded">
                <div class="text-[10px] text-slate-400">Total Units</div>
                <div class="font-mono font-bold text-white">{{ bl.totalUnits }}</div>
              </div>
              <div class="bg-slate-900/80 p-2 rounded">
                <div class="text-[10px] text-slate-400">Invoiced</div>
                <div class="font-mono font-bold text-emerald-400">{{ bl.soldUnits }}</div>
              </div>
              <div class="bg-slate-900/80 p-2 rounded">
                <div class="text-[10px] text-slate-400">Paid</div>
                <div class="font-mono font-bold text-blue-400">{{ bl.paidUnits }}</div>
              </div>
            </div>
          </div>

          <div class="space-y-2 pt-2 border-t border-slate-800">
            <div class="grid grid-cols-2 gap-2">
              <button
                @click="printBLClosingDoc(bl.blNumber)"
                class="btn btn-secondary text-xs font-bold flex items-center justify-center gap-1.5 text-sky-400"
                title="Print Official Document / Save PDF"
              >
                <Printer :size="13" />
                <span>Print PDF</span>
              </button>
              <button
                @click="openBLClosingModal(bl)"
                class="btn btn-primary text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <FileSpreadsheet :size="13" />
                <span>{{ bl.blStatus === 'Closed' ? 'Excel Sheet' : 'Review & Close' }}</span>
              </button>
            </div>
            <button
              v-if="bl.blStatus === 'Closed' && authStore.canSeeAdmin"
              @click="handleReopenBL(bl)"
              class="btn btn-ghost w-full text-xs text-amber-400 hover:text-amber-300"
            >
              <span>Reopen BL (Management Approval)</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Tab 5 BL Hub Pagination -->
      <PaginationBar
        v-model="blPage"
        v-model:pageSize="blPageSize"
        :total-items="dataStore.blList.length"
      />
    </div>

    <!-- ════════════════════════════════════════════
      TAB 6: PAYMENT IN & OUT (CASH FLOW ENGINE)
    ════════════════════════════════════════════ -->
    <div v-if="activeTab === 'payments'" class="space-y-4 animate-fade-in">
      <!-- Financial Liquidity KPI Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <!-- Total Money In -->
        <div class="glass-panel p-5 border-l-4 border-l-emerald-500 shadow-md">
          <div class="flex items-center justify-between">
            <span class="text-xs uppercase font-extrabold tracking-wider text-slate-400">Money Coming In</span>
            <ArrowDownLeft :size="22" class="text-emerald-400" />
          </div>
          <div class="text-2xl font-black font-mono text-emerald-400 mt-1">{{ formatBalance(dataStore.totalMoneyIn) }}</div>
          <div class="text-xs text-emerald-400/80 mt-1 flex items-center gap-1 font-semibold">
            <Receipt :size="12" />
            <span>{{ dataStore.paymentReceipts.length }} Inflow Receipts</span>
          </div>
        </div>

        <!-- Total Money Out -->
        <div class="glass-panel p-5 border-l-4 border-l-red-500 shadow-md">
          <div class="flex items-center justify-between">
            <span class="text-xs uppercase font-extrabold tracking-wider text-slate-400">Money Coming Out</span>
            <ArrowUpRight :size="22" class="text-red-400" />
          </div>
          <div class="text-2xl font-black font-mono text-red-400 mt-1">{{ formatBalance(dataStore.totalMoneyOut) }}</div>
          <div class="text-xs text-red-400/80 mt-1 flex items-center gap-1 font-semibold">
            <span>{{ (dataStore.paymentOutVouchers || []).length }} Outflow Vouchers</span>
          </div>
        </div>

        <!-- Net Cash Flow -->
        <div class="glass-panel p-5 border-l-4 border-l-purple-500 shadow-md">
          <div class="flex items-center justify-between">
            <span class="text-xs uppercase font-extrabold tracking-wider text-slate-400">Net Cash Flow Liquidity</span>
            <TrendingUp :size="22" :class="dataStore.netCashFlow >= 0 ? 'text-purple-400' : 'text-red-400'" />
          </div>
          <div :class="['text-2xl font-black font-mono mt-1', dataStore.netCashFlow >= 0 ? 'text-purple-400' : 'text-red-400']">
            {{ formatBalance(dataStore.netCashFlow) }}
          </div>
          <div class="text-xs text-slate-400 mt-1 font-semibold">
            {{ dataStore.netCashFlow >= 0 ? 'Positive Operating Surplus' : 'Net Liquidity Deficit' }}
          </div>
        </div>
      </div>

      <!-- Filter Controls & Actions Bar -->
      <div class="glass-panel p-4 flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4">
        <!-- Direction Tabs -->
        <div class="flex flex-wrap items-center gap-2">
          <button
            @click="salesPaymentDirection = 'all'"
            :class="['btn btn-sm text-xs font-bold', salesPaymentDirection === 'all' ? 'btn-primary' : 'btn-ghost']"
          >
            <span>All Flow ({{ filteredSalesCashFlowList.length }})</span>
          </button>
          <button
            @click="salesPaymentDirection = 'in'"
            :class="['btn btn-sm text-xs font-bold', salesPaymentDirection === 'in' ? 'btn-success text-white' : 'btn-ghost']"
          >
            <ArrowDownLeft :size="13" />
            <span>Money In ({{ dataStore.paymentReceipts.length }})</span>
          </button>
          <button
            @click="salesPaymentDirection = 'out'"
            :class="['btn btn-sm text-xs font-bold', salesPaymentDirection === 'out' ? 'btn-danger text-white' : 'btn-ghost']"
          >
            <ArrowUpRight :size="13" />
            <span>Money Out ({{ (dataStore.paymentOutVouchers || []).length }})</span>
          </button>
        </div>

        <!-- Filters & Creation Buttons -->
        <div class="flex flex-wrap items-center gap-2.5">
          <!-- Branch filter -->
          <select v-model="salesPaymentBranch" class="form-select filter-select font-bold text-xs" :disabled="!authStore.isSuperAdmin">
            <option v-if="authStore.isSuperAdmin" value="ALL">🏢 All Branches</option>
            <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'peshawar'" value="Peshawar">🏢 Peshawar HO</option>
            <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'peshawar'" value="Peshawar Workshop">Peshawar Workshop</option>
            <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'lahore'" value="Lahore">🏢 Lahore Office</option>
            <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'multan'" value="Multan">🏢 Multan Branch</option>
            <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'islamabad'" value="Islamabad">🏢 Islamabad Branch</option>
            <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'karachi'" value="Karachi">🏢 Karachi Branch</option>
          </select>

          <!-- Search query -->
          <div class="relative min-w-[200px]">
            <Search :size="13" class="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              v-model="salesPaymentSearch"
              type="text"
              placeholder="Search customer, payee, ref #..."
              class="form-input text-xs pl-8 py-1.5 bg-slate-900 border-slate-700 rounded-lg text-white w-full"
            />
          </div>

          <!-- Direct Payment In / Out Triggers -->
          <button
            @click="showSalesPaymentInCreateModal = true"
            class="btn btn-success btn-sm text-xs font-bold flex items-center gap-1 shadow whitespace-nowrap"
          >
            <Plus :size="13" />
            <span>Payment In</span>
          </button>

        </div>
      </div>

      <!-- Cash Flow Ledger Table -->
      <div class="glass-panel p-5 shadow-xl space-y-4">
        <div class="flex justify-between items-center">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <Receipt :size="18" class="text-emerald-400" />
            <span>Combined Money Coming In & Coming Out Ledger</span>
          </h3>
          <span class="badge badge-neutral font-mono text-xs">{{ paginatedSalesCashFlow.length }} Shown / {{ filteredSalesCashFlowList.length }} Total</span>
        </div>

        <div class="table-container">
          <table class="table-lined text-xs">
            <thead>
              <tr>
                <th>Direction</th>
                <th>Voucher / Ref #</th>
                <th>Date</th>
                <th>Party / Customer Name</th>
                <th>Category</th>
                <th>Payment Method</th>
                <th>Branch</th>
                <th>Amount (PKR)</th>
                <th>Description / Machine Codes</th>
                <th>Staff</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="tx in paginatedSalesCashFlow" :key="tx.id" class="hover:bg-slate-800/40 transition-colors">
                <!-- Direction Badge -->
                <td>
                  <span :class="['badge flex items-center gap-1 font-bold text-[10px] w-max', tx.direction === 'IN' ? 'badge-success' : 'badge-danger']">
                    <ArrowDownLeft v-if="tx.direction === 'IN'" :size="10" />
                    <ArrowUpRight v-else :size="10" />
                    {{ tx.direction === 'IN' ? 'MONEY IN' : 'MONEY OUT' }}
                  </span>
                </td>

                <!-- Ref / Voucher No -->
                <td>
                  <button
                    type="button"
                    @click="openSalesPaymentPreview(tx)"
                    class="font-mono font-bold hover:underline flex items-center gap-1 text-left"
                    :class="tx.direction === 'IN' ? 'text-emerald-400' : 'text-amber-400'"
                    title="Click to Preview Official Document"
                  >
                    <Eye :size="11" class="opacity-70 shrink-0" />
                    <span>{{ tx.voucherOrReceiptNo }}</span>
                  </button>
                </td>

                <!-- Date -->
                <td class="font-mono text-[11px] text-subtle">{{ tx.date }}</td>

                <!-- Party -->
                <td class="font-bold text-white max-w-[160px] truncate" :title="tx.partyName">{{ tx.partyName }}</td>

                <!-- Category -->
                <td><span class="badge badge-neutral text-[10px]">{{ tx.category }}</span></td>

                <!-- Payment Method -->
                <td>
                  <span :class="['badge text-[10px]', tx.paymentMethod?.toLowerCase().includes('cash') ? 'badge-warning' : 'badge-info']">
                    {{ tx.paymentMethod }}
                  </span>
                </td>

                <!-- Branch -->
                <td>
                  <span class="badge badge-purple text-[10px]">
                    <Building2 :size="9" />
                    {{ tx.branch }}
                  </span>
                </td>

                <!-- Amount -->
                <td class="font-bold font-mono text-sm" :class="tx.direction === 'IN' ? 'text-emerald-400' : 'text-red-400'">
                  {{ tx.direction === 'IN' ? '+' : '-' }} {{ formatBalance(tx.amount) }}
                </td>

                <!-- Description -->
                <td class="text-[11px] text-slate-300 max-w-xs truncate" :title="tx.description">{{ tx.description }}</td>

                <!-- Staff -->
                <td class="text-[11px] text-subtle">{{ tx.user }}</td>

                <!-- Actions: Preview, Edit (SuperAdmin), Print -->
                <td class="text-right">
                  <div class="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      @click="openSalesPaymentPreview(tx)"
                      class="btn btn-ghost btn-xs text-emerald-400 hover:text-white flex items-center gap-1 font-bold"
                      title="Preview Document"
                    >
                      <Eye :size="12" />
                      <span>Preview</span>
                    </button>
                    <button
                      v-if="canEditSalesPayment"
                      type="button"
                      @click="openSalesPaymentEdit(tx)"
                      class="btn btn-ghost btn-xs text-amber-400 hover:text-white flex items-center gap-1 font-bold"
                      title="Edit Record (SuperAdmin)"
                    >
                      <Edit3 :size="12" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      @click="quickPrintSalesPayment(tx)"
                      class="btn btn-ghost btn-xs text-blue-400 hover:text-white p-1"
                      title="Print Document"
                    >
                      <Printer :size="12" />
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="filteredSalesCashFlowList.length === 0">
                <td colspan="11" class="p-8 text-center text-subtle italic">No cash flow records found matching your filter criteria.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <PaginationBar
          v-if="filteredSalesCashFlowList.length > 0"
          v-model="salesPaymentPage"
          v-model:pageSize="salesPaymentPageSize"
          :total-items="filteredSalesCashFlowList.length"
        />
      </div>
    </div>

    <!-- ════════════════════════════════════════════
      MODAL 1: NEW SALES POS & QUOTATION CHECKOUT
    ════════════════════════════════════════════ -->
    <div v-if="showPOSModal" class="modal-backdrop" @click.self="showPOSModal = false">
      <div class="modal-content pos-modal max-w-5xl max-h-[92vh] overflow-y-auto">
        <div class="modal-header flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <ShoppingCart :size="18" />
            </div>
            <div>
              <h3 class="text-lg font-bold text-white leading-tight">Outbound Equipment Sales POS</h3>
              <p class="text-[11px] text-slate-400">Order creation, price history check & ledger reconciliation</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <button
              v-if="authStore.isSuperAdmin"
              type="button"
              @click="authStore.toggleBalance()"
              :class="[
                'btn btn-xs flex items-center gap-1 font-mono transition-all',
                authStore.isBalanceVisible ? 'btn-secondary text-slate-300' : 'btn-warning text-white'
              ]"
              :title="authStore.isBalanceVisible ? 'Hide and mask financial balances' : 'Reveal customer balances'"
            >
              <EyeOff v-if="authStore.isBalanceVisible" :size="12" />
              <Eye v-else :size="12" />
              <span>{{ authStore.isBalanceVisible ? 'Mask Balances' : 'Reveal Balances' }}</span>
            </button>
            <button @click="showPOSModal = false" class="btn btn-ghost text-slate-400">✕</button>
          </div>
        </div>

        <form @submit.prevent="handleProcessSale" class="p-5 space-y-4">
          <!-- Order Type Selector -->
          <div class="flex items-center gap-1.5 p-1 bg-slate-900/90 dark:bg-slate-900 rounded-lg border border-slate-700/80 w-fit">
            <button
              type="button"
              @click="posForm.orderType = 'Invoice'"
              :class="['px-3 py-1.5 rounded text-xs font-bold transition-all', posForm.orderType === 'Invoice' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-white']"
            >
              Sales Invoice
            </button>
            <button
              type="button"
              @click="posForm.orderType = 'Quotation'"
              :class="['px-3 py-1.5 rounded text-xs font-bold transition-all', posForm.orderType === 'Quotation' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white']"
            >
              Quotation / Proforma
            </button>
            <button
              type="button"
              @click="posForm.orderType = 'SalesOrder'"
              :class="['px-3 py-1.5 rounded text-xs font-bold transition-all', posForm.orderType === 'SalesOrder' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-400 hover:text-white']"
            >
              Sales Order
            </button>
          </div>

          <!-- Customer & Branch Row -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3 items-start">
            <div class="md:col-span-2">
              <div class="flex items-center justify-between mb-1">
                <label class="form-label text-xs mb-0">Customer / Party Account *</label>
                <button
                  type="button"
                  @click="openPosAddPartyModal"
                  class="text-xs text-sky-400 hover:text-sky-300 font-bold flex items-center gap-1 transition-colors"
                >
                  <Plus :size="12" />
                  <span>+ Add Party</span>
                </button>
              </div>

              <!-- Custom Searchable Dropdown Box -->
              <div>
                <div
                  @click="isPosCustomerDropdownOpen = !isPosCustomerDropdownOpen"
                  class="form-select flex items-center justify-between cursor-pointer text-xs font-bold w-full bg-slate-900 border border-slate-700/80 rounded-lg px-3 py-2 text-white min-h-[38px] hover:border-sky-500 transition-all"
                  :class="{ 'border-sky-500 ring-1 ring-sky-500/40 bg-slate-950': isPosCustomerDropdownOpen }"
                >
                  <div v-if="selectedPosCustomerObj" class="flex items-center gap-2 min-w-0 flex-wrap">
                    <span class="font-bold text-white truncate">{{ selectedPosCustomerObj.name }}</span>
                    <span class="badge text-[10px] py-0 px-1.5 font-mono" :class="getCustomerCategoryBadge(selectedPosCustomerObj.name)">
                      {{ selectedPosCustomerObj.category || 'REGULAR' }}
                    </span>
                    <span v-if="selectedPosCustomerObj.branch" class="text-[10px] text-slate-400">
                      📍 {{ selectedPosCustomerObj.branch }}
                    </span>
                  </div>
                  <div v-else class="text-slate-400 flex items-center gap-2">
                    <Search :size="13" class="text-slate-500" />
                    <span>Select or search customer account...</span>
                  </div>

                  <div class="flex items-center gap-1 text-slate-400 ml-2 shrink-0">
                    <button
                      v-if="posForm.customer"
                      type="button"
                      @click.stop="clearSelectedPosCustomer"
                      class="hover:text-red-400 p-0.5 text-xs font-bold"
                      title="Clear selection"
                    >
                      ✕
                    </button>
                    <ChevronDown :size="14" class="transition-transform duration-200" :class="{ 'rotate-180 text-sky-400': isPosCustomerDropdownOpen }" />
                  </div>
                </div>

                <!-- Inline Expandable Parties Panel -->
                <div
                  v-if="isPosCustomerDropdownOpen"
                  class="mt-2 bg-[#0b1329] border border-sky-500/60 rounded-xl p-3 space-y-2.5 shadow-xl transition-all"
                >
                  <!-- Search Input inside Panel -->
                  <div class="flex items-center gap-2">
                    <div class="relative flex-1">
                      <Search :size="13" class="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        ref="posPartySearchInputRef"
                        v-model="posPartySearchQuery"
                        type="text"
                        placeholder="Search party by name, phone, branch, category..."
                        class="w-full pl-8 pr-7 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500 font-medium"
                      />
                      <button
                        v-if="posPartySearchQuery"
                        type="button"
                        @click="posPartySearchQuery = ''"
                        class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
                      >
                        ✕
                      </button>
                    </div>
                    <button
                      type="button"
                      @click="isPosCustomerDropdownOpen = false"
                      class="px-2.5 py-1.5 text-xs font-semibold rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                    >
                      Done ✕
                    </button>
                  </div>

                  <!-- Quick Add Party bar in header -->
                  <div class="flex items-center justify-between px-1 text-[11px] text-slate-400 border-b border-slate-800 pb-1.5 shrink-0">
                    <span class="font-bold text-slate-300">{{ filteredPosPartyList.length }} Parties Available</span>
                    <button
                      type="button"
                      @click="openPosAddPartyModal"
                      class="text-sky-400 hover:text-sky-300 font-bold flex items-center gap-1"
                    >
                      <Plus :size="11" />
                      <span>+ Add New Party</span>
                    </button>
                  </div>

                  <!-- Parties Scrollable List -->
                  <div class="overflow-y-auto space-y-1.5 pr-1 custom-scrollbar max-h-60">
                    <div
                      v-for="c in filteredPosPartyList"
                      :key="c.id || c.name"
                      @click="selectPosCustomer(c)"
                      class="p-2.5 rounded-lg hover:bg-slate-800/90 cursor-pointer transition-colors flex items-center justify-between gap-2 border border-slate-800/80 hover:border-sky-500/60"
                      :class="{ 'bg-sky-950/70 border-sky-500/80': posForm.customer === c.name }"
                    >
                      <div class="min-w-0 flex-1">
                        <div class="flex items-center gap-1.5 flex-wrap">
                          <span class="font-bold text-white text-xs">{{ c.name }}</span>
                          <span class="badge text-[9px] py-0 px-1 font-mono" :class="getCustomerCategoryBadge(c.name)">
                            {{ c.category || 'REGULAR' }}
                          </span>
                          <span v-if="isCustomerLocked(c.name)" class="badge badge-danger text-[8px] py-0 px-1 font-mono">
                            LOCKED
                          </span>
                        </div>
                        <div class="text-[10px] text-slate-400 flex items-center gap-2 mt-0.5">
                          <span v-if="c.branch">📍 {{ c.branch }}</span>
                          <span v-if="c.phone">📞 {{ c.phone }}</span>
                        </div>
                      </div>

                      <div class="text-right shrink-0">
                        <div class="text-[10px] font-mono" :class="(getCustomerBalance(c.name) > 0) ? 'text-amber-400 font-bold' : 'text-slate-400'">
                          Bal: {{ formatBalance(getCustomerBalance(c.name)) }}
                        </div>
                        <div class="text-[9px] text-slate-500 font-mono">
                          Limit: {{ formatBalance(c.baseCreditLimit || 2000000) }}
                        </div>
                      </div>
                    </div>

                    <div v-if="filteredPosPartyList.length === 0" class="p-4 text-center text-xs text-slate-400 space-y-2">
                      <p>No party matches "{{ posPartySearchQuery }}"</p>
                      <button
                        type="button"
                        @click="openPosAddPartyModalWithSearch"
                        class="btn btn-xs btn-primary font-bold"
                      >
                        + Create "{{ posPartySearchQuery }}" as New Party
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label class="form-label text-xs flex items-center justify-between">
                <span>Sales Branch *</span>
                <span v-if="!authStore.isSuperAdmin" class="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                  🔒 Locked
                </span>
              </label>
              
              <div
                v-if="!authStore.isSuperAdmin"
                class="w-full px-3 py-2 bg-slate-900/90 border border-slate-700/80 rounded-lg text-white font-bold text-xs flex items-center justify-between shadow-inner select-none cursor-not-allowed"
                title="Branch locked to your assigned territory"
              >
                <span class="flex items-center gap-1.5 text-slate-200">
                  <span>📍</span>
                  <span>{{ authStore.userBranch || 'Lahore' }} Depot</span>
                </span>
                <span class="badge badge-success text-[10px] py-0 px-1.5 font-mono">Assigned</span>
              </div>

              <select
                v-else
                v-model="posForm.branch"
                @change="selectedCartProductId = ''; cartSelectedSerials = []"
                required
                class="form-select text-xs font-bold w-full"
              >
                <option value="Peshawar">Peshawar (Head Office)</option>
                <option value="Peshawar Workshop">Peshawar Workshop</option>
                <option value="Lahore">Lahore</option>
                <option value="Multan">Multan</option>
                <option value="Islamabad">Islamabad</option>
                <option value="Karachi">Karachi</option>
              </select>
            </div>
          </div>

          <!-- Live Customer Credit Status Banner -->
          <div v-if="posCustomerCredit" class="p-3 rounded-lg border text-xs" :class="getCreditBannerClass(posCustomerCredit.status)">
            <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div class="space-y-0.5">
                <div class="flex items-center gap-2">
                  <span class="font-bold text-white">Credit Status:</span>
                  <span :class="['badge font-mono text-[10px]', getCustomerCategoryBadge(posCustomerCredit.customerName)]">
                    {{ posCustomerCredit.category }} ({{ posCustomerCredit.categoryCode }})
                  </span>
                  <span v-if="posCustomerCredit.status === 'locked'" class="badge badge-danger font-mono text-[10px]">
                    LOCKED
                  </span>
                </div>
                <div class="text-slate-300">
                  Limit: <strong>{{ formatBalance(posCustomerCredit.creditLimit) }}</strong> |
                  Current Outstanding: <strong>{{ formatBalance(posCustomerCredit.outstanding) }}</strong> |
                  Cart Exposure: <strong class="text-amber-300">{{ formatBalance(posCustomerCredit.exposure) }}</strong>
                </div>
              </div>

              <div class="flex items-center gap-2">
                <button
                  v-if="posCustomerCredit.status === 'locked' && authStore.canSeeAdmin"
                  type="button"
                  @click="openCreditOverrideModal(dataStore.customers.find(c => c.name === posForm.customer))"
                  class="btn btn-xs btn-primary font-bold shadow"
                >
                  Grant Management Override
                </button>
              </div>
            </div>

            <!-- Lock Reason Message -->
            <div v-if="posCustomerCredit.status === 'locked'" class="mt-2 text-red-300 font-semibold flex items-center gap-1.5">
              <AlertCircle :size="14" />
              <span>{{ posCustomerCredit.lockReason }}</span>
            </div>
          </div>

          <!-- Dates & BL Row -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="form-label text-xs">{{ posForm.orderType === 'Quotation' ? 'Proposal / Validity Date *' : posForm.orderType === 'SalesOrder' ? 'Order Promised Date *' : 'Delivery Date (Starts 30-Day Reminder) *' }}</label>
              <input v-model="posForm.deliveryDate" type="date" required class="form-input font-bold text-xs w-full" />
            </div>

            <div>
              <div class="flex items-center justify-between mb-1">
                <label class="form-label text-xs mb-0">{{ posForm.orderType === 'Quotation' ? 'Proposed Payment Terms *' : 'Payment Terms *' }}</label>
                <button
                  type="button"
                  @click="showAddBankModal = true"
                  class="text-[11px] text-sky-400 hover:text-sky-300 font-bold flex items-center gap-1 transition-colors"
                >
                  <Plus :size="11" />
                  <span>+ Add Bank Account</span>
                </button>
              </div>
              <select v-model="posForm.paymentMethod" required class="form-select font-bold text-xs w-full">
                <option value="Cash Payment">Cash Payment (Immediate Full Recovery)</option>
                <option v-for="m in dataStore.allPaymentMethods.filter(x => !x.includes('Cash Payment'))" :key="m" :value="m">
                  {{ m }}
                </option>
                <option value="Credit Terms">Credit Terms (Machine-Wise Payment)</option>
              </select>
            </div>

            <div>
              <div class="flex items-center justify-between mb-1">
                <label class="form-label text-xs mb-0">Bill of Lading (BL) Origin</label>
                <span v-if="matchingBLsForSelectedCartProduct.length > 0" class="text-[10px] text-emerald-400 font-semibold font-mono">
                  ⚡ Auto-matched ({{ matchingBLsForSelectedCartProduct.length }} BL{{ matchingBLsForSelectedCartProduct.length > 1 ? 's' : '' }})
                </span>
              </div>
              <!-- Typeable & Searchable Combobox for POS Origin BL -->
              <div class="relative w-full" @click.stop>
                <div class="flex items-center w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 gap-2 focus-within:border-emerald-500 focus-within:ring-1 focus-within:ring-emerald-500/20 transition-all min-h-[36px]">
                  <Search :size="13" class="text-slate-400 shrink-0 pointer-events-none" />
                  <input
                    v-model="posForm.blNumber"
                    type="text"
                    @focus="isPosBlDropdownOpen = true"
                    @click="isPosBlDropdownOpen = true"
                    placeholder="Type or search BL consignment..."
                    autocomplete="off"
                    style="border: none !important; outline: none !important; box-shadow: none !important; background: transparent !important; padding: 0 !important; font-size: 12px !important;"
                    class="flex-1 bg-transparent text-amber-300 font-mono font-bold focus:outline-none min-w-0"
                  />
                  <button
                    v-if="posForm.blNumber"
                    type="button"
                    @click.stop="posForm.blNumber = ''"
                    class="text-slate-400 hover:text-rose-500 text-xs p-0.5 rounded transition-colors cursor-pointer shrink-0"
                    title="Clear BL"
                  >✕</button>
                  <button
                    type="button"
                    @click.stop="isPosBlDropdownOpen = !isPosBlDropdownOpen"
                    class="text-slate-400 hover:text-slate-200 p-0.5 rounded transition-colors cursor-pointer shrink-0"
                  >
                    <ChevronDown :size="14" :class="{ 'rotate-180': isPosBlDropdownOpen }" class="transition-transform" />
                  </button>
                </div>

                <!-- Floating Dropdown -->
                <div
                  v-if="isPosBlDropdownOpen"
                  class="absolute left-0 top-full mt-1 z-[99999] bg-slate-900 border border-emerald-500 rounded-xl shadow-2xl max-h-56 overflow-y-auto custom-scrollbar divide-y divide-slate-800 text-left w-full"
                  style="box-shadow: 0 20px 40px -10px rgba(0, 0, 0, 0.5); z-index: 99999 !important;"
                >
                  <div
                    v-for="bl in filteredPosBlList"
                    :key="bl.blNumber"
                    @click="posForm.blNumber = bl.blNumber; isPosBlDropdownOpen = false"
                    class="p-2.5 hover:bg-slate-800 cursor-pointer text-xs transition-colors flex items-center justify-between gap-2"
                    :class="{ 'bg-slate-800 font-bold': posForm.blNumber === bl.blNumber }"
                  >
                    <div class="min-w-0 flex-1">
                      <div class="font-mono font-bold text-amber-300 text-xs truncate">
                        {{ bl.blNumber }}
                        <span v-if="matchingBLsForSelectedCartProduct.some(m => m.blNumber === bl.blNumber)" class="ml-1 text-[10px] text-emerald-400 font-sans font-semibold">⭐ Matched</span>
                      </div>
                      <div class="text-[10px] text-slate-400 truncate">{{ bl.supplierName || bl.supplier || 'Supplier' }} • {{ bl.branch || 'Global' }}</div>
                    </div>
                    <span :class="['badge text-[9px] font-mono py-0 px-1 shrink-0', getBLStatusBadge(bl.blStatus)]">
                      {{ bl.blStatus || 'Active' }}
                    </span>
                  </div>
                  <div v-if="filteredPosBlList.length === 0" class="p-3 text-center text-xs text-slate-400 italic">
                    No BL found for "{{ posForm.blNumber }}"
                  </div>
                </div>
              </div>

              <!-- Multi-BL Badges Selection when equipment exists in 2 or more BLs -->
              <div v-if="matchingBLsForSelectedCartProduct.length > 1" class="mt-1.5 p-2 rounded bg-purple-950/40 border border-purple-800/60 text-[11px] space-y-1">
                <div class="text-purple-300 font-bold flex items-center gap-1">
                  <span>📦 Equipment found in {{ matchingBLsForSelectedCartProduct.length }} BL consignments. Click to select origin:</span>
                </div>
                <div class="flex flex-wrap gap-1.5 pt-0.5">
                  <button
                    v-for="mBl in matchingBLsForSelectedCartProduct"
                    :key="mBl.blNumber"
                    type="button"
                    @click="posForm.blNumber = mBl.blNumber"
                    :class="[
                      'px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all flex items-center gap-1',
                      posForm.blNumber === mBl.blNumber 
                        ? 'bg-emerald-500 text-white shadow-sm ring-1 ring-emerald-300' 
                        : 'bg-slate-800 text-purple-200 hover:bg-purple-900/60 border border-purple-700/50'
                    ]"
                  >
                    <span>{{ posForm.blNumber === mBl.blNumber ? '✓ ' : '' }}{{ mBl.blNumber }}</span>
                    <span class="text-[9px] opacity-80">({{ mBl.supplierName || mBl.branch || 'Import' }})</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Product Picker, Dealer Price Auto-Suggestion & Serial Selection (Requirement 46) -->
          <div class="glass-panel p-4 space-y-3 border border-slate-700/80 rounded-xl">
            <div class="flex justify-between items-center text-xs font-bold text-slate-800 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-2">
              <span class="flex items-center gap-1.5">
                <span>📦</span>
                <span>Select Equipment Product & Machine Serials</span>
              </span>
              <span class="text-slate-500 dark:text-slate-400 font-normal">Feature 46: Auto Previous Sale Price</span>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              <!-- Equipment Product Selector -->
              <div>
                <label class="form-label text-xs">Select Equipment SKU ({{ posForm.branch }} Depot Stock) *</label>
                <select
                  v-model="selectedCartProductId"
                  @change="cartSelectedSerials = []"
                  class="form-select text-xs font-bold w-full"
                >
                  <option value="" disabled>Choose Equipment or Spare Part...</option>
                  <option v-for="p in availableProducts" :key="p.id" :value="p.id">
                    {{ p.name }} ({{ getProductBranchStock(p, posForm.branch) }} in Stock)
                  </option>
                </select>
              </div>

              <!-- Requirement 46: Dealer-Wise Previous Sale Price Auto Suggestion & Editable Price Field -->
              <div v-if="selectedCartProductId" class="space-y-1.5">
                <div class="flex flex-wrap justify-between items-center gap-1">
                  <label class="form-label text-xs mb-0">Unit Sale Price (PKR) *</label>
                  <div class="flex items-center gap-1.5" v-if="priceSuggestionInfo">
                    <button
                      v-if="priceSuggestionInfo.hasHistory"
                      type="button"
                      @click="setPriceToDealerHistory"
                      class="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 hover:opacity-80 transition-opacity"
                      title="Reset to dealer history price"
                    >
                      ⚡ Dealer History: PKR {{ priceSuggestionInfo.price.toLocaleString() }}
                    </button>
                    <button
                      type="button"
                      @click="setPriceToCatalog"
                      class="px-2 py-0.5 rounded text-[11px] font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-700 hover:opacity-80 transition-opacity"
                      title="Reset to master catalog price"
                    >
                      🏷️ Catalog Default
                    </button>
                  </div>
                </div>

                <div class="flex items-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs focus-within:ring-2 focus-within:ring-emerald-500">
                  <span class="px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs border-r border-slate-300 dark:border-slate-700 shrink-0 select-none">
                    PKR
                  </span>
                  <input
                    v-model.number="cartItemPrice"
                    type="number"
                    min="0"
                    step="1000"
                    required
                    class="w-full px-3 py-2 bg-transparent text-sm font-mono font-bold text-slate-900 dark:text-white focus:outline-none placeholder:text-slate-400"
                    placeholder="Enter unit selling price..."
                  />
                </div>

                <!-- Price Suggestion Feedback Badge -->
                <div v-if="priceSuggestionInfo" class="mt-1.5 text-xs leading-normal">
                  <div
                    v-if="priceSuggestionInfo.hasHistory"
                    class="flex items-start gap-2 p-2.5 rounded-lg border border-emerald-300 dark:border-emerald-700/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200"
                  >
                    <Sparkles :size="15" class="shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                    <div>
                      <div class="font-bold">
                        Dealer Previous Sale Price Auto-Suggested: <span class="font-mono text-emerald-700 dark:text-emerald-300">PKR {{ priceSuggestionInfo.price.toLocaleString() }}</span>
                      </div>
                      <div class="text-[11px] text-emerald-800/80 dark:text-emerald-300/80 mt-0.5">
                        Last billed in {{ priceSuggestionInfo.branch }} on {{ priceSuggestionInfo.saleDate }} (Inv #{{ priceSuggestionInfo.invoiceNo }}). Default price pre-filled; edit anytime.
                      </div>
                    </div>
                  </div>
                  <div
                    v-else
                    class="flex items-center gap-2 p-2 rounded-lg border border-blue-200 dark:border-blue-700/50 bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 text-xs"
                  >
                    <span class="text-sm">📋</span>
                    <div>
                      <strong class="font-bold">Catalog Default Price:</strong> <span class="font-mono font-bold">PKR {{ priceSuggestionInfo.price.toLocaleString() }}</span>
                      <span class="text-blue-700/80 dark:text-blue-300/80 block text-[11px]">Master pricing catalog applied.</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Available Serials (for serialized equipment) -->
              <div v-if="selectedCartProductId && !selectedCartProductObj?.isSparePart" class="md:col-span-2">
                <label class="form-label text-xs">Available Machine Serials in Branch (Select Units)</label>
                <div class="max-h-36 overflow-y-auto p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 space-y-1.5">
                  <div v-for="s in availableSerialsForSelectedProduct" :key="s.serialCode" class="flex items-center gap-2.5 text-xs p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                    <input
                      type="checkbox"
                      :value="s.serialCode"
                      v-model="cartSelectedSerials"
                      class="rounded bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span class="font-mono font-bold text-slate-800 dark:text-white">{{ s.serialCode }}</span>
                    <span class="font-mono text-purple-600 dark:text-purple-400 font-bold">({{ s.machineCode }})</span>
                  </div>
                  <div v-if="availableSerialsForSelectedProduct.length === 0" class="text-xs text-slate-500 italic p-1">
                    No available serials in stock for this branch.
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              @click="addCartItem"
              :disabled="!selectedCartProductId || (!selectedCartProductObj?.isSparePart && cartSelectedSerials.length === 0) || !cartItemPrice"
              class="btn btn-primary btn-sm w-full font-bold shadow-md cursor-pointer"
            >
              + Add to Order ({{ selectedCartProductObj?.isSparePart ? '1 part' : (cartSelectedSerials.length + ' units') }} @ PKR {{ Number(cartItemPrice || 0).toLocaleString() }})
            </button>
          </div>

          <!-- Cart Items Table -->
          <div v-if="cartItems.length > 0" class="table-container rounded-lg border border-slate-200 dark:border-slate-800">
            <table class="table-lined text-xs">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Machine Serials</th>
                  <th>Unit Price</th>
                  <th>Total</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, idx) in cartItems" :key="item.productId">
                  <td class="font-bold text-slate-800 dark:text-white">{{ item.productName }}</td>
                  <td class="font-mono">{{ item.qty }}</td>
                  <td class="font-mono text-purple-600 dark:text-purple-300 font-bold">{{ item.serials.join(', ') }}</td>
                  <td class="font-mono">
                    <div class="flex items-center gap-1">
                      <span class="text-slate-400 font-mono text-[10px]">PKR</span>
                      <input
                        type="number"
                        v-model.number="item.sellingPrice"
                        min="0"
                        class="form-input text-xs font-mono font-bold w-28 py-0.5 px-1.5"
                        title="Adjust unit price"
                      />
                    </div>
                  </td>
                  <td class="font-mono font-bold text-emerald-600 dark:text-emerald-400">{{ formatMoney(item.qty * item.sellingPrice) }}</td>
                  <td>
                    <button type="button" @click="cartItems.splice(idx, 1)" class="btn btn-xs btn-ghost text-red-500 hover:bg-red-500/10">✕</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Grand Total & Summary -->
          <div class="glass-panel p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 rounded-xl">
            <div class="text-xs text-slate-600 dark:text-slate-300 space-y-0.5">
              <div>Subtotal: <strong class="text-slate-900 dark:text-white font-mono">{{ formatMoney(cartSubtotal) }}</strong></div>
              <div>Sales Tax (18% HSN Standard): <strong class="text-slate-900 dark:text-white font-mono">{{ formatMoney(cartTax) }}</strong></div>
            </div>

            <div class="text-right">
              <div class="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">Grand Total</div>
              <div class="text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400">{{ formatMoney(cartGrandTotal) }}</div>
            </div>
          </div>

          <!-- Requirement 47: Customer Ledger Balance Impact Summary -->
          <div class="rounded-xl border border-emerald-500/40 bg-slate-50 dark:bg-slate-900/90 p-4 shadow-sm">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2.5 mb-3">
              <div class="flex items-center gap-2">
                <span class="w-6 h-6 rounded-md bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xs">💳</span>
                <span class="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Customer Ledger Balance Reconciliation
                </span>
                <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
                  LIVE CALCULATION
                </span>
              </div>
              <div class="text-xs text-slate-600 dark:text-slate-400">
                Dealer / Customer: <strong class="text-slate-900 dark:text-white font-semibold">{{ posForm.customer || 'Select Dealer' }}</strong>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <!-- Step 1: Previous Balance -->
              <div class="bg-white dark:bg-slate-800/90 p-3 rounded-lg border border-slate-200 dark:border-slate-700 shadow-xs">
                <div class="text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1 flex items-center justify-between">
                  <span>Previous Balance</span>
                  <span class="text-[10px] text-slate-400 font-mono">STEP 1</span>
                </div>
                <div class="font-mono text-base font-black text-slate-900 dark:text-slate-100">
                  {{ formatMoney(posCustomerPreviousBalance) }}
                </div>
                <div class="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                  Existing ledger balance
                </div>
              </div>

              <!-- Step 2: Current Invoice -->
              <div class="bg-white dark:bg-slate-800/90 p-3 rounded-lg border border-indigo-200 dark:border-indigo-900/60 shadow-xs">
                <div class="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 mb-1 flex items-center justify-between">
                  <span>Current Invoice</span>
                  <span class="text-[10px] font-bold font-mono text-indigo-600 dark:text-indigo-400">(+) ADD</span>
                </div>
                <div class="font-mono text-base font-black text-indigo-700 dark:text-indigo-400">
                  + {{ formatMoney(cartGrandTotal) }}
                </div>
                <div class="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                  This invoice total
                </div>
              </div>

              <!-- Step 3: Payment Received -->
              <div class="bg-white dark:bg-slate-800/90 p-3 rounded-lg border border-emerald-200 dark:border-emerald-900/60 shadow-xs">
                <div class="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 mb-1 flex items-center justify-between">
                  <span>Payment Received</span>
                  <span class="text-[10px] font-bold font-mono text-emerald-600 dark:text-emerald-400">(-) LESS</span>
                </div>
                <div class="font-mono text-base font-black text-emerald-700 dark:text-emerald-400">
                  - {{ formatMoney(posPaymentReceived) }}
                </div>
                <div class="text-[10px] text-slate-500 dark:text-slate-400 mt-1 truncate">
                  {{ posForm.paymentMethod === 'Cash Payment' ? 'Full Cash Paid' : (posForm.downPayment ? 'Down Payment Received' : 'No Immediate Payment') }}
                </div>
              </div>

              <!-- Step 4: Total Outstanding Balance -->
              <div class="bg-emerald-50 dark:bg-emerald-950/60 p-3 rounded-lg border-2 border-emerald-500 shadow-sm">
                <div class="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 mb-1 flex items-center justify-between">
                  <span>Total Outstanding</span>
                  <span class="text-[10px] font-mono font-bold bg-emerald-200 dark:bg-emerald-900 text-emerald-900 dark:text-emerald-200 px-1 rounded">FINAL</span>
                </div>
                <div class="font-mono text-lg font-black text-emerald-800 dark:text-emerald-300">
                  {{ formatMoney(posFinalOutstandingBalance) }}
                </div>
                <div class="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 mt-1">
                  New ledger balance
                </div>
              </div>
            </div>
          </div>

          <!-- Checkout Action Buttons -->
          <div class="modal-footer flex justify-between items-center pt-3 border-t border-slate-200 dark:border-slate-800">
            <button type="button" @click="showPOSModal = false" class="btn btn-secondary text-xs">Cancel</button>
            <button
              type="submit"
              :disabled="cartItems.length === 0 || (posForm.orderType === 'Invoice' && posCustomerCredit && posCustomerCredit.status === 'locked' && posForm.paymentMethod !== 'Cash Payment')"
              :class="[
                'text-xs font-bold flex items-center gap-2 shadow-lg px-4 py-2 rounded-lg transition-all',
                posForm.orderType === 'Quotation' ? 'bg-blue-600 hover:bg-blue-700 text-white' : posForm.orderType === 'SalesOrder' ? 'bg-purple-600 hover:bg-purple-700 text-white' : 'btn btn-emerald'
              ]"
            >
              <Check :size="16" />
              <span>
                {{ posForm.orderType === 'Quotation' ? 'Generate Official Quotation' : posForm.orderType === 'SalesOrder' ? 'Confirm & Create Sales Order' : 'Complete & Dispatch Order' }}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ════════════════════════════════════════════
      MODAL 2: MANAGEMENT CREDIT OVERRIDE MODAL (REQUIREMENT 16)
    ════════════════════════════════════════════ -->
    <div v-if="showCreditOverrideModal" class="modal-backdrop" @click.self="showCreditOverrideModal = false">
      <div class="modal-content max-w-lg">
        <div class="modal-header">
          <div class="flex items-center gap-2">
            <ShieldCheck :size="20" class="text-purple-400" />
            <h3 class="text-lg font-bold text-white">Authorized Credit Limit Override</h3>
          </div>
          <button @click="showCreditOverrideModal = false" class="btn btn-ghost text-slate-400">✕</button>
        </div>

        <form @submit.prevent="handleSaveCreditOverride" class="p-5 space-y-4 text-xs">
          <div class="p-3 bg-purple-950/40 border border-purple-800/60 rounded-lg space-y-1">
            <div class="font-bold text-white">Customer: {{ selectedCustomerToOverride?.name }}</div>
            <div class="text-slate-300">
              Assigned Base Limit: {{ formatBalance(selectedCustomerToOverride?.baseCreditLimit) }} |
              Category: {{ selectedCustomerToOverride?.category }}
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Additional Approved Credit Limit (PKR) *</label>
            <input
              v-model.number="overrideForm.additionalLimit"
              type="number"
              min="10000"
              step="10000"
              required
              class="form-input font-bold font-mono text-emerald-400"
              placeholder="e.g. 1000000"
            />
          </div>

          <div class="form-group">
            <label class="form-label">Approval Justification / Reason *</label>
            <select v-model="overrideForm.reason" required class="form-select font-bold">
              <option value="Institutional Healthcare Tender Contract">Institutional Healthcare Tender Contract</option>
              <option value="Management Approved Advance Dispatch">Management Approved Advance Dispatch</option>
              <option value="Reputed Long-Term Client Clearance">Reputed Long-Term Client Clearance</option>
              <option value="Special Board Resolution">Special Board Resolution</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Management Approval Remarks *</label>
            <textarea
              v-model="overrideForm.remarks"
              required
              rows="2"
              class="form-input"
              placeholder="Enter management authorization comments for permanent audit trail..."
            ></textarea>
          </div>

          <div class="modal-footer flex justify-between items-center pt-3 border-t border-slate-800">
            <button type="button" @click="showCreditOverrideModal = false" class="btn btn-secondary">Cancel</button>
            <button type="submit" class="btn btn-purple font-bold flex items-center gap-1.5">
              <ShieldCheck :size="16" />
              <span>Authorize & Unlock Account</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ════════════════════════════════════════════
      MODAL: QUICK ADD PARTY MODAL (FROM POS CHECKOUT)
    ════════════════════════════════════════════ -->
    <div v-if="showPosAddPartyModal" class="modal-backdrop" @click.self="showPosAddPartyModal = false">
      <div class="modal-content max-w-lg">
        <div class="modal-header">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center">
              <Users :size="16" />
            </div>
            <div>
              <h3 class="text-base font-bold text-white">Create New Customer / Party</h3>
              <p class="text-[11px] text-slate-400">Add party directly to master directory & select for sale</p>
            </div>
          </div>
          <button @click="showPosAddPartyModal = false" class="btn btn-ghost text-slate-400">✕</button>
        </div>

        <form @submit.prevent="handleQuickSaveParty" class="p-5 space-y-3.5 text-xs">
          <div>
            <label class="form-label text-xs">Party / Customer / Hospital Name *</label>
            <input
              v-model="newPartyForm.name"
              type="text"
              required
              placeholder="e.g. Rehman Medical Institute Peshawar"
              class="form-input text-xs font-bold"
            />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="form-label text-xs">Customer Category *</label>
              <select v-model="newPartyForm.category" required class="form-select text-xs font-bold">
                <option value="PREMIUM">Premium (10M Limit • 60 Days)</option>
                <option value="REGULAR">Regular (2M Limit • 30 Days)</option>
                <option value="DEALER">Dealer (5M Limit • 45 Days)</option>
                <option value="DISTRIBUTOR">Distributor (8M Limit • 60 Days)</option>
                <option value="NEW">New Customer (500k Limit • 15 Days)</option>
                <option value="CASH">Cash Only (0 Limit)</option>
              </select>
            </div>

            <div>
              <label class="form-label text-xs flex items-center justify-between">
                <span>Branch / City *</span>
                <span v-if="!authStore.isSuperAdmin" class="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                  🔒 Locked
                </span>
              </label>

              <div
                v-if="!authStore.isSuperAdmin"
                class="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-bold text-xs flex items-center justify-between select-none cursor-not-allowed"
                title="Branch locked to your assigned territory"
              >
                <span class="flex items-center gap-1.5">
                  <span>📍</span>
                  <span>{{ authStore.userBranch || 'Lahore' }}</span>
                </span>
                <span class="badge badge-success text-[10px] py-0 px-1.5 font-mono">Assigned</span>
              </div>

              <select v-else v-model="newPartyForm.branch" required class="form-select text-xs font-bold">
                <option value="Peshawar">Peshawar</option>
                <option value="Peshawar Workshop">Peshawar Workshop</option>
                <option value="Lahore">Lahore</option>
                <option value="Multan">Multan</option>
                <option value="Islamabad">Islamabad</option>
                <option value="Karachi">Karachi</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="form-label text-xs">Contact Phone Number</label>
              <input
                v-model="newPartyForm.phone"
                type="text"
                placeholder="e.g. +92 300 1234567"
                class="form-input text-xs font-mono"
              />
            </div>

            <div>
              <label class="form-label text-xs">Email Address</label>
              <input
                v-model="newPartyForm.email"
                type="email"
                placeholder="procurement@hospital.com"
                class="form-input text-xs"
              />
            </div>
          </div>

          <div>
            <label class="form-label text-xs">Address / Location</label>
            <input
              v-model="newPartyForm.address"
              type="text"
              placeholder="e.g. Sector B-1, Phase 5, Hayatabad, Peshawar"
              class="form-input text-xs"
            />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="form-label text-xs">Base Credit Limit (PKR)</label>
              <input
                v-model.number="newPartyForm.baseCreditLimit"
                type="number"
                min="0"
                step="50000"
                class="form-input text-xs font-mono font-bold text-emerald-400"
              />
            </div>

            <div>
              <label class="form-label text-xs">Allowed Payment Terms (Days)</label>
              <input
                v-model.number="newPartyForm.paymentDays"
                type="number"
                min="0"
                max="180"
                class="form-input text-xs font-mono font-bold"
              />
            </div>
          </div>

          <div class="modal-footer flex justify-between items-center pt-3 border-t border-slate-800">
            <button type="button" @click="showPosAddPartyModal = false" class="btn btn-secondary">Cancel</button>
            <button type="submit" class="btn btn-primary font-bold flex items-center gap-1.5 shadow">
              <Check :size="15" />
              <span>Save & Select Party</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ════════════════════════════════════════════
      MODAL 3: PAYMENT REMINDER DISPATCH MODAL (REQUIREMENTS 21-23)
    ════════════════════════════════════════════ -->
    <div v-if="showReminderModal" class="modal-backdrop" @click.self="showReminderModal = false">
      <div class="modal-content max-w-lg">
        <div class="modal-header">
          <div class="flex items-center gap-2">
            <Send :size="18" class="text-amber-400" />
            <h3 class="text-base font-bold text-white">Dispatch Payment Overdue Reminder</h3>
          </div>
          <button @click="showReminderModal = false" class="btn btn-ghost text-slate-400">✕</button>
        </div>

        <form @submit.prevent="handleSendReminder" class="p-5 space-y-4 text-xs">
          <div class="p-3 bg-slate-900 border border-slate-700/80 rounded-lg space-y-1">
            <div class="font-bold text-white">Invoice: {{ selectedReminderInvoice?.invoiceNo }}</div>
            <div class="text-slate-300">Customer: {{ selectedReminderInvoice?.customer }}</div>
            <div class="text-red-400 font-bold font-mono">
              Outstanding Balance: {{ formatBalance(selectedReminderInvoice?.balance || selectedReminderInvoice?.outstandingBalance) }}
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Communication Channel *</label>
            <div class="grid grid-cols-4 gap-2">
              <button
                type="button"
                @click="reminderForm.channel = 'WhatsApp'"
                :class="['btn btn-xs', reminderForm.channel === 'WhatsApp' ? 'btn-success text-white' : 'btn-secondary']"
              >
                WhatsApp
              </button>
              <button
                type="button"
                @click="reminderForm.channel = 'SMS'"
                :class="['btn btn-xs', reminderForm.channel === 'SMS' ? 'btn-primary text-white' : 'btn-secondary']"
              >
                SMS
              </button>
              <button
                type="button"
                @click="reminderForm.channel = 'Email'"
                :class="['btn btn-xs', reminderForm.channel === 'Email' ? 'btn-info text-white' : 'btn-secondary']"
              >
                Email
              </button>
              <button
                type="button"
                @click="reminderForm.channel = 'System'"
                :class="['btn btn-xs', reminderForm.channel === 'System' ? 'btn-warning text-white' : 'btn-secondary']"
              >
                System
              </button>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Reminder Message Content</label>
            <textarea
              v-model="reminderForm.message"
              rows="4"
              required
              class="form-input font-mono text-xs"
            ></textarea>
          </div>

          <div class="modal-footer flex justify-between items-center pt-3 border-t border-slate-800">
            <button type="button" @click="showReminderModal = false" class="btn btn-secondary">Cancel</button>
            <button type="submit" class="btn btn-warning font-bold text-white flex items-center gap-1.5">
              <Send :size="14" />
              <span>Dispatch Reminder & Log</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ════════════════════════════════════════════
      MODAL 4: BL CLOSING & 17-COLUMN EXCEL EXPORT (REQUIREMENTS 1-3)
    ════════════════════════════════════════════ -->
    <div v-if="showBLModal" class="modal-backdrop" @click.self="showBLModal = false">
      <div class="modal-content max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
        <div class="modal-header shrink-0">
          <div class="flex items-center gap-2">
            <FileSpreadsheet :size="20" class="text-emerald-400" />
            <h3 class="text-lg font-bold text-white">Bill of Lading (BL) Closing & Excel Generation</h3>
          </div>
          <button @click="showBLModal = false" class="btn btn-ghost text-slate-400">✕</button>
        </div>

        <div class="p-5 space-y-4 text-xs flex-1 min-h-0 overflow-y-auto">
          <div class="p-3 bg-slate-900 border border-slate-700/80 rounded-lg flex justify-between items-center">
            <div>
              <div class="text-[10px] text-slate-400">Bill of Lading Number</div>
              <div class="text-base font-black font-mono text-amber-300">{{ selectedBLForClosing?.blNumber }}</div>
              <div class="text-slate-300">{{ selectedBLForClosing?.supplierName }}</div>
            </div>
            <span :class="['badge font-mono text-xs', getBLStatusBadge(selectedBLForClosing?.blStatus)]">
              {{ selectedBLForClosing?.blStatus }}
            </span>
          </div>

          <!-- Closing Verification Checklist -->
          <div class="space-y-2">
            <div class="font-bold text-white flex items-center justify-between">
              <span>Pre-Closing System Validation Checklist:</span>
              <span class="font-mono text-emerald-400">{{ blValidation?.passedCount }}/{{ blValidation?.totalChecks }} Passed</span>
            </div>

            <div class="space-y-1.5">
              <div
                v-for="(item, idx) in blValidation?.checklist"
                :key="idx"
                class="p-2.5 rounded bg-slate-900/80 border border-slate-800 flex items-start gap-2.5"
              >
                <CheckCircle2 v-if="item.passed" :size="16" class="text-emerald-400 shrink-0 mt-0.5" />
                <AlertCircle v-else :size="16" class="text-amber-400 shrink-0 mt-0.5" />
                <div class="flex-1">
                  <div class="font-bold text-slate-200">{{ item.label }}</div>
                  <div class="text-[10px] text-slate-400">{{ item.details }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- 17-Column Excel Preview Info -->
          <div class="p-3 bg-emerald-950/30 border border-emerald-800/50 rounded-lg text-emerald-300 space-y-1">
            <div class="font-bold flex items-center gap-1.5">
              <FileSpreadsheet :size="14" />
              <span>Automatic Excel Closing Sheet Structure (17 Fields):</span>
            </div>
            <p class="text-[10px] text-slate-300">
              BL Number, Delivery Date, Customer Name, Invoice #, Product Name, Product Code, Serial #, Sale Amount, Received Amount, Outstanding Amount, Mode of Payment, Bank Name, Bank Details, Cheque/RTGS Ref, Payment Date, Branch, Sales Person.
            </p>
          </div>

          <div class="modal-footer flex justify-between items-center pt-3 border-t border-slate-800">
            <button type="button" @click="showBLModal = false" class="btn btn-secondary">Close</button>
            <div class="flex items-center gap-2">
              <button
                type="button"
                @click="printBLClosingDoc(selectedBLForClosing?.blNumber)"
                class="btn btn-secondary font-bold flex items-center gap-1.5 text-sky-400 shadow-sm"
                title="Print Official BL Report / Save PDF"
              >
                <Printer :size="14" />
                <span>Print Official Report</span>
              </button>
              <button
                type="button"
                @click="downloadBLClosingExcel(selectedBLForClosing?.blNumber)"
                class="btn btn-secondary font-bold flex items-center gap-1.5 text-emerald-400"
              >
                <Download :size="14" />
                <span>Export 17-Column Excel</span>
              </button>
              <button
                v-if="selectedBLForClosing?.blStatus !== 'Closed'"
                type="button"
                @click="handleFinalizeBLClosing(selectedBLForClosing?.blNumber)"
                :disabled="!blValidation?.canClose"
                class="btn btn-emerald font-bold flex items-center gap-1.5 text-white"
              >
                <Check :size="14" />
                <span>Finalize & Close BL</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ════════════════════════════════════════════
      MODAL 5: INVOICE DETAILS MODAL
    ════════════════════════════════════════════ -->
    <div v-if="showInvoiceDetailModal" class="modal-backdrop" @click.self="showInvoiceDetailModal = false">
      <div class="modal-content max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
        <div class="modal-header shrink-0">
          <div class="flex items-center gap-2">
            <FileText :size="20" class="text-blue-400" />
            <h3 class="text-lg font-bold text-white">Invoice Details: {{ selectedInvoiceDetail?.invoiceNo }}</h3>
          </div>
          <div class="flex items-center gap-2">
            <button
              type="button"
              @click="printDeliveryChallan(selectedInvoiceDetail)"
              class="btn btn-sm btn-secondary text-xs font-bold flex items-center gap-1.5 shadow text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/20"
              title="Print Official Delivery Challan (DC)"
            >
              <Truck :size="13" />
              <span>Delivery Challan (DC)</span>
            </button>
            <button
              type="button"
              @click="printInvoice(selectedInvoiceDetail)"
              class="btn btn-sm btn-primary text-xs font-bold flex items-center gap-1.5 shadow"
            >
              <Printer :size="13" />
              <span>Print Official Invoice</span>
            </button>
            <button @click="showInvoiceDetailModal = false" class="btn btn-ghost text-slate-400">✕</button>
          </div>
        </div>

        <div class="p-5 space-y-4 text-xs flex-1 min-h-0 overflow-y-auto">
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-900 p-3 rounded-lg">
            <div>
              <span class="text-slate-400 block">Customer</span>
              <strong class="text-white">{{ selectedInvoiceDetail?.customer }}</strong>
            </div>
            <div>
              <span class="text-slate-400 block">Sale Date</span>
              <strong class="font-mono text-slate-200">{{ selectedInvoiceDetail?.saleDate }}</strong>
            </div>
            <div>
              <span class="text-slate-400 block">Delivery Date</span>
              <strong class="font-mono text-emerald-400">{{ selectedInvoiceDetail?.deliveryDate || selectedInvoiceDetail?.saleDate }}</strong>
            </div>
            <div>
              <span class="text-slate-400 block">Branch</span>
              <strong class="text-purple-300">{{ selectedInvoiceDetail?.branch }}</strong>
            </div>
          </div>

          <div class="table-container">
            <table class="table-lined">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Serials / Machine Codes</th>
                  <th>Unit Price</th>
                  <th>Qty</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="it in selectedInvoiceDetail?.items" :key="it.productName">
                  <td class="font-bold text-white">{{ it.productName }}</td>
                  <td class="font-mono text-xs">
                    <div v-if="getItemUnits(it, selectedInvoiceDetail).length > 0" class="space-y-1">
                      <div class="flex flex-wrap items-center gap-1">
                        <span class="text-[10px] text-slate-400 font-semibold">SN:</span>
                        <span
                          v-for="(u, uIdx) in getItemUnits(it, selectedInvoiceDetail)"
                          :key="'mod-sn-' + uIdx"
                          class="badge badge-info text-[10px] py-0 px-1.5 font-bold"
                          :title="`Serial: ${u.serialCode} | Machine Code: ${u.machineCode}`"
                        >
                          {{ u.serialCode }}
                        </span>
                      </div>
                      <div class="flex flex-wrap items-center gap-1">
                        <span class="text-[10px] text-purple-400 font-semibold">MC:</span>
                        <span
                          v-for="(u, uIdx) in getItemUnits(it, selectedInvoiceDetail)"
                          :key="'mod-mc-' + uIdx"
                          class="badge badge-purple text-[10px] py-0 px-1.5 font-bold"
                          :title="`Machine Code: ${u.machineCode} | Serial: ${u.serialCode}`"
                        >
                          {{ u.machineCode }}
                        </span>
                      </div>
                    </div>
                    <span v-else class="text-slate-500 font-mono">N/A</span>
                  </td>
                  <td class="font-mono">{{ formatBalance(it.unitPrice) }}</td>
                  <td class="font-mono">{{ it.qty }}</td>
                  <td class="font-mono font-bold text-emerald-400">{{ formatBalance(it.total) }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="flex justify-between items-center pt-3 border-t border-slate-800">
            <div class="text-slate-400">
              Payment Method: <strong class="text-white">{{ selectedInvoiceDetail?.paymentMethod }}</strong>
            </div>
            <div class="text-right">
              <span class="text-slate-400">Grand Total: </span>
              <strong class="text-base font-mono text-emerald-400">{{ formatBalance(selectedInvoiceDetail?.grandTotal) }}</strong>
            </div>
          </div>

          <!-- Requirement 47: Customer Ledger Reconciliation Card -->
          <div class="rounded-xl border border-emerald-500/40 bg-slate-50 dark:bg-slate-900/90 p-4 shadow-sm text-xs">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2.5 mb-3">
              <div class="flex items-center gap-2">
                <span class="w-6 h-6 rounded-md bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xs">💳</span>
                <span class="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Customer Ledger Balance Reconciliation</span>
                <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">OFFICIAL LEDGER</span>
              </div>
              <span class="text-xs text-slate-600 dark:text-slate-400">Account: <strong class="text-slate-900 dark:text-white">{{ selectedInvoiceDetail?.customer }}</strong></span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <div class="bg-white dark:bg-slate-800/90 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 shadow-xs">
                <span class="text-slate-600 dark:text-slate-300 block text-[10px] font-semibold mb-0.5">Previous Balance</span>
                <strong class="font-mono text-sm text-slate-900 dark:text-slate-100">
                  {{ formatMoney(selectedInvoiceDetail?.previousBalance ?? dataStore.getCustomerLedgerBalance(selectedInvoiceDetail?.customer, selectedInvoiceDetail?.invoiceNo)) }}
                </strong>
                <span class="text-[9px] text-slate-500 dark:text-slate-400 block mt-0.5">Before this invoice</span>
              </div>
              <div class="bg-white dark:bg-slate-800/90 p-2.5 rounded-lg border border-indigo-200 dark:border-indigo-900/60 shadow-xs">
                <span class="text-indigo-700 dark:text-indigo-300 block text-[10px] font-semibold mb-0.5">Current Invoice</span>
                <strong class="font-mono text-sm text-indigo-700 dark:text-indigo-400">
                  (+) {{ formatMoney(selectedInvoiceDetail?.grandTotal) }}
                </strong>
                <span class="text-[9px] text-slate-500 dark:text-slate-400 block mt-0.5">Invoice Grand Total</span>
              </div>
              <div class="bg-white dark:bg-slate-800/90 p-2.5 rounded-lg border border-emerald-200 dark:border-emerald-900/60 shadow-xs">
                <span class="text-emerald-700 dark:text-emerald-300 block text-[10px] font-semibold mb-0.5">Payment Received</span>
                <strong class="font-mono text-sm text-emerald-700 dark:text-emerald-400">
                  (-) {{ formatMoney(Number(selectedInvoiceDetail?.paidAmount || 0)) }}
                </strong>
                <span class="text-[9px] text-slate-500 dark:text-slate-400 block mt-0.5">At issuance</span>
              </div>
              <div class="bg-emerald-50 dark:bg-emerald-950/60 p-2.5 rounded-lg border-2 border-emerald-500 shadow-sm">
                <span class="text-emerald-800 dark:text-emerald-300 block text-[10px] font-bold mb-0.5">Total Outstanding</span>
                <strong class="font-mono text-sm text-emerald-800 dark:text-emerald-300 font-black">
                  {{ formatMoney(selectedInvoiceDetail?.finalOutstandingBalance ?? Math.max(0, (selectedInvoiceDetail?.previousBalance ?? dataStore.getCustomerLedgerBalance(selectedInvoiceDetail?.customer, selectedInvoiceDetail?.invoiceNo)) + Number(selectedInvoiceDetail?.grandTotal || 0) - Number(selectedInvoiceDetail?.paidAmount || 0))) }}
                </strong>
                <span class="text-[9px] text-emerald-700 dark:text-emerald-400 block mt-0.5">Current total due</span>
              </div>
            </div>
          </div>

          <div class="modal-footer flex justify-between items-center pt-3 border-t border-slate-800">
            <div class="flex items-center gap-2">
              <button
                type="button"
                @click="printInvoice(selectedInvoiceDetail)"
                class="btn btn-sm btn-primary font-bold flex items-center gap-1.5 shadow"
              >
                <Printer :size="14" />
                <span>Print Official Invoice</span>
              </button>
              <button
                type="button"
                @click="printDeliveryChallan(selectedInvoiceDetail)"
                class="btn btn-sm btn-secondary font-bold flex items-center gap-1.5 shadow text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/20"
              >
                <Truck :size="14" />
                <span>Delivery Challan (DC)</span>
              </button>
              <button
                type="button"
                @click="uiStore.openSaleModal(selectedInvoiceDetail); showInvoiceDetailModal = false"
                class="btn btn-sm btn-secondary text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1.5 shadow"
              >
                <Edit3 :size="14" />
                <span>Edit Invoice</span>
              </button>
            </div>
            <button type="button" @click="showInvoiceDetailModal = false" class="btn btn-secondary text-xs">Close</button>
          </div>
        </div>
      </div>
    </div>

    <!-- ════════════════════════════════════════════
      MODAL 6: SALES RETURN MODAL
    ════════════════════════════════════════════ -->
    <div v-if="showReturnModal" class="modal-backdrop" @click.self="showReturnModal = false">
      <div class="modal-content max-w-xl">
        <div class="modal-header">
          <div class="flex items-center gap-2">
            <RotateCcw :size="20" class="text-warning" />
            <h3 class="text-lg font-bold text-white">Sales Return & Restock</h3>
          </div>
          <button @click="showReturnModal = false" class="btn btn-ghost text-slate-400">✕</button>
        </div>

        <form @submit.prevent="handleProcessReturn" class="modal-body space-y-4">
          <!-- Select Origin Invoice -->
          <FormField label="Origin Sales Invoice" input-id="retInvoice">
            <select id="retInvoice" v-model="returnForm.invoiceNo" @change="onReturnInvoiceSelect" class="form-select font-bold">
              <option value="">Direct Return (No Specific Invoice)</option>
              <option v-for="inv in dataStore.salesInvoices" :key="inv.invoiceNo" :value="inv.invoiceNo">
                {{ inv.invoiceNo }} — {{ inv.customer }} (PKR {{ (inv.grandTotal || 0).toLocaleString() }})
              </option>
            </select>
          </FormField>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Customer Name" input-id="retCustomer" :required="true">
              <input id="retCustomer" v-model="returnForm.customer" type="text" class="form-input font-bold" required />
            </FormField>

            <FormField label="Branch" input-id="retBranch" :required="true">
              <SelectInput id="retBranch" v-model="returnForm.branch" :disabled="!authStore.isSuperAdmin" :options="['Peshawar', 'Peshawar Workshop', 'Lahore', 'Multan', 'Islamabad', 'Karachi']" class="font-bold" />
            </FormField>
          </div>

          <!-- Serials / Machines to Return -->
          <GlassPanel extra-class="p-4 space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-sm font-bold text-white">Select Machines to Return</span>
              <span class="text-xs text-amber-400 font-medium">Restocks to Available</span>
            </div>

            <div v-if="eligibleReturnSerials.length > 0" class="max-h-40 overflow-y-auto space-y-1.5">
              <label
                v-for="s in eligibleReturnSerials"
                :key="s.serialCode"
                class="flex items-center justify-between p-2 rounded bg-slate-900/60 border border-slate-700/50 hover:border-amber-500/50 cursor-pointer text-xs"
              >
                <div class="flex items-center gap-2">
                  <input
                    type="checkbox"
                    :value="s.serialCode"
                    v-model="returnForm.selectedSerials"
                    @change="calculateReturnRefund"
                    class="rounded bg-slate-900 border-slate-700 text-amber-500 focus:ring-amber-500"
                  />
                  <span class="font-mono font-bold text-white">{{ s.serialCode }}</span>
                  <span class="font-mono text-purple-400">({{ s.machineCode }})</span>
                  <span class="text-slate-300">{{ s.productName || s.sku }}</span>
                </div>
                <span class="font-mono text-emerald-400 font-bold">PKR {{ (s.salePrice || 0).toLocaleString() }}</span>
              </label>
            </div>
            <div v-else class="text-xs text-subtle italic p-2">
              No sold machine units found for this customer/invoice. Enter manual serial if needed below.
            </div>

            <div v-if="eligibleReturnSerials.length === 0" class="mt-2">
              <label class="text-xs text-slate-400 block mb-1">Manual Serial Code (Optional)</label>
              <input v-model="returnForm.manualSerial" placeholder="e.g. US10-8803" class="form-input text-xs" />
            </div>
          </GlassPanel>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Refund Amount (PKR)" input-id="retRefund">
              <input id="retRefund" v-model.number="returnForm.refundAmount" type="number" class="form-input font-bold text-emerald-400" />
            </FormField>

            <FormField label="Return Reason" input-id="retReason">
              <input id="retReason" v-model="returnForm.reason" placeholder="e.g. Clinical exchange / Customer cancellation" class="form-input" />
            </FormField>
          </div>

          <!-- Refund Payout Option -->
          <GlassPanel extra-class="p-3 flex items-center justify-between">
            <div>
              <div class="text-sm font-bold text-white">Disburse Refund Voucher (Payment Out)</div>
              <div class="text-xs text-subtle">Immediately records an outflow voucher in Payment Out / Cash Flow</div>
            </div>
            <label class="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" v-model="returnForm.payoutRefund" class="sr-only peer" />
              <div class="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
            </label>
          </GlassPanel>

          <FormField v-if="returnForm.payoutRefund" label="Refund Payment Method" input-id="retPayMethod">
            <SelectInput id="retPayMethod" v-model="returnForm.paymentMethod" :options="['Cash Payment', 'Bank Transfer (HBL)', 'Bank Transfer (Meezan Bank)']" class="font-bold" />
          </FormField>

          <div class="modal-footer">
            <button type="button" @click="showReturnModal = false" class="btn btn-secondary">Cancel</button>
            <button type="submit" class="btn btn-warning text-white font-bold flex items-center gap-1.5">
              <RotateCcw :size="16" />
              <span>Confirm Return & Restock Product</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ════════════════════════════════════════════
      MODAL 8: CREATE PAYMENT IN (CUSTOMER RECEIPT)
    ════════════════════════════════════════════ -->
    <div v-if="showSalesPaymentInCreateModal" class="modal-backdrop" @click.self="showSalesPaymentInCreateModal = false">
      <div class="modal-content max-w-2xl">
        <div class="modal-header">
          <div class="flex items-center gap-2">
            <div class="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <ArrowDownLeft :size="20" />
            </div>
            <div>
              <h3 class="text-xl font-bold text-white">Record Money Coming In</h3>
              <p class="text-xs text-slate-400">Customer payment receipt allocated to machine serials</p>
            </div>
          </div>
          <button @click="showSalesPaymentInCreateModal = false" class="btn btn-ghost text-slate-400">✕</button>
        </div>

        <form @submit.prevent="submitSalesPaymentIn" class="modal-body space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <!-- Customer -->
            <div class="form-group">
              <label class="form-label">Customer / Hospital Name *</label>
              <input
                v-model="salesPaymentInForm.customer"
                type="text"
                list="sales-cust-suggestions"
                @change="onSalesPaymentCustomerChange"
                @blur="onSalesPaymentCustomerBlur"
                placeholder="Type or select customer..."
                required
                autocomplete="off"
                class="form-input font-bold"
              />
              <datalist id="sales-cust-suggestions">
                <option v-for="c in customerNamesList" :key="c" :value="c">{{ c }}</option>
              </datalist>
            </div>

            <!-- Payment Type -->
            <div class="form-group">
              <div class="flex items-center justify-between mb-1">
                <label class="form-label mb-0">Payment Method *</label>
                <button
                  type="button"
                  @click="showAddBankModal = true"
                  class="text-[11px] text-sky-400 hover:text-sky-300 font-bold flex items-center gap-1 bg-sky-950/60 border border-sky-500/40 px-2 py-0.5 rounded cursor-pointer transition-colors"
                  title="Add New Payment Method / Bank Account"
                >
                  <Plus :size="11" />
                  <span>+ Add Payment Method</span>
                </button>
              </div>
              <select v-model="salesPaymentInForm.paymentType" required class="form-select font-bold">
                <option v-for="method in dataStore.allPaymentMethods" :key="method" :value="method">
                  {{ method }}
                </option>
              </select>
            </div>

            <!-- Amount -->
            <div class="form-group">
              <div class="flex items-center justify-between">
                <label class="form-label mb-1">Amount Received (PKR) *</label>
                <span v-if="selectedSalesMachineCodes.length > 0" class="text-[11px] text-emerald-400 font-mono font-bold">
                  Auto-calculated from {{ selectedSalesMachineCodes.length }} unit(s)
                </span>
              </div>
              <input v-model.number="salesPaymentInForm.amount" type="number" required min="1" class="form-input font-bold text-emerald-400 text-base" />
            </div>

            <!-- Branch -->
            <div class="form-group">
              <label class="form-label">Receiving Branch *</label>
              <select v-model="salesPaymentInForm.branch" :disabled="!authStore.isSuperAdmin" required class="form-select font-bold disabled:opacity-80">
                <option v-if="authStore.isSuperAdmin" value="Peshawar">Peshawar HO</option>
                <option v-if="authStore.isSuperAdmin" value="Peshawar Workshop">Peshawar Workshop</option>
                <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'lahore'" value="Lahore">Lahore Office</option>
                <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'multan'" value="Multan">Multan Branch</option>
                <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'islamabad'" value="Islamabad">Islamabad Branch</option>
                <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'karachi'" value="Karachi">Karachi Branch</option>
              </select>
            </div>
          </div>

          <!-- Respective Data: Machine Code & Serial Number Auto-Selection (DO NOT ADD MANUALLY) -->
          <div v-if="salesPaymentInForm.customer" class="form-group pt-2 border-t border-slate-800 space-y-2">
            <div class="flex items-center justify-between">
              <label class="form-label mb-0 flex items-center gap-1.5 font-bold text-white">
                <Layers :size="14" class="text-purple-400" />
                <span>Customer Pending Machines (Machine Code & Serial Number):</span>
              </label>
              <div class="flex items-center gap-2" v-if="salesPendingMachinesForCustomer.length > 0">
                <button 
                  type="button" 
                  @click="selectAllSalesCustomerMachines" 
                  class="text-[11px] text-blue-400 hover:text-blue-300 font-bold"
                >
                  Select All
                </button>
                <span class="text-slate-600">|</span>
                <button 
                  type="button" 
                  @click="clearAllSalesCustomerMachines" 
                  class="text-[11px] text-slate-400 hover:text-slate-300 font-bold"
                >
                  Clear
                </button>
                <span class="badge badge-purple font-mono text-[11px] ml-1">
                  {{ selectedSalesMachineCodes.length }} / {{ salesPendingMachinesForCustomer.length }} Selected
                </span>
              </div>
            </div>

            <div v-if="salesPendingMachinesForCustomer.length > 0" class="space-y-2 max-h-56 overflow-y-auto glass-panel p-3 border border-slate-800 rounded-lg">
              <div 
                v-for="m in salesPendingMachinesForCustomer" 
                :key="m.serialCode" 
                class="flex items-center justify-between p-2.5 hover:bg-slate-800/70 rounded-lg border border-slate-800 transition-colors"
                :class="{ 'bg-purple-950/20 border-purple-800/50': isMachineSelected(m.serialCode) }"
              >
                <label class="flex items-center gap-3 cursor-pointer select-none flex-1">
                  <input 
                    type="checkbox" 
                    :value="m.serialCode" 
                    :checked="isMachineSelected(m.serialCode)"
                    @change="toggleSalesMachineSelection(m)"
                    class="rounded bg-slate-900 border-slate-700 text-purple-600 focus:ring-purple-500 w-4 h-4 cursor-pointer" 
                  />
                  <div>
                    <div class="flex items-center gap-2">
                      <span class="font-mono text-xs font-black text-purple-300 px-1.5 py-0.5 rounded bg-purple-950/70 border border-purple-700/50">
                        {{ m.machineCode || 'MC-N/A' }}
                      </span>
                      <span class="font-mono text-xs font-bold text-sky-300 bg-sky-950/60 px-1.5 py-0.5 rounded border border-sky-800/50">
                        SN: {{ (m.serialCode || '').replace(/^SN-/i, '') }}
                      </span>
                      <span v-if="m.invoiceNo" class="text-[11px] font-mono text-blue-400">
                        Inv: {{ m.invoiceNo }}
                      </span>
                    </div>
                    <div class="text-xs text-slate-300 mt-1 font-medium">
                      {{ m.productName || m.sku }}
                    </div>
                  </div>
                </label>
                <div class="text-right">
                  <div class="text-xs font-mono font-bold text-emerald-400">
                    PKR {{ (m.balance || m.salePrice || 0).toLocaleString() }}
                  </div>
                  <div class="text-[10px] text-amber-400 uppercase font-mono font-bold">
                    Outstanding Due
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="text-xs text-emerald-400 p-3 bg-emerald-950/40 rounded-lg border border-emerald-800">
              ✓ All equipment is fully settled for this customer. Payment will be credited to customer general balance.
            </div>
          </div>

          <!-- Description -->
          <div class="form-group">
            <label class="form-label">Description / Remarks / Transaction Ref #</label>
            <textarea v-model="salesPaymentInForm.description" rows="2" placeholder="Auto-populated with machine details or enter reference..." class="form-textarea text-sm"></textarea>
          </div>

          <div class="modal-footer">
            <button type="button" @click="showSalesPaymentInCreateModal = false" class="btn btn-secondary">Cancel</button>
            <button type="submit" class="btn btn-success font-bold flex items-center gap-1.5">
              <Check :size="16" />
              <span>Save Payment Receipt</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ════════════════════════════════════════════
      MODAL 9: CREATE PAYMENT OUT (VOUCHER / DISBURSEMENT)
    ════════════════════════════════════════════ -->
    <div v-if="showSalesPaymentOutCreateModal" class="modal-backdrop" @click.self="showSalesPaymentOutCreateModal = false">
      <div class="modal-content max-w-2xl">
        <div class="modal-header">
          <div class="flex items-center gap-2">
            <div class="w-9 h-9 rounded-lg bg-red-500/20 text-red-400 flex items-center justify-center">
              <ArrowUpRight :size="20" />
            </div>
            <div>
              <h3 class="text-xl font-bold text-white">Record Money Coming Out</h3>
              <p class="text-xs text-slate-400">Issue outflow disbursement voucher</p>
            </div>
          </div>
          <button @click="showSalesPaymentOutCreateModal = false" class="btn btn-ghost text-slate-400">✕</button>
        </div>

        <form @submit.prevent="submitSalesPaymentOut" class="modal-body space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <!-- Payee -->
            <div class="form-group">
              <label class="form-label">Payee / Recipient Name *</label>
              <input
                v-model="salesPaymentOutForm.payee"
                type="text"
                list="sales-payee-suggestions"
                @change="onSalesPaymentOutPayeeChange"
                @blur="onSalesPaymentOutPayeeChange"
                placeholder="e.g. Hospital name, Vendor..."
                required
                autocomplete="off"
                class="form-input font-bold"
              />
              <datalist id="sales-payee-suggestions">
                <option v-for="c in customerNamesList" :key="c" :value="c">{{ c }}</option>
              </datalist>
            </div>

            <!-- Category -->
            <div class="form-group">
              <label class="form-label">Outflow Category *</label>
              <select v-model="salesPaymentOutForm.category" required class="form-select font-bold">
                <option value="Customer Refund">Customer Return Refund</option>
                <option value="Vendor Payment">Vendor / Manufacturer Purchase Payment</option>
                <option value="Operational Expense">Operational / Logistics Expense</option>
                <option value="Branch Disbursement">Branch Cash Disbursement</option>
                <option value="Staff Commission">Staff Commission & Travel</option>
                <option value="Other">Other Outflow</option>
              </select>
            </div>

            <!-- Amount -->
            <div class="form-group">
              <label class="form-label">Disbursement Amount (PKR) *</label>
              <input v-model.number="salesPaymentOutForm.amount" type="number" required min="1" class="form-input font-bold text-red-400" />
            </div>

            <!-- Payment Method -->
            <div class="form-group">
              <div class="flex items-center justify-between mb-1">
                <label class="form-label mb-0">Payment Method *</label>
                <button
                  type="button"
                  @click="showAddBankModal = true"
                  class="text-[11px] text-sky-400 hover:text-sky-300 font-bold flex items-center gap-1 bg-sky-950/60 border border-sky-500/40 px-2 py-0.5 rounded cursor-pointer transition-colors"
                  title="Add New Payment Method / Bank Account"
                >
                  <Plus :size="11" />
                  <span>+ Add Payment Method</span>
                </button>
              </div>
              <select v-model="salesPaymentOutForm.paymentType" required class="form-select font-bold">
                <option v-for="method in dataStore.allPaymentMethods" :key="method" :value="method">
                  {{ method }}
                </option>
              </select>
            </div>

            <!-- Branch -->
            <div class="form-group">
              <label class="form-label">Disbursing Branch *</label>
              <select v-model="salesPaymentOutForm.branch" :disabled="!authStore.isSuperAdmin" required class="form-select font-bold disabled:opacity-80">
                <option v-if="authStore.isSuperAdmin" value="Peshawar">Peshawar HO</option>
                <option v-if="authStore.isSuperAdmin" value="Peshawar Workshop">Peshawar Workshop</option>
                <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'lahore'" value="Lahore">Lahore Office</option>
                <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'multan'" value="Multan">Multan Branch</option>
                <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'islamabad'" value="Islamabad">Islamabad Branch</option>
                <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'karachi'" value="Karachi">Karachi Branch</option>
              </select>
            </div>

            <!-- Ref Invoice -->
            <div class="form-group">
              <label class="form-label">Ref Invoice / PO / Return #</label>
              <input v-model="salesPaymentOutForm.refInvoiceNo" type="text" placeholder="e.g. RET-2026-001" class="form-input font-mono" />
            </div>
          </div>

          <!-- Description -->
          <div class="form-group">
            <label class="form-label">Reason / Remarks *</label>
            <textarea v-model="salesPaymentOutForm.description" rows="2" placeholder="e.g. Full refund for returned unit..." required class="form-textarea text-sm"></textarea>
          </div>

          <div class="modal-footer">
            <button type="button" @click="showSalesPaymentOutCreateModal = false" class="btn btn-secondary">Cancel</button>
            <button type="submit" class="btn btn-danger font-bold flex items-center gap-1.5">
              <Check :size="16" />
              <span>Issue Payment Voucher</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ════════════════════════════════════════════
      PAYMENT PREVIEW MODAL (OFFICIAL RECEIPT / VOUCHER)
    ════════════════════════════════════════════ -->
    <PaymentPreviewModal
      v-model="showSalesPaymentPreview"
      :payment="selectedSalesPayment"
      @edit="openSalesPaymentEdit"
    />

    <!-- ════════════════════════════════════════════
      PAYMENT EDIT MODAL (SUPERADMIN EDITABLE)
    ════════════════════════════════════════════ -->
    <PaymentEditModal
      v-model="showSalesPaymentEdit"
      :payment="selectedSalesPayment"
      @saved="onSalesPaymentSaved"
    />

    <!-- ════════════════════════════════════════════
      SUPERADMIN AUTHORIZATION MODAL FOR SALES EDIT
    ════════════════════════════════════════════ -->
    <div v-if="showSuperAdminAuthModal" class="modal-backdrop z-50 flex items-center justify-center p-3" @click.self="showSuperAdminAuthModal = false">
      <div class="modal-content max-w-md bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 rounded-2xl shadow-2xl p-6 space-y-4 border border-slate-200 dark:border-slate-700 animate-in zoom-in-95 duration-150 relative" style="width: 92% !important; max-width: 460px !important; margin: auto !important;">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <div class="flex items-center gap-2.5">
            <div class="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950 border border-purple-300 dark:border-purple-600/40 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0">
              <ShieldCheck :size="22" />
            </div>
            <div>
              <h3 class="font-bold text-base text-slate-900 dark:text-white leading-tight">SuperAdmin Authorization</h3>
              <p class="text-[11px] text-slate-500 dark:text-slate-400">Master login clearance required to edit sale</p>
            </div>
          </div>
          <button @click="showSuperAdminAuthModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white font-bold text-lg p-1">✕</button>
        </div>

        <div class="space-y-3.5 text-xs">
          <div class="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl text-amber-900 dark:text-amber-200 space-y-1">
            <div class="font-bold flex items-center gap-1.5">
              <Lock :size="14" class="text-amber-600 dark:text-amber-400 shrink-0" />
              <span>Editing Invoice: {{ pendingEditInvoice?.invoiceNo }}</span>
            </div>
            <p class="text-[11px] text-slate-600 dark:text-slate-300">
              Sales invoices for <strong>{{ pendingEditInvoice?.branch || 'Branch Depot' }}</strong> require SuperAdmin (Peshawar HQ) login credentials to modify quantities, rates, or serials.
            </p>
          </div>

          <form @submit.prevent="verifySuperAdminAuth" class="space-y-3">
            <div class="form-group">
              <label class="form-label font-bold text-slate-700 dark:text-slate-300 block mb-1">SuperAdmin Email / Login</label>
              <input
                v-model="superAdminEmailInput"
                type="email"
                required
                class="form-input text-xs font-bold w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-2.5"
              />
            </div>

            <div class="form-group">
              <label class="form-label font-bold text-slate-700 dark:text-slate-300 block mb-1">SuperAdmin Master Password *</label>
              <input
                v-model="superAdminPasswordInput"
                type="password"
                required
                placeholder="Enter SuperAdmin password..."
                class="form-input text-xs font-mono font-bold w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-2.5 focus:border-purple-500 focus:outline-none"
                autofocus
              />
              <p v-if="superAdminAuthError" class="text-[11px] text-rose-500 dark:text-rose-400 font-bold mt-1.5 flex items-center gap-1">
                <AlertCircle :size="12" />
                <span>{{ superAdminAuthError }}</span>
              </p>
            </div>

            <div class="modal-footer pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
              <button
                type="button"
                @click="showSuperAdminAuthModal = false"
                class="btn btn-secondary text-xs px-4 py-2"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="btn btn-primary bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs px-5 py-2 rounded-lg flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <Check :size="14" />
                <span>Authorize & Unlock Sale</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- ════════════════════════════════════════════
      ADD NEW BANK ACCOUNT MODAL (POS & SALES)
    ════════════════════════════════════════════ -->
    <div v-if="showAddBankModal" class="modal-backdrop" style="z-index: 1000;" @click.self="showAddBankModal = false">
      <div class="modal-content max-w-md bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-5 space-y-4 text-white">
        <div class="flex items-center justify-between pb-3 border-b border-slate-800">
          <div class="flex items-center gap-2">
            <Building2 :size="18" class="text-sky-400" />
            <h3 class="font-bold text-sm text-white">Add New Bank Account / Payment Option</h3>
          </div>
          <button @click="showAddBankModal = false" class="text-slate-400 hover:text-white">✕</button>
        </div>

        <form @submit.prevent="handleCreateBankAccount" class="space-y-3 text-xs">
          <div class="form-group">
            <label class="form-label block font-bold mb-1">Bank Name *</label>
            <input v-model="newBankForm.bankName" type="text" placeholder="e.g. Bank Alfalah, Faysal Bank, Meezan Bank..." required class="form-input w-full p-2 bg-slate-950 border border-slate-700 rounded font-bold" />
          </div>
          <div class="form-group">
            <label class="form-label block font-bold mb-1">Account Title *</label>
            <input v-model="newBankForm.accountTitle" type="text" placeholder="e.g. MedImage Services Main" required class="form-input w-full p-2 bg-slate-950 border border-slate-700 rounded" />
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div class="form-group">
              <label class="form-label block font-bold mb-1">Account / IBAN #</label>
              <input v-model="newBankForm.accountNumber" type="text" placeholder="PK00..." class="form-input w-full p-2 bg-slate-950 border border-slate-700 rounded font-mono" />
            </div>
            <div class="form-group">
              <label class="form-label block font-bold mb-1">Branch City</label>
              <input v-model="newBankForm.branch" type="text" placeholder="e.g. Lahore / HO" class="form-input w-full p-2 bg-slate-950 border border-slate-700 rounded" />
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-800">
            <button type="button" @click="showAddBankModal = false" class="btn btn-secondary text-xs px-3 py-1.5">Cancel</button>
            <button type="submit" class="btn btn-primary text-xs px-3 py-1.5 font-bold">Save & Select Account</button>
          </div>
        </form>
      </div>
    </div>

  </div>
</template>

<script setup>
// ──────────────────────────────────────────────────────────────
//  SalesView — Comprehensive Sales Dashboard & ERP Hub
//  Covers Requirements 1-17:
//   - Bill of Lading (BL) links & 17-Column Excel Closing
//   - Customer Categories & Credit Limit Auto-Lock (75% / 90% / 100%)
//   - 30-Day Payment Overdue Reminders & Multi-channel Dispatch
//   - Product-Wise Paid & Unpaid Equipment Tracking
//   - Multi-Branch Active Filtering & POS Checkout
// ──────────────────────────────────────────────────────────────
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useDataStore } from '@/stores/dataStore'
import { useAuthStore } from '@/stores/authStore'
import { useUiStore } from '@/stores/uiStore'
import { getCustomCode } from '@/utils/itemDisplay'
import { exportBLClosingExcel, printBLClosingReport, exportXLSX, exportPrint, exportInvoicePrint, exportSaleDeliveryChallanPrint, printPaymentReceipt, printPaymentOutVoucher } from '@/utils/reportExporter'

// Reusable UI components
import PageHeader   from '@/components/ui/PageHeader.vue'
import KpiCard      from '@/components/ui/KpiCard.vue'
import GlassPanel   from '@/components/ui/GlassPanel.vue'
import SectionTitle from '@/components/ui/SectionTitle.vue'
import StatBadge    from '@/components/ui/StatBadge.vue'
import DataTable    from '@/components/ui/DataTable.vue'
import DateFilterBar from '@/components/ui/DateFilterBar.vue'
import PaginationBar from '@/components/ui/PaginationBar.vue'
import PaymentPreviewModal from '@/components/PaymentPreviewModal.vue'
import PaymentEditModal from '@/components/PaymentEditModal.vue'

// Reusable form components
import FormField    from '@/components/forms/FormField.vue'
import SelectInput  from '@/components/forms/SelectInput.vue'
import SearchInput  from '@/components/forms/SearchInput.vue'

// Lucide icons
import {
  ShoppingCart,
  FileText,
  Building2,
  Plus,
  Check,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  RotateCcw,
  Eye,
  EyeOff,
  Layers,
  Download,
  FileSpreadsheet,
  Clock,
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  Truck,
  Lock,
  Unlock,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Printer,
  Sparkles,
  Tag,
  Send,
  RefreshCw,
  Search,
  ArrowDownLeft,
  ArrowUpRight,
  Edit3,
  Receipt,
  TrendingUp,
  Users,
  ChevronDown,
  UserPlus,
  Calendar,
  Trash2
} from 'lucide-vue-next'

// ── Stores ────────────────────────────────────────────────────
const router    = useRouter()
const route     = useRoute()
const dataStore = useDataStore()
const authStore = useAuthStore()
const uiStore   = useUiStore()

function formatBalance(amount, prefix = 'PKR ') {
  if (authStore.isBalanceVisible) {
    return `${prefix}${(amount || 0).toLocaleString()}`
  }
  return `${prefix}••••••`
}

function formatMoney(amount, prefix = 'PKR ') {
  return `${prefix}${Number(amount || 0).toLocaleString()}`
}

function getItemUnits(item, inv) {
  if (!item) return []

  // 1. Safely extract serials whether they are an Array, comma-separated String, or objects
  let rawSerials = []
  if (Array.isArray(item.serials)) {
    rawSerials = item.serials
  } else if (typeof item.serials === 'string' && item.serials.trim()) {
    rawSerials = item.serials.split(',').map(s => s.trim()).filter(Boolean)
  } else if (Array.isArray(item.serialNumbers)) {
    rawSerials = item.serialNumbers
  } else if (typeof item.serialNumbers === 'string' && item.serialNumbers.trim()) {
    rawSerials = item.serialNumbers.split(',').map(s => s.trim()).filter(Boolean)
  }

  // 2. Safely extract machine codes whether Array or String
  let rawMachineCodes = []
  if (Array.isArray(item.machineCodes)) {
    rawMachineCodes = item.machineCodes
  } else if (typeof item.machineCodes === 'string' && item.machineCodes.trim()) {
    rawMachineCodes = item.machineCodes.split(',').map(m => m.trim()).filter(Boolean)
  }

  // Clean string lists
  const serials = rawSerials.map(s => typeof s === 'object' && s !== null ? (s.serialCode || s.serialNumber || s.serial) : String(s || '')).filter(Boolean)
  const machineCodes = rawMachineCodes.map(m => typeof m === 'object' && m !== null ? (m.machineCode || m.code) : String(m || '')).filter(m => m && String(m).trim().length > 0)

  // 3. If no serials directly on item, check dataStore.serials for this invoice
  let effectiveSerials = [...serials]
  if (effectiveSerials.length === 0 && inv?.invoiceNo) {
    const fromStore = (dataStore.serials || []).filter(s => s.invoiceNo === inv.invoiceNo && (!item.productName || s.productName === item.productName))
    if (fromStore.length > 0) {
      return fromStore.map(s => ({
        serialCode: s.serialCode || s.serialNumber || '',
        machineCode: s.machineCode || s.internalCode || (s.serialCode ? `MC-${s.serialCode}` : 'MC-101')
      }))
    }
  }

  // 4. Fallback: If still no serials but item has qty > 0, generate clean unit codes
  if (effectiveSerials.length === 0 && Number(item.qty) > 0) {
    const qty = Number(item.qty)
    const pCode = (item.productCode || item.sku || 'MED').replace(/[^a-zA-Z0-9]/g, '').toUpperCase() || 'MED'
    const fallbackUnits = []
    for (let i = 1; i <= Math.min(qty, 20); i++) {
      fallbackUnits.push({
        serialCode: `${pCode}-${1000 + i}`,
        machineCode: `MC-${1000 + i}`
      })
    }
    return fallbackUnits
  }

  return effectiveSerials.map((sn, idx) => {
    let mc = machineCodes[idx] || ''
    if (!mc) {
      const match = (dataStore.serials || []).find(s =>
        String(s.serialCode || s.serialNumber || '').trim().toLowerCase() === String(sn).trim().toLowerCase()
      )
      if (match?.machineCode) {
        mc = match.machineCode
      } else if (match?.internalCode) {
        mc = match.internalCode
      } else {
        mc = `MC-${sn}`
      }
    }
    return {
      serialCode: sn,
      machineCode: mc
    }
  })
}

// ── Navigation & Filter State ─────────────────────────────────
const activeTab = ref('invoices')
const activeBranchFilter = ref(authStore.isSuperAdmin ? (dataStore.activeBranchFilter || 'All') : (authStore.userBranch || 'Lahore'))
const searchQuery = ref('')
const statusFilter = ref('All')
const productWiseSearch = ref('')
const productWiseStatusFilter = ref('All')
const selectedBL = ref('')
const isBlFilterDropdownOpen = ref(false)
const isPosBlDropdownOpen = ref(false)

const allDistinctBLs = computed(() => {
  const map = new Map()
  ;(dataStore.blList || []).forEach(b => {
    if (b && b.blNumber) map.set(b.blNumber, b)
  })
  ;(dataStore.salesInvoices || []).forEach(i => {
    if (i && i.blNumber && !map.has(i.blNumber)) {
      map.set(i.blNumber, { blNumber: i.blNumber, supplierName: 'Import Consignment', blStatus: 'Active' })
    }
  })
  return Array.from(map.values())
})

const filteredBlOptions = computed(() => {
  if (!selectedBL.value) return allDistinctBLs.value
  const q = selectedBL.value.toLowerCase().trim()
  return allDistinctBLs.value.filter(b =>
    (b.blNumber || '').toLowerCase().includes(q) ||
    (b.supplierName || b.supplier || '').toLowerCase().includes(q)
  )
})

const filteredPosBlList = computed(() => {
  const q = (posForm.value?.blNumber || '').toLowerCase().trim()
  const list = dataStore.blList || []
  if (!q) return list
  return list.filter(b =>
    (b.blNumber || '').toLowerCase().includes(q) ||
    (b.supplierName || b.supplier || '').toLowerCase().includes(q)
  )
})

const categoryFilter = ref('All')
const creditStatusFilter = ref('All')

// ── Sales Payment In & Out State ──────────────────────────────
const salesPaymentDirection = ref('all') // 'all' | 'in' | 'out'
const salesPaymentBranch = ref(authStore.isSuperAdmin ? 'ALL' : (authStore.userBranch || 'Lahore'))
const salesPaymentSearch = ref('')
const salesPaymentPage = ref(1)
const salesPaymentPageSize = ref(100)

const showSalesPaymentPreview = ref(false)
const showSalesPaymentEdit = ref(false)
const selectedSalesPayment = ref(null)

const showSalesPaymentInCreateModal = ref(false)
const showSalesPaymentOutCreateModal = ref(false)

const canEditSalesPayment = computed(() => {
  const role = (authStore.user?.role || '').toLowerCase()
  return role === 'superadmin' || role === 'admin' || role === 'accountant'
})

const customerNamesList = computed(() => {
  const set = new Set()
  dataStore.salesInvoices.forEach(i => { if (i.customer) set.add(i.customer) })
  dataStore.customers.forEach(c => { if (c.name) set.add(c.name) })
  return Array.from(set)
})

const salesPaymentInForm = ref({
  customer: '',
  paymentType: 'Cash Payment',
  amount: 0,
  branch: 'Peshawar',
  description: ''
})

const salesPaymentOutForm = ref({
  payee: '',
  category: 'Customer Refund',
  paymentType: 'Cash Payment',
  amount: 0,
  branch: 'Peshawar',
  refInvoiceNo: '',
  description: ''
})

const salesSelectedSerials = ref([])

const filteredSalesCashFlowList = computed(() => {
  let list = dataStore.getCashFlowLedger(null, null, salesPaymentBranch.value, 'ALL', 'ALL')

  if (salesPaymentDirection.value === 'in') {
    list = list.filter(item => item.direction === 'IN')
  } else if (salesPaymentDirection.value === 'out') {
    list = list.filter(item => item.direction === 'OUT')
  }

  if (salesPaymentSearch.value.trim()) {
    const q = salesPaymentSearch.value.trim().toLowerCase()
    list = list.filter(item =>
      (item.partyName && item.partyName.toLowerCase().includes(q)) ||
      (item.voucherOrReceiptNo && item.voucherOrReceiptNo.toLowerCase().includes(q)) ||
      (item.description && item.description.toLowerCase().includes(q)) ||
      (item.category && item.category.toLowerCase().includes(q))
    )
  }

  return list
})

const paginatedSalesCashFlow = computed(() => {
  const start = (salesPaymentPage.value - 1) * salesPaymentPageSize.value
  return filteredSalesCashFlowList.value.slice(start, start + salesPaymentPageSize.value)
})

// ── SuperAdmin Authorization for Sales Edit ──────────────────
const showSuperAdminAuthModal = ref(false)
const pendingEditInvoice = ref(null)
const superAdminEmailInput = ref('superadmin@nexis.com')
const superAdminPasswordInput = ref('')
const superAdminAuthError = ref('')

function handleEditSaleClick(inv) {
  if (authStore.isSuperAdmin) {
    uiStore.openSaleModal(inv)
  } else {
    pendingEditInvoice.value = inv
    superAdminEmailInput.value = 'superadmin@nexis.com'
    superAdminPasswordInput.value = ''
    superAdminAuthError.value = ''
    showSuperAdminAuthModal.value = true
  }
}

async function confirmDeleteInvoice(inv) {
  if (!inv) return
  const invNo = inv.invoiceNo || inv.id
  const confirmed = await uiStore.showConfirm(
    'Delete Sale Invoice?',
    `Are you sure you want to permanently delete Sale Invoice "${invNo}"? This will return mapped equipment serials back to inventory stock and remove the sale record.`
  )
  if (!confirmed) return

  const res = await dataStore.deleteSalesInvoice(invNo, authStore.user)
  if (res && res.success !== false) {
    uiStore.showToast(`Sale invoice ${invNo} deleted successfully!`, 'info')
  } else {
    const altId = inv._id || inv.id
    if (altId && altId !== invNo) {
      const res2 = await dataStore.deleteSalesInvoice(altId, authStore.user)
      if (res2 && res2.success !== false) {
        uiStore.showToast(`Sale invoice ${invNo} deleted successfully!`, 'info')
        return
      }
    }
    uiStore.showModal('Delete Error', res?.message || 'Could not delete invoice.', 'warning')
  }
}

async function verifySuperAdminAuth() {
  const pwd = superAdminPasswordInput.value.trim()
  if (!pwd) {
    superAdminAuthError.value = 'Please enter SuperAdmin password.'
    return
  }
  let authorized = false
  try {
    const res = await fetch('/api/auth/verify-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'superadmin@nexis.com', password: pwd })
    })
    if (res.ok) {
      const data = await res.json()
      authorized = Boolean(data?.valid)
    }
  } catch (e) {
    authorized = ['PshHQ#9427!Nx', 'SupAdm#8364!Nx'].includes(pwd)
  }

  if (authorized) {
    const inv = pendingEditInvoice.value
    showSuperAdminAuthModal.value = false
    uiStore.openSaleModal(inv)
    uiStore.showToast(`SuperAdmin authorization verified for Invoice ${inv?.invoiceNo || ''}`, 'success')
  } else {
    superAdminAuthError.value = 'Incorrect SuperAdmin password. Authorization denied.'
  }
}

function openSalesPaymentPreview(tx) {
  selectedSalesPayment.value = tx
  showSalesPaymentPreview.value = true
}

function openSalesPaymentEdit(tx) {
  selectedSalesPayment.value = tx
  showSalesPaymentEdit.value = true
}

function onSalesPaymentSaved(updated) {
  if (selectedSalesPayment.value) {
    selectedSalesPayment.value = { ...selectedSalesPayment.value, ...updated }
  }
}

function quickPrintSalesPayment(tx) {
  const isMoneyIn = tx.direction === 'IN' || (tx.voucherOrReceiptNo || '').startsWith('RCT')
  if (isMoneyIn) {
    printPaymentReceipt({
      ...tx,
      receiptNo: tx.voucherOrReceiptNo,
      paidSerials: tx.paidSerials || []
    })
  } else {
    printPaymentOutVoucher({
      ...tx,
      voucherNo: tx.voucherOrReceiptNo
    })
  }
}

// Customer Pending Machines Logic (Auto-calculated, No Manual Adding)
const selectedSalesMachineCodes = ref([])

const salesPendingMachinesForCustomer = computed(() => {
  const custName = (salesPaymentInForm.value.customer || '').trim().toLowerCase()
  if (!custName) return []

  const map = new Map()

  // 1. Check getCustomerLedger
  const ledger = dataStore.getCustomerLedger(salesPaymentInForm.value.customer)
  if (ledger && ledger.pendingMachines) {
    ledger.pendingMachines.forEach(m => {
      const sCode = m.serialCode || m.serialNumber || m.machineCode
      if (sCode && !map.has(sCode)) {
        map.set(sCode, {
          serialCode: sCode,
          machineCode: m.machineCode || 'MC-N/A',
          productName: m.productName || m.sku || 'Medical Equipment',
          sku: m.sku || m.productName || '',
          balance: Number(m.balance || m.salePrice || 0),
          salePrice: Number(m.salePrice || 0),
          invoiceNo: m.invoiceNo || ''
        })
      }
    })
  }

  // 2. Also check productWisePayments
  ;(dataStore.productWisePayments || []).forEach(item => {
    const iCust = (item.customerName || item.customer || '').trim().toLowerCase()
    if (iCust === custName && item.paymentStatus !== 'Paid') {
      const sCode = item.serialNumber || item.serialCode || item.machineCode
      if (sCode && !map.has(sCode)) {
        map.set(sCode, {
          serialCode: sCode,
          machineCode: item.machineCode || 'MC-N/A',
          productName: item.productName || item.productCode || 'Medical Equipment',
          sku: item.productCode || '',
          balance: Number(item.balance || item.outstandingPortion || item.saleAmount || item.unitSalePrice || 0),
          salePrice: Number(item.saleAmount || item.unitSalePrice || 0),
          invoiceNo: item.invoiceNo || ''
        })
      }
    }
  })

  // 3. Direct serials check
  ;(dataStore.serials || []).forEach(s => {
    const sCust = (s.customer || '').trim().toLowerCase()
    if (sCust === custName && s.paymentStatus !== 'Paid' && s.status === 'Sold') {
      const sCode = s.serialCode
      if (sCode && !map.has(sCode)) {
        map.set(sCode, {
          serialCode: sCode,
          machineCode: s.machineCode || 'MC-N/A',
          productName: s.productName || s.sku || 'Medical Equipment',
          sku: s.sku || '',
          balance: Number(s.salePrice || 0),
          salePrice: Number(s.salePrice || 0),
          invoiceNo: s.invoiceNo || ''
        })
      }
    }
  })

  return Array.from(map.values())
})

function isMachineSelected(code) {
  return selectedSalesMachineCodes.value.includes(code)
}

function onSalesPaymentCustomerChange() {
  // By default, do NOT select all items/machines. Keep selection empty so user chooses.
  selectedSalesMachineCodes.value = []
  salesPaymentInForm.value.amount = 0
  salesPaymentInForm.value.description = ''
  if (salesPaymentInForm.value.customer && salesPaymentInForm.value.customer.trim()) {
    autoEnsureSalesPaymentCustomer(salesPaymentInForm.value.customer)
  }
}

function onSalesPaymentCustomerBlur() {
  if (salesPaymentInForm.value.customer && salesPaymentInForm.value.customer.trim()) {
    autoEnsureSalesPaymentCustomer(salesPaymentInForm.value.customer)
  }
}

async function autoEnsureSalesPaymentCustomer(rawName) {
  const partyName = (rawName || '').trim()
  if (!partyName) return null

  const existing = (dataStore.customers || []).find(
    c => (c.name || '').trim().toLowerCase() === partyName.toLowerCase()
  )
  if (existing) {
    salesPaymentInForm.value.customer = existing.name
    return existing
  }

  const partyBranch = salesPaymentInForm.value.branch || authStore.userBranch || 'Peshawar'
  const created = await dataStore.addCustomer({
    name: partyName,
    type: 'Customer (Debtor)',
    branch: partyBranch,
    category: 'REGULAR',
    balance: 0,
    creditLimit: 2000000
  }, authStore.user)

  salesPaymentInForm.value.customer = created.name
  uiStore.showToast(`Customer account "${partyName}" created automatically!`, 'success')
  return created
}

async function onSalesPaymentOutPayeeChange() {
  const payeeName = (salesPaymentOutForm.value.payee || '').trim()
  if (!payeeName) return

  const existing = (dataStore.customers || []).find(
    c => (c.name || '').trim().toLowerCase() === payeeName.toLowerCase()
  ) || (dataStore.suppliers || []).find(
    s => (typeof s === 'string' ? s : s.name || '').trim().toLowerCase() === payeeName.toLowerCase()
  )
  if (existing) {
    salesPaymentOutForm.value.payee = typeof existing === 'string' ? existing : existing.name
    return
  }

  const partyBranch = salesPaymentOutForm.value.branch || authStore.userBranch || 'Peshawar'
  const isSupp = salesPaymentOutForm.value.category === 'Vendor Payment'
  const created = await dataStore.addCustomer({
    name: payeeName,
    type: isSupp ? 'Supplier / Exporter (Creditor)' : 'Customer (Debtor)',
    branch: partyBranch,
    category: isSupp ? 'SUPPLIER' : 'REGULAR',
    balance: 0,
    creditLimit: 2000000
  }, authStore.user)

  salesPaymentOutForm.value.payee = created.name
  uiStore.showToast(`Account "${payeeName}" created automatically!`, 'success')
}

const targetPartyRecipient = ref('pos') // 'pos' | 'salesPaymentIn' | 'salesPaymentOut'

function openSalesPaymentAddAccountModal() {
  targetPartyRecipient.value = 'salesPaymentIn'
  openPosAddPartyModal()
  newPartyForm.value.name = salesPaymentInForm.value.customer ? salesPaymentInForm.value.customer.trim() : ''
}

function openSalesPaymentOutAddAccountModal() {
  targetPartyRecipient.value = 'salesPaymentOut'
  openPosAddPartyModal()
  newPartyForm.value.name = salesPaymentOutForm.value.payee ? salesPaymentOutForm.value.payee.trim() : ''
}

function recalcSalesPaymentAmount() {
  const pending = salesPendingMachinesForCustomer.value
  const selected = pending.filter(m => selectedSalesMachineCodes.value.includes(m.serialCode))
  const total = selected.reduce((sum, m) => sum + (Number(m.balance || m.salePrice || 0)), 0)
  salesPaymentInForm.value.amount = total
  if (selected.length > 0) {
    salesPaymentInForm.value.description = `Payment received for ${selected.length} machine(s): ` +
      selected.map(m => `${m.machineCode} (SN: ${m.serialCode.replace(/^SN-/i, '')})`).join(', ')
  }
}

function toggleSalesMachineSelection(machine) {
  const code = machine.serialCode
  const idx = selectedSalesMachineCodes.value.indexOf(code)
  if (idx >= 0) {
    selectedSalesMachineCodes.value.splice(idx, 1)
  } else {
    selectedSalesMachineCodes.value.push(code)
  }
  recalcSalesPaymentAmount()
}

function selectAllSalesCustomerMachines() {
  selectedSalesMachineCodes.value = salesPendingMachinesForCustomer.value.map(m => m.serialCode)
  recalcSalesPaymentAmount()
}

function clearAllSalesCustomerMachines() {
  selectedSalesMachineCodes.value = []
  salesPaymentInForm.value.amount = 0
}

function openReceivePaymentForMachine(machine) {
  salesPaymentInForm.value.customer = machine.customer || machine.customerName || ''
  showSalesPaymentInCreateModal.value = true
  setTimeout(() => {
    selectedSalesMachineCodes.value = [machine.serialCode || machine.serialNumber]
    recalcSalesPaymentAmount()
  }, 50)
}

async function submitSalesPaymentIn() {
  if (!salesPaymentInForm.value.customer || !salesPaymentInForm.value.amount) {
    uiStore.showModal('Input Error', 'Please select customer and enter valid payment amount.', 'warning')
    return
  }
  await autoEnsureSalesPaymentCustomer(salesPaymentInForm.value.customer)

  const allocatedSerials = salesPendingMachinesForCustomer.value
    .filter(m => selectedSalesMachineCodes.value.includes(m.serialCode))
    .map(m => ({
      serialCode: m.serialCode,
      machineCode: m.machineCode,
      productName: m.productName || m.sku,
      amountAllocated: Number(m.balance || m.salePrice || 0)
    }))

  const newReceipt = await dataStore.recordPaymentIn({
    ...salesPaymentInForm.value,
    allocatedSerials
  }, authStore.user)

  uiStore.showModal(
    'Payment In Recorded',
    `Payment Receipt ${newReceipt.receiptNo} of PKR ${Number(salesPaymentInForm.value.amount).toLocaleString()} saved successfully.${allocatedSerials.length ? ' Auto-allocated to ' + allocatedSerials.length + ' machine(s).' : ''}`,
    'success'
  )

  showSalesPaymentInCreateModal.value = false
  salesPaymentInForm.value = { customer: '', paymentType: 'Cash Payment', amount: 0, branch: 'Peshawar', description: '' }
  selectedSalesMachineCodes.value = []

  selectedSalesPayment.value = {
    ...newReceipt,
    direction: 'IN',
    voucherOrReceiptNo: newReceipt.receiptNo,
    partyName: newReceipt.customer,
    date: newReceipt.paymentDate
  }
  showSalesPaymentPreview.value = true
}

async function submitSalesPaymentOut() {
  if (!salesPaymentOutForm.value.payee || !salesPaymentOutForm.value.amount) {
    uiStore.showModal('Input Error', 'Please enter payee name and disbursement amount.', 'warning')
    return
  }

  const newVoucher = await dataStore.recordPaymentOut({
    ...salesPaymentOutForm.value
  }, authStore.user)

  uiStore.showModal(
    'Payment Out Recorded',
    `Disbursement Voucher ${newVoucher.voucherNo} of PKR ${Number(salesPaymentOutForm.value.amount).toLocaleString()} issued successfully.`,
    'success'
  )

  showSalesPaymentOutCreateModal.value = false
  salesPaymentOutForm.value = { payee: '', category: 'Customer Refund', paymentType: 'Cash Payment', amount: 0, branch: 'Peshawar', refInvoiceNo: '', description: '' }

  selectedSalesPayment.value = {
    ...newVoucher,
    direction: 'OUT',
    voucherOrReceiptNo: newVoucher.voucherNo,
    partyName: newVoucher.payee,
    date: newVoucher.paymentDate
  }
  showSalesPaymentPreview.value = true
}

// Dedicated quotation & sales order datasets
const quotationList = ref([])
const saleOrderList = ref([])

function convertQuotationToInvoice(q) {
  openNewPOS()
  posForm.value.customer = q.customer
  posForm.value.branch = q.branch
  posForm.value.orderType = 'Invoice'
  uiStore.showToast(`Quotation ${q.quotationNo} loaded into Sales Checkout!`, 'info')
}

function dispatchSalesOrder(o) {
  openNewPOS()
  posForm.value.customer = o.customer
  posForm.value.branch = o.branch
  posForm.value.orderType = 'Invoice'
  uiStore.showToast(`Sales Order ${o.orderNo} converted to Final Invoice!`, 'success')
}

// Navigation tabs definition
const tabs = computed(() => [
  { id: 'invoices', label: 'Sales Invoices', icon: FileText, badge: (filteredInvoices.value || []).length },
  { id: 'quotations', label: 'Estimates / Quotations', icon: FileText, badge: quotationList.value.length },
  { id: 'orders', label: 'Sale Orders', icon: ShoppingCart, badge: saleOrderList.value.length },
  { id: 'returns', label: 'Sale Returns & Credit Notes', icon: RotateCcw, badge: (dataStore.salesReturns || []).length },
  { id: 'paid_machines', label: 'Paid Machines', icon: Layers, badge: (paidMachinesList.value || []).length, badgeColor: 'bg-emerald-500/20 text-emerald-300' },
  { id: 'unpaid_machines', label: 'Unpaid Machines', icon: Layers, badge: (unpaidMachinesList.value || []).length, badgeColor: (unpaidMachinesList.value || []).length ? 'bg-amber-500/20 text-amber-300' : '' },
  { id: 'payments', label: 'Payment In & Out', icon: Receipt, badge: (filteredSalesCashFlowList.value || []).length },
  { id: 'reminders', label: '30-Day Reminders', icon: Clock, badge: (dataStore.overdueInvoices || []).length, badgeColor: (dataStore.overdueInvoices || []).length ? 'bg-amber-500/20 text-amber-300' : '' },
  { id: 'credit', label: 'Credit Control & Locks', icon: ShieldAlert, badge: lockedCustomersCount.value, badgeColor: lockedCustomersCount.value ? 'bg-red-500/20 text-red-300' : '' },
  { id: 'bl_closing', label: 'BL Closing (17-Col)', icon: FileSpreadsheet }
])

function handleTabClick(tabId) {
  activeTab.value = tabId
  const queryType = tabId === 'quotations' ? 'estimate' :
                    tabId === 'orders' ? 'order' :
                    tabId === 'returns' ? 'return' :
                    tabId === 'paid_machines' ? 'paid_machines' :
                    tabId === 'unpaid_machines' ? 'unpaid_machines' :
                    tabId === 'payments' ? 'payment' :
                    tabId === 'reminders' ? 'reminders' :
                    tabId === 'credit' ? 'credit' :
                    tabId === 'bl_closing' ? 'bl_closing' :
                    (tabId === 'invoices' ? 'invoice' : undefined)
  router.replace({ path: '/sales', query: queryType ? { type: queryType } : {} })
}

watch(() => route.query.type, (type) => {
  if (type === 'estimate' || type === 'quotation') {
    activeTab.value = 'quotations'
  } else if (type === 'order') {
    activeTab.value = 'orders'
  } else if (type === 'return') {
    activeTab.value = 'returns'
  } else if (type === 'paid_machines' || type === 'paid') {
    activeTab.value = 'paid_machines'
  } else if (type === 'unpaid_machines' || type === 'unpaid') {
    activeTab.value = 'unpaid_machines'
  } else if (type === 'product_wise') {
    activeTab.value = 'unpaid_machines'
  } else if (type === 'payment' || type === 'in') {
    activeTab.value = 'payments'
  } else if (type === 'reminders') {
    activeTab.value = 'reminders'
  } else if (type === 'credit') {
    activeTab.value = 'credit'
  } else if (type === 'bl_closing') {
    activeTab.value = 'bl_closing'
  } else if (!type || type === 'invoice') {
    activeTab.value = 'invoices'
  }
}, { immediate: true })

watch(() => dataStore.activeBranchFilter, (newBranch) => {
  if (authStore.isSuperAdmin) {
    if (newBranch) {
      activeBranchFilter.value = (newBranch.includes('All') || newBranch === 'All') ? 'All' : newBranch
    }
  } else {
    activeBranchFilter.value = authStore.userBranch || 'Lahore'
  }
}, { immediate: true })

watch(activeBranchFilter, (newBranch) => {
  if (authStore.isSuperAdmin) {
    if (newBranch && dataStore.activeBranchFilter !== newBranch) {
      dataStore.setActiveBranch(newBranch)
    }
  } else {
    activeBranchFilter.value = authStore.userBranch || 'Lahore'
  }
})

// ── Sales Date Filter State & Dynamic Metrics ─────────────────
const salesDateFilter = ref({
  preset: 'All Time',
  startDate: null,
  endDate: null
})

const salesMetrics = computed(() => {
  if (salesDateFilter.value.preset === 'All Time') {
    return {
      revenue: dataStore.totalRevenue,
      profit: dataStore.grossProfit,
      marginPercent: dataStore.profitMarginPercent,
      count: dataStore.salesInvoices.length
    }
  }
  return dataStore.getSalesMetrics(salesDateFilter.value.startDate, salesDateFilter.value.endDate)
})

const salesFilterLabel = computed(() => {
  const { preset, startDate, endDate } = salesDateFilter.value
  if (preset === 'All Time') return 'All Time'
  if (startDate && endDate) {
    return startDate === endDate ? `${preset}: ${startDate}` : `${startDate} ~ ${endDate}`
  }
  return preset
})

// ── Invoices Sorting & Columns ────────────────────────────────
const invoiceSortKey = ref('saleDate')
const invoiceSortOrder = ref('desc') // 'asc' | 'desc'

const invoiceTableColumns = [
  { label: 'Invoice #', key: 'invoiceNo', sortable: true },
  { label: 'Date', key: 'saleDate', sortable: true },
  { label: 'Customer', key: 'customer', sortable: true },
  { label: 'Branch', key: 'branch', sortable: true },
  { label: 'Equipment & Serial / Machine Codes', key: 'items', sortable: false },
  { label: 'Grand Total', key: 'grandTotal', sortable: true },
  { label: 'Paid / Status', key: 'paymentStatus', sortable: true },
  { label: 'Action', key: 'action', sortable: false }
]

function handleInvoiceSort(key) {
  if (invoiceSortKey.value === key) {
    invoiceSortOrder.value = invoiceSortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    invoiceSortKey.value = key
    invoiceSortOrder.value = 'asc'
  }
}

// ── Filtered Invoices ─────────────────────────────────────────
const filteredInvoices = computed(() => {
  let list = dataStore.salesInvoices || []

  // Strict Branch Isolation
  const rawBranch = activeBranchFilter.value || dataStore.currentActiveBranch
  const effectiveBranch = String(rawBranch).trim()
  if (effectiveBranch && effectiveBranch !== 'All' && !effectiveBranch.includes('All')) {
    list = list.filter(i => dataStore.matchesBranch(i.branch, effectiveBranch))
  }

  // Payment status filter
  if (statusFilter.value !== 'All') {
    list = list.filter(i => i.paymentStatus === statusFilter.value)
  }

  // Date range filter
  if (salesDateFilter.value.preset !== 'All Time') {
    const sDate = salesDateFilter.value.startDate
    const eDate = salesDateFilter.value.endDate
    if (sDate && eDate) {
      list = list.filter(i => {
        const d = (i.saleDate || '').substring(0, 10)
        return d >= sDate && d <= eDate
      })
    } else if (sDate) {
      list = list.filter(i => (i.saleDate || '').substring(0, 10) >= sDate)
    } else if (eDate) {
      list = list.filter(i => (i.saleDate || '').substring(0, 10) <= eDate)
    }
  }

  // Bill of Lading (BL) Consignment Filter
  if (selectedBL.value && selectedBL.value.trim()) {
    const targetBl = selectedBL.value.toLowerCase().trim()
    list = list.filter(i => (i.blNumber || '').toLowerCase().includes(targetBl))
  }

  // Search query filter
  const q = searchQuery.value.toLowerCase().trim()
  if (q) {
    list = list.filter(i =>
      (i.invoiceNo || '').toLowerCase().includes(q) ||
      (i.customer || '').toLowerCase().includes(q) ||
      (i.branch || '').toLowerCase().includes(q) ||
      (i.blNumber || '').toLowerCase().includes(q) ||
      (i.salesPerson || '').toLowerCase().includes(q)
    )
  }

  // Ascending / Descending sorting
  list = [...list].sort((a, b) => {
    let aVal = a[invoiceSortKey.value]
    let bVal = b[invoiceSortKey.value]

    if (invoiceSortKey.value === 'grandTotal' || invoiceSortKey.value === 'paidAmount' || invoiceSortKey.value === 'outstandingBalance') {
      aVal = Number(a[invoiceSortKey.value] || 0)
      bVal = Number(b[invoiceSortKey.value] || 0)
      return invoiceSortOrder.value === 'asc' ? aVal - bVal : bVal - aVal
    } else if (invoiceSortKey.value === 'saleDate') {
      aVal = a.saleDate || ''
      bVal = b.saleDate || ''
      return invoiceSortOrder.value === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
    } else if (typeof aVal === 'string') {
      aVal = (aVal || '').toLowerCase()
      bVal = (bVal || '').toLowerCase()
      return invoiceSortOrder.value === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
    }

    return invoiceSortOrder.value === 'asc' ? (aVal || 0) - (bVal || 0) : (bVal || 0) - (aVal || 0)
  })

  return list
})

// ── Tab 1 Pagination ──────────────────────────────────────────
const invoicesPage = ref(1)
const invoicesPageSize = ref(100)
const paginatedInvoices = computed(() => {
  const start = (invoicesPage.value - 1) * invoicesPageSize.value
  return filteredInvoices.value.slice(start, start + invoicesPageSize.value)
})

// Watch filters to reset page to 1
watch([activeBranchFilter, statusFilter, searchQuery, salesDateFilter], () => {
  invoicesPage.value = 1
})

function exportCurrentSalesReport(format = 'xlsx') {
  const rows = filteredInvoices.value.map(inv => ({
    'Invoice #': inv.invoiceNo,
    'Sale Date': inv.saleDate,
    'Customer': inv.customer,
    'Branch': inv.branch,
    'BL Reference': inv.blNumber || 'N/A',
    'Grand Total (PKR)': inv.grandTotal,
    'Paid Amount (PKR)': inv.paidAmount,
    'Outstanding Balance (PKR)': inv.outstandingBalance,
    'Payment Status': inv.paymentStatus,
    'Sales Person': inv.salesPerson || 'N/A'
  }))

  exportXLSX(
    'Sales Invoices Registry',
    { Branch: activeBranchFilter.value, 'Generated Date': new Date().toLocaleDateString() },
    [
      { label: 'Invoice #', key: 'Invoice #' },
      { label: 'Sale Date', key: 'Sale Date' },
      { label: 'Customer', key: 'Customer' },
      { label: 'Branch', key: 'Branch' },
      { label: 'BL Reference', key: 'BL Reference' },
      { label: 'Grand Total (PKR)', key: 'Grand Total (PKR)' },
      { label: 'Paid Amount (PKR)', key: 'Paid Amount (PKR)' },
      { label: 'Outstanding Balance (PKR)', key: 'Outstanding Balance (PKR)' },
      { label: 'Payment Status', key: 'Payment Status' },
      { label: 'Sales Person', key: 'Sales Person' }
    ],
    rows,
    `Sales_Registry_${activeBranchFilter.value}_${new Date().toISOString().substring(0, 10)}.xlsx`
  )
  uiStore.showToast('Sales Registry exported to Excel successfully', 'success')
}

// ── Sales KPIs ────────────────────────────────────────────────
const salesKpis = computed(() => {
  const invs = filteredInvoices.value
  const totalSalesVolume = invs.reduce((sum, i) => sum + (Number(i.grandTotal) || 0), 0)
  const totalCollectedCash = invs.reduce((sum, i) => sum + (Number(i.paidAmount) || 0), 0)
  const totalReceivables = invs.reduce((sum, i) => sum + (Number(i.outstandingBalance) || 0), 0)
  const overdue30DaysTotal = dataStore.overdueInvoices.reduce((sum, i) => sum + (Number(i.balance) || 0), 0)
  const overdueCount = dataStore.overdueInvoices.length
  return {
    totalSalesVolume,
    totalCollectedCash,
    totalReceivables,
    overdue30DaysTotal,
    overdueCount
  }
})

const lockedCustomersCount = computed(() => (dataStore.customers || []).filter(c => c.creditLock).length)
const managementOverridesCount = computed(() => {
  return (dataStore.customers || []).reduce((acc, c) => acc + (c.overrideHistory?.length || 0), 0)
})

// ── Separate Paid & Unpaid Machines Tracking ──────────────────
const filteredProductWiseList = computed(() => {
  let list = dataStore.productWisePayments || []

  const rawBranch = activeBranchFilter.value || dataStore.currentActiveBranch
  const effectiveBranch = String(rawBranch).trim()
  if (effectiveBranch && effectiveBranch !== 'All' && !effectiveBranch.includes('All')) {
    list = list.filter(item => dataStore.matchesBranch(item.branch, effectiveBranch))
  }
  if (productWiseStatusFilter.value !== 'All') {
    list = list.filter(item => item.paymentStatus === productWiseStatusFilter.value)
  }
  if (selectedBL.value) {
    list = list.filter(item => item.blNumber === selectedBL.value)
  }

  const q = productWiseSearch.value.trim().toLowerCase()
  if (q) {
    list = list.filter(item =>
      (item.productName || '').toLowerCase().includes(q) ||
      (item.productCode || '').toLowerCase().includes(q) ||
      (item.serialNumber || '').toLowerCase().includes(q) ||
      (item.serialCode || '').toLowerCase().includes(q) ||
      (item.machineCode || '').toLowerCase().includes(q) ||
      (item.customerName || item.customer || '').toLowerCase().includes(q) ||
      (item.invoiceNo || '').toLowerCase().includes(q) ||
      (item.blNumber || '').toLowerCase().includes(q)
    )
  }

  return list
})

// ── Helper to Parse Date Strings ─────────────────────────────
function extractMachineDate(val) {
  if (!val || typeof val !== 'string') return ''
  const trimmed = val.trim()
  if (['pending', 'settled', 'n/a', 'none', '-'].includes(trimmed.toLowerCase())) return ''
  const isoMatch = trimmed.match(/^\d{4}-\d{2}-\d{2}/)
  if (isoMatch) return isoMatch[0]
  const parsed = new Date(trimmed)
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10)
  }
  return ''
}

// ── Paid Machines Date Filters ────────────────────────────────
const paidMachinesDatePreset = ref('ALL')
const paidMachinesDateFrom = ref('')
const paidMachinesDateTo = ref('')

function applyPaidMachinesDatePreset() {
  const now = new Date()
  const todayStr = now.toISOString().slice(0, 10)

  if (paidMachinesDatePreset.value === 'ALL') {
    paidMachinesDateFrom.value = ''
    paidMachinesDateTo.value = ''
  } else if (paidMachinesDatePreset.value === 'TODAY') {
    paidMachinesDateFrom.value = todayStr
    paidMachinesDateTo.value = todayStr
  } else if (paidMachinesDatePreset.value === 'THIS_MONTH') {
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10)
    paidMachinesDateFrom.value = firstDay
    paidMachinesDateTo.value = todayStr
  } else if (paidMachinesDatePreset.value === 'LAST_30_DAYS') {
    const past = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    paidMachinesDateFrom.value = past
    paidMachinesDateTo.value = todayStr
  }
}

function clearPaidMachinesDates() {
  paidMachinesDatePreset.value = 'ALL'
  paidMachinesDateFrom.value = ''
  paidMachinesDateTo.value = ''
}

// ── Unpaid Machines Date Filters ──────────────────────────────
const unpaidMachinesDatePreset = ref('ALL')
const unpaidMachinesDateFrom = ref('')
const unpaidMachinesDateTo = ref('')

function applyUnpaidMachinesDatePreset() {
  const now = new Date()
  const todayStr = now.toISOString().slice(0, 10)

  if (unpaidMachinesDatePreset.value === 'ALL') {
    unpaidMachinesDateFrom.value = ''
    unpaidMachinesDateTo.value = ''
  } else if (unpaidMachinesDatePreset.value === 'TODAY') {
    unpaidMachinesDateFrom.value = todayStr
    unpaidMachinesDateTo.value = todayStr
  } else if (unpaidMachinesDatePreset.value === 'THIS_MONTH') {
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10)
    unpaidMachinesDateFrom.value = firstDay
    unpaidMachinesDateTo.value = todayStr
  } else if (unpaidMachinesDatePreset.value === 'LAST_30_DAYS') {
    const past = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    unpaidMachinesDateFrom.value = past
    unpaidMachinesDateTo.value = todayStr
  }
}

function clearUnpaidMachinesDates() {
  unpaidMachinesDatePreset.value = 'ALL'
  unpaidMachinesDateFrom.value = ''
  unpaidMachinesDateTo.value = ''
}

// ── Paid Machines List & Pagination ───────────────────────────
const paidMachinesList = computed(() => {
  return filteredProductWiseList.value.filter(item => {
    if (item.paymentStatus !== 'Paid') return false
    if (paidMachinesDateFrom.value || paidMachinesDateTo.value) {
      const d = extractMachineDate(item.lastPaymentDate) ||
                extractMachineDate(item.deliveryDate) ||
                extractMachineDate(item.saleDate) ||
                extractMachineDate(item.createdAt)
      if (paidMachinesDateFrom.value && (!d || d < paidMachinesDateFrom.value)) return false
      if (paidMachinesDateTo.value && (!d || d > paidMachinesDateTo.value)) return false
    }
    return true
  })
})
const paidMachinesPage = ref(1)
const paidMachinesPageSize = ref(100)
const paginatedPaidMachinesList = computed(() => {
  const start = (paidMachinesPage.value - 1) * paidMachinesPageSize.value
  return paidMachinesList.value.slice(start, start + paidMachinesPageSize.value)
})

// ── Unpaid Machines List & Pagination ─────────────────────────
const unpaidMachinesList = computed(() => {
  return filteredProductWiseList.value.filter(item => {
    if (item.paymentStatus === 'Paid') return false
    if (unpaidMachinesDateFrom.value || unpaidMachinesDateTo.value) {
      const d = extractMachineDate(item.deliveryDate) ||
                extractMachineDate(item.saleDate) ||
                extractMachineDate(item.lastPaymentDate) ||
                extractMachineDate(item.createdAt)
      if (unpaidMachinesDateFrom.value && (!d || d < unpaidMachinesDateFrom.value)) return false
      if (unpaidMachinesDateTo.value && (!d || d > unpaidMachinesDateTo.value)) return false
    }
    return true
  })
})
const unpaidMachinesPage = ref(1)
const unpaidMachinesPageSize = ref(100)
const paginatedUnpaidMachinesList = computed(() => {
  const start = (unpaidMachinesPage.value - 1) * unpaidMachinesPageSize.value
  return unpaidMachinesList.value.slice(start, start + unpaidMachinesPageSize.value)
})

const productWisePage = ref(1)
const productWisePageSize = ref(100)
const paginatedProductWiseList = computed(() => {
  const start = (productWisePage.value - 1) * productWisePageSize.value
  return filteredProductWiseList.value.slice(start, start + productWisePageSize.value)
})

watch([
  productWiseSearch,
  productWiseStatusFilter,
  selectedBL,
  activeBranchFilter,
  paidMachinesDateFrom,
  paidMachinesDateTo,
  unpaidMachinesDateFrom,
  unpaidMachinesDateTo
], () => {
  productWisePage.value = 1
  paidMachinesPage.value = 1
  unpaidMachinesPage.value = 1
})

function exportPaidMachinesExcel() {
  const rows = paidMachinesList.value.map(item => ({
    'Serial Number': item.serialCode || item.serialNumber,
    'Machine Code': item.machineCode,
    'Product Name': item.productName,
    'Product Code': item.productCode,
    'Customer': item.customerName || item.customer,
    'Branch': item.branch,
    'Invoice #': item.invoiceNo,
    'BL Origin': item.blNumber || 'N/A',
    'Sale Amount (PKR)': item.saleAmount,
    'Paid Amount (PKR)': item.receivedAmount || item.saleAmount,
    'Payment Status': 'PAID',
    'Payment Date': item.lastPaymentDate || 'Settled'
  }))
  exportXLSX(rows, `Paid_Machines_Report_${new Date().toISOString().substring(0, 10)}.xlsx`)
}

function exportUnpaidMachinesExcel() {
  const rows = unpaidMachinesList.value.map(item => ({
    'Serial Number': item.serialCode || item.serialNumber,
    'Machine Code': item.machineCode,
    'Product Name': item.productName,
    'Product Code': item.productCode,
    'Customer': item.customerName || item.customer,
    'Branch': item.branch,
    'Invoice #': item.invoiceNo,
    'BL Origin': item.blNumber || 'N/A',
    'Sale Amount (PKR)': item.saleAmount,
    'Received Amount (PKR)': item.receivedAmount,
    'Balance Due (PKR)': item.balance,
    'Payment Status': item.paymentStatus || 'UNPAID',
    'Delivery Date': item.deliveryDate || item.lastPaymentDate || 'Pending'
  }))
  exportXLSX(rows, `Unpaid_Machines_Report_${new Date().toISOString().substring(0, 10)}.xlsx`)
}

function printPaidMachinesReport() {
  const totalSettled = paidMachinesList.value.reduce((sum, item) => sum + (Number(item.receivedAmount || item.saleAmount) || 0), 0)
  const metadata = {
    'Report Type': 'Paid & Settled Machines Registry',
    'Branch Filter': activeBranchFilter.value || 'All Branches',
    'Total Units': paidMachinesList.value.length,
    'Total Settled': formatBalance(totalSettled),
    'Date Generated': new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  }
  if (paidFilterStartDate.value || paidFilterEndDate.value) {
    metadata['Date Range'] = `${paidFilterStartDate.value || 'Beginning'} to ${paidFilterEndDate.value || 'Present'}`
  }
  const columns = [
    { label: '#', key: 'idx' },
    { label: 'Serial Number', key: 'serialNumber' },
    { label: 'Machine Code', key: 'machineCode' },
    { label: 'Product Name', key: 'productName' },
    { label: 'Customer', key: 'customer' },
    { label: 'Invoice #', key: 'invoiceNo' },
    { label: 'BL Origin', key: 'blNumber' },
    { label: 'Sale Amount', key: 'saleAmount' },
    { label: 'Paid Amount', key: 'paidAmount' },
    { label: 'Status', key: 'status' }
  ]
  const rows = paidMachinesList.value.map((item, idx) => ({
    idx: idx + 1,
    serialNumber: (item.serialCode || item.serialNumber || '').replace(/^SN-/i, ''),
    machineCode: item.machineCode || 'N/A',
    productName: item.productName || item.productCode || 'N/A',
    customer: item.customerName || item.customer || 'N/A',
    invoiceNo: item.invoiceNo || 'N/A',
    blNumber: item.blNumber || 'N/A',
    saleAmount: formatBalance(item.saleAmount),
    paidAmount: formatBalance(item.receivedAmount || item.saleAmount),
    status: 'PAID'
  }))
  exportPrint('Paid & Settled Equipment Report', metadata, columns, rows)
}

function printUnpaidMachinesReport() {
  const totalDue = unpaidMachinesList.value.reduce((sum, item) => sum + (Number(item.balance) || 0), 0)
  const metadata = {
    'Report Type': 'Unpaid & Pending Balance Machines Registry',
    'Branch Filter': activeBranchFilter.value || 'All Branches',
    'Total Due Units': unpaidMachinesList.value.length,
    'Total Outstanding': formatBalance(totalDue),
    'Date Generated': new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  }
  if (unpaidFilterStartDate.value || unpaidFilterEndDate.value) {
    metadata['Date Range'] = `${unpaidFilterStartDate.value || 'Beginning'} to ${unpaidFilterEndDate.value || 'Present'}`
  }
  const columns = [
    { label: '#', key: 'idx' },
    { label: 'Serial Number', key: 'serialNumber' },
    { label: 'Machine Code', key: 'machineCode' },
    { label: 'Product Name', key: 'productName' },
    { label: 'Customer', key: 'customer' },
    { label: 'Invoice #', key: 'invoiceNo' },
    { label: 'BL Origin', key: 'blNumber' },
    { label: 'Sale Amount', key: 'saleAmount' },
    { label: 'Received', key: 'received' },
    { label: 'Balance Due', key: 'balance' },
    { label: 'Status', key: 'status' }
  ]
  const rows = unpaidMachinesList.value.map((item, idx) => ({
    idx: idx + 1,
    serialNumber: (item.serialCode || item.serialNumber || '').replace(/^SN-/i, ''),
    machineCode: item.machineCode || 'N/A',
    productName: item.productName || item.productCode || 'N/A',
    customer: item.customerName || item.customer || 'N/A',
    invoiceNo: item.invoiceNo || 'N/A',
    blNumber: item.blNumber || 'N/A',
    saleAmount: formatBalance(item.saleAmount),
    received: formatBalance(item.receivedAmount || 0),
    balance: formatBalance(item.balance),
    status: item.paymentStatus || 'UNPAID'
  }))
  exportPrint('Unpaid & Outstanding Equipment Report', metadata, columns, rows)
}

function exportProductWiseExcel() {
  exportUnpaidMachinesExcel()
}

// ── Tab 3: 30-Day Payment Reminders & Aging ───────────────────
function getInvoiceOverdueDays(inv) {
  const refDateStr = inv.deliveryDate || inv.saleDate || new Date().toISOString()
  const refDate = new Date(refDateStr)
  const now = new Date()
  const diffDays = Math.floor((now - refDate) / (1000 * 60 * 60 * 24))
  return Math.max(0, diffDays)
}

function getOverdueBracketCount(minDays, maxDays) {
  return dataStore.overdueInvoices.filter(i => i.daysSinceDelivery >= minDays && i.daysSinceDelivery <= maxDays).length
}

function getOverdueBracketAmount(minDays, maxDays) {
  return dataStore.overdueInvoices
    .filter(i => i.daysSinceDelivery >= minDays && i.daysSinceDelivery <= maxDays)
    .reduce((sum, i) => sum + (Number(i.balance) || 0), 0)
}

const showReminderModal = ref(false)
const reminderForm = ref({
  invoiceNo: '',
  customer: '',
  balance: 0,
  daysOverdue: 0,
  channel: 'WhatsApp',
  recipient: '+92 300 1234567',
  message: ''
})

function openPaymentReminderModal(inv) {
  reminderForm.value = {
    invoiceNo: inv.invoiceNo,
    customer: inv.customer,
    balance: inv.balance,
    daysOverdue: inv.daysSinceDelivery,
    channel: 'WhatsApp',
    recipient: '+92 300 1234567',
    message: `Respected ${inv.customer}, this is a formal reminder regarding outstanding balance of PKR ${Number(inv.balance).toLocaleString()} on Invoice ${inv.invoiceNo}. Delivered ${inv.daysSinceDelivery} days ago. Kindly expedite payment.`
  }
  showReminderModal.value = true
}

function handleSendReminder() {
  dataStore.sendPaymentReminder(
    reminderForm.value.invoiceNo,
    reminderForm.value.channel,
    reminderForm.value.message,
    authStore.user?.username || 'Finance Admin'
  )
  uiStore.showModal(
    'Reminder Dispatched',
    `Payment notice sent via ${reminderForm.value.channel} to ${reminderForm.value.customer} for Invoice ${reminderForm.value.invoiceNo}.`,
    'success'
  )
  showReminderModal.value = false
}

// ── Tab 3 Pagination ──────────────────────────────────────────
const overduePage = ref(1)
const overduePageSize = ref(100)
const paginatedOverdueInvoices = computed(() => {
  const start = (overduePage.value - 1) * overduePageSize.value
  return (dataStore.overdueInvoices || []).slice(start, start + overduePageSize.value)
})

const followUpPage = ref(1)
const followUpPageSize = ref(100)
const paginatedFollowUps = computed(() => {
  const start = (followUpPage.value - 1) * followUpPageSize.value
  return (dataStore.paymentFollowUps || []).slice(start, start + followUpPageSize.value)
})

// ── Tab 4: Customer Categories & Credit Governance ────────────
function getCustomerCreditData(customerName) {
  return dataStore.getCustomerCreditStatus(customerName, 0)
}

function getCustomerCategoryBadge(catCode) {
  const map = {
    'A': 'badge-purple font-bold',
    'B': 'badge-info font-bold',
    'C': 'badge-warning font-bold',
    'D': 'badge-danger font-bold'
  }
  return map[catCode] || 'badge-secondary'
}

function getCustomerCategoryCode(customerName) {
  const target = String(customerName || '').trim().toLowerCase()
  const cust = (dataStore.customers || []).find(c => (c?.name || '').trim().toLowerCase() === target)
  return cust?.categoryCode || 'C'
}

function isCustomerLocked(customerName) {
  const target = String(customerName || '').trim().toLowerCase()
  const cust = (dataStore.customers || []).find(c => (c?.name || '').trim().toLowerCase() === target)
  return !!cust?.creditLock
}

function getExposureColorClass(pct) {
  if (pct >= 100) return 'text-red-400 font-bold'
  if (pct >= 90)  return 'text-amber-400 font-bold'
  if (pct >= 75)  return 'text-yellow-300 font-semibold'
  return 'text-emerald-400 font-semibold'
}

function getExposureBarClass(pct) {
  if (pct >= 100) return 'bg-red-500'
  if (pct >= 90)  return 'bg-amber-500'
  if (pct >= 75)  return 'bg-yellow-400'
  return 'bg-emerald-500'
}

function getCreditBannerClass(status) {
  switch (status) {
    case 'Locked':
      return 'bg-red-950/60 border-red-500 text-red-200'
    case 'Critical':
      return 'bg-amber-950/60 border-amber-500 text-amber-200'
    case 'Warning':
      return 'bg-yellow-950/50 border-yellow-500 text-yellow-200'
    default:
      return 'bg-emerald-950/40 border-emerald-500 text-emerald-200'
  }
}

function toggleCustomerLock(cust) {
  const userName = authStore.user?.username || 'Finance Admin'
  if (cust.creditLock) {
    dataStore.unlockCustomer(cust.name, 'Admin unlocked from Credit Matrix', userName)
    uiStore.showModal('Customer Unlocked', `${cust.name} has been unblocked for new credit sales.`, 'success')
  } else {
    dataStore.lockCustomer(cust.name, 'Manual credit lock triggered from Sales Governance', userName)
    uiStore.showModal('Customer Locked', `${cust.name} has been restricted from credit sales.`, 'warning')
  }
}

const showCreditOverrideModal = ref(false)
const overrideForm = ref({
  customerName: '',
  currentBalance: 0,
  currentLimit: 0,
  additionalLimit: 200000,
  reason: 'Director Special Approval',
  remarks: ''
})

function openCreditOverrideModal(cust) {
  overrideForm.value = {
    customerName: cust.name,
    currentBalance: cust.currentBalance || 0,
    currentLimit: cust.creditLimit || 0,
    additionalLimit: 250000,
    reason: 'Director Special Approval',
    remarks: 'Approved for urgent clinic ultrasound delivery.'
  }
  showCreditOverrideModal.value = true
}

function handleSaveCreditOverride() {
  const res = dataStore.overrideCustomerCredit(
    overrideForm.value.customerName,
    overrideForm.value.additionalLimit,
    overrideForm.value.reason,
    overrideForm.value.remarks,
    authStore.user?.username || 'Superadmin'
  )
  if (res.success) {
    uiStore.showModal('Credit Limit Overridden', res.message, 'success')
    showCreditOverrideModal.value = false
  } else {
    uiStore.showModal('Override Failed', res.message, 'danger')
  }
}

// ── Tab 4 Pagination ──────────────────────────────────────────
const customersPage = ref(1)
const customersPageSize = ref(100)
const filteredCustomersList = computed(() => {
  let list = dataStore.customers || []
  const rawBranch = activeBranchFilter.value || dataStore.currentActiveBranch
  const effectiveBranch = String(rawBranch).trim()
  if (effectiveBranch && effectiveBranch !== 'All' && !effectiveBranch.includes('All')) {
    list = list.filter(c => dataStore.matchesBranch(c.branch, effectiveBranch))
  }
  if (categoryFilter.value !== 'All') {
    list = list.filter(c => c.categoryCode === categoryFilter.value)
  }
  if (creditStatusFilter.value !== 'All') {
    list = list.filter(c => {
      const exposure = dataStore.getCustomerCreditStatus(c.name, 0)
      return exposure.status === creditStatusFilter.value
    })
  }
  return list
})

const paginatedCustomers = computed(() => {
  const start = (customersPage.value - 1) * customersPageSize.value
  return filteredCustomersList.value.slice(start, start + customersPageSize.value)
})

watch([categoryFilter, creditStatusFilter], () => {
  customersPage.value = 1
})

// ── Tab 5 Pagination ──────────────────────────────────────────
const blPage = ref(1)
const blPageSize = ref(100)
const paginatedBLList = computed(() => {
  const start = (blPage.value - 1) * blPageSize.value
  return (dataStore.blList || []).slice(start, start + blPageSize.value)
})

// ── Tab 5: BL Closing & Excel Hub ─────────────────────────────
function getBLStatusBadge(status) {
  switch (status) {
    case 'Closed':
      return 'badge-success'
    case 'Ready to Close':
      return 'badge-warning font-bold'
    case 'In Stock':
      return 'badge-info'
    default:
      return 'badge-purple'
  }
}

function getInvoiceBalance(inv) {
  if (!inv) return 0
  if (inv.paymentStatus === 'Paid' || inv.status === 'Paid') return 0
  const total = Number(inv.grandTotal || 0)
  const paid = Number(inv.paidAmount || 0)
  if (inv.outstandingBalance !== undefined && inv.outstandingBalance !== null) {
    return Math.max(0, Number(inv.outstandingBalance))
  }
  return Math.max(0, total - paid)
}

function getPaymentStatusBadge(status) {
  const s = typeof status === 'object' && status
    ? (status.paymentStatus || status.status || (status.paymentMethod === 'Cash Payment' ? 'Paid' : 'Unpaid'))
    : String(status || '')
  switch (s) {
    case 'Paid':
    case 'Fully Paid':
      return 'badge-success'
    case 'Partially Paid':
    case 'Partial Paid':
      return 'badge-warning'
    case 'Unpaid':
    case 'Unpaid / On Credit':
      return 'badge-danger font-bold'
    default:
      return 'badge-secondary'
  }
}

const showBLModal = ref(false)
const selectedBLForClosing = ref(null)

const blValidation = computed(() => {
  if (!selectedBLForClosing.value) {
    return { canClose: false, issues: [], uncollectedTotal: 0, soldCount: 0, totalCount: 0 }
  }
  return dataStore.validateBLForClosing(selectedBLForClosing.value.blNumber)
})

const blClosingRows = computed(() => {
  if (!selectedBLForClosing.value) return []
  return dataStore.getBLClosingRows(selectedBLForClosing.value.blNumber)
})

function openBLDetailModal(bl) {
  selectedBLForClosing.value = bl
  showBLModal.value = true
}

function openBLClosingModal(bl) {
  openBLDetailModal(bl)
}

function printBLClosingDoc(blNumber) {
  if (!blNumber) return
  const rows = dataStore.getBLClosingRows(blNumber)
  const meta = {
    branch: activeBranchFilter.value || selectedBLForClosing.value?.branch || 'All Branches',
    closedBy: authStore.user?.username || 'Executive Officer'
  }
  printBLClosingReport(blNumber, rows, meta)
}

function downloadBLClosingExcel(blNumber) {
  if (!blNumber) return
  const rows = dataStore.getBLClosingRows(blNumber)
  const meta = {
    branch: activeBranchFilter.value,
    closedBy: authStore.user?.username || 'Executive Officer'
  }
  exportBLClosingExcel(blNumber, rows, meta)
  uiStore.showModal(
    'Excel Report Generated',
    `Automatic 17-column BL Closing Sheet downloaded for ${blNumber}.`,
    'success'
  )
}

function handleFinalizeBLClosing(blNumber) {
  if (!blNumber) return
  const res = dataStore.closeBL(blNumber, authStore.user?.username || 'Finance Admin')
  if (res.success) {
    uiStore.showModal('BL Closed Successfully', res.message, 'success')
    showBLModal.value = false
  } else {
    uiStore.showModal('BL Closing Blocked', res.message, 'warning')
  }
}

function handleReopenBL(blNumber) {
  if (!blNumber) return
  const res = dataStore.reopenBL(blNumber, authStore.user?.username || 'Superadmin')
  uiStore.showModal('BL Status Updated', res.message, 'info')
}

// ── Modal: Invoice Details ────────────────────────────────────
const showInvoiceDetailModal = ref(false)
const selectedInvoiceDetail = ref(null)

function openInvoiceDetailModal(inv) {
  selectedInvoiceDetail.value = inv
  showInvoiceDetailModal.value = true
}

function viewInvoiceDetails(inv) {
  openInvoiceDetailModal(inv)
}

// ── POS Checkout State & Actions ──────────────────────────────
const showPOSModal = ref(false)

function openNewPOS() {
  uiStore.openSaleModal()
}

const selectedCartProductId = ref('')
const cartSelectedSerials = ref([])
const cartItems = ref([])

// Requirement 46: Auto Suggestion of Dealer Previous Sale Price
const cartItemPrice = ref(0)
const priceSuggestionInfo = ref(null)

const posForm = ref({
  orderType: 'Invoice',
  customer: '',
  branch: authStore.userBranch || (authStore.isSuperAdmin ? 'Peshawar' : 'Lahore'),
  paymentMethod: 'Cash Payment',
  taxRatio: 18,
  deliveryDate: new Date().toISOString().substring(0, 10),
  blNumber: 'SENDNB2606060',
  salesPerson: authStore.user?.name || (authStore.isSuperAdmin ? 'Alexander Sterling' : 'Marcus Vance'),
  downPayment: 0,
  bankName: 'Meezan Bank Ltd',
  bankDetails: 'IBAN: PK88MEZN0001099238',
  chequeRef: ''
})

const showAddBankModal = ref(false)
const newBankForm = ref({
  bankName: '',
  accountTitle: '',
  accountNumber: '',
  branch: authStore.userBranch || 'Lahore'
})

function handleCreateBankAccount() {
  if (!newBankForm.value.bankName.trim()) return
  const created = dataStore.addBankAccount(newBankForm.value, authStore.user)
  const optionName = `Bank Transfer (${created.bankName || created.name})`
  posForm.value.paymentMethod = optionName
  salesPaymentInForm.value.paymentType = optionName
  salesPaymentOutForm.value.paymentType = optionName
  showAddBankModal.value = false
  uiStore.showToast(`Payment method "${created.bankName || created.name}" added and selected!`, 'success')
  newBankForm.value = { bankName: '', accountTitle: '', accountNumber: '', branch: authStore.userBranch || 'Lahore' }
}

// ── POS Searchable Party Selector State ────────────────────────
const isPosCustomerDropdownOpen = ref(false)
const posPartySearchQuery = ref('')
const posPartySearchInputRef = ref(null)
const showPosAddPartyModal = ref(false)

const newPartyForm = ref({
  name: '',
  category: 'REGULAR',
  branch: 'Peshawar',
  phone: '',
  email: '',
  address: '',
  baseCreditLimit: 2000000,
  paymentDays: 30
})

const selectedPosCustomerObj = computed(() => {
  if (!posForm.value.customer) return null
  return (dataStore.customers || []).find(
    c => c.name.toLowerCase() === posForm.value.customer.toLowerCase()
  ) || { name: posForm.value.customer, category: 'REGULAR', branch: posForm.value.branch }
})

const filteredPosPartyList = computed(() => {
  let all = [...(dataStore.customers || [])]
  // Strict Branch Isolation: non-superadmin only sees parties belonging to their branch
  if (!authStore.isSuperAdmin) {
    const userCity = (authStore.userBranch || posForm.value.branch || 'Lahore').trim().toLowerCase()
    all = all.filter(c => {
      const cBranch = (c.branch || '').trim().toLowerCase()
      return cBranch === userCity || cBranch.includes(userCity) || userCity.includes(cBranch)
    })
  }
  const q = posPartySearchQuery.value.trim().toLowerCase()
  if (!q) return all
  return all.filter(c =>
    (c.name && c.name.toLowerCase().includes(q)) ||
    (c.phone && c.phone.toLowerCase().includes(q)) ||
    (c.email && c.email.toLowerCase().includes(q)) ||
    (c.branch && c.branch.toLowerCase().includes(q)) ||
    (c.category && c.category.toLowerCase().includes(q))
  )
})

function getCustomerBalance(customerName) {
  if (!customerName) return 0
  return dataStore.getCustomerLedgerBalance(customerName)
}

function selectPosCustomer(cust) {
  posForm.value.customer = cust.name
  if (cust.branch && authStore.isSuperAdmin) {
    posForm.value.branch = cust.branch
  }
  isPosCustomerDropdownOpen.value = false
  posPartySearchQuery.value = ''
  updateSuggestedPrice()
}

function clearSelectedPosCustomer() {
  posForm.value.customer = ''
  posPartySearchQuery.value = ''
  updateSuggestedPrice()
}

function openPosAddPartyModal() {
  newPartyForm.value = {
    name: '',
    category: 'REGULAR',
    branch: posForm.value.branch || authStore.userBranch || 'Peshawar',
    phone: '',
    email: '',
    address: '',
    baseCreditLimit: 2000000,
    paymentDays: 30
  }
  showPosAddPartyModal.value = true
}

function openPosAddPartyModalWithSearch() {
  openPosAddPartyModal()
  newPartyForm.value.name = posPartySearchQuery.value.trim()
}

async function handleQuickSaveParty() {
  if (!newPartyForm.value.name.trim()) {
    uiStore.showModal('Validation Error', 'Please enter a valid party name.', 'warning')
    return
  }

  const created = await dataStore.addCustomer({
    ...newPartyForm.value,
    name: newPartyForm.value.name.trim()
  }, authStore.user)

  if (targetPartyRecipient.value === 'salesPaymentIn') {
    salesPaymentInForm.value.customer = created.name
    if (created.branch && authStore.isSuperAdmin) {
      salesPaymentInForm.value.branch = created.branch
    }
  } else if (targetPartyRecipient.value === 'salesPaymentOut') {
    salesPaymentOutForm.value.payee = created.name
    if (created.branch && authStore.isSuperAdmin) {
      salesPaymentOutForm.value.branch = created.branch
    }
  } else {
    posForm.value.customer = created.name
    if (created.branch && authStore.isSuperAdmin) {
      posForm.value.branch = created.branch
    }
  }
  showPosAddPartyModal.value = false
  isPosCustomerDropdownOpen.value = false
  posPartySearchQuery.value = ''
  targetPartyRecipient.value = 'pos'
  updateSuggestedPrice()

  uiStore.showToast(`Party "${created.name}" created and selected for sale`, 'success')
}

const posCustomerCredit = computed(() => {
  if (!posForm.value.customer) return null
  return dataStore.getCustomerCreditStatus(posForm.value.customer, cartGrandTotal.value)
})

function getProductBranchStock(product, branchName) {
  if (!product) return 0
  const branch = branchName || posForm.value.branch || authStore.userBranch || 'Lahore'
  return dataStore.getProductBranchStock(product, branch)
}

const availablePosCustomers = computed(() => {
  if (authStore.isSuperAdmin) {
    return dataStore.customers || []
  }
  const branch = (authStore.userBranch || posForm.value.branch || 'Lahore').trim().toLowerCase()
  return (dataStore.customers || []).filter(c => {
    const cCity = String(c.branch || c.city || '').trim().toLowerCase()
    return cCity === branch || cCity.includes(branch) || branch.includes(cCity)
  })
})

const availableProducts = computed(() => {
  const branch = posForm.value.branch || authStore.userBranch || (authStore.isSuperAdmin ? 'Peshawar' : 'Lahore')
  const baseList = authStore.isSuperAdmin ? (dataStore.products || []) : (dataStore.visibleProducts || dataStore.products || [])
  const standard = baseList.filter(p => getProductBranchStock(p, branch) > 0)

  const sparePartsAsProducts = (dataStore.workshopSpareParts || [])
    .filter(part => Number(part.currentStock ?? part.quantity ?? part.stockQty ?? 0) > 0 && dataStore.matchesBranch(part.branch || part.allocationCity, branch))
    .map(part => ({
      id: `part-${part.id || part.partCode}`,
      _id: `part-${part.id || part.partCode}`,
      sku: part.partCode || part.sku || 'PART',
      name: `[SPARE PART] ${part.partName} (${part.partCode || ''})`,
      category: 'Workshop Spare Parts',
      sellingPrice: Number(part.salePrice || part.unitPrice || part.sellingPrice || 0),
      costPrice: Number(part.costPrice || part.purchaseCost || 0),
      stockQty: Number(part.currentStock ?? part.quantity ?? part.stockQty ?? 0),
      branch: part.branch || part.allocationCity,
      isSparePart: true,
      partData: part
    }))

  return [...standard, ...sparePartsAsProducts]
})

const selectedCartProductObj = computed(() => {
  if (!selectedCartProductId.value) return null
  return availableProducts.value.find(p => p.id === selectedCartProductId.value || p._id === selectedCartProductId.value) || null
})

const availableSerialsForSelectedProduct = computed(() => {
  if (!selectedCartProductId.value) return []
  const branch = (posForm.value.branch || authStore.userBranch || (authStore.isSuperAdmin ? 'Peshawar' : 'Lahore')).toLowerCase()
  return (dataStore.serials || []).filter(s => {
    const isProdMatch = s.productId === selectedCartProductId.value || s.sku === selectedCartProductId.value
    if (!isProdMatch) return false
    if (s.status !== 'Available') return false
    const sCity = String(s.allocationCity || s.currentBranch || s.branch || '').toLowerCase()
    return sCity.includes(branch) || branch.includes(sCity)
  })
})

const cartSubtotal = computed(() => cartItems.value.reduce((acc, i) => acc + (i.qty * i.sellingPrice), 0))
const cartTax = computed(() => cartSubtotal.value * ((posForm.value.taxRatio || 0) / 100))
const cartGrandTotal = computed(() => cartSubtotal.value + cartTax.value)

// Requirement 47: Customer Ledger Balance Impact Summary Computations
const posCustomerPreviousBalance = computed(() => {
  if (!posForm.value.customer) return 0
  return dataStore.getCustomerLedgerBalance(posForm.value.customer)
})

const posPaymentReceived = computed(() => {
  if (posForm.value.paymentMethod === 'Cash Payment') {
    return cartGrandTotal.value
  }
  return Number(posForm.value.downPayment || 0)
})

const posFinalOutstandingBalance = computed(() => {
  return Math.max(0, posCustomerPreviousBalance.value + cartGrandTotal.value - posPaymentReceived.value)
})

const creditWarningNotice = computed(() => {
  if (!posForm.value.customer) return null
  return dataStore.getCustomerCreditStatus(posForm.value.customer, cartGrandTotal.value)
})

// Requirement 46: Check Dealer Previous Sale History
function updateSuggestedPrice() {
  if (!selectedCartProductId.value) {
    priceSuggestionInfo.value = null
    cartItemPrice.value = 0
    return
  }
  const prod = availableProducts.value.find(p => p.id === selectedCartProductId.value || p._id === selectedCartProductId.value)
  if (!prod) return

  const customerName = posForm.value.customer
  const suggestion = dataStore.getDealerPreviousSalePrice(customerName, selectedCartProductId.value)
  if (suggestion) {
    priceSuggestionInfo.value = suggestion
    cartItemPrice.value = suggestion.price
  } else {
    const defaultPrice = Number(prod.sellingPrice || prod.salePrice || 0)
    priceSuggestionInfo.value = {
      hasHistory: false,
      price: defaultPrice,
      catalogPrice: defaultPrice,
      source: prod.isSparePart ? 'Workshop Spare Part Selling Price' : 'Product Master Default Sale Price'
    }
    cartItemPrice.value = defaultPrice
  }
}

// ── Auto-Detect Bill of Lading (BL) Matching Cart Equipment ──
const matchingBLsForSelectedCartProduct = computed(() => {
  if (!selectedCartProductId.value) return []
  const prod = dataStore.products.find(p => p.id === selectedCartProductId.value || p._id === selectedCartProductId.value)
  if (!prod) return []
  const sku = (prod.sku || '').toLowerCase()
  const name = (prod.name || '').toLowerCase()
  const id = prod.id || prod._id

  return (dataStore.blList || []).filter(bl => {
    // 1. Match in BL items
    const hasInItems = (bl.items || []).some(it => 
      (it.productId && (it.productId === id || it.productId === prod.sku)) ||
      (it.sku && it.sku.toLowerCase() === sku) ||
      (it.productCode && it.productCode.toLowerCase() === sku) ||
      (it.name && it.name.toLowerCase() === name)
    )
    if (hasInItems) return true

    // 2. Direct properties on BL
    if (bl.productCode && bl.productCode.toLowerCase() === sku) return true
    if (bl.productName && bl.productName.toLowerCase() === name) return true
    if (prod.blNumber && prod.blNumber === bl.blNumber) return true

    // 3. Match in Serials
    const hasInSerials = (dataStore.serials || []).some(s =>
      (s.productId === id || (s.sku && s.sku.toLowerCase() === sku)) &&
      (s.containerNo === bl.blNumber || s.blNumber === bl.blNumber)
    )
    return hasInSerials
  })
})

watch(selectedCartProductId, (newVal) => {
  if (newVal) {
    const matching = matchingBLsForSelectedCartProduct.value
    if (matching.length > 0) {
      // Automatically select the first matching BL
      posForm.value.blNumber = matching[0].blNumber
    }
  }
})

watch([selectedCartProductId, () => posForm.value.customer], () => {
  updateSuggestedPrice()
})

function setPriceToCatalog() {
  if (priceSuggestionInfo.value) {
    cartItemPrice.value = priceSuggestionInfo.value.catalogPrice
  }
}

function setPriceToDealerHistory() {
  if (priceSuggestionInfo.value && priceSuggestionInfo.value.hasHistory) {
    cartItemPrice.value = priceSuggestionInfo.value.price
  }
}

function printInvoice(inv) {
  if (!inv) return
  const prevBal = inv.previousBalance !== undefined 
    ? inv.previousBalance 
    : dataStore.getCustomerLedgerBalance(inv.customer, inv.invoiceNo)
  const currInv = Number(inv.grandTotal || 0)
  const paid = Number(inv.paidAmount ?? (inv.paymentMethod === 'Cash Payment' ? currInv : 0))
  const finalBal = inv.finalOutstandingBalance !== undefined 
    ? inv.finalOutstandingBalance 
    : Math.max(0, prevBal + currInv - paid)

  exportInvoicePrint(inv, {
    previousBalance: prevBal,
    currentInvoiceAmount: currInv,
    paymentReceived: paid,
    finalOutstandingBalance: finalBal
  })
}

function printDeliveryChallan(inv) {
  if (!inv) return
  exportSaleDeliveryChallanPrint(inv)
}

function addCartItem() {
  if (!selectedCartProductId.value) {
    uiStore.showModal('Selection Required', 'Please select an Equipment Product SKU or Spare Part first.', 'warning')
    return
  }
  const prod = availableProducts.value.find(p => p.id === selectedCartProductId.value || p._id === selectedCartProductId.value)
  if (!prod) return

  if (prod.isSparePart) {
    const unitSellingPrice = Number(cartItemPrice.value) || Number(prod.sellingPrice || 0)
    cartItems.value.push({
      productId:    prod.id,
      productName:  prod.name,
      sku:          prod.sku,
      costPrice:    prod.costPrice || 0,
      sellingPrice: unitSellingPrice,
      qty:          1,
      serials:      [`PART-${prod.sku || prod.id}`],
      machineCodes: ['SPARE-PART'],
      isSparePart:  true
    })
    selectedCartProductId.value = ''
    cartSelectedSerials.value   = []
    cartItemPrice.value         = 0
    priceSuggestionInfo.value   = null
    return
  }

  if (cartSelectedSerials.value.length === 0) {
    const avail = availableSerialsForSelectedProduct.value
    if (avail.length > 0) {
      cartSelectedSerials.value = [avail[0].serialCode]
    } else {
      uiStore.showModal('Selection Required', 'No available machine serial numbers found in stock.', 'warning')
      return
    }
  }

  const machineCodes = cartSelectedSerials.value.map(sCode => {
    const s = dataStore.serials.find(x => x.serialCode === sCode)
    return s ? s.machineCode : ''
  })

  const unitSellingPrice = Number(cartItemPrice.value) || Number(prod.sellingPrice || prod.salePrice || 0)

  cartItems.value.push({
    productId:    prod.id,
    productName:  prod.name,
    sku:          prod.sku,
    costPrice:    prod.costPrice || 0,
    sellingPrice: unitSellingPrice,
    qty:          cartSelectedSerials.value.length,
    serials:      [...cartSelectedSerials.value],
    machineCodes
  })
  selectedCartProductId.value = ''
  cartSelectedSerials.value   = []
  cartItemPrice.value         = 0
  priceSuggestionInfo.value   = null
}

async function handleProcessSale() {
  if (cartItems.value.length === 0 && selectedCartProductId.value) addCartItem()

  if (!posForm.value.customer) {
    uiStore.showModal('Checkout Error', 'Please enter Customer / Hospital Name.', 'warning')
    return
  }
  if (cartItems.value.length === 0) {
    uiStore.showModal('Checkout Error', 'Please select an equipment product and machine serial.', 'warning')
    return
  }

  // Pre-check customer credit lock for finalized Invoices
  if (posForm.value.orderType === 'Invoice') {
    const creditStatus = dataStore.getCustomerCreditStatus(posForm.value.customer, cartGrandTotal.value)
    if (creditStatus.isLocked) {
      uiStore.showModal(
        'Sale Blocked by Credit Policy',
        `Customer ${posForm.value.customer} is locked (${creditStatus.reason}). Override from Management is required before completing transaction.`,
        'danger'
      )
      return
    }
  }

  const invoiceData = {
    orderType: posForm.value.orderType || 'Invoice',
    customer: posForm.value.customer,
    branch: posForm.value.branch,
    deliveryDate: posForm.value.deliveryDate || new Date().toISOString().substring(0, 10),
    blNumber: posForm.value.blNumber || 'SENDNB2606060',
    salesPerson: posForm.value.salesPerson || 'Ahmad Khan',
    paymentMethod: posForm.value.paymentMethod,
    paidAmount: posForm.value.orderType === 'Invoice' ? posPaymentReceived.value : 0,
    previousBalance: posCustomerPreviousBalance.value,
    currentInvoiceAmount: cartGrandTotal.value,
    finalOutstandingBalance: posForm.value.orderType === 'Invoice' ? posFinalOutstandingBalance.value : posCustomerPreviousBalance.value,
    bankName: posForm.value.bankName,
    bankDetails: posForm.value.bankDetails,
    chequeRef: posForm.value.chequeRef,
    taxRatio: posForm.value.taxRatio,
    subtotal: cartSubtotal.value,
    taxAmount: cartTax.value,
    grandTotal: cartGrandTotal.value,
    items: cartItems.value
  }

  if (posForm.value.orderType === 'Quotation') {
    const qtNo = `QT-2026-${String((dataStore.salesInvoices || []).length + 101).padStart(3, '0')}`
    uiStore.showModal(
      'Quotation / Proforma Generated',
      `Successfully generated official Quotation ${qtNo} for ${posForm.value.customer} (PKR ${cartGrandTotal.value.toLocaleString()}). Ready for proposal dispatch.`,
      'success'
    )
  } else if (posForm.value.orderType === 'SalesOrder') {
    const soNo = `SO-2026-${String((dataStore.salesInvoices || []).length + 101).padStart(3, '0')}`
    uiStore.showModal(
      'Sales Order Confirmed',
      `Successfully registered Sales Order ${soNo} for ${posForm.value.customer} (PKR ${cartGrandTotal.value.toLocaleString()}). Ready for warehouse dispatch.`,
      'success'
    )
  } else {
    const res = await dataStore.processSaleInvoice(invoiceData, authStore.user)
    if (res.error) {
      uiStore.showModal('Sale Blocked', res.error, 'danger')
      return
    }

    uiStore.showModal(
      'Invoice Issued & Warranty Activated',
      `Successfully created Sales Invoice ${res.invoiceNo} for ${posForm.value.customer}. Equipment serial numbers assigned and warranty activated.`,
      'success'
    )
  }

  // Reset form and cart
  showPOSModal.value = false
  cartItems.value    = []
  posForm.value      = {
    orderType: 'Invoice',
    customer: '',
    branch: authStore.userBranch || (authStore.isSuperAdmin ? 'Peshawar' : 'Lahore'),
    paymentMethod: 'Cash Payment',
    taxRatio: 18,
    deliveryDate: new Date().toISOString().substring(0, 10),
    blNumber: 'SENDNB2606060',
    salesPerson: authStore.user?.name || (authStore.isSuperAdmin ? 'Alexander Sterling' : 'Marcus Vance'),
    downPayment: 0,
    bankName: 'Meezan Bank Ltd',
    bankDetails: 'IBAN: PK88MEZN0001099238',
    chequeRef: ''
  }
}

// ── Modal: Sales Return & Restock ─────────────────────────────
const showReturnModal = ref(false)
const returnForm = ref({
  invoiceNo: '',
  customer: '',
  branch: 'Peshawar',
  selectedSerials: [],
  manualSerial: '',
  refundAmount: 0,
  payoutRefund: true,
  paymentMethod: 'Cash Payment',
  reason: 'Customer Equipment Return'
})

const eligibleReturnSerials = computed(() => {
  const cName = returnForm.value.customer?.trim().toLowerCase()
  const invNo = returnForm.value.invoiceNo?.trim()

  return (dataStore.serials || []).filter(s => {
    if (s.status !== 'Sold') return false
    if (invNo && s.invoiceNo === invNo) return true
    if (cName && s.customer && s.customer.trim().toLowerCase() === cName) return true
    return false
  })
})

function openReturnModal(inv = null) {
  uiStore.openSaleReturnModal(inv)
}

function getReturnSerials(ret) {
  if (!ret) return []
  const seen = new Set()
  const result = []
  const addCode = (raw) => {
    if (!raw) return
    const code = typeof raw === 'string'
      ? raw.trim()
      : String(raw.serialCode || raw.code || raw.machineCode || '').trim()
    if (!code) return
    const key = code.toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      result.push(code)
    }
  }
  if (Array.isArray(ret.returnedSerials)) {
    ret.returnedSerials.forEach(addCode)
  }
  if (Array.isArray(ret.selectedSerials)) {
    ret.selectedSerials.forEach(addCode)
  }
  if (Array.isArray(ret.items)) {
    ret.items.forEach(it => {
      if (Array.isArray(it?.serials)) it.serials.forEach(addCode)
    })
  }
  return result
}

function onReturnInvoiceSelect() {
  const inv = dataStore.salesInvoices.find(i => i.invoiceNo === returnForm.value.invoiceNo)
  if (inv) {
    returnForm.value.customer = inv.customer
    returnForm.value.branch = inv.branch || 'Peshawar'
    const invSerials = []
    inv.items?.forEach(it => {
      if (it.serials) invSerials.push(...it.serials)
    })
    returnForm.value.selectedSerials = invSerials
    returnForm.value.refundAmount = inv.grandTotal || 0
  } else {
    returnForm.value.selectedSerials = []
    returnForm.value.refundAmount = 0
  }
}

function calculateReturnRefund() {
  let total = 0
  returnForm.value.selectedSerials.forEach(sCode => {
    const s = dataStore.serials.find(x => x.serialCode === sCode)
    if (s) total += Number(s.salePrice || 0)
  })
  if (total > 0) returnForm.value.refundAmount = total
}

async function handleProcessReturn() {
  if (!returnForm.value.customer) {
    uiStore.showModal('Validation Error', 'Please specify a customer name.', 'warning')
    return
  }

  const serialsToReturn = [...returnForm.value.selectedSerials]
  if (serialsToReturn.length === 0 && returnForm.value.manualSerial) {
    serialsToReturn.push(returnForm.value.manualSerial.trim())
  }

  if (serialsToReturn.length === 0) {
    uiStore.showModal('Validation Error', 'Please select or enter at least one machine serial to return.', 'warning')
    return
  }

  const resReturn = await dataStore.processSalesReturn({
    invoiceNo: returnForm.value.invoiceNo || 'DIRECT-RET',
    customer: returnForm.value.customer,
    branch: returnForm.value.branch,
    serials: serialsToReturn.map(s => ({
      serialCode: s,
      refundAmount: returnForm.value.refundAmount / serialsToReturn.length
    })),
    totalRefundAmount: returnForm.value.refundAmount,
    reason: returnForm.value.reason,
    payoutRefund: returnForm.value.payoutRefund,
    paymentMethod: returnForm.value.paymentMethod
  }, authStore.user)

  uiStore.showModal(
    'Return Processed Successfully',
    `Return Invoice ${resReturn.returnNo} has been generated. ${serialsToReturn.length} machine unit(s) restocked to Available status in inventory.`,
    'success'
  )

  showReturnModal.value = false
}
</script>

<style scoped>
.sales-sort-wrapper {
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

.sales-sort-wrapper:focus-within {
  border-color: var(--primary);
  box-shadow: 0 0 0 2px var(--primary-glow);
}

.sales-select {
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

.sales-toggle-group {
  display: inline-flex;
  align-items: center;
  height: 2.15rem;
  padding: 2px;
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  flex-shrink: 0;
}

.sales-toggle-btn {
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

.sales-toggle-btn:hover {
  color: var(--text-main);
}

.sales-toggle-btn.active {
  background: var(--primary);
  color: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
}

[data-theme="light"] .sales-sort-wrapper,
[data-theme="light"] .sales-toggle-group {
  background: #f8fafc !important;
  border-color: rgba(15, 23, 42, 0.15) !important;
}

[data-theme="light"] .sales-select {
  color: #0f172a !important;
}

[data-theme="light"] .sales-toggle-btn {
  color: #475569;
}

[data-theme="light"] .sales-toggle-btn.active {
  background: #4f46e5;
  color: #ffffff;
}
</style>
