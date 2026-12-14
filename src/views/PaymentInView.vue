<template>
  <div class="page-wrapper space-y-6">
    <!-- Header -->
    <div class="header-card flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
      <div>
        <div class="flex items-center gap-2">
          <span class="badge badge-success font-mono">CASH FLOW ENGINE</span>
          <span class="badge badge-info font-mono">MONEY IN & OUT</span>
        </div>
        <h1 class="text-2xl md:text-3xl font-extrabold text-white mt-1.5 tracking-tight">Payment & Cash Flow Management</h1>
        <p class="text-slate-300 text-xs md:text-sm mt-1 max-w-2xl">
          Monitor Money Coming In (Customer Collections & Receipts) versus Money Coming Out (Refunds, Vendor Disbursements & Expenses).
        </p>
      </div>
    </div>

    <!-- Financial Liquidity KPI Cards -->
    <div class="kpi-grid">
      <!-- Total Money In -->
      <div class="kpi-card kpi-success glass-panel p-5">
        <div class="flex items-center justify-between">
          <span class="kpi-title">Money Coming In</span>
          <ArrowDownLeft :size="22" class="text-emerald-400" />
        </div>
        <div class="kpi-value text-emerald-400 mt-1">{{ formatBalance(dataStore.totalMoneyIn) }}</div>
        <div class="kpi-subtitle text-emerald-400">
          <Receipt :size="12" />
          <span>{{ moneyInTransactionsCount }} Inflow Receipts</span>
        </div>
      </div>

      <!-- Total Money Out -->
      <div class="kpi-card kpi-danger glass-panel p-5">
        <div class="flex items-center justify-between">
          <span class="kpi-title">Money Coming Out</span>
          <ArrowUpRight :size="22" class="text-red-400" />
        </div>
        <div class="kpi-value text-red-400 mt-1">{{ formatBalance(dataStore.totalMoneyOut) }}</div>
        <div class="kpi-subtitle text-red-400">
          <DollarSign :size="12" />
          <span>{{ moneyOutTransactionsCount }} Outflow Vouchers & Payments</span>
        </div>
      </div>

      <!-- Net Cash Flow -->
      <div class="kpi-card kpi-purple glass-panel p-5">
        <div class="flex items-center justify-between">
          <span class="kpi-title">Net Cash Flow Liquidity</span>
          <TrendingUp :size="22" :class="dataStore.netCashFlow >= 0 ? 'text-purple-400' : 'text-red-400'" />
        </div>
        <div :class="['kpi-value mt-1', dataStore.netCashFlow >= 0 ? 'text-purple-400' : 'text-red-400']">
          {{ formatBalance(dataStore.netCashFlow) }}
        </div>
        <div class="kpi-subtitle">
          <span>{{ dataStore.netCashFlow >= 0 ? 'Positive Operating Surplus' : 'Net Liquidity Deficit' }}</span>
        </div>
      </div>
    </div>

    <!-- Filter Toolbar -->
    <div class="glass-panel p-4 flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4">
      <!-- Tabs for Direction / View Mode -->
      <div class="flex flex-wrap items-center gap-2">
        <button
          @click="activeView = 'all'"
          :class="['btn btn-sm', activeView === 'all' ? 'btn-primary' : 'btn-ghost']"
        >
          <span>All Cash Flow ({{ filteredCashFlowList.length }})</span>
        </button>

        <button
          @click="activeView = 'in'"
          :class="['btn btn-sm', activeView === 'in' ? 'btn-success text-white' : 'btn-ghost']"
        >
          <ArrowDownLeft :size="14" />
          <span>Money In ({{ moneyInTransactionsCount }})</span>
        </button>

        <button
          @click="activeView = 'out'"
          :class="['btn btn-sm', activeView === 'out' ? 'btn-danger text-white' : 'btn-ghost']"
        >
          <ArrowUpRight :size="14" />
          <span>Money Out ({{ moneyOutTransactionsCount }})</span>
        </button>
      </div>

      <!-- Filter Controls: Branch, Method, Search -->
      <div class="flex flex-wrap items-center gap-2.5">
        <!-- Branch filter -->
        <select v-model="filterBranch" class="form-select filter-select font-bold" :disabled="!authStore.isSuperAdmin">
          <option v-if="authStore.isSuperAdmin" value="ALL">🏢 All Branches</option>
          <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase().includes('peshawar')" value="Peshawar">🏢 Peshawar HO</option>
          <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase().includes('peshawar')" value="Peshawar Workshop">Peshawar Workshop</option>
          <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'lahore'" value="Lahore">🏢 Lahore Office</option>
          <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'multan'" value="Multan">🏢 Multan Branch</option>
          <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'islamabad'" value="Islamabad">🏢 Islamabad Branch</option>
          <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'karachi'" value="Karachi">🏢 Karachi Branch</option>
        </select>

        <!-- Method filter -->
        <select v-model="filterMethod" class="form-select filter-select font-bold">
          <option value="ALL">💳 All Payment Types</option>
          <option value="Cash">💵 Cash Payments</option>
          <option value="Bank">🏦 Bank Payments</option>
        </select>

        <!-- Text search -->
        <div class="filter-search-box">
          <Search :size="14" class="search-icon" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search party, ref #..."
            class="form-input filter-search-input"
          />
        </div>
      </div>
    </div>

    <!-- Unified Cash Flow & Payment Table -->
    <div class="glass-panel p-6 shadow-xl space-y-4">
      <div class="flex justify-between items-center">
        <h3 class="text-lg font-bold text-white flex items-center gap-2">
          <Receipt :size="20" class="text-emerald-400" />
          <span v-if="activeView === 'all'">Combined Money Coming In & Coming Out Ledger</span>
          <span v-else-if="activeView === 'in'">Money Coming In Receipts (Customer Collections)</span>
          <span v-else>Money Coming Out Vouchers (Disbursements & Refunds)</span>
        </h3>
        <span class="badge badge-neutral font-mono">{{ displayedList.length }} Transactions Found</span>
      </div>

      <div class="table-container">
        <table class="table-lined">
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
            <tr v-for="tx in paginatedList" :key="tx.id" class="hover:bg-slate-800/40 transition-colors">
              <!-- Direction Badge -->
              <td>
                <span :class="['badge flex items-center gap-1 font-bold text-xs w-max', tx.direction === 'IN' ? 'badge-success' : 'badge-danger']">
                  <ArrowDownLeft v-if="tx.direction === 'IN'" :size="11" />
                  <ArrowUpRight v-else :size="11" />
                  {{ tx.direction === 'IN' ? 'MONEY IN' : 'MONEY OUT' }}
                </span>
              </td>

              <!-- Ref / Voucher No (Clickable for Preview) -->
              <td>
                <button
                  type="button"
                  @click="openPreview(tx)"
                  class="font-mono font-bold hover:underline flex items-center gap-1 text-left"
                  :class="tx.direction === 'IN' ? 'text-emerald-400 hover:text-emerald-300' : 'text-amber-400 hover:text-amber-300'"
                  title="Click to Preview Official Document"
                >
                  <Eye :size="12" class="opacity-70 shrink-0" />
                  <span>{{ tx.voucherOrReceiptNo }}</span>
                </button>
              </td>

              <!-- Date -->
              <td class="font-mono text-xs text-subtle">{{ tx.date }}</td>

              <!-- Party -->
              <td class="font-bold text-white">{{ tx.partyName }}</td>

              <!-- Category -->
              <td>
                <span class="badge badge-neutral text-xs">{{ tx.category }}</span>
              </td>

              <!-- Payment Method -->
              <td>
                <span :class="['badge text-xs', tx.paymentMethod?.toLowerCase().includes('cash') ? 'badge-warning' : 'badge-info']">
                  {{ tx.paymentMethod }}
                </span>
              </td>

              <!-- Branch -->
              <td>
                <span class="badge badge-purple text-xs">
                  <Building2 :size="10" />
                  {{ tx.branch }}
                </span>
              </td>

              <!-- Amount -->
              <td class="font-bold font-mono text-base" :class="tx.direction === 'IN' ? 'text-emerald-400' : 'text-red-400'">
                {{ tx.direction === 'IN' ? '+' : '-' }} {{ formatBalance(tx.amount) }}
              </td>

              <!-- Description -->
              <td class="text-xs text-slate-300 max-w-xs truncate" :title="tx.description">
                {{ tx.description }}
              </td>

              <!-- User -->
              <td class="text-xs text-subtle">{{ tx.user }}</td>

              <!-- Actions: Preview, Edit (SuperAdmin), Print -->
              <td class="text-right">
                <div class="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    @click="openPreview(tx)"
                    class="btn btn-ghost btn-xs text-emerald-400 hover:text-white hover:bg-emerald-600/30 flex items-center gap-1 font-bold"
                    title="Preview Document"
                  >
                    <Eye :size="13" />
                    <span>Preview</span>
                  </button>

                  <button
                    v-if="canEdit"
                    type="button"
                    @click="openEdit(tx)"
                    class="btn btn-ghost btn-xs text-amber-400 hover:text-white hover:bg-amber-600/30 flex items-center gap-1 font-bold"
                    title="Edit Record (SuperAdmin)"
                  >
                    <Edit3 :size="13" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    @click="quickPrint(tx)"
                    class="btn btn-ghost btn-xs text-blue-400 hover:text-white hover:bg-blue-600/30 p-1"
                    title="Quick Print"
                  >
                    <Printer :size="13" />
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="displayedList.length === 0">
              <td colspan="11" class="p-8 text-center text-subtle italic">
                No payment transactions matched your selected filter criteria.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Docked ERP Pagination Bar -->
      <div class="p-3.5 bg-slate-900/60 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 rounded-b-xl">
        <div class="flex items-center gap-3 flex-wrap">
          <span>
            Showing <strong class="text-white">{{ displayedList.length === 0 ? 0 : (currentPage - 1) * pageSize + 1 }}</strong> to
            <strong class="text-white">{{ Math.min(currentPage * pageSize, displayedList.length) }}</strong> of
            <strong class="text-white">{{ displayedList.length }}</strong> Transactions
          </span>
          <div class="flex items-center gap-1.5 ml-1">
            <span class="text-[11px] text-slate-400">Per page:</span>
            <select
              v-model.number="pageSize"
              @change="currentPage = 1"
              class="form-select text-xs py-1 px-2 h-8 bg-slate-950 border border-slate-700 rounded-lg text-white font-bold cursor-pointer focus:ring-1 focus:ring-emerald-500"
            >
              <option :value="100">100</option>
              <option :value="500">500</option>
              <option :value="1000">1000</option>
              <option :value="999999">All</option>
            </select>
          </div>
        </div>

        <div class="flex items-center gap-1.5 flex-wrap">
          <button
            :disabled="currentPage <= 1"
            @click="currentPage = 1"
            class="btn btn-secondary btn-sm h-8 w-8 p-0 flex items-center justify-center text-xs disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            title="First Page"
          >
            <ChevronsLeft :size="14" />
          </button>
          <button
            :disabled="currentPage <= 1"
            @click="currentPage--"
            class="btn btn-secondary btn-sm h-8 px-2.5 text-xs flex items-center gap-1 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            title="Previous Page"
          >
            <ChevronLeft :size="14" />
            <span>Prev</span>
          </button>
          <span class="font-mono text-white font-bold px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-xs">
            {{ currentPage }} / {{ totalPages }}
          </span>
          <button
            :disabled="currentPage >= totalPages"
            @click="currentPage++"
            class="btn btn-secondary btn-sm h-8 px-2.5 text-xs flex items-center gap-1 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            title="Next Page"
          >
            <span>Next</span>
            <ChevronRight :size="14" />
          </button>
          <button
            :disabled="currentPage >= totalPages"
            @click="currentPage = totalPages"
            class="btn btn-secondary btn-sm h-8 w-8 p-0 flex items-center justify-center text-xs disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            title="Last Page"
          >
            <ChevronsRight :size="14" />
          </button>
        </div>
      </div>
    </div>

    <!-- ════════════════════════════════════════════
      CREATE PAYMENT IN MODAL (Customer Receipt)
    ════════════════════════════════════════════ -->
    <div v-if="showCreateModal" class="modal-backdrop" @click.self="showCreateModal = false">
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
          <button @click="showCreateModal = false" class="btn btn-ghost text-slate-400">✕</button>
        </div>

        <form @submit.prevent="submitPayment" class="modal-body space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <!-- Customer -->
            <div class="form-group">
              <label class="form-label">Customer / Hospital Name *</label>
              <input
                v-model="form.customer"
                type="text"
                list="cust-suggestions"
                @change="handleCustomerChange"
                @blur="handleCustomerBlur"
                placeholder="Type or select customer name..."
                required
                autocomplete="off"
                class="form-input font-bold"
              />
              <datalist id="cust-suggestions">
                <option v-for="cust in customerList" :key="cust" :value="cust">{{ cust }}</option>
              </datalist>
            </div>

            <!-- Payment Type -->
            <div class="form-group">
              <div class="flex items-center justify-between mb-1">
                <label class="form-label mb-0">Payment Method *</label>
                <button
                  type="button"
                  @click="showAddBankModal = true"
                  class="text-[11px] text-sky-400 hover:text-sky-300 font-bold flex items-center gap-0.5"
                >
                  <Plus :size="11" />
                  <span>+ Add Payment Method</span>
                </button>
              </div>
              <select v-model="form.paymentType" required class="form-select font-bold">
                <option v-for="method in dataStore.allPaymentMethods" :key="method" :value="method">
                  {{ method }}
                </option>
              </select>
            </div>

            <!-- Amount -->
            <div class="form-group">
              <label class="form-label">Amount Received (PKR) *</label>
              <input v-model.number="form.amount" type="number" required min="1" class="form-input font-bold text-emerald-400" />
            </div>

            <!-- Branch -->
            <div class="form-group">
              <label class="form-label">Receiving Branch *</label>
              <select v-model="form.branch" :disabled="!authStore.isSuperAdmin" required class="form-select font-bold disabled:opacity-80">
                <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase().includes('peshawar')" value="Peshawar">Peshawar HO</option>
                <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase().includes('peshawar')" value="Peshawar Workshop">Peshawar Workshop</option>
                <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'lahore'" value="Lahore">Lahore Office</option>
                <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'multan'" value="Multan">Multan Branch</option>
                <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'islamabad'" value="Islamabad">Islamabad Branch</option>
                <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'karachi'" value="Karachi">Karachi Branch</option>
              </select>
            </div>
          </div>

          <!-- Unpaid Machine Allocation Selector -->
          <div v-if="form.customer" class="form-group pt-2 border-t border-slate-800">
            <label class="form-label">Select Machines Paid Against (Serial / Code)</label>
            <div v-if="pendingMachinesForCustomer.length > 0" class="space-y-2 max-h-48 overflow-y-auto glass-panel p-3">
              <div v-for="m in pendingMachinesForCustomer" :key="m.serialCode" class="flex items-center justify-between p-2 hover:bg-slate-800/60 rounded border border-slate-800">
                <label class="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" :value="m.serialCode" v-model="selectedSerialCodes" @change="autoFillAmount" class="rounded bg-slate-900 border-slate-700 text-emerald-600 focus:ring-emerald-500" />
                  <div>
                    <span class="font-mono text-sm font-bold text-white">{{ (m.serialCode || '').replace(/^SN-/i, '') }}</span>
                    <span class="ml-2 font-mono text-xs text-purple-400 font-bold">({{ m.machineCode }})</span>
                    <div class="text-xs text-slate-400">{{ m.productName || m.sku }} - Inv: {{ m.invoiceNo || 'N/A' }}</div>
                  </div>
                </label>
                <div class="text-xs font-bold text-amber-400">PKR {{ (m.salePrice || 0).toLocaleString() }}</div>
              </div>
            </div>
            <div v-else class="text-xs text-emerald-400 p-3 bg-emerald-950/40 rounded-lg border border-emerald-800">
              Note: No pending unpaid machines on record for this customer. Payment will be logged as general advance or settlement.
            </div>
          </div>

          <!-- Description -->
          <div class="form-group">
            <label class="form-label">Payment Description / Transaction Ref #</label>
            <textarea v-model="form.description" rows="2" placeholder="e.g. Received via Meezan Bank Online Transfer Ref # MB-9901..." class="form-textarea text-sm"></textarea>
          </div>

          <div class="modal-footer">
            <button type="button" @click="showCreateModal = false" class="btn btn-secondary">Cancel</button>
            <button type="submit" class="btn btn-success font-bold flex items-center gap-1.5">
              <Check :size="16" />
              <span>Save Payment In Receipt</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ════════════════════════════════════════════
      CREATE PAYMENT OUT MODAL (Voucher / Disbursement)
    ════════════════════════════════════════════ -->
    <div v-if="showPaymentOutModal" class="modal-backdrop" @click.self="showPaymentOutModal = false">
      <div class="modal-content max-w-2xl">
        <div class="modal-header">
          <div class="flex items-center gap-2">
            <div class="w-9 h-9 rounded-lg bg-red-500/20 text-red-400 flex items-center justify-center">
              <ArrowUpRight :size="20" />
            </div>
            <div>
              <h3 class="text-xl font-bold text-white">Record Money Coming Out</h3>
              <p class="text-xs text-slate-400">Issue outflow disbursement voucher (Customer Refund, Vendor, Expense)</p>
            </div>
          </div>
          <button @click="showPaymentOutModal = false" class="btn btn-ghost text-slate-400">✕</button>
        </div>

        <form @submit.prevent="submitPaymentOut" class="modal-body space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <!-- Payee -->
            <div class="form-group">
              <label class="form-label">Payee / Recipient Name *</label>
              <input
                v-model="outForm.payee"
                type="text"
                list="payee-suggestions"
                @change="handlePayeeChange"
                @blur="handlePayeeChange"
                placeholder="e.g. Hospital name, Vendor, or Utility..."
                required
                autocomplete="off"
                class="form-input font-bold"
              />
              <datalist id="payee-suggestions">
                <option v-for="cust in customerList" :key="cust" :value="cust">{{ cust }}</option>
              </datalist>
            </div>

            <!-- Outflow Category -->
            <div class="form-group">
              <label class="form-label">Outflow Category *</label>
              <select v-model="outForm.category" required class="form-select font-bold">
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
              <input v-model.number="outForm.amount" type="number" required min="1" class="form-input font-bold text-red-400" />
            </div>

            <!-- Payment Method -->
            <div class="form-group">
              <div class="flex items-center justify-between mb-1">
                <label class="form-label mb-0">Payment Method *</label>
                <button
                  type="button"
                  @click="showAddBankModal = true"
                  class="text-[11px] text-sky-400 hover:text-sky-300 font-bold flex items-center gap-0.5"
                >
                  <Plus :size="11" />
                  <span>+ Add Payment Method</span>
                </button>
              </div>
              <select v-model="outForm.paymentType" required class="form-select font-bold">
                <option v-for="method in dataStore.allPaymentMethods" :key="method" :value="method">
                  {{ method }}
                </option>
              </select>
            </div>

            <!-- Branch -->
            <div class="form-group">
              <label class="form-label">Disbursing Branch *</label>
              <select v-model="outForm.branch" :disabled="!authStore.isSuperAdmin" required class="form-select font-bold disabled:opacity-80">
                <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase().includes('peshawar')" value="Peshawar">Peshawar HO</option>
                <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase().includes('peshawar')" value="Peshawar Workshop">Peshawar Workshop</option>
                <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'lahore'" value="Lahore">Lahore Office</option>
                <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'multan'" value="Multan">Multan Branch</option>
                <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'islamabad'" value="Islamabad">Islamabad Branch</option>
                <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'karachi'" value="Karachi">Karachi Branch</option>
              </select>
            </div>

            <!-- Ref Invoice / Document # -->
            <div class="form-group">
              <label class="form-label">Ref Invoice / PO / Return #</label>
              <input v-model="outForm.refInvoiceNo" type="text" placeholder="e.g. RET-2026-001 or PO-2026-01" class="form-input font-mono" />
            </div>
          </div>

          <!-- Description -->
          <div class="form-group">
            <label class="form-label">Payment Out Reason / Remarks *</label>
            <textarea v-model="outForm.description" rows="2" placeholder="e.g. Full refund for returned ultrasound machine or freight clearance..." required class="form-textarea text-sm"></textarea>
          </div>

          <div class="modal-footer">
            <button type="button" @click="showPaymentOutModal = false" class="btn btn-secondary">Cancel</button>
            <button type="submit" class="btn btn-danger font-bold flex items-center gap-1.5">
              <Check :size="16" />
              <span>Issue Payment Out Voucher</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ════════════════════════════════════════════
      PAYMENT PREVIEW MODAL (OFFICIAL RECEIPT / VOUCHER)
    ════════════════════════════════════════════ -->
    <PaymentPreviewModal
      v-model="showPreviewModal"
      :payment="selectedPayment"
      @edit="openEdit"
    />

    <!-- ════════════════════════════════════════════
      PAYMENT EDIT MODAL (SUPERADMIN EDIT MODE)
    ════════════════════════════════════════════ -->
    <PaymentEditModal
      v-model="showEditModal"
      :payment="selectedPayment"
      @saved="onPaymentSaved"
    />

    <!-- ════════════════════════════════════════════
      ADD NEW BANK ACCOUNT MODAL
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
            <input v-model="newBankForm.bankName" type="text" placeholder="e.g. Bank Alfalah, Faysal Bank..." required class="form-input w-full p-2 bg-slate-950 border border-slate-700 rounded font-bold" />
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

    <!-- ══════════════════════════════════════════════════════════════
         ADD NEW ACCOUNT / PARTY MODAL (PAYMENTS)
    ══════════════════════════════════════════════════════════════ -->
    <div v-if="showAddAccountModal" class="modal-backdrop" style="z-index: 1000;" @click.self="showAddAccountModal = false">
      <div class="modal-content max-w-md bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-5 space-y-4 text-white">
        <div class="flex items-center justify-between pb-3 border-b border-slate-800">
          <div class="flex items-center gap-2">
            <Users :size="18" class="text-emerald-400" />
            <h3 class="font-bold text-sm text-white">Add New Account / Party</h3>
          </div>
          <button @click="showAddAccountModal = false" class="text-slate-400 hover:text-white font-bold">✕</button>
        </div>

        <form @submit.prevent="handleCreateAccount" class="space-y-3 text-xs">
          <div class="form-group">
            <label class="form-label block font-bold mb-1">Account / Hospital Name *</label>
            <input v-model="newAccountForm.name" type="text" placeholder="e.g. Shifa Hospital, Waheed Med..." required class="form-input w-full p-2 bg-slate-950 border border-slate-700 rounded font-bold" />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="form-group">
              <label class="form-label block font-bold mb-1">Branch *</label>
              <select v-model="newAccountForm.branch" :disabled="!authStore.isSuperAdmin" class="form-select w-full p-2 bg-slate-950 border border-slate-700 rounded font-bold disabled:opacity-75">
                <option value="Peshawar">Peshawar HO</option>
                <option value="Peshawar Workshop">Peshawar Workshop</option>
                <option value="Lahore">Lahore</option>
                <option value="Multan">Multan</option>
                <option value="Islamabad">Islamabad</option>
                <option value="Karachi">Karachi</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label block font-bold mb-1">Phone (Optional)</label>
              <input v-model="newAccountForm.phone" type="text" placeholder="e.g. 0300-1234567" class="form-input w-full p-2 bg-slate-950 border border-slate-700 rounded font-mono" />
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-800">
            <button type="button" @click="showAddAccountModal = false" class="btn btn-secondary text-xs px-3 py-1.5">Cancel</button>
            <button type="submit" class="btn btn-primary text-xs px-3 py-1.5 font-bold">Save & Select Account</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useDataStore } from '@/stores/dataStore'
import { useAuthStore } from '@/stores/authStore'
import { useUiStore } from '@/stores/uiStore'
import PaymentPreviewModal from '@/components/PaymentPreviewModal.vue'
import PaymentEditModal from '@/components/PaymentEditModal.vue'
import { printPaymentReceipt, printPaymentOutVoucher } from '@/utils/reportExporter'
import { getItemCodeOrName } from '@/utils/itemDisplay'
import {
  DollarSign,
  Plus,
  Receipt,
  Building2,
  Check,
  ArrowDownLeft,
  ArrowUpRight,
  TrendingUp,
  Search,
  Eye,
  EyeOff,
  Edit3,
  Printer,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight
} from 'lucide-vue-next'

const route = useRoute()
const dataStore = useDataStore()
const authStore = useAuthStore()
const uiStore = useUiStore()

function formatBalance(amount, prefix = 'PKR ') {
  if (authStore.isBalanceVisible) {
    return `${prefix}${(amount || 0).toLocaleString()}`
  }
  return `${prefix}••••••`
}

const showCreateModal = ref(false)
const showPaymentOutModal = ref(false)
const showPreviewModal = ref(false)
const showEditModal = ref(false)
const showAddBankModal = ref(false)
const selectedPayment = ref(null)

const newBankForm = ref({
  bankName: '',
  accountTitle: '',
  accountNumber: '',
  branch: authStore.userBranch || 'Lahore'
})

function handleCreateBankAccount() {
  if (!newBankForm.value.bankName.trim()) return
  const created = dataStore.addBankAccount(newBankForm.value, authStore.user)
  const optionName = `Bank Transfer (${created.bankName})`
  form.value.paymentType = optionName
  outForm.value.paymentType = optionName
  showAddBankModal.value = false
  uiStore.showToast(`Bank account "${created.bankName}" added and selected!`, 'success')
  newBankForm.value = { bankName: '', accountTitle: '', accountNumber: '', branch: authStore.userBranch || 'Lahore' }
}

const canEdit = computed(() => {
  const role = (authStore.user?.role || '').toLowerCase()
  return role === 'superadmin' || role === 'admin' || role === 'accountant'
})

const activeView = ref(route.query.type === 'out' ? 'out' : route.query.type === 'in' ? 'in' : 'all') // 'all' | 'in' | 'out'

watch(() => route.query.type, (t) => {
  if (t === 'out') {
    activeView.value = 'out'
  } else if (t === 'in') {
    activeView.value = 'in'
  } else {
    activeView.value = 'all'
  }
})
function getDefaultPaymentBranch() {
  if (authStore.isSuperAdmin) {
    return (dataStore.currentActiveBranch && dataStore.currentActiveBranch !== 'All')
      ? dataStore.currentActiveBranch
      : (authStore.userBranch || 'Peshawar')
  }
  return authStore.userBranch || 'Peshawar'
}

const filterBranch = ref(
  authStore.isSuperAdmin
    ? (dataStore.currentActiveBranch && dataStore.currentActiveBranch !== 'All' ? dataStore.currentActiveBranch : 'ALL')
    : (authStore.userBranch || 'Peshawar')
)
const filterMethod = ref('ALL')
const searchQuery = ref('')

// Form for Payment In (Receipt)
const form = ref({
  customer: '',
  paymentType: 'Cash Payment',
  amount: 0,
  branch: getDefaultPaymentBranch(),
  description: ''
})

const selectedSerialCodes = ref([])

// Form for Payment Out (Disbursement)
const outForm = ref({
  payee: '',
  category: 'Customer Refund',
  paymentType: 'Cash Payment',
  amount: 0,
  branch: getDefaultPaymentBranch(),
  refInvoiceNo: '',
  description: ''
})

watch(() => dataStore.currentActiveBranch, (newBranch) => {
  if (!authStore.isSuperAdmin) return
  if (newBranch && newBranch !== 'All') {
    filterBranch.value = newBranch
    form.value.branch = newBranch
    outForm.value.branch = newBranch
  } else {
    filterBranch.value = 'ALL'
  }
}, { immediate: true })

const customerList = computed(() => {
  const set = new Set()
  ;(dataStore.customers || []).forEach(c => {
    if (c.name) set.add(c.name)
  })
  ;(dataStore.suppliers || []).forEach(s => {
    const sName = typeof s === 'string' ? s : s.name
    if (sName) set.add(sName)
  })
  const invoices = authStore.isSuperAdmin 
    ? (dataStore.salesInvoices || [])
    : (dataStore.salesInvoices || []).filter(i => (i.branch || 'Lahore').toLowerCase().includes((authStore.userBranch || 'Lahore').toLowerCase()))
  invoices.forEach(i => { if (i.customer) set.add(i.customer) })
  return Array.from(set).sort()
})

const pendingMachinesForCustomer = computed(() => {
  if (!form.value.customer) return []
  const ledger = dataStore.getCustomerLedger(form.value.customer)
  let list = ledger ? ledger.pendingMachines : []
  if (!authStore.isSuperAdmin) {
    const userCity = (authStore.userBranch || 'Lahore').toLowerCase()
    list = list.filter(m => (m.allocationCity || 'Lahore').toLowerCase().includes(userCity))
  }
  return list
})

function fetchCustomerPendingMachines() {
  selectedSerialCodes.value = []
}

function handleCustomerChange() {
  selectedSerialCodes.value = []
  form.value.amount = 0
  if (form.value.customer && form.value.customer.trim()) {
    autoEnsurePaymentInCustomer(form.value.customer)
  }
}

function handleCustomerBlur() {
  if (form.value.customer && form.value.customer.trim()) {
    autoEnsurePaymentInCustomer(form.value.customer)
  }
}

async function autoEnsurePaymentInCustomer(rawName) {
  const partyName = (rawName || '').trim()
  if (!partyName) return null

  const existing = (dataStore.customers || []).find(
    c => (c.name || '').trim().toLowerCase() === partyName.toLowerCase()
  )
  if (existing) {
    form.value.customer = existing.name
    return existing
  }

  const partyBranch = form.value.branch || authStore.userBranch || 'Peshawar'
  const created = await dataStore.addCustomer({
    name: partyName,
    type: 'Customer (Debtor)',
    branch: partyBranch,
    category: 'REGULAR',
    balance: 0,
    creditLimit: 2000000
  }, authStore.user)

  form.value.customer = created.name
  uiStore.showToast(`Customer account "${partyName}" created automatically!`, 'success')
  return created
}

async function handlePayeeChange() {
  const payeeName = (outForm.value.payee || '').trim()
  if (!payeeName) return

  const existing = (dataStore.customers || []).find(
    c => (c.name || '').trim().toLowerCase() === payeeName.toLowerCase()
  ) || (dataStore.suppliers || []).find(
    s => (typeof s === 'string' ? s : s.name || '').trim().toLowerCase() === payeeName.toLowerCase()
  )
  if (existing) {
    outForm.value.payee = typeof existing === 'string' ? existing : existing.name
    return
  }

  const partyBranch = outForm.value.branch || authStore.userBranch || 'Peshawar'
  const isSupp = outForm.value.category === 'Vendor Payment'
  const created = await dataStore.addCustomer({
    name: payeeName,
    type: isSupp ? 'Supplier / Exporter (Creditor)' : 'Customer (Debtor)',
    branch: partyBranch,
    category: isSupp ? 'SUPPLIER' : 'REGULAR',
    balance: 0,
    creditLimit: 2000000
  }, authStore.user)

  outForm.value.payee = created.name
  uiStore.showToast(`Account "${payeeName}" created automatically!`, 'success')
}

const showAddAccountModal = ref(false)
const accountModalTarget = ref('in') // 'in' or 'out'
const newAccountForm = ref({
  name: '',
  branch: authStore.userBranch || 'Peshawar',
  phone: ''
})

function openAddAccountModal(target = 'in') {
  accountModalTarget.value = target
  newAccountForm.value.name = target === 'in' ? (form.value.customer || '') : (outForm.value.payee || '')
  showAddAccountModal.value = true
}

async function handleCreateAccount() {
  if (!newAccountForm.value.name.trim()) return
  const partyName = newAccountForm.value.name.trim()
  const partyBranch = newAccountForm.value.branch || authStore.userBranch || 'Peshawar'
  
  const created = await dataStore.addCustomer({
    name: partyName,
    branch: partyBranch,
    phone: newAccountForm.value.phone || '',
    type: accountModalTarget.value === 'out' ? 'Supplier / Exporter (Creditor)' : 'Customer (Debtor)',
    category: accountModalTarget.value === 'out' ? 'SUPPLIER' : 'REGULAR',
    balance: 0,
    creditLimit: 2000000
  }, authStore.user)

  if (accountModalTarget.value === 'out') {
    outForm.value.payee = created.name
  } else {
    form.value.customer = created.name
    selectedSerialCodes.value = []
    form.value.amount = 0
  }
  showAddAccountModal.value = false
  uiStore.showToast(`Account "${created.name}" registered successfully!`, 'success')
  newAccountForm.value = { name: '', branch: authStore.userBranch || 'Peshawar', phone: '' }
}

function autoFillAmount() {
  let total = 0
  selectedSerialCodes.value.forEach(code => {
    const s = dataStore.serials.find(x => x.serialCode === code)
    if (s) total += Number(s.salePrice || 0)
  })
  if (total > 0) {
    form.value.amount = total
  }
}

// Master Cash Flow list retrieved from store (SuperAdmin sees ALL; Sales Person sees ONLY their branch)
const filteredCashFlowList = computed(() => {
  const targetBranch = authStore.isSuperAdmin ? filterBranch.value : (authStore.userBranch || 'Lahore')
  return dataStore.getCashFlowLedger(null, null, targetBranch, filterMethod.value, 'ALL')
})

const moneyInTransactionsCount = computed(() => {
  return (filteredCashFlowList.value || []).filter(item => item.direction === 'IN').length
})

const moneyOutTransactionsCount = computed(() => {
  return (filteredCashFlowList.value || []).filter(item => item.direction === 'OUT').length
})

const displayedList = computed(() => {
  let list = filteredCashFlowList.value

  // Direction filter
  if (activeView.value === 'in') {
    list = list.filter(item => item.direction === 'IN')
  } else if (activeView.value === 'out') {
    list = list.filter(item => item.direction === 'OUT')
  }

  // Text search query
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.trim().toLowerCase()
    list = list.filter(item => 
      (item.partyName && item.partyName.toLowerCase().includes(q)) ||
      (item.voucherOrReceiptNo && item.voucherOrReceiptNo.toLowerCase().includes(q)) ||
      (item.description && item.description.toLowerCase().includes(q)) ||
      (item.category && item.category.toLowerCase().includes(q))
    )
  }

  return list
})

// ── Docked ERP Pagination ──
const currentPage = ref(1)
const pageSize = ref(100)

const totalPages = computed(() => Math.ceil(displayedList.value.length / pageSize.value) || 1)

const paginatedList = computed(() => {
  if (pageSize.value >= 999999) return displayedList.value
  const start = (currentPage.value - 1) * pageSize.value
  return displayedList.value.slice(start, start + pageSize.value)
})

watch([activeView, filterBranch, filterMethod, searchQuery], () => {
  currentPage.value = 1
})

function openPreview(tx) {
  selectedPayment.value = tx
  showPreviewModal.value = true
}

function openEdit(tx) {
  selectedPayment.value = tx
  showEditModal.value = true
}

function onPaymentSaved(updated) {
  // Update selected payment preview
  if (selectedPayment.value) {
    selectedPayment.value = { ...selectedPayment.value, ...updated }
  }
}

function quickPrint(tx) {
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

onMounted(() => {
  if (route.query.customer) {
    form.value.customer = route.query.customer
    showCreateModal.value = true
  }
})

async function submitPayment() {
  if (!form.value.customer || !form.value.amount) {
    uiStore.showModal('Input Error', 'Please select customer and enter valid payment amount.', 'warning')
    return
  }
  await autoEnsurePaymentInCustomer(form.value.customer)

  const allocatedSerials = selectedSerialCodes.value.map(code => {
    const s = dataStore.serials.find(x => x.serialCode === code)
    const matchedProd = s ? (dataStore.products || []).find(p => (s.productId && (String(p.id) === String(s.productId) || String(p._id) === String(s.productId))) || (p.sku && s.sku && p.sku.toUpperCase() === s.sku.toUpperCase())) : null
    return {
      serialCode: code,
      machineCode: s ? s.machineCode : '',
      productName: matchedProd?.name || (s ? (s.productName || getItemCodeOrName(s.sku, s.productName)) : ''),
      amountAllocated: s ? s.salePrice : 0
    }
  })

  const newReceipt = await dataStore.recordPaymentIn({
    ...form.value,
    allocatedSerials
  }, authStore.user)

  uiStore.showModal(
    'Payment In Recorded',
    `Successfully saved Payment In receipt ${newReceipt.receiptNo} and updated ${allocatedSerials.length} machine payment status(es) to Paid.`,
    'success'
  )

  showCreateModal.value = false
  form.value = { customer: '', paymentType: 'Cash Payment', amount: 0, branch: getDefaultPaymentBranch(), description: '' }
  selectedSerialCodes.value = []

  // Auto-open preview for user convenience
  selectedPayment.value = {
    ...newReceipt,
    direction: 'IN',
    voucherOrReceiptNo: newReceipt.receiptNo,
    partyName: newReceipt.customer,
    date: newReceipt.paymentDate
  }
  showPreviewModal.value = true
}

async function submitPaymentOut() {
  if (!outForm.value.payee || !outForm.value.amount) {
    uiStore.showModal('Input Error', 'Please enter payee name and disbursement amount.', 'warning')
    return
  }

  const newVoucher = await dataStore.recordPaymentOut({
    ...outForm.value
  }, authStore.user)

  uiStore.showModal(
    'Payment Out Recorded',
    `Disbursement Voucher ${newVoucher.voucherNo} of PKR ${Number(outForm.value.amount).toLocaleString()} issued successfully.`,
    'success'
  )

  showPaymentOutModal.value = false
  outForm.value = { payee: '', category: 'Customer Refund', paymentType: 'Cash Payment', amount: 0, branch: getDefaultPaymentBranch(), refInvoiceNo: '', description: '' }

  // Auto-open preview for user convenience
  selectedPayment.value = {
    ...newVoucher,
    direction: 'OUT',
    voucherOrReceiptNo: newVoucher.voucherNo,
    partyName: newVoucher.payee,
    date: newVoucher.paymentDate
  }
  showPreviewModal.value = true
}
</script>
