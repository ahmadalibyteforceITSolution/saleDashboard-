<template>
  <div class="page-wrapper">
    <!-- Header Banner -->
    <div class="dashboard-header flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
      <div>
        <div class="flex-align gap-2">
          <Crown :size="26" class="text-purple-400" />
          <h1 class="page-title text-xl sm:text-2xl font-black">Peshawar Head Office — SuperAdmin Master Command Center</h1>
        </div>
        <p class="page-subtitle text-xs sm:text-sm text-slate-400 mt-1">
          Central financial governance, check & balance, and multi-city sales supervision across Lahore, Multan, Karachi & Islamabad branch depots
        </p>
      </div>

      <div class="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto">
        <!-- View / Hide Balance Security Toggle -->
        <button
          v-if="authStore.isSuperAdmin"
          @click="authStore.toggleBalance()"
          :class="[
            'btn font-bold flex items-center justify-center gap-1.5 shadow-md transition-all h-10 px-3 text-xs col-span-2 sm:col-auto whitespace-nowrap',
            authStore.isBalanceVisible ? 'btn-secondary text-slate-300 hover:text-white' : 'btn-warning text-white'
          ]"
          :style="authStore.isBalanceVisible ? '' : 'background: linear-gradient(135deg, #f59e0b 0%, #d97706 50%, #b45309 100%) !important; color: #ffffff !important; border: 1px solid rgba(255, 255, 255, 0.25) !important;'"
          :title="authStore.isBalanceVisible ? 'Hide and mask financial balances' : 'Dashboard login verification required to reveal balances'"
        >
          <EyeOff v-if="authStore.isBalanceVisible" :size="15" class="shrink-0" />
          <Eye v-else :size="15" class="shrink-0" />
          <span>{{ authStore.isBalanceVisible ? 'Hide Balance' : 'View Balance' }}</span>
        </button>

        <button @click="showTransferModal = true" class="btn btn-primary h-10 px-3 text-xs font-bold flex items-center justify-center gap-1.5 shadow-md col-span-1 sm:col-auto whitespace-nowrap">
          <ArrowRightLeft :size="15" class="shrink-0" />
          <span>Inter-Depot Transfer</span>
        </button>

        <button @click="showAddModal = true" class="btn btn-success h-10 px-3 text-xs font-bold flex items-center justify-center gap-1.5 shadow-md col-span-1 sm:col-auto whitespace-nowrap">
          <PackagePlus :size="15" class="shrink-0" />
          <span>Add SKU</span>
        </button>
      </div>
    </div>

    <!-- Financial Reconciliation KPI Cards -->
    <div class="kpi-grid mb-4">
      <div class="glass-card kpi-card kpi-purple">
        <div class="flex-between">
          <span class="kpi-title">Reconciliation Health</span>
          <span class="badge badge-success font-mono">{{ dataStore.checkAndBalance.healthScore }}% SCORE</span>
        </div>
        <div class="kpi-value font-mono flex-align gap-2">
          <ShieldCheck :size="28" class="text-success" />
          <span>{{ dataStore.checkAndBalance.balancedStatus }}</span>
        </div>
        <div class="kpi-subtitle">
          <span>Zero unauthorized bank/cash variance detected</span>
        </div>
      </div>

      <div class="glass-card kpi-card">
        <div class="flex-between">
          <span class="kpi-title">Recorded System Inflows</span>
          <span class="badge badge-info">PAYMENT BREAKDOWN</span>
        </div>
        <div class="kpi-value font-mono">{{ formatBalance(dataStore.checkAndBalance.totalInflows) }}</div>
        <div class="kpi-subtitle">
          <span>Cash: {{ formatBalance(dataStore.checkAndBalance.cashInflows) }} • Card/Bank: {{ formatBalance(dataStore.checkAndBalance.cardBankInflows) }}</span>
        </div>
      </div>

      <div class="glass-card kpi-card kpi-warning">
        <div class="flex-between">
          <span class="kpi-title">Manual Discounts Approved</span>
          <span class="badge badge-warning font-mono">{{ formatBalance(dataStore.checkAndBalance.manualDiscountsTotal) }}</span>
        </div>
        <div class="kpi-value font-mono">{{ formatBalance(dataStore.checkAndBalance.manualDiscountsTotal) }}</div>
        <div class="kpi-subtitle">
          <AlertTriangle :size="14" class="text-warning" />
          <span>Manager POS discount overrides subject to review</span>
        </div>
      </div>

      <div class="glass-card kpi-card kpi-danger">
        <div class="flex-between">
          <span class="kpi-title">Defective Stock Write-off</span>
          <span class="badge badge-danger">RMA UNITS</span>
        </div>
        <div class="kpi-value font-mono">{{ formatBalance(dataStore.checkAndBalance.defectiveLossValuation) }}</div>
        <div class="kpi-subtitle">
          <AlertCircle :size="14" class="text-danger" />
          <span>Potential inventory loss from defective serial items</span>
        </div>
      </div>
    </div>

    <!-- ════════════════════════════════════════════
      SUPER 35M+ MULTI-MILLION SALES CROSS-CHECK & ACCOUNTANT SUPERVISION
    ════════════════════════════════════════════ -->
    <div class="glass-panel p-5 mb-4 border border-purple-500/40 space-y-4">
      <div class="panel-header flex-between flex-wrap gap-3">
        <div>
          <div class="flex-align gap-2">
            <div class="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold">
              <CheckCheck :size="20" />
            </div>
            <h3 class="panel-title text-base font-bold text-white flex-align gap-2">
              <span>Super 35M+ Multi-Million Sales Cross-Check & Accountant Supervision</span>
              <span class="badge badge-purple font-mono font-bold">GOVERNANCE & AUDIT</span>
            </h3>
          </div>
          <p class="text-xs text-subtle mt-1">
            SuperAdmin supervision of all records submitted by accountants. Cross-checks form amounts against product outflows and bank receipts. Sole deletion & override authorization.
          </p>
        </div>

        <div class="flex items-center gap-2">
          <span class="badge badge-success font-mono">
            {{ dataStore.super35mMetrics.verifiedCount }} ENTRIES VERIFIED
          </span>
          <span v-if="dataStore.super35mMetrics.pendingCount > 0" class="badge badge-warning font-mono animate-pulse">
            {{ dataStore.super35mMetrics.pendingCount }} PENDING AUDIT
          </span>
        </div>
      </div>

      <!-- 35M Target Progress Bar & Variance Gauge -->
      <div class="glass-card p-4 border border-slate-700/60">
        <div class="flex-between flex-wrap gap-2 mb-2">
          <div>
            <div class="text-[11px] font-bold text-purple-300 uppercase tracking-wider">
              35 Million Milestone Target Progress:
            </div>
            <div class="text-xl font-mono font-black text-white flex items-center gap-2">
              <span>{{ formatBalance(dataStore.super35mMetrics.totalFormAmount) }}</span>
              <span class="text-xs text-slate-400 font-normal">/ {{ formatBalance(dataStore.super35mMetrics.targetGoal) }}</span>
            </div>
          </div>

          <div class="text-right">
            <span :class="['badge font-mono font-bold', dataStore.super35mMetrics.netVariance === 0 ? 'badge-success' : 'badge-danger']">
              {{ dataStore.super35mMetrics.netVariance === 0 ? 'ZERO VARIANCE (BALANCED)' : `VARIANCE: ${formatBalance(dataStore.super35mMetrics.netVariance)}` }}
            </span>
            <div class="text-[11px] text-slate-400 font-mono mt-0.5">
              Achieved: {{ dataStore.super35mMetrics.progressPercent }}% of 35M Target
            </div>
          </div>
        </div>

        <div class="w-full bg-slate-900 rounded-full h-3 overflow-hidden border border-slate-700">
          <div
            class="bg-gradient-to-r from-emerald-500 via-purple-500 to-indigo-500 h-full rounded-full transition-all duration-500"
            :style="{ width: `${dataStore.super35mMetrics.progressPercent}%` }"
          ></div>
        </div>
      </div>

      <!-- Cross-Check Ledger Table -->
      <div class="table-container">
        <table class="table-lined">
          <thead>
            <tr>
              <th>Entry Ref</th>
              <th>Date</th>
              <th>Accountant Name</th>
              <th>Container & Company</th>
              <th>Form Amount</th>
              <th>Product Outflow Value</th>
              <th>Variance</th>
              <th>Destination Hub</th>
              <th>SuperAdmin Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="rec in paginatedReconciliations" :key="rec.id">
              <td class="font-mono font-bold text-xs text-primary">{{ rec.entryNo }}</td>
              <td class="font-mono text-xs text-slate-300">{{ rec.date }}</td>
              <td>
                <div class="font-bold text-white text-xs">{{ rec.accountantName }}</div>
                <div class="text-[10px] text-slate-400">{{ rec.description }}</div>
              </td>
              <td>
                <span class="badge badge-purple font-mono font-bold text-[10px]">{{ rec.containerNo }}</span>
                <div class="text-[10px] text-slate-300 mt-0.5">{{ rec.companyName }}</div>
              </td>
              <td class="font-mono font-bold text-xs text-emerald-400">
                {{ formatBalance(rec.formAmount) }}
              </td>
              <td class="font-mono font-bold text-xs text-slate-200">
                {{ formatBalance(rec.productSoldValue) }}
              </td>
              <td>
                <span :class="['badge font-mono text-[10px] font-bold', rec.variance === 0 ? 'badge-success' : 'badge-danger']">
                  {{ rec.variance === 0 ? '✓ MATCH' : formatBalance(rec.variance) }}
                </span>
              </td>
              <td class="text-xs font-semibold text-slate-300">{{ rec.destinationCity }}</td>
              <td>
                <div class="flex items-center gap-1.5">
                  <button
                    v-if="rec.status === 'Pending Audit'"
                    @click="verifyReconciliation(rec)"
                    class="btn btn-sm btn-success text-xs py-1 px-2 font-bold"
                  >
                    ✓ Approve
                  </button>
                  <span v-else-if="rec.status === 'Verified'" class="badge badge-success font-mono text-[10px]">
                    VERIFIED
                  </span>
                  <span v-else class="badge badge-danger font-mono text-[10px]">
                    VOIDED
                  </span>

                  <button
                    v-if="rec.status !== 'Voided'"
                    @click="voidReconciliation(rec)"
                    class="btn btn-sm btn-ghost text-danger hover:bg-red-950/40 p-1"
                    title="SuperAdmin Void Record"
                  >
                    <Trash2 :size="13" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Reconciliations Pagination Bar -->
      <PaginationBar
        v-model="reconcilePage"
        v-model:pageSize="reconcilePageSize"
        :total-items="(dataStore.reconciliationRecords || []).length"
      />

      <!-- Flagged Products by Accountant Awaiting SuperAdmin Deletion -->
      <div v-if="flaggedProducts.length > 0" class="p-3 bg-amber-950/30 border border-amber-500/40 rounded-lg space-y-2">
        <div class="flex justify-between items-center text-xs">
          <span class="font-bold text-amber-300 flex items-center gap-1.5">
            <AlertTriangle :size="14" />
            <span>Products Flagged by Accountants for SuperAdmin Deletion:</span>
          </span>
          <span class="badge badge-warning font-mono">{{ flaggedProducts.length }} ITEM(S)</span>
        </div>

        <div class="space-y-2">
          <div
            v-for="p in flaggedProducts"
            :key="p.id"
            class="flex items-center justify-between p-2.5 rounded bg-slate-900 border border-amber-500/30 text-xs"
          >
            <div>
              <div class="font-bold text-white">{{ p.name }}<template v-if="getCustomItemCode(p)"> (<span class="font-mono text-purple-300">{{ getCustomItemCode(p) }}</span>)</template></div>
              <div class="text-[11px] text-amber-300 mt-0.5">
                Reason: {{ p.errorReason }} (Reported by: {{ p.flaggedBy || 'Accountant' }})
              </div>
            </div>
            <button
              @click="confirmSuperAdminDeleteProduct(p)"
              class="btn btn-sm btn-danger text-xs font-bold"
            >
              <Trash2 :size="12" class="mr-1" />
              <span>SuperAdmin Delete Wrong Product</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- SuperAdmin Financial Governance & System Audit Trend Graph -->
    <GlassPanel extra-class="p-6 mb-4 space-y-4">
      <!-- Section heading with preset toggle -->
      <SectionTitle
        title="SuperAdmin Audit Governance & Inflow Curve"
        subtitle="Real-time audit curve comparing monthly system inflows against approved discounts."
        :badges="[
          { label: 'FINANCIAL AUDIT', color: 'purple' },
          { label: 'GOVERNANCE GRAPH', color: 'success' }
        ]"
      >
        <template #icon><TrendingUp :size="22" class="text-purple-400" /></template>
        <template #toolbar>
          <ChartPresetToolbar
            v-model="superAdminChartMode"
            :options="['Monthly Audit', 'Quarterly', 'YTD']"
          />
        </template>
      </SectionTitle>

      <!-- Reusable area curve chart — receives computed data points -->
      <AreaCurveChart
        :data-points="saChartDataPoints"
        line-color="#8b5cf6"
        :extra-label="() => 'Status: Reconciled & Verified'"
      />
    </GlassPanel>

    <!-- SuperAdmin City Allocation Overview Grid (CLICKABLE CARDS) -->
    <div class="glass-panel p-4 mb-4">
      <div class="panel-header flex-between flex-wrap gap-3 mb-3">
        <h3 class="panel-title flex-align gap-2">
          <Building2 :size="18" class="text-primary" />
          <span>SuperAdmin City Product Allocation Metrics (Click to view stock breakdown)</span>
        </h3>
        <span class="badge badge-purple font-mono">3 ALLOCATION PLACES</span>
      </div>

      <div class="city-metrics-grid">
        <div
          v-for="city in cityAllocations"
          :key="city.name"
          class="glass-card city-card clickable-card"
          @click="openCityStockModal(city.name)"
        >
          <div class="flex-between mb-2">
            <span class="city-name flex-align gap-2 font-bold text-main">
              <MapPin :size="16" class="text-primary" />
              {{ city.name }} Depot
            </span>
            <span :class="['badge', city.name === 'Lahore' ? 'badge-info' : city.name === 'Multan' ? 'badge-success' : 'badge-purple']">
              {{ city.skus }} SKUs
            </span>
          </div>

          <div class="city-stat-row flex-between text-xs text-muted mb-1">
            <span>Total Stock Quantity:</span>
            <span class="font-mono text-main font-bold">{{ city.stockQty }} units</span>
          </div>
          <div class="city-stat-row flex-between text-xs text-muted mb-1">
            <span>Cost Valuation:</span>
            <span class="font-mono text-main">PKR {{ (city.costValuation || 0).toLocaleString() }}</span>
          </div>
          <div class="city-stat-row flex-between text-xs text-muted mb-2">
            <span>Retail Valuation:</span>
            <span class="font-mono text-success font-bold">PKR {{ (city.retailValuation || 0).toLocaleString() }}</span>
          </div>

          <div class="flex-between text-xs text-primary font-semibold mt-2 border-top-line pt-2">
            <span>View Available Stock Types</span>
            <ChevronRight :size="14" />
          </div>
        </div>
      </div>
    </div>

    <!-- SuperAdmin Allocated Products Master Table -->
    <div class="glass-panel p-4 mb-4">
      <div class="panel-header flex-between flex-wrap gap-3 mb-3">
        <h3 class="panel-title flex-align gap-2">
          <Package :size="18" class="text-primary" />
          <span>Allocated Products Master Inventory (SuperAdmin Control)</span>
        </h3>

        <!-- Filter by City -->
        <select v-model="selectedCityFilter" class="form-select city-filter-select">
          <option value="ALL">🌐 All Branches (Consolidated)</option>
          <option value="Peshawar">🏢 Peshawar Head Office</option>
          <option value="Peshawar Workshop">🔧 Peshawar Workshop</option>
          <option value="Lahore">💼 Lahore Branch</option>
          <option value="Multan">💼 Multan Branch</option>
          <option value="Islamabad">🏛️ Islamabad Branch</option>
          <option value="Karachi">🌊 Karachi Branch</option>
        </select>
      </div>

      <div class="table-container">
        <table class="table-lined">
          <thead>
            <tr>
              <th>SKU / Product</th>
              <th>Category</th>
              <th>Allocated City</th>
              <th>Storage Bin</th>
              <th>Cost / Retail</th>
              <th>Stock Qty</th>
              <th>Serials Registered</th>
              <th>SuperAdmin Re-allocate</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="product in paginatedAllocatedProducts" :key="product.id">
              <td>
                <div class="flex-align gap-2">
                  <img :src="product.image" alt="Thumbnail" class="product-table-thumb" />
                  <div>
                    <div class="font-bold text-main">{{ product.name }}</div>
                    <div v-if="getCustomItemCode(product)" class="font-mono text-primary text-xs">{{ getCustomItemCode(product) }}</div>
                  </div>
                </div>
              </td>
              <td>
                <span class="badge badge-neutral">{{ product.category }}</span>
              </td>
              <td>
                <span :class="['badge', product.allocationCity === 'Lahore' ? 'badge-info' : product.allocationCity === 'Multan' ? 'badge-success' : 'badge-purple']">
                  <Building2 :size="10" />
                  {{ product.allocationCity || 'Lahore' }}
                </span>
              </td>
              <td class="font-mono text-xs">{{ product.storageBin }}</td>
              <td class="font-mono text-xs">
                <div>Cost: PKR {{ (product.costPrice || 0).toLocaleString() }}</div>
                <div class="text-success font-bold">Ret: PKR {{ (product.sellingPrice || product.salePrice || 0).toLocaleString() }}</div>
              </td>
              <td class="font-mono font-bold">{{ product.stockQty }} units</td>
              <td class="font-mono text-xs text-secondary">
                {{ getProductSerialCount(product.id) }} Units
              </td>
              <td>
                <select
                  :value="product.allocationCity || 'Lahore'"
                  class="form-select text-xs py-1"
                  @change="reallocateProductCity(product, $event.target.value)"
                >
                  <option value="Peshawar">Peshawar HO</option>
                  <option value="Peshawar Workshop">Peshawar Workshop</option>
                  <option value="Lahore">Lahore</option>
                  <option value="Multan">Multan</option>
                  <option value="Islamabad">Islamabad</option>
                  <option value="Karachi">Karachi</option>
                </select>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Allocated Products Pagination Bar -->
      <PaginationBar
        v-model="allocatedProductsPage"
        v-model:pageSize="allocatedProductsPageSize"
        :total-items="filteredAllocatedProducts.length"
      />
    </div>

    <!-- Audit Logs & Governance Section -->
    <div class="glass-panel p-4 mb-4">
      <div class="panel-header flex-between flex-wrap gap-3 mb-3">
        <h3 class="panel-title flex-align gap-2">
          <FileText :size="18" class="text-purple" />
          <span>System Audit Trail & Event Ledger</span>
        </h3>

        <!-- Category Filters -->
        <div class="filter-group">
          <button
            v-for="cat in ['ALL', 'INVENTORY', 'FINANCIAL', 'PURCHASING', 'SALES', 'SECURITY']"
            :key="cat"
            :class="['btn', 'btn-sm', selectedCategory === cat ? 'btn-primary' : 'btn-ghost']"
            @click="selectedCategory = cat"
          >
            {{ cat }}
          </button>
        </div>
      </div>

      <!-- Audit Logs Table -->
      <div class="table-container">
        <table class="table-lined">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>User & Role</th>
              <th>Category</th>
              <th>Action Summary</th>
              <th>Audit Log Details</th>
              <th>Severity</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="log in paginatedLogs" :key="log.id">
              <td class="font-mono text-xs text-subtle">{{ log.timestamp }}</td>
              <td>
                <div class="flex-align gap-2">
                  <span class="font-bold text-main">{{ log.user }}</span>
                  <span :class="['badge', log.role === 'superadmin' ? 'badge-purple' : log.role === 'admin' ? 'badge-info' : 'badge-neutral']">
                    {{ (log.role || 'user').toUpperCase() }}
                  </span>
                </div>
              </td>
              <td>
                <span class="badge badge-neutral font-mono">{{ log.category }}</span>
              </td>
              <td class="font-bold text-main">{{ log.action }}</td>
              <td class="text-muted text-xs">{{ log.details }}</td>
              <td>
                <span :class="['badge', log.severity === 'warning' ? 'badge-warning' : log.severity === 'critical' ? 'badge-danger' : 'badge-success']">
                  {{ (log.severity || 'normal').toUpperCase() }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Audit Logs Pagination Bar -->
      <PaginationBar
        v-model="logsPage"
        v-model:pageSize="logsPageSize"
        :total-items="filteredLogs.length"
      />
    </div>

    <!-- ════════════════════════════════════════════
      ORGANIZATIONAL HIERARCHY & MULTI-CITY SALES FORCE
    ════════════════════════════════════════════ -->
    <div class="glass-panel p-5 mb-4 border border-indigo-500/40 space-y-4">
      <div class="panel-header flex-between flex-wrap gap-3">
        <div>
          <div class="flex-align gap-2">
            <div class="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold">
              <Layers :size="20" />
            </div>
            <h3 class="panel-title text-base font-bold text-white flex-align gap-2">
              <span>Medimage Enterprise Hierarchy: Single SuperAdmin (Peshawar) & Multi-City Sales Force</span>
              <span class="badge badge-indigo font-mono font-bold text-[10px]">ORGANIZATIONAL STRUCTURE</span>
            </h3>
          </div>
          <p class="text-xs text-subtle mt-1">
            Single SuperAdmin command center located at Peshawar Head Office with complete global audit oversight. Multiple specialized sales executives stationed across Lahore, Multan, Karachi, and Islamabad branch depots.
          </p>
        </div>

        <div class="flex items-center gap-2">
          <span class="badge badge-purple font-mono">👑 1 PESHAWAR SUPERADMIN</span>
          <span class="badge badge-success font-mono">💼 {{ salesPersonsList.length }} SALES PERSONS DEPLOYED</span>
        </div>
      </div>

      <!-- Hierarchy Visual Grid -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
        <!-- 1. Peshawar Command Center -->
        <div class="glass-card p-3 border-2 border-purple-500/60 bg-purple-950/20 rounded-xl space-y-2">
          <div class="flex justify-between items-center">
            <span class="font-bold text-purple-300 flex items-center gap-1.5">
              <Crown :size="14" class="text-purple-400" />
              <span>Peshawar Head Office</span>
            </span>
            <span class="badge badge-purple font-mono text-[9px]">L4 APEX</span>
          </div>
          <div class="p-2 rounded bg-slate-900/80 border border-purple-500/30">
            <div class="font-bold text-white flex items-center gap-1.5">
              <span>Alexander Sterling</span>
              <span class="badge badge-purple text-[9px] py-0 px-1">SuperAdmin</span>
            </div>
            <div class="text-[10px] text-purple-300 mt-0.5">Sole deletion authorization, global P&L audit & multi-city governance</div>
          </div>
        </div>

        <!-- 2. Lahore Sales Force -->
        <div class="glass-card p-3 border border-slate-700 bg-slate-900/40 rounded-xl space-y-2">
          <div class="flex justify-between items-center">
            <span class="font-bold text-blue-300 flex items-center gap-1.5">
              <Building2 :size="14" class="text-blue-400" />
              <span>Lahore Sales Team</span>
            </span>
            <span class="badge badge-info font-mono text-[9px]">{{ getBranchSalesStaff('Lahore').length }} Reps</span>
          </div>
          <div class="space-y-1.5">
            <div v-for="rep in getBranchSalesStaff('Lahore')" :key="rep.email" class="p-1.5 rounded bg-slate-950/60 border border-slate-800 flex justify-between items-center">
              <div>
                <div class="font-semibold text-white text-[11px]">{{ rep.name }}</div>
                <div class="text-[9px] text-slate-400">{{ rep.title }}</div>
              </div>
              <span class="badge badge-success text-[8px] py-0">Sales</span>
            </div>
          </div>
        </div>

        <!-- 3. Multan Sales Force -->
        <div class="glass-card p-3 border border-slate-700 bg-slate-900/40 rounded-xl space-y-2">
          <div class="flex justify-between items-center">
            <span class="font-bold text-emerald-300 flex items-center gap-1.5">
              <Building2 :size="14" class="text-emerald-400" />
              <span>Multan Sales Team</span>
            </span>
            <span class="badge badge-success font-mono text-[9px]">{{ getBranchSalesStaff('Multan').length }} Reps</span>
          </div>
          <div class="space-y-1.5">
            <div v-for="rep in getBranchSalesStaff('Multan')" :key="rep.email" class="p-1.5 rounded bg-slate-950/60 border border-slate-800 flex justify-between items-center">
              <div>
                <div class="font-semibold text-white text-[11px]">{{ rep.name }}</div>
                <div class="text-[9px] text-slate-400">{{ rep.title }}</div>
              </div>
              <span class="badge badge-success text-[8px] py-0">Sales</span>
            </div>
          </div>
        </div>

        <!-- 4. Other Cities (Karachi, Islamabad) -->
        <div class="glass-card p-3 border border-slate-700 bg-slate-900/40 rounded-xl space-y-2">
          <div class="flex justify-between items-center">
            <span class="font-bold text-amber-300 flex items-center gap-1.5">
              <Building2 :size="14" class="text-amber-400" />
              <span>Coastal & Capital Depots</span>
            </span>
            <span class="badge badge-warning font-mono text-[9px]">Karachi • ISB</span>
          </div>
          <div class="space-y-1.5">
            <div v-for="rep in otherCitiesSalesStaff" :key="rep.email" class="p-1.5 rounded bg-slate-950/60 border border-slate-800 flex justify-between items-center">
              <div>
                <div class="font-semibold text-white text-[11px]">{{ rep.name }} ({{ rep.branch }})</div>
                <div class="text-[9px] text-slate-400">{{ rep.title }}</div>
              </div>
              <span class="badge badge-success text-[8px] py-0">Sales</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- User Management & Permission Control Grid -->
    <div class="glass-panel p-4">
      <div class="panel-header flex-between flex-wrap gap-3 mb-3">
        <h3 class="panel-title flex-align gap-2">
          <Users :size="18" class="text-primary" />
          <span>SuperAdmin User Access & Privilege Governance</span>
        </h3>
        <button class="btn btn-sm btn-primary" @click="showAddUserModal = true">
          <UserPlus :size="14" />
          <span>+ Provision Sales Representative</span>
        </button>
      </div>

      <div class="table-container">
        <table class="table-lined">
          <thead>
            <tr>
              <th>User Identity</th>
              <th>Assigned Territory / Depot</th>
              <th>Email</th>
              <th>Designation & Role</th>
              <th>Account Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="usr in paginatedUsers" :key="usr.id || usr._id">
              <td>
                <div class="flex-align gap-2">
                  <img :src="usr.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80'" alt="Avatar" class="user-table-avatar" />
                  <div>
                    <div class="font-bold text-main">{{ usr.name }}</div>
                    <div class="text-subtle text-xs">{{ usr.title || 'Sales Specialist' }}</div>
                  </div>
                </div>
              </td>
              <td>
                <span :class="['badge font-bold text-[11px]', usr.branch === 'Peshawar' || usr.role === 'superadmin' ? 'badge-purple' : usr.branch === 'Lahore' ? 'badge-info' : usr.branch === 'Multan' ? 'badge-success' : 'badge-neutral']">
                  <Crown v-if="usr.branch === 'Peshawar' || usr.role === 'superadmin'" :size="11" />
                  <Building2 v-else :size="11" />
                  {{ usr.branch || (usr.role === 'superadmin' ? 'Peshawar' : 'Lahore') }} {{ (usr.branch === 'Peshawar' || usr.role === 'superadmin') ? 'HQ' : 'Depot' }}
                </span>
              </td>
              <td class="font-mono text-muted text-xs">{{ usr.email }}</td>
              <td>
                <span v-if="usr.role === 'superadmin' || usr.branch === 'Peshawar'" class="badge badge-purple font-mono font-bold text-[10px]">
                  👑 1 SOLE SUPERADMIN (HQ)
                </span>
                <span v-else class="badge badge-success font-mono font-bold text-[10px]">
                  💼 SALES EXECUTIVE
                </span>
              </td>
              <td>
                <span :class="['badge', usr.status === 'Frozen' ? 'badge-danger' : 'badge-success']">
                  {{ usr.status || 'Active' }}
                </span>
              </td>
              <td>
                <div class="flex-align gap-2">
                  <button
                    v-if="usr.role !== 'superadmin'"
                    :class="['btn', 'btn-sm', usr.status === 'Frozen' ? 'btn-success' : 'btn-warning']"
                    @click="toggleUserFreeze(usr)"
                  >
                    <Lock v-if="usr.status !== 'Frozen'" :size="12" />
                    <Unlock v-else :size="12" />
                    <span>{{ usr.status === 'Frozen' ? 'Unfreeze' : 'Freeze' }}</span>
                  </button>
                  <button v-if="usr.role !== 'superadmin'" class="btn btn-sm btn-ghost text-danger" @click="deleteUserAccount(usr)" title="Delete sales rep account">
                    <Trash2 :size="12" />
                  </button>
                  <span v-else class="text-[10px] text-purple-400 font-bold italic">Primary SuperAdmin</span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- User Governance Pagination Bar -->
      <PaginationBar
        v-model="usersPage"
        v-model:pageSize="usersPageSize"
        :total-items="allUsersList.length"
      />
    </div>

    <!-- CITY STOCK BREAKDOWN MODAL (TRIGGERED ON CARD CLICK) -->
    <div v-if="selectedCityModal" class="modal-backdrop" @click.self="selectedCityModal = null">
      <div class="modal-content city-stock-modal">
        <div class="modal-header">
          <h3 class="flex-align gap-2 font-bold text-main">
            <Building2 :size="20" class="text-primary" />
            <span>Available Stock Types in {{ selectedCityModal.cityName }} Depot</span>
          </h3>
          <button class="btn btn-ghost btn-sm" @click="selectedCityModal = null">&times;</button>
        </div>

        <div class="modal-body">
          <div class="table-container">
            <table class="table-lined">
              <thead>
                <tr>
                  <th>Product / SKU</th>
                  <th>Category</th>
                  <th>Storage Bin</th>
                  <th>Unit Cost</th>
                  <th>Retail Price</th>
                  <th>Available Stock</th>
                  <th>Serial Units Breakdown</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="p in selectedCityModal.products" :key="p.id">
                  <td>
                    <div class="font-bold text-main">{{ p.name }}</div>
                    <div v-if="getCustomItemCode(p)" class="font-mono text-primary text-xs">{{ getCustomItemCode(p) }}</div>
                  </td>
                  <td>
                    <span class="badge badge-neutral">{{ p.category }}</span>
                  </td>
                  <td class="font-mono text-xs">{{ p.storageBin }}</td>
                  <td class="font-mono text-muted">{{ formatBalance(p.costPrice) }}</td>
                  <td class="font-mono text-success font-bold">{{ formatBalance(p.sellingPrice || p.salePrice) }}</td>
                  <td class="font-mono font-bold text-main">{{ p.stockQty }} units</td>
                  <td>
                    <div class="flex-align gap-1 text-xs">
                      <span class="badge badge-success">{{ getCitySerialBreakdown(p.id, selectedCityModal.cityName).avail }} Avail</span>
                      <span class="badge badge-neutral">{{ getCitySerialBreakdown(p.id, selectedCityModal.cityName).sold }} Sold</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Provision Sales Representative Modal -->
    <div v-if="showAddUserModal" class="modal-backdrop" @click.self="showAddUserModal = false">
      <div class="modal-content">
        <div class="modal-header">
          <h3 class="flex-align gap-2">
            <UserPlus :size="18" class="text-primary" />
            <span>Provision New Branch Sales Representative</span>
          </h3>
          <button class="btn btn-ghost btn-sm" @click="showAddUserModal = false">&times;</button>
        </div>

        <form @submit.prevent="handleProvisionUser">
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">Sales Representative Full Name</label>
              <input v-model="newUserForm.name" type="text" placeholder="e.g. Tariq Usman" class="form-input" required />
            </div>

            <div class="form-group">
              <label class="form-label">Work Email Address</label>
              <input v-model="newUserForm.email" type="email" placeholder="e.g. sales.lahore@nexis.com" class="form-input" required />
            </div>

            <div class="form-group">
              <label class="form-label">Login Password</label>
              <input v-model="newUserForm.password" type="password" placeholder="••••••••••••" class="form-input" required />
            </div>

            <div class="form-group">
              <label class="form-label">Assigned Branch Territory</label>
              <select v-model="newUserForm.branch" class="form-select" @change="onNewUserBranchChange">
                <option value="Peshawar">🏢 Peshawar Head Office (Master Hub)</option>
                <option value="Peshawar Workshop">🔧 Peshawar Workshop (Biomedical & Warranty)</option>
                <option value="Lahore">💼 Lahore Branch Depot (Punjab North)</option>
                <option value="Multan">💼 Multan Branch Depot (Punjab South)</option>
                <option value="Karachi">🌊 Karachi Coastal Branch</option>
                <option value="Islamabad">🏛️ Islamabad Capital Branch</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Sales Designation / Job Title</label>
              <input v-model="newUserForm.title" type="text" placeholder="e.g. Senior Medical Ultrasound Sales Officer" class="form-input" />
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="showAddUserModal = false">Cancel</button>
            <button type="submit" class="btn btn-primary">Deploy Sales Representative</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Extracted Modals -->
    <AddEquipmentModal :show="showAddModal" @close="showAddModal = false" />
    <StockTransferModal :show="showTransferModal" @close="showTransferModal = false" />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useDataStore } from '@/stores/dataStore'
import { getCustomItemCode } from '@/utils/itemDisplay'
import { useAuthStore } from '@/stores/authStore'
import { useUiStore } from '@/stores/uiStore'

// Reusable components
import GlassPanel          from '@/components/ui/GlassPanel.vue'
import SectionTitle        from '@/components/ui/SectionTitle.vue'
import AreaCurveChart      from '@/components/charts/AreaCurveChart.vue'
import ChartPresetToolbar  from '@/components/charts/ChartPresetToolbar.vue'
import AddEquipmentModal   from '@/components/AddEquipmentModal.vue'
import StockTransferModal  from '@/components/StockTransferModal.vue'
import PaginationBar       from '@/components/ui/PaginationBar.vue'

import {
  Crown,
  ShieldCheck,
  AlertTriangle,
  AlertCircle,
  TrendingUp,
  FileText,
  Users,
  UserPlus,
  Lock,
  Unlock,
  Trash2,
  Building2,
  MapPin,
  Package,
  ChevronRight,
  ArrowRightLeft,
  PackagePlus,
  Eye,
  EyeOff,
  CheckCheck
} from 'lucide-vue-next'

const authStore = useAuthStore()
const dataStore = useDataStore()
const uiStore = useUiStore()

function formatBalance(amount, prefix = 'PKR ') {
  if (authStore.isBalanceVisible) {
    return `${prefix}${(amount || 0).toLocaleString()}`
  }
  return `${prefix}••••••`
}

const showTransferModal = ref(false)
const showAddModal = ref(false)
const superAdminChartMode = ref('Monthly Audit')

const selectedCategory = ref('ALL')
const selectedCityFilter = ref('ALL')
const selectedCityModal = ref(null)
const showAddUserModal = ref(false)
const remoteUsers = ref([])

// 35M Cross-Check & Supervision Handlers
const flaggedProducts = computed(() => {
  return (dataStore.products || []).filter(p => p.errorFlagged)
})

async function verifyReconciliation(rec) {
  try {
    await dataStore.verifyReconciliationEntry(rec.id, authStore.user)
    uiStore.showModal('Entry Verified', `Reconciliation record ${rec.entryNo} has been verified and cross-checked by SuperAdmin.`, 'success')
  } catch (e) {
    uiStore.showModal('Error', e.message, 'danger')
  }
}

function voidReconciliation(rec) {
  uiStore.showPrompt({
    title: 'Void Reconciliation Record',
    message: `Enter reason for SuperAdmin voiding entry ${rec.entryNo}:`,
    placeholder: 'Enter reason (e.g. Audit variance, duplicate entry)...',
    type: 'warning',
    confirmText: 'Void Entry',
    onConfirm: async (reason) => {
      if (!reason || !reason.trim()) return
      try {
        await dataStore.voidReconciliationEntry(rec.id, authStore.user, reason.trim())
        uiStore.showModal('Entry Voided', `Record ${rec.entryNo} has been voided by SuperAdmin.`, 'warning')
      } catch (e) {
        uiStore.showModal('Error', e.message, 'danger')
      }
    }
  })
}

function confirmSuperAdminDeleteProduct(prod) {
  uiStore.showPrompt({
    title: 'Delete Incorrect Product',
    message: `SuperAdmin: Confirm reason to delete incorrect product ${prod.name} (${prod.sku}) added by accountant:`,
    placeholder: 'Enter reason for deletion...',
    defaultValue: 'SuperAdmin deleted wrong accountant entry',
    type: 'danger',
    confirmText: 'Delete Product',
    onConfirm: async (reason) => {
      try {
        await dataStore.superAdminDeleteWrongProduct(prod.id || prod._id, authStore.user, (reason && reason.trim()) || 'SuperAdmin deleted wrong accountant entry')
        uiStore.showModal('Product Deleted by SuperAdmin', `Successfully removed product SKU ${prod.sku} from database. Serials purged.`, 'success')
      } catch (e) {
        uiStore.showModal('Error', e.message, 'danger')
      }
    }
  })
}

const saChartDataPoints = computed(() => {
  const invoices = dataStore.salesInvoices || []

  if (superAdminChartMode.value === 'Quarterly') {
    const quarters = [
      { label: 'Q1 2026', start: '2026-01-01', end: '2026-03-31' },
      { label: 'Q2 2026', start: '2026-04-01', end: '2026-06-30' },
      { label: 'Q3 2026 (Live)', start: '2026-07-01', end: '2026-09-30' },
      { label: 'Q4 2026 (Est)', start: '2026-10-01', end: '2026-12-31' }
    ]
    return quarters.map(q => {
      const matched = invoices.filter(inv => {
        const d = (inv.saleDate || inv.createdAt || '').substring(0, 10)
        return d >= q.start && d <= q.end
      })
      const val = matched.reduce((acc, inv) => acc + Number(inv.grandTotal || inv.subtotal || 0), 0)
      return { label: q.label, val }
    })
  }

  if (superAdminChartMode.value === 'YTD') {
    const years = ['2023', '2024', '2025', '2026']
    return years.map(yr => {
      const matched = invoices.filter(inv => (inv.saleDate || inv.createdAt || '').startsWith(yr))
      const val = matched.reduce((acc, inv) => acc + Number(inv.grandTotal || inv.subtotal || 0), 0)
      return { label: `${yr} FY`, val }
    })
  }

  // Monthly Audit (default)
  const months = [
    { label: 'Jul 2026', key: '2026-07' },
    { label: 'Aug 2026', key: '2026-08' },
    { label: 'Sep 2026', key: '2026-09' },
    { label: 'Oct 2026', key: '2026-10' },
    { label: 'Nov 2026', key: '2026-11' },
    { label: 'Dec 2026', key: '2026-12' }
  ]
  return months.map(m => {
    const matched = invoices.filter(inv => (inv.saleDate || inv.createdAt || '').substring(0, 7) === m.key)
    const val = matched.reduce((acc, inv) => acc + Number(inv.grandTotal || inv.subtotal || 0), 0)
    return { label: m.label, val }
  })
})

const newUserForm = ref({
  name: '',
  email: '',
  password: '',
  branch: 'Lahore',
  role: 'manager',
  title: 'Lahore Branch Sales Executive'
})

function onNewUserBranchChange() {
  newUserForm.value.role = 'manager'
  newUserForm.value.title = `${newUserForm.value.branch} Branch Sales Executive`
}

const allUsersList = computed(() => {
  if (remoteUsers.value.length) return remoteUsers.value
  return authStore.demoUsers
})

// Multi-City Sales Force Helpers
const salesPersonsList = computed(() => {
  return allUsersList.value.filter(u => u.role === 'manager')
})

function getBranchSalesStaff(branchName) {
  return allUsersList.value.filter(u => u.role === 'manager' && (u.branch || '').toUpperCase() === branchName.toUpperCase())
}

const otherCitiesSalesStaff = computed(() => {
  return allUsersList.value.filter(u => u.role === 'manager' && !['Lahore', 'Multan', 'Peshawar'].includes(u.branch))
})

const filteredLogs = computed(() => {
  if (selectedCategory.value === 'ALL') return dataStore.auditLogs
  return dataStore.auditLogs.filter(l => l.category === selectedCategory.value)
})

const logsPage = ref(1)
const logsPageSize = ref(100)

const paginatedLogs = computed(() => {
  const start = (logsPage.value - 1) * logsPageSize.value
  return filteredLogs.value.slice(start, start + logsPageSize.value)
})

watch(selectedCategory, () => {
  logsPage.value = 1
})

// City Allocation Aggregations
const cityAllocations = computed(() => {
  const cities = ['Peshawar', 'Peshawar Workshop', 'Lahore', 'Multan', 'Islamabad', 'Karachi']
  return cities.map(cityName => {
    const citySerials = dataStore.serials.filter(s => (s.allocationCity || 'Peshawar') === cityName && s.status === 'Available')
    const cityProductIds = new Set(citySerials.map(s => s.productId))
    const cityProds = dataStore.products.filter(p => 
      cityProductIds.has(p.id) || 
      (Array.isArray(p.allocationCities) && p.allocationCities.includes(cityName)) ||
      (p.allocationCity && p.allocationCity.includes(cityName))
    )
    const skus = cityProds.length
    const stockQty = citySerials.length || (dataStore.serials.length === 0 ? cityProds.reduce((acc, p) => acc + (p.stockQty || 0), 0) : 0)
    const costValuation = citySerials.reduce((acc, s) => {
      const p = dataStore.products.find(x => x.id === s.productId || x.sku === s.sku)
      return acc + (p ? (p.costPrice || 0) : 0)
    }, 0)
    const retailValuation = citySerials.reduce((acc, s) => {
      const p = dataStore.products.find(x => x.id === s.productId || x.sku === s.sku)
      return acc + (p ? (p.sellingPrice || p.salePrice || 0) : 0)
    }, 0)
    return { name: cityName, skus, stockQty, costValuation, retailValuation }
  })
})

const filteredAllocatedProducts = computed(() => {
  if (selectedCityFilter.value === 'ALL') return dataStore.products
  const targetCity = selectedCityFilter.value
  return dataStore.products.filter(p => {
    const hasSerialsInCity = dataStore.serials.some(s => (s.productId === p.id || s.sku === p.sku) && s.allocationCity === targetCity && s.status === 'Available')
    const isAllocatedArr = Array.isArray(p.allocationCities) && p.allocationCities.includes(targetCity)
    const isAllocatedStr = p.allocationCity && p.allocationCity.includes(targetCity)
    return hasSerialsInCity || isAllocatedArr || isAllocatedStr
  })
})

const allocatedProductsPage = ref(1)
const allocatedProductsPageSize = ref(100)

const paginatedAllocatedProducts = computed(() => {
  const start = (allocatedProductsPage.value - 1) * allocatedProductsPageSize.value
  return filteredAllocatedProducts.value.slice(start, start + allocatedProductsPageSize.value)
})

watch(selectedCityFilter, () => {
  allocatedProductsPage.value = 1
})

const reconcilePage = ref(1)
const reconcilePageSize = ref(100)

const paginatedReconciliations = computed(() => {
  const list = dataStore.reconciliationRecords || []
  const start = (reconcilePage.value - 1) * reconcilePageSize.value
  return list.slice(start, start + reconcilePageSize.value)
})

const usersPage = ref(1)
const usersPageSize = ref(100)

const paginatedUsers = computed(() => {
  const list = allUsersList.value || []
  const start = (usersPage.value - 1) * usersPageSize.value
  return list.slice(start, start + usersPageSize.value)
})

function getProductSerialCount(productId) {
  return dataStore.serials.filter(s => s.productId === productId).length
}

function openCityStockModal(cityName) {
  selectedCityFilter.value = cityName
  const products = dataStore.products.filter(p => (p.allocationCity || 'Lahore') === cityName)
  selectedCityModal.value = { cityName, products }
}

function getCitySerialBreakdown(productId, cityName) {
  const prodSerials = dataStore.serials.filter(s => s.productId === productId && (s.allocationCity || 'Lahore') === cityName)
  const avail = prodSerials.filter(s => s.status === 'Available').length
  const sold = prodSerials.filter(s => s.status === 'Sold').length
  return { avail, sold }
}

function reallocateProductCity(product, newCity) {
  const oldCity = product.allocationCity || 'Lahore'
  product.allocationCity = newCity
  
  // Re-allocate associated serials
  dataStore.serials.forEach(s => {
    if (s.productId === product.id) {
      s.allocationCity = newCity
    }
  })

  dataStore.addAuditLog(authStore.user.name, authStore.user.role, 'INVENTORY', `Reallocated Product City`, `SuperAdmin moved ${product.name} from ${oldCity} to ${newCity}`)
  uiStore.showToast(`Product ${product.name} reallocated to ${newCity}!`, 'info')
}

async function fetchRemoteUsers() {
  try {
    const res = await fetch('/api/users')
    if (res.ok) {
      const data = await res.json()
      if (data.length) remoteUsers.value = data
    }
  } catch (e) {}
}

onMounted(() => {
  fetchRemoteUsers()
})

async function handleProvisionUser() {
  try {
    newUserForm.value.role = 'manager'
    await authStore.register(newUserForm.value)
    showAddUserModal.value = false
    uiStore.showToast(`Sales representative ${newUserForm.value.name} deployed in ${newUserForm.value.branch} depot!`, 'success')
    dataStore.addAuditLog(authStore.user?.name || 'SuperAdmin', 'superadmin', 'SECURITY', 'Provisioned Sales Representative', `SuperAdmin deployed sales rep ${newUserForm.value.email} in ${newUserForm.value.branch}`)
    newUserForm.value = { name: '', email: '', password: '', branch: 'Lahore', role: 'manager', title: 'Lahore Branch Sales Executive' }
    fetchRemoteUsers()
  } catch (err) {
    uiStore.showModal('Error Creating Account', err.message || 'Failed to create sales representative account', 'danger')
  }
}

async function updateUserRole(usr, newRole) {
  usr.role = newRole
  const userId = usr._id || usr.id
  dataStore.addAuditLog(authStore.user.name, authStore.user.role, 'SECURITY', `Updated User Role`, `Changed role of ${usr.name} (${usr.email}) to ${newRole.toUpperCase()}`)
  uiStore.showToast(`Role updated for ${usr.name} to ${newRole.toUpperCase()}`, 'info')

  try {
    await fetch(`/api/users/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: newRole })
    })
  } catch (e) {}
}

async function toggleUserFreeze(usr) {
  const newStatus = usr.status === 'Frozen' ? 'Active' : 'Frozen'
  usr.status = newStatus
  const userId = usr._id || usr.id
  dataStore.addAuditLog(authStore.user.name, authStore.user.role, 'SECURITY', `${newStatus === 'Frozen' ? 'Locked' : 'Unlocked'} User Account`, `Updated status of ${usr.name} to ${newStatus}`)
  uiStore.showToast(`User account ${usr.name} is now ${newStatus.toUpperCase()}`, newStatus === 'Frozen' ? 'warning' : 'success')

  try {
    await fetch(`/api/users/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    })
  } catch (e) {}
}

async function deleteUserAccount(usr) {
  const userId = usr._id || usr.id
  remoteUsers.value = remoteUsers.value.filter(u => (u._id || u.id) !== userId)
  dataStore.addAuditLog(authStore.user.name, authStore.user.role, 'SECURITY', 'Deleted User Account', `Removed user account ${usr.email}`)
  uiStore.showToast(`User ${usr.name} account deleted`, 'danger')

  try {
    await fetch(`/api/users/${userId}`, {
      method: 'DELETE'
    })
  } catch (e) {}
}
</script>

<style scoped>
.flex-between { display: flex; align-items: center; justify-content: space-between; }
.flex-align { display: flex; align-items: center; }
.gap-1 { gap: 0.25rem; }
.gap-2 { gap: 0.5rem; }
.mb-1 { margin-bottom: 0.25rem; }
.mb-2 { margin-bottom: 0.5rem; }
.mb-3 { margin-bottom: 0.75rem; }
.mb-4 { margin-bottom: 1.25rem; }
.mt-2 { margin-top: 0.5rem; }
.pt-2 { padding-top: 0.5rem; }
.p-4 { padding: 1.25rem; }
.py-1 { padding-top: 0.25rem; padding-bottom: 0.25rem; }

.page-title { font-size: 1.8rem; font-weight: 800; }
.page-subtitle { font-size: 0.85rem; color: var(--text-muted); }
.action-buttons { display: flex; gap: 0.75rem; }
.filter-group { display: flex; gap: 0.4rem; }
.user-table-avatar { width: 34px; height: 34px; border-radius: var(--radius-full); object-fit: cover; }
.product-table-thumb { width: 32px; height: 32px; border-radius: var(--radius-sm); object-fit: cover; }

.city-metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.25rem;
}

.city-card {
  position: relative;
  overflow: hidden;
  transition: var(--transition-fast);
}

.clickable-card {
  cursor: pointer;
}

.clickable-card:hover {
  transform: translateY(-3px);
  border-color: var(--primary);
  box-shadow: var(--shadow-lg);
}

.border-top-line {
  border-top: 1px solid var(--border-line);
}

.city-filter-select {
  width: 200px;
}

.city-stock-modal {
  max-width: 760px;
}

.text-xs { font-size: 0.75rem; }
.font-bold { font-weight: 700; }
.font-semibold { font-weight: 600; }

@media (max-width: 1024px) {
  .panel-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
  }
}

@media (max-width: 768px) {
  .dashboard-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.85rem;
  }

  .action-buttons {
    width: 100%;
    flex-wrap: wrap;
  }

  .action-buttons .btn {
    flex: 1;
    min-width: 140px;
  }

  .filter-group {
    flex-wrap: wrap;
    width: 100%;
    margin-top: 0.5rem;
  }

  .city-filter-select {
    width: 100%;
  }

  .flex-between {
    flex-wrap: wrap;
    gap: 0.5rem;
  }
}

@media (max-width: 480px) {
  .city-metrics-grid {
    grid-template-columns: 1fr;
  }
}
</style>
