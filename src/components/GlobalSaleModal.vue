<template>
  <div v-if="uiStore.showGlobalSaleModal" class="modal-backdrop z-50 flex items-center justify-center p-0 sm:p-3" @click.self="uiStore.closeSaleModal">
    <div class="modal-content modal-pos-invoice flex flex-col overflow-hidden shadow-2xl border-0 sm:border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 rounded-none sm:rounded-xl w-full sm:w-[98vw] max-w-[1850px] 2xl:max-w-[1950px] h-[100dvh] sm:h-[92vh] max-h-[100dvh] sm:max-h-[92vh]">
      
      <!-- ══════════════════════════════════════════════════════════════
           MODAL TOP HEADER: Vyapar Desktop Sales Bar
      ══════════════════════════════════════════════════════════════ -->
      <div class="px-2.5 sm:px-5 py-2 sm:py-3 bg-slate-100 dark:bg-[#090d16] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-1.5 sm:gap-2 shrink-0">
        <div class="flex items-center gap-1.5 sm:gap-3 min-w-0">
          <div class="flex items-center gap-1 sm:gap-2 min-w-0">
            <span class="text-xs sm:text-base font-black tracking-wide text-slate-900 dark:text-white uppercase flex items-center gap-1 shrink-0">
              <ShoppingCart :size="16" class="text-emerald-500 shrink-0" />
              <span class="hidden sm:inline">Sale / Invoice</span>
              <span class="sm:hidden">Sale</span>
            </span>
            <span v-if="uiStore.editingSaleData" class="badge text-[9px] sm:text-[10px] font-mono py-0.5 px-1.5 sm:px-2 font-bold truncate max-w-[100px] sm:max-w-none badge-warning">
              EDIT: {{ posForm.invoiceNo || uiStore.editingSaleData.invoiceNo || uiStore.editingSaleData.id }}
            </span>
            <!-- Order Type Selector Pills -->
            <div class="flex items-center gap-0.5 bg-slate-200 dark:bg-slate-950 p-0.5 rounded-lg border border-slate-300 dark:border-slate-800 text-[10px] sm:text-[11px]">
              <button
                type="button"
                @click="posForm.orderType = 'TAX INVOICE'"
                :class="['px-1.5 sm:px-2.5 py-0.5 rounded font-bold transition-all', posForm.orderType === 'TAX INVOICE' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white']"
              >
                TAX INVOICE
              </button>
              <button
                type="button"
                @click="posForm.orderType = 'Invoice'"
                :class="['px-1.5 sm:px-2.5 py-0.5 rounded font-bold transition-all', posForm.orderType === 'Invoice' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white']"
              >
                Invoice
              </button>
              <button
                type="button"
                @click="posForm.orderType = 'Quotation'"
                :class="['px-1.5 sm:px-2.5 py-0.5 rounded font-bold transition-all', posForm.orderType === 'Quotation' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white']"
              >
                Quote
              </button>
              <button
                type="button"
                @click="posForm.orderType = 'SalesOrder'"
                :class="['px-1.5 sm:px-2.5 py-0.5 rounded font-bold transition-all', posForm.orderType === 'SalesOrder' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white']"
              >
                Order
              </button>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <!-- Optional Tax / HSN Toggle (OFF by default) -->
          <button
            type="button"
            @click="showSaleTaxColumn = !showSaleTaxColumn"
            :class="[
              'px-2 py-1 rounded-lg border text-[10px] font-bold transition-colors cursor-pointer',
              showSaleTaxColumn
                ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 text-amber-700 dark:text-amber-300'
                : 'bg-slate-200 dark:bg-slate-950 border-slate-300 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
            ]"
            title="Toggle optional Tax / HSN column (OFF by default)"
          >
            Tax/HSN: {{ showSaleTaxColumn ? 'ON' : 'OFF' }}
          </button>

          <!-- Balance Visibility Toggle (SuperAdmin Only) -->
          <button
            v-if="authStore.isSuperAdmin"
            type="button"
            @click="authStore.toggleBalance()"
            :class="[
              'btn btn-xs flex items-center gap-1 font-mono transition-all px-1.5 sm:px-2 py-1',
              authStore.isBalanceVisible ? 'btn-secondary text-slate-700 dark:text-slate-300' : 'btn-warning text-white'
            ]"
            :title="authStore.isBalanceVisible ? 'Hide and mask financial balances' : 'Reveal customer balances'"
          >
            <EyeOff v-if="authStore.isBalanceVisible" :size="12" />
            <Eye v-else :size="12" />
            <span class="hidden md:inline">{{ authStore.isBalanceVisible ? 'Mask' : 'Reveal' }}</span>
          </button>

          <!-- Branch Selector (or Locked badge) -->
          <div class="flex items-center gap-1 bg-slate-200 dark:bg-slate-950 px-1.5 sm:px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-800 text-[10px] sm:text-xs">
            <span v-if="!authStore.isSuperAdmin" class="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
              <span>📍 {{ authStore.userBranch || 'Lahore' }}</span>
            </span>
            <select v-else v-model="posForm.branch" class="bg-transparent text-emerald-700 dark:text-emerald-300 font-bold focus:outline-none cursor-pointer">
              <option value="Peshawar" class="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Peshawar Head Office</option>
              <option value="Peshawar Workshop" class="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Peshawar Workshop</option>
              <option value="Lahore" class="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Lahore Branch</option>
              <option value="Multan" class="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Multan Branch</option>
              <option value="Islamabad" class="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Islamabad Branch</option>
              <option value="Karachi" class="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Karachi Branch</option>
            </select>
          </div>

          <button @click="uiStore.closeSaleModal" class="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 text-base sm:text-lg font-bold">✕</button>
        </div>
      </div>

      <!-- ══════════════════════════════════════════════════════════════
           METADATA HEADER: Customer Party, Delivery Date, Origin BL
      ══════════════════════════════════════════════════════════════ -->
      <div class="relative z-40 px-3 sm:px-5 py-2.5 sm:py-3 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-2.5 sm:gap-3 items-end text-xs shrink-0">
        
        <!-- 1. Customer / Party Account Select with + Add Party Button -->
        <div class="sm:col-span-2 md:col-span-4 relative" @click.stop>
          <div class="flex items-center justify-between mb-1">
            <label class="font-bold text-slate-700 dark:text-slate-300 block text-xs whitespace-nowrap">Customer / Party Account *</label>
            <button
              type="button"
              @click="openAddPartyModal()"
              class="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-500/40 px-2 py-0.5 rounded cursor-pointer flex items-center gap-1 transition-colors whitespace-nowrap"
              title="Add New Customer Party"
            >
              <Plus :size="12" />
              <span>Add Party</span>
            </button>
          </div>
          <div class="flex items-center w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 gap-2 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all min-h-[36px]">
            <Search :size="14" class="text-slate-400 shrink-0 pointer-events-none" />
            <input
              v-model="posForm.customer"
              type="text"
              @focus="isBlDropdownOpen = false; saleCustHighlight = 0"
              @click="isBlDropdownOpen = false; saleCustHighlight = 0"
              @input="onPosCustomerInput(); saleCustHighlight = 0"
              @keydown="handleSaleHeaderDropdownKeydown($event, isPosCustomerDropdownOpen, filteredPosPartyList, saleCustHighlight, v => (saleCustHighlight = v), 'sale-cust', item => selectCustomer(item), () => (isPosCustomerDropdownOpen = false))"
              placeholder="Type or select Customer / Party Account..."
              required
              autocomplete="off"
              style="border: none !important; outline: none !important; box-shadow: none !important; background: transparent !important; padding: 0 !important; min-height: auto !important; height: auto !important; font-size: 12px !important;"
              class="flex-1 bg-transparent text-slate-900 dark:text-white font-bold focus:outline-none min-w-0"
            />
            <button
              v-if="posForm.customer"
              type="button"
              @mousedown.prevent="clearCustomerSelection"
              class="text-slate-400 hover:text-rose-500 text-xs p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              title="Clear customer"
            >
              ✕
            </button>
            <button
              type="button"
              @mousedown.prevent="isPosCustomerDropdownOpen = !isPosCustomerDropdownOpen; isBlDropdownOpen = false"
              class="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            >
              <ChevronDown :size="14" :class="{ 'rotate-180': isPosCustomerDropdownOpen }" class="transition-transform" />
            </button>
          </div>
          <!-- Custom Searchable Customer Dropdown with Live Balances -->
          <div
            v-if="isPosCustomerDropdownOpen && filteredPosPartyList.length > 0"
            class="absolute left-0 top-full mt-1.5 z-[999999] bg-white dark:bg-[#0f172a] border-2 border-emerald-500 rounded-xl shadow-2xl max-h-60 overflow-y-auto custom-scrollbar divide-y divide-slate-100 dark:divide-slate-800 w-full"
            style="box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5); z-index: 999999 !important;"
          >
            <div
              v-for="(c, optIdx) in filteredPosPartyList"
              :key="c._id || c.id || c.name"
              :data-sale-hdr-opt="`sale-cust-${optIdx}`"
              @mouseenter="saleCustHighlight = optIdx"
              @mousedown.prevent="selectCustomer(c)"
              :class="[
                'p-2.5 cursor-pointer transition-colors flex items-center justify-between gap-2 text-xs',
                saleCustHighlight === optIdx
                  ? 'dropdown-opt-active'
                  : 'bg-white hover:bg-emerald-50 dark:bg-[#0f172a] dark:hover:bg-emerald-950/60'
              ]"
            >
              <div class="min-w-0">
                <div class="font-bold text-slate-900 dark:text-white truncate">{{ c.name }}</div>
                <div v-if="c.phone || c.branch" class="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  {{ c.phone || c.category || 'REGULAR' }}{{ c.branch ? ' · ' + c.branch : '' }}
                </div>
              </div>
              <span
                :class="[
                  'text-[10px] font-mono font-bold shrink-0',
                  getSalePartyLiveBalance(c.name, c.balance).kind === 'payable'
                    ? 'text-rose-600 dark:text-rose-400'
                    : getSalePartyLiveBalance(c.name, c.balance).kind === 'receivable'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-400'
                ]"
              >
                {{ getSalePartyLiveBalance(c.name, c.balance).label }}
              </span>
            </div>
          </div>
        </div>

        <!-- 2. Party Name -->
        <div class="sm:col-span-1 md:col-span-2">
          <label class="font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between whitespace-nowrap">
            <span>Party Name</span>
            <span class="text-[10px] text-slate-400 font-mono">Party</span>
          </label>
          <input
            v-model="posForm.partyName"
            type="text"
            placeholder="Enter Party Name..."
            class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-bold text-xs focus:border-emerald-500 focus:outline-none min-h-[36px]"
          />
        </div>

        <!-- 3. Invoice / Bill Number -->
        <div class="sm:col-span-1 md:col-span-2">
          <label class="font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between whitespace-nowrap">
            <span>Invoice / Bill # *</span>
            <span class="text-[10px] text-emerald-500 font-mono">Bill No</span>
          </label>
          <input
            v-model="posForm.invoiceNo"
            type="text"
            placeholder="INV-2026-001"
            required
            class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-mono font-bold text-xs focus:border-emerald-500 focus:outline-none min-h-[36px]"
          />
        </div>

        <!-- 4. Delivery Date -->
        <div class="sm:col-span-1 md:col-span-2">
          <label class="font-bold text-slate-700 dark:text-slate-300 mb-1 block whitespace-nowrap">Delivery / Invoice Date *</label>
          <input
            v-model="posForm.deliveryDate"
            type="date"
            required
            class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-mono font-bold text-xs focus:border-emerald-500 focus:outline-none min-h-[36px]"
          />
        </div>

        <!-- 5. Right Col: Origin BL Link (Now Typeable & Searchable Combobox) -->
        <div class="sm:col-span-1 md:col-span-2 relative" @click.stop>
          <label class="font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between whitespace-nowrap gap-1">
            <span>Origin BL #</span>
            <span v-if="posForm.blNumber" class="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-bold">Auto Matched</span>
          </label>
          <div class="flex items-center w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 gap-2 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all min-h-[36px]">
            <Search :size="14" class="text-slate-400 shrink-0 pointer-events-none" />
            <input
              v-model="posForm.blNumber"
              type="text"
              @focus="isBlDropdownOpen = true; isPosCustomerDropdownOpen = false; saleBlHighlight = 0"
              @click="isBlDropdownOpen = true; isPosCustomerDropdownOpen = false; saleBlHighlight = 0"
              @input="onBlNumberInput(); saleBlHighlight = 0"
              @keydown="handleSaleHeaderDropdownKeydown($event, isBlDropdownOpen, filteredBlList, saleBlHighlight, v => (saleBlHighlight = v), 'sale-bl', item => selectBlNumber(item), () => (isBlDropdownOpen = false))"
              placeholder="Type or search BL consignment..."
              autocomplete="off"
              style="border: none !important; outline: none !important; box-shadow: none !important; background: transparent !important; padding: 0 !important; min-height: auto !important; height: auto !important; font-size: 12px !important;"
              class="flex-1 bg-transparent text-slate-900 dark:text-white font-mono font-bold focus:outline-none min-w-0"
            />
            <button
              v-if="posForm.blNumber"
              type="button"
              @click.stop="clearBlNumber"
              class="text-slate-400 hover:text-rose-500 text-xs p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              title="Clear BL"
            >
              ✕
            </button>
            <button
              type="button"
              @click.stop="isBlDropdownOpen = !isBlDropdownOpen"
              class="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            >
              <ChevronDown :size="14" :class="{ 'rotate-180': isBlDropdownOpen }" class="transition-transform" />
            </button>
          </div>

          <!-- Floating BL Suggestions Dropdown -->
          <div
            v-if="isBlDropdownOpen"
            class="absolute left-0 top-full mt-1 z-[99999] bg-white dark:bg-[#0f172a] border border-emerald-500 rounded-xl shadow-2xl max-h-60 overflow-y-auto custom-scrollbar divide-y divide-slate-100 dark:divide-slate-800 text-left w-full min-w-[280px]"
            style="box-shadow: 0 20px 40px -10px rgba(0, 0, 0, 0.4); z-index: 99999 !important;"
          >
            <div
              @mousedown.prevent="selectBlNumber('')"
              class="p-2 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer transition-colors text-slate-500 dark:text-slate-400 text-xs italic"
            >
              Consolidated Warehouse Consignment (None)
            </div>
            <div
              v-for="(bl, optIdx) in filteredBlList"
              :key="bl.id || (bl.blNumber + '_' + (bl.supplierName || ''))"
              :data-sale-hdr-opt="`sale-bl-${optIdx}`"
              @mouseenter="saleBlHighlight = optIdx"
              @mousedown.prevent="selectBlNumber(bl)"
              :class="[
                'p-2 cursor-pointer transition-colors flex items-center justify-between gap-2 text-xs',
                saleBlHighlight === optIdx
                  ? 'dropdown-opt-active'
                  : 'hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
              ]"
            >
              <div class="min-w-0">
                <div class="font-mono font-bold text-slate-900 dark:text-white truncate">{{ bl.blNumber }}</div>
                <div class="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  Supplier: {{ bl.supplierName || bl.supplier || 'Import Consignment' }}
                  <span v-if="bl.items && bl.items.length"> · {{ bl.items.length }} item{{ bl.items.length === 1 ? '' : 's' }}</span>
                </div>
              </div>
              <span v-if="bl.branch" class="text-[9px] font-mono font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-1.5 py-0.5 rounded border border-teal-200 dark:border-teal-800/40 shrink-0">
                {{ bl.branch }}
              </span>
            </div>
            <div v-if="filteredBlList.length === 0 && posForm.blNumber" class="p-2.5 text-center text-xs text-slate-500 dark:text-slate-400">
              Custom BL: <strong class="font-mono text-emerald-600 dark:text-emerald-400">{{ posForm.blNumber }}</strong>
            </div>
          </div>
        </div>
      </div>

      <!-- ══════════════════════════════════════════════════════════════
           SUPPLIER / VENDOR ROWS BAR (Same as Purchase Modal)
      ══════════════════════════════════════════════════════════════ -->
      <div class="px-3 sm:px-5 py-2.5 bg-slate-50/90 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 shrink-0 space-y-2 text-xs">
        <div
          v-for="(sRow, sIdx) in supplierRows"
          :key="sRow.id"
          @click="selectSupplierRow(sIdx)"
          :class="[
            'flex flex-wrap sm:flex-nowrap items-end gap-2 p-2 rounded-lg border transition-colors cursor-pointer',
            activeSupplierRowIndex === sIdx
              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-400 dark:border-emerald-600'
              : 'bg-white/70 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
          ]"
        >
          <div class="flex-1 min-w-[220px]">
            <div class="flex items-center justify-between mb-1">
              <div class="flex items-center gap-2">
                <label class="font-bold text-slate-700 dark:text-slate-300 uppercase text-[11px] cursor-pointer">
                  Supplier / Vendor {{ supplierRows.length > 1 ? `#${sIdx + 1}` : '' }}
                </label>
                <span
                  :class="[
                    'text-[10px] font-mono px-1.5 py-0.5 rounded font-bold',
                    activeSupplierRowIndex === sIdx
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  ]"
                >
                  {{ getSupplierRowItemCount(sRow.id) }} product{{ getSupplierRowItemCount(sRow.id) === 1 ? '' : 's' }}
                </span>
                <span v-if="activeSupplierRowIndex === sIdx && supplierRows.length > 1" class="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                  ● Active
                </span>
              </div>
              <button
                type="button"
                @click.stop="openAddSupplierForRow(sIdx)"
                class="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-0.5 cursor-pointer"
                title="Add New Supplier / Vendor"
              >
                <Plus :size="11" />
                <span>Add Supplier / Vendor</span>
              </button>
            </div>
            <input
              v-model="sRow.name"
              type="text"
              list="global-sale-row-suppliers"
              @focus="selectSupplierRow(sIdx)"
              @input="syncSupplierRowName(sRow)"
              placeholder="Select / type supplier / vendor..."
              autocomplete="off"
              class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-semibold text-xs focus:border-emerald-500 focus:outline-none min-h-[36px]"
            />
          </div>

          <div class="flex items-center gap-1.5 pb-0.5">
            <button
              v-if="sIdx === supplierRows.length - 1"
              type="button"
              @click.stop="addSupplierRow"
              class="px-3 py-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 border border-slate-300 dark:border-slate-700 hover:border-emerald-500 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center gap-1 cursor-pointer transition-colors min-h-[36px]"
              title="Add another Supplier / Vendor row with its own products"
            >
              <Plus :size="13" />
              <span>Add Row</span>
            </button>
            <button
              v-if="supplierRows.length > 1"
              type="button"
              @click.stop="removeSupplierRow(sIdx)"
              class="px-2.5 py-2 rounded-lg bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 font-bold text-xs cursor-pointer transition-colors min-h-[36px]"
              title="Remove supplier / vendor row"
            >
              ✕
            </button>
          </div>
        </div>
        <datalist id="global-sale-row-suppliers">
          <option v-for="s in allRowSuppliers" :key="s.name" :value="s.name">
            {{ s.name }} ({{ s.branch || 'Global' }})
          </option>
        </datalist>
      </div>

      <!-- ══════════════════════════════════════════════════════════════
           MAIN BODY (SCROLLABLE): Full Width Items Grid & Calculations
      ══════════════════════════════════════════════════════════════ -->
      <form @submit.prevent="handleProcessSale" class="flex flex-col flex-1 overflow-hidden m-0">
        <div @click="isBlDropdownOpen = false; isPosCustomerDropdownOpen = false; activeSaleComboboxIndex = null" class="p-3 sm:p-5 overflow-y-auto flex-1 space-y-4 text-xs bg-slate-50/50 dark:bg-transparent">
          
          <!-- ── FULL WIDTH ITEMS GRID TABLE (Vyapar Style) ── -->
          <div class="border border-slate-200 dark:border-slate-700/80 rounded-xl bg-white dark:bg-slate-900/90 shadow-md min-h-[380px] overflow-visible">
            <div class="w-full overflow-visible">
              <table class="w-full text-left border-collapse table-fixed">
                <thead>
                  <tr class="bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-400 uppercase text-[11px] font-black tracking-wider border-b border-slate-200 dark:border-slate-800">
                    <th class="py-2.5 px-2 w-8 text-center">#</th>
                    <th class="py-2.5 px-2.5 w-[38%]">ITEM / EQUIPMENT PRODUCT</th>
                    <th class="py-2.5 px-2 w-[18%] text-center">SERIAL NUM & MACHINE CODE</th>
                    <th class="py-2.5 px-1.5 w-[7%] text-center">QTY</th>
                    
                    <th class="py-2.5 px-2 w-[15%] text-center">SALE PRICE (PKR)</th>
                    <th v-if="showSaleTaxColumn" class="py-2.5 px-1.5 w-[8%] text-center">TAX (%)</th>
                    <th class="py-2.5 px-2 w-[11%] text-right">AMOUNT (PKR)</th>
                    <th class="py-2.5 px-1 w-7 text-center"></th>
                  </tr>
                </thead>
                <tbody ref="saleTbodyRef" @keydown="handleSaleTableArrowNav" class="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-[#0f172a]">
                  <tr
                    v-for="(row, index) in saleRows"
                    :key="row.id"
                    v-show="!row.supplierRowId || row.supplierRowId === activeSupplierRow?.id"
                    :class="[
                      'transition-colors',
                      activeSaleComboboxIndex === index ? 'relative z-50 bg-emerald-50/20 dark:bg-slate-800/60' : 'relative z-10 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    ]"
                  >
                    <!-- Index -->
                    <td class="py-2 px-2 text-center text-slate-500 dark:text-slate-400 font-mono font-bold">{{ getVisibleSaleRowNumber(row) }}</td>

                    <!-- Product Selector -->
                    <td class="py-2 px-2.5">
                      <div class="space-y-1">
                        <div class="flex items-center justify-between">
                          <span class="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase">Equipment Item</span>
                          <div class="flex items-center gap-1.5">
                            <button
                              type="button"
                              @click="openSaleScannerModal(index)"
                              class="text-[10px] text-indigo-700 dark:text-indigo-300 hover:text-indigo-900 dark:hover:text-white font-bold flex items-center gap-1 px-2.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-300 dark:border-indigo-500/40 cursor-pointer shadow-2xs hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors"
                              title="Scan Product Barcode with Camera"
                            >
                              <Camera :size="11" />
                              <span>Scan</span>
                            </button>
                            <button
                              type="button"
                              @click="openAddProductModal(index)"
                              class="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-500/40 px-2 py-0.5 rounded cursor-pointer flex items-center gap-1 transition-colors"
                              title="Add New Equipment Product"
                            >
                              <Plus :size="10" />
                              <span>Add Equipment</span>
                            </button>
                          </div>
                        </div>
                        <div class="relative w-full" @click.stop>
                          <div class="flex items-center w-full bg-slate-50 dark:bg-slate-950 border-2 border-slate-300 dark:border-slate-700 rounded-lg focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 px-2.5 py-1 gap-2 transition-all min-h-[38px]">
                            <Search :size="15" class="text-slate-400 shrink-0 pointer-events-none" />
                            <input
                              v-model="row.productSearchText"
                              type="text"
                              @focus="activeSaleComboboxIndex = (row.productSearchText || '').trim() ? index : null; saleHighlightIndex = 0"
                              @click="activeSaleComboboxIndex = (row.productSearchText || '').trim() ? index : null; saleHighlightIndex = 0"
                              @input="activeSaleComboboxIndex = (row.productSearchText || '').trim() ? index : null; saleHighlightIndex = 0"
                              @keydown="handleSaleProductKeydown($event, row, index)"
                              placeholder="Type or search equipment by name, SKU..."
                              autocomplete="off"
                              style="border: none !important; outline: none !important; box-shadow: none !important; background: transparent !important; padding: 0 !important; min-height: auto !important; height: auto !important; font-size: 12px !important;"
                              class="flex-1 bg-transparent text-slate-900 dark:text-white font-bold focus:outline-none min-w-0"
                            />
                            <button
                              v-if="row.productSearchText"
                              type="button"
                              @click.stop="clearSaleProductRow(row, index)"
                              class="text-slate-400 hover:text-rose-500 text-xs p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                              title="Clear equipment"
                            >
                              ✕
                            </button>
                            <button
                              type="button"
                              @click.stop="activeSaleComboboxIndex = (activeSaleComboboxIndex !== index && (row.productSearchText || '').trim()) ? index : null"
                              class="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                            >
                              <ChevronDown :size="14" :class="{ 'rotate-180': activeSaleComboboxIndex === index && (row.productSearchText || '').trim() }" class="transition-transform" />
                            </button>
                          </div>

                          <!-- Floating Searchable Results Dropdown (Only shows when user types) -->
                          <div
                            v-if="activeSaleComboboxIndex === index && (row.productSearchText || '').trim().length > 0"
                            class="absolute left-0 top-full mt-1.5 z-[99999] bg-white dark:bg-[#0f172a] border-2 border-emerald-500 rounded-xl shadow-2xl max-h-72 overflow-y-auto custom-scrollbar divide-y divide-slate-100 dark:divide-slate-800 text-left w-full min-w-[420px]"
                            style="box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.45); z-index: 99999 !important;"
                          >
                            <div
                              v-for="(p, optIdx) in getFilteredSaleProducts(row.productSearchText)"
                              :key="p.id"
                              :data-sale-opt="optIdx"
                              @mouseenter="saleHighlightIndex = optIdx"
                              @click="onSelectSaleProductItem(row, p)"
                              :class="[
                                'p-2.5 cursor-pointer transition-colors flex items-center justify-between gap-2',
                                saleHighlightIndex === optIdx
                                  ? 'dropdown-opt-active'
                                  : 'hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                              ]"
                            >
                              <div class="min-w-0 flex-1">
                                <div class="font-bold text-slate-900 dark:text-white text-xs truncate">{{ p.name }}</div>
                                <div class="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 flex-wrap">
                                  <span v-if="getCustomItemCode(p)" class="font-mono font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-1 py-0.2 rounded border border-teal-200 dark:border-teal-800/40">
                                    {{ getCustomItemCode(p) }}
                                  </span>
                                  <span v-if="p.category" class="text-slate-400">{{ p.category }}</span>
                                  <span v-if="p.containerNo || p.blNumber" class="text-[9px] font-mono text-purple-600 dark:text-purple-400">
                                    BL: {{ p.containerNo || p.blNumber }}
                                  </span>
                                </div>
                              </div>
                              <div class="text-right shrink-0 flex flex-col items-end gap-0.5">
                                <span :class="['badge text-[9px] font-mono py-0.2 px-1.5 font-bold', getSaleBranchStock(p) > 0 ? 'badge-success' : 'badge-danger']">
                                  {{ getSaleBranchStock(p) }} in Stock
                                </span>
                              </div>
                            </div>

                            <div v-if="getFilteredSaleProducts(row.productSearchText).length === 0" class="p-3 text-center space-y-1.5">
                              <div class="text-xs text-slate-500 dark:text-slate-400 italic">
                                No in-stock equipment in {{ posForm.branch }} matching "{{ row.productSearchText }}"
                              </div>
                              <button
                                type="button"
                                @click="openAddProductModal(index)"
                                class="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center justify-center gap-1 mx-auto"
                              >
                                <Plus :size="12" />
                                <span>Add New Equipment</span>
                              </button>
                            </div>
                          </div>

                          <!-- Live Info Strip like Workshop Spare Parts -->
                          <div v-if="row.productObj || getRowProduct(row)" class="flex items-center gap-1.5 flex-wrap text-[10px] mt-1 pt-0.5">
                            <span v-if="getCustomItemCode(row.productObj || getRowProduct(row))" class="font-mono font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-1.5 py-0.2 rounded border border-teal-200 dark:border-teal-800/40">
                              {{ getCustomItemCode(row.productObj || getRowProduct(row)) }}
                            </span>
                            <span class="badge badge-info text-[9px] font-mono py-0.2 px-1.5 font-bold">
                              {{ getSaleBranchStock(row.productObj || getRowProduct(row)) }} in Stock
                            </span>
                            <span v-if="row.supplierName" class="text-[9px] font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 px-1.5 py-0.2 rounded border border-indigo-200 dark:border-indigo-800/40">
                              Supplier: {{ row.supplierName }}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>

                    <!-- Column 3: SERIAL NO Trigger Button with Scan & In-Row Preview -->
                    <td class="py-2 px-3 text-center">
                      <div class="space-y-1.5">
                        <div class="flex items-center justify-center">
                          <button
                            type="button"
                            @click="openSaleScannerModal(index)"
                            class="text-[10px] text-indigo-700 dark:text-indigo-300 hover:text-indigo-900 dark:hover:text-white font-bold flex items-center gap-1 px-2.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-300 dark:border-indigo-500/40 cursor-pointer shadow-2xs hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors"
                            title="Scan Product Barcode with Camera"
                          >
                            <Camera :size="11" />
                            <span>Scan</span>
                          </button>
                        </div>
                        <button
                          type="button"
                          @click="openSaleSerialModal(index)"
                          class="px-2.5 py-1.5 rounded-lg border flex items-center justify-center gap-1.5 font-mono text-xs font-bold transition-all w-full cursor-pointer min-h-[34px]"
                          :class="[
                            row.serials.length >= row.qty && row.qty > 0
                              ? 'bg-emerald-100 dark:bg-emerald-950/80 border-emerald-300 dark:border-emerald-500/60 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-900'
                              : 'bg-slate-50 dark:bg-slate-950 border-slate-300 dark:border-slate-700 text-teal-700 dark:text-teal-400 hover:border-emerald-500 hover:text-emerald-600'
                          ]"
                        >
                          <span class="flex items-center gap-0.5 text-[10px] tracking-tighter opacity-80">
                            <span>1</span><span>2</span><span>3</span><span class="font-sans">≡</span>
                          </span>
                          <span>{{ row.serials.length }} / {{ row.qty }} Serials</span>
                        </button>

                        <!-- Machine Code & Serial Number In-Row Preview -->
                        <div v-if="row.serials && row.serials.length > 0" class="flex flex-col gap-1 items-center max-w-[200px] mx-auto pt-0.5">
                          <div
                            v-for="(s, sIdx) in getRowSerialObjects(row).slice(0, 2)"
                            :key="sIdx"
                            class="w-full text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/70 text-slate-700 dark:text-slate-300 flex items-center justify-between gap-1 shadow-2xs truncate"
                            :title="`Machine Code: ${s.machineCode || '-'} | Serial No: ${s.serialCode}`"
                          >
                            <span class="text-purple-600 dark:text-purple-400 font-bold truncate">MC: {{ s.machineCode || '-' }}</span>
                            <span class="text-teal-600 dark:text-teal-400 font-bold truncate">SN: {{ s.serialCode }}</span>
                          </div>
                          <span v-if="row.serials.length > 2" class="text-[9px] font-mono text-slate-500 dark:text-slate-400 font-bold">
                            +{{ row.serials.length - 2 }} more units
                          </span>
                        </div>
                      </div>
                    </td>

                    <!-- QTY -->
                    <td class="py-2 px-3 text-center">
                      <input
                        v-model.number="row.qty"
                        type="number"
                        min="0"
                        max="1000"
                        @input="onSaleQtyChange(row)"
                        class="w-20 text-center bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1.5 text-slate-900 dark:text-white font-mono font-bold text-xs focus:border-emerald-500 focus:outline-none"
                      />
                    </td>



                    <!-- SALE PRICE (PKR) -->
                    <td class="py-2 px-2.5 text-center">
                      <input
                        v-model.number="row.unitPrice"
                        type="number"
                        min="0"
                        required
                        @input="calculateSaleRow(row)"
                        placeholder="0"
                        class="w-full text-center bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1.5 text-emerald-600 dark:text-emerald-400 font-mono font-bold text-xs focus:border-emerald-500 focus:outline-none"
                      />
                    </td>

                    <!-- TAX (%) (OFF by default) -->
                    <td v-if="showSaleTaxColumn" class="py-2 px-3 text-center">
                      <select
                        v-model.number="row.taxRate"
                        @change="calculateSaleRow(row)"
                        class="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1.5 text-slate-900 dark:text-white font-mono font-semibold text-xs focus:border-emerald-500 focus:outline-none"
                      >
                        <option :value="0">NONE (0%)</option>
                        <option :value="18">18% HSN</option>
                        <option :value="5">5% Custom</option>
                      </select>
                    </td>

                    <!-- AMOUNT -->
                    <td class="py-2 px-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400 text-xs">
                      PKR {{ (row.amount || 0).toLocaleString() }}
                    </td>

                    <!-- Action -->
                    <td class="py-2 px-3 text-center">
                      <button
                        v-if="saleRows.length > 1 || row.productId || (row.productSearchText || '').trim()"
                        type="button"
                        @click="removeSaleRow(index)"
                        class="text-rose-500 hover:text-rose-700 p-1 font-bold rounded hover:bg-rose-100 dark:hover:bg-rose-950/40"
                        title="Remove row"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Table Footer: Add Row Button and Subtotal -->
            <div class="p-3 bg-slate-50 dark:bg-slate-950 flex items-center justify-between border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                @click="addSaleRow"
                class="btn btn-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-emerald-700 dark:text-emerald-300 font-bold border border-slate-300 dark:border-slate-700 flex items-center gap-1 cursor-pointer px-3 py-1.5 rounded-lg"
              >
                <Plus :size="13" />
                <span>ADD ROW</span>
              </button>

              <div class="flex items-center gap-4 text-xs font-bold">
                <span class="text-slate-600 dark:text-slate-400 uppercase tracking-wider">TOTAL UNITS: {{ totalSaleUnits }}</span>
                <span class="text-slate-700 dark:text-slate-300">SUBTOTAL: <span class="font-mono text-slate-900 dark:text-white text-sm">PKR {{ computedSaleSubtotal.toLocaleString() }}</span></span>
              </div>
            </div>
          </div>

          <!-- ── BOTTOM PANEL: Ledger Reconciliation & Financial Summary ── -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
            
            <!-- LEFT COLUMN (7 Cols): Customer Ledger Reconciliation & Notes -->
            <div class="lg:col-span-7 space-y-3">
              
              <!-- Customer Ledger Reconciliation Card -->
              <div class="p-4 bg-white dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3 shadow-md">
                <div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-1.5">
                  <span class="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                    <Receipt :size="14" />
                    <span>Customer Ledger Balance Reconciliation</span>
                  </span>
                  <span class="text-slate-500 dark:text-slate-400 font-mono text-[11px]">Party: {{ posForm.customer || 'Select Party' }}</span>
                </div>

                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center font-mono">
                  <div class="p-2.5 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
                    <span class="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block">Previous Balance</span>
                    <span class="text-xs font-bold text-slate-900 dark:text-white block mt-0.5">PKR {{ previousCustomerLedgerBalance.toLocaleString() }}</span>
                  </div>
                  <div class="p-2.5 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
                    <span class="text-[10px] uppercase font-bold text-blue-600 dark:text-blue-400 block">(+) This Invoice</span>
                    <span class="text-xs font-bold text-blue-700 dark:text-blue-300 block mt-0.5">PKR {{ computedSaleGrandTotal.toLocaleString() }}</span>
                  </div>
                  <div class="p-2.5 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
                    <span class="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 block">(-) Received</span>
                    <span class="text-xs font-bold text-emerald-700 dark:text-emerald-300 block mt-0.5">PKR {{ Number(posForm.receivedAmount || 0).toLocaleString() }}</span>
                  </div>
                  <div class="p-2.5 bg-amber-50 dark:bg-amber-950/60 rounded-lg border border-amber-200 dark:border-amber-500/40">
                    <span class="text-[10px] uppercase font-bold text-amber-700 dark:text-amber-300 block">Total Outstanding</span>
                    <span class="text-xs font-black text-amber-800 dark:text-amber-400 block mt-0.5">PKR {{ calculatedFinalBalance.toLocaleString() }}</span>
                  </div>
                </div>
              </div>

              <!-- Payment Type & Description -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div class="bg-white dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-800 p-3 shadow-xs">
                  <div class="flex items-center justify-between mb-1.5">
                    <label class="text-slate-700 dark:text-slate-400 font-bold text-xs">Payment Mode</label>
                    <button
                      type="button"
                      @click="showAddSalePaymentMethodModal = true"
                      class="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-500/40 px-2 py-0.5 rounded cursor-pointer flex items-center gap-1 transition-colors"
                      title="Add Custom Payment Method"
                    >
                      <Plus :size="12" />
                      <span>Add Method</span>
                    </button>
                  </div>
                  <select
                    v-model="posForm.paymentType"
                    class="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-900 dark:text-white font-bold text-xs focus:border-emerald-500 focus:outline-none cursor-pointer"
                  >
                    <option v-for="m in paymentMethodsList" :key="m" :value="m">{{ m }}</option>
                  </select>
                </div>
                <div class="bg-white dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-800 p-3 shadow-xs">
                  <label class="text-slate-700 dark:text-slate-400 block mb-1.5 font-bold text-xs">Notes / Invoice Terms</label>
                  <input
                    v-model="posForm.description"
                    type="text"
                    placeholder="Enter warranty notes, delivery details..."
                    class="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-900 dark:text-white text-xs focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <!-- RIGHT COLUMN (5 Cols): Vyapar Financial Summary -->
            <div class="lg:col-span-5 bg-white dark:bg-slate-900/95 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 shadow-md flex flex-col justify-between">
              <div class="space-y-2">
                <!-- Subtotal -->
                <div class="flex items-center justify-between text-xs py-1 border-b border-slate-200 dark:border-slate-800/80">
                  <span class="text-slate-600 dark:text-slate-400 font-bold">Subtotal</span>
                  <span class="font-mono font-bold text-slate-900 dark:text-white">PKR {{ computedSaleSubtotal.toLocaleString() }}</span>
                </div>

                <!-- Discount -->
                <div class="flex items-center justify-between text-xs py-1 border-b border-slate-200 dark:border-slate-800/80">
                  <span class="text-slate-600 dark:text-slate-400">Discount (PKR)</span>
                  <input
                    v-model.number="posForm.discount"
                    type="number"
                    min="0"
                    placeholder="0"
                    class="w-28 text-right bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded px-2 py-1 text-slate-900 dark:text-white font-mono text-xs focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <!-- Tax (Only when Tax/HSN enabled or non-zero) -->
                <div v-if="showSaleTaxColumn || computedSaleTaxTotal > 0" class="flex items-center justify-between text-xs py-1 border-b border-slate-200 dark:border-slate-800/80">
                  <span class="text-slate-600 dark:text-slate-400">Sales Tax</span>
                  <span class="font-mono text-amber-600 dark:text-amber-300 font-bold">+ PKR {{ computedSaleTaxTotal.toLocaleString() }}</span>
                </div>

                <!-- Round Off -->
                <div class="flex items-center justify-between text-xs py-1 border-b border-slate-200 dark:border-slate-800/80">
                  <label class="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 cursor-pointer">
                    <input type="checkbox" v-model="posForm.roundOff" class="rounded border-slate-300 dark:border-slate-700" />
                    <span>Round Off</span>
                  </label>
                  <span class="font-mono text-slate-500 dark:text-slate-400">PKR {{ computedSaleRoundOffAmount }}</span>
                </div>

                <!-- TOTAL -->
                <div class="p-3 bg-emerald-50/80 dark:bg-slate-950 rounded-lg border border-emerald-300 dark:border-emerald-500/40 flex items-center justify-between">
                  <span class="font-black uppercase tracking-wider text-xs text-emerald-800 dark:text-emerald-400">Total Invoice Amount</span>
                  <span class="font-mono font-black text-lg sm:text-xl text-emerald-700 dark:text-emerald-400">PKR {{ computedSaleGrandTotal.toLocaleString() }}</span>
                </div>

                <!-- Received -->
                <div class="flex items-center justify-between gap-2 text-xs py-1 pt-2">
                  <div class="flex items-center gap-2 shrink-0">
                    <span class="text-slate-700 dark:text-slate-300 font-bold whitespace-nowrap">Received (PKR)</span>
                    <label class="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-600/40 px-2 py-0.5 rounded select-none hover:bg-emerald-100 transition-colors">
                      <input
                        type="checkbox"
                        v-model="isSaleFullyPaidChecked"
                        class="w-3.5 h-3.5 rounded text-emerald-600 bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 focus:ring-emerald-500 cursor-pointer"
                      />
                      <span>Paid</span>
                    </label>
                  </div>
                  <input
                    v-model.number="posForm.receivedAmount"
                    type="number"
                    min="0"
                    placeholder="0"
                    class="w-36 text-right bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-emerald-600 dark:text-emerald-400 font-mono font-bold text-xs focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <!-- Balance Due -->
                <div class="flex items-center justify-between text-xs py-2 px-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg border border-amber-200 dark:border-amber-500/30">
                  <span class="font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider">Balance Due</span>
                  <span class="font-mono font-black text-sm text-amber-700 dark:text-amber-400">PKR {{ computedSaleBalanceDue.toLocaleString() }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ══════════════════════════════════════════════════════════════
             FOOTER ACTIONS: Close, Share, Save (Vyapar Desktop Style)
        ══════════════════════════════════════════════════════════════ -->
        <div class="px-3 sm:px-5 py-3 bg-slate-100 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div class="flex items-center gap-2">
            <button
              type="button"
              @click="uiStore.closeSaleModal"
              class="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors"
            >
              Cancel
            </button>
            <button
              v-if="uiStore.editingSaleData"
              type="button"
              @click="handleDeleteSale"
              class="btn btn-secondary text-rose-500 hover:text-rose-400 border-rose-500/30 hover:border-rose-500/60 font-bold text-xs px-3.5 py-2 flex items-center gap-1.5 cursor-pointer shadow-sm"
              title="Delete this sale invoice"
            >
              <Trash2 :size="14" />
              <span>Delete Invoice</span>
            </button>
          </div>

          <div class="flex items-center gap-2 sm:gap-3 flex-wrap">
            <button
              type="button"
              @click="handlePreviewInvoice"
              class="btn btn-secondary text-xs font-bold px-3 sm:px-4 py-2 flex items-center gap-1.5 cursor-pointer shadow-sm hover:border-emerald-500 transition-colors"
              title="Preview Sales Invoice with Machine Codes & Serial Numbers"
            >
              <Eye :size="14" class="text-emerald-500" />
              <span>Preview Invoice</span>
            </button>

            <button
              type="button"
              :disabled="isSubmittingSale"
              @click="handleProcessSale(true)"
              class="btn btn-secondary text-xs font-bold px-3 sm:px-4 py-2 flex items-center gap-1.5 cursor-pointer shadow-sm text-emerald-700 dark:text-emerald-400 border-emerald-400/60 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 disabled:opacity-50"
              title="Save Invoice & open direct WhatsApp message to this party"
            >
              <span>💬 Save &amp; WhatsApp</span>
            </button>

            <button
              type="submit"
              :disabled="isSubmittingSale"
              class="btn btn-primary bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black text-xs sm:text-sm px-4 sm:px-6 py-2.5 rounded-lg shadow-lg flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle :size="16" />
              <span>{{ isSubmittingSale ? 'Saving...' : (uiStore.editingSaleData ? 'Update & Save Sale Invoice' : 'Save & Dispatch Invoice') }}</span>
            </button>
          </div>
        </div>
      </form>

      <!-- ══════════════════════════════════════════════════════════════
           POPUP: Dedicated Sale Serial Number Modal (Machine Code & Serial #)
      ══════════════════════════════════════════════════════════════ -->
      <Teleport to="body">
        <div
          v-if="showSaleSerialModal"
          class="fixed inset-0 z-[99999] flex items-center justify-center p-2 sm:p-3 animate-in fade-in duration-150"
          style="position: fixed !important; top: 0 !important; left: 0 !important; right: 0 !important; bottom: 0 !important; width: 100vw !important; height: 100vh !important; z-index: 99999 !important; background-color: rgba(15, 23, 42, 0.75) !important; backdrop-filter: blur(8px) !important; -webkit-backdrop-filter: blur(8px) !important; display: flex !important; align-items: center !important; justify-content: center !important; padding: 12px !important; box-sizing: border-box !important;"
          @click.self="closeSaleSerialModal"
        >
          <div
            class="w-full rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden flex flex-col bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 animate-in zoom-in-95 duration-150 relative"
            style="width: 95% !important; max-width: 520px !important; max-height: calc(100vh - 24px) !important; height: auto !important; margin: auto !important; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.35) !important; display: flex !important; flex-direction: column !important;"
          >
            <!-- Serial Modal Header -->
            <div class="px-5 py-3.5 bg-slate-50 dark:bg-[#090d16] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
              <div>
                <h3 class="text-base font-black text-slate-900 dark:text-white leading-tight">Sale Item - SERIAL NUM & MACHINE CODE</h3>
                <p class="text-xs text-emerald-600 dark:text-emerald-400 font-bold mt-0.5 uppercase tracking-wide truncate max-w-xs">
                  {{ activeSaleProductName || 'Equipment Product' }}
                </p>
              </div>
              <button @click="closeSaleSerialModal" class="text-slate-400 hover:text-slate-600 dark:hover:text-white text-lg font-bold">✕</button>
            </div>

            <!-- Serial Modal Body (flex-1 min-h-0 overflow-y-auto for smooth scrolling) -->
            <div
              class="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-3.5 text-xs bg-white dark:bg-[#0f172a] custom-scrollbar"
              style="overflow-y: auto !important; max-height: calc(100vh - 140px) !important;"
            >
              
              <!-- 1. Sequential Machine Range Generator (Unlimited Batch) -->
              <div class="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div class="flex items-center justify-between text-[11px] font-bold">
                  <span class="text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Layers :size="13" class="text-emerald-600 dark:text-emerald-400" />
                    <span class="tracking-wide">Machine Range Generator</span>
                    <span class="badge badge-success text-[8px] py-0 px-1 font-mono uppercase">Unlimited</span>
                  </span>
                  <button
                    type="button"
                    @click="generateSaleSequentialSerials"
                    class="text-emerald-700 dark:text-emerald-300 hover:text-emerald-800 font-bold text-[10px] flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-500/40 px-2.5 py-1 rounded cursor-pointer transition-colors shadow-sm"
                  >
                    ⚡ Generate Range ({{ saleRangeCount }} Units)
                  </button>
                </div>

                <div class="grid grid-cols-2 gap-2.5">
                  <div>
                    <label class="text-[10px] text-slate-600 dark:text-slate-400 font-bold block mb-0.5">Starting Machine Code *</label>
                    <input
                      v-model="saleSerialGenerator.startCode"
                      type="text"
                      placeholder="Start code (e.g. 101)"
                      class="w-full rounded px-2.5 py-1.5 bg-white dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-emerald-500 placeholder:text-slate-400"
                    />
                  </div>
                  <div>
                    <label class="text-[10px] text-slate-600 dark:text-slate-400 font-bold block mb-0.5">Ending Machine Code *</label>
                    <input
                      v-model="saleSerialGenerator.endCode"
                      type="text"
                      placeholder="End code (e.g. 110)"
                      class="w-full rounded px-2.5 py-1.5 bg-white dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-emerald-500 placeholder:text-slate-400"
                    />
                  </div>
                </div>
                <div class="flex items-center justify-between text-[10px] font-mono pt-0.5">
                  <span class="text-teal-600 dark:text-teal-400 font-bold truncate">
                    {{ previewSaleRangeSummary }}
                  </span>
                  <span class="text-slate-400 shrink-0 ml-2 font-normal">Auto-increments next machine code</span>
                </div>
              </div>

              <!-- 2. Enter Unit (Machine Code & Serial Number) -->
              <div class="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div class="flex items-center justify-between font-bold text-slate-700 dark:text-slate-300">
                  <span class="flex items-center gap-1.5">
                    <span>Enter Unit Identification</span>
                    <span class="text-[10px] text-teal-600 dark:text-teal-400 font-mono font-normal">(Machine Code & Serial #)</span>
                  </span>
                  <span class="font-mono text-emerald-600 dark:text-emerald-300 font-black">
                    {{ activeSaleRowSerials.length }}/{{ activeSaleRow?.qty || 1 }} Entered
                  </span>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <!-- Machine Code Field -->
                  <div class="sm:col-span-5">
                    <div class="flex items-center justify-between mb-0.5">
                      <label class="text-[10px] text-slate-600 dark:text-slate-400 font-bold">Machine Code</label>
                      <span class="text-[9px] text-teal-600 dark:text-teal-400 font-mono font-bold">Auto</span>
                    </div>
                    <input
                      v-model="newSaleMachineCodeInputText"
                      type="text"
                      :placeholder="nextSaleMachineCodePlaceholder"
                      @keyup.enter="commitSaleNewSerial"
                      class="w-full rounded-lg px-3 py-2 bg-white dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500 placeholder:text-slate-400"
                    />
                  </div>

                  <!-- Serial Number Field + Camera + Add -->
                  <div class="sm:col-span-7">
                    <label class="text-[10px] text-slate-600 dark:text-slate-400 font-bold block mb-0.5">Serial Number</label>
                    <div class="flex items-center gap-1.5">
                      <input
                        ref="saleSerialInputRef"
                        v-model="newSaleSerialInputText"
                        type="text"
                        placeholder="Enter / Scan Serial #"
                        @keyup.enter="commitSaleNewSerial"
                        class="flex-1 rounded-lg px-3 py-2 bg-white dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-blue-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                      />
                      <button
                        type="button"
                        @click="openSaleSerialCameraScanner"
                        class="w-9 h-8 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg flex items-center justify-center font-bold shadow-md cursor-pointer shrink-0"
                        title="Scan Serial Barcode with Camera"
                      >
                        <Camera :size="15" />
                      </button>
                      <button
                        type="button"
                        @click="commitSaleNewSerial"
                        class="w-9 h-8 bg-blue-600 hover:bg-blue-500 text-white rounded-lg flex items-center justify-center font-bold shadow-md cursor-pointer shrink-0"
                        title="Add Unit (Machine Code + Serial Number)"
                      >
                        <Check :size="16" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 3. Registered / Assigned Units List (Shows Machine Code AND Serial Number) -->
              <div class="space-y-1.5">
                <div class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center justify-between">
                  <span>Assigned Units for Sale ({{ activeSaleRowSerials.length }}):</span>
                  <span class="font-mono text-emerald-600 dark:text-emerald-400 font-bold">{{ activeSaleRowSerials.length }} / {{ activeSaleRow?.qty || 1 }}</span>
                </div>

                <div
                  class="space-y-1.5 overflow-y-auto pr-1 custom-scrollbar"
                  style="max-height: 165px !important; overflow-y: auto !important;"
                >
                  <div
                    v-for="(s, sIdx) in activeSaleRowSerials"
                    :key="sIdx"
                    class="flex items-center justify-between p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#1e293b] hover:border-emerald-500/60 transition-colors gap-2"
                  >
                    <div class="flex items-center gap-2 flex-1 min-w-0 flex-wrap sm:flex-nowrap">
                      <span class="badge badge-purple text-[9px] py-0.5 px-1.5 font-mono shrink-0">#{{ sIdx + 1 }}</span>
                      
                      <!-- Machine Code Editable Field -->
                      <div class="flex items-center gap-1 shrink-0">
                        <span class="text-slate-400 text-[10px] font-bold">MC:</span>
                        <input
                          v-model="s.machineCode"
                          type="text"
                          placeholder="Enter machine code..."
                          class="w-24 px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono font-bold text-xs text-purple-600 dark:text-purple-400 focus:outline-none focus:border-purple-500"
                        />
                      </div>

                      <!-- Serial Number Editable Field -->
                      <div class="flex items-center gap-1 flex-1 min-w-[140px]">
                        <span class="text-teal-600 dark:text-teal-400 text-[10px] font-bold">SN:</span>
                        <input
                          v-model="s.serialCode"
                          type="text"
                          placeholder="Enter / Scan Serial #"
                          class="w-full px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono font-bold text-xs text-slate-900 dark:text-white focus:outline-none focus:border-teal-500"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      @click="removeSaleSerialItem(sIdx)"
                      class="text-rose-500 hover:text-rose-700 font-bold p-1 text-xs shrink-0"
                      title="Remove unit"
                    >
                      ✕
                    </button>
                  </div>

                  <div v-if="activeSaleRowSerials.length === 0" class="p-4 text-center text-slate-500 dark:text-slate-400 italic bg-slate-50 dark:bg-slate-950/60 rounded-lg border border-dashed border-slate-300 dark:border-slate-800">
                    No serial numbers assigned yet. Select from available stock below or generate sequential units above.
                  </div>
                </div>
              </div>

              <!-- 4. Available In-Stock Serials (with Machine Code & Serial Number) -->
              <div class="space-y-1.5 pt-1 border-t border-slate-200 dark:border-slate-800">
                <div class="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  <span>Available Serials in {{ posForm.branch }}</span>
                  <span class="text-teal-600 dark:text-teal-400">{{ availableSerialsForActiveRow.length }} In Stock</span>
                </div>

                <div
                  class="space-y-1.5 overflow-y-auto pr-1 custom-scrollbar"
                  style="max-height: 140px !important; overflow-y: auto !important;"
                >
                  <div
                    v-for="s in availableSerialsForActiveRow"
                    :key="s.serialCode"
                    @click="toggleSaleSerialItem(s)"
                    :class="[
                      'flex items-center justify-between p-2 rounded-lg border transition-colors cursor-pointer select-none',
                      isSerialAssigned(s.serialCode)
                        ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/40'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#1e293b] hover:border-blue-500/60'
                    ]"
                  >
                    <div class="flex items-center gap-2.5 flex-1 min-w-0">
                      <input
                        type="checkbox"
                        :checked="isSerialAssigned(s.serialCode)"
                        @click.stop
                        @change="toggleSaleSerialItem(s)"
                        class="w-4 h-4 rounded text-blue-600 bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 focus:ring-blue-500 cursor-pointer"
                      />
                      <div class="flex items-center gap-2 min-w-0 flex-wrap">
                        <span class="font-mono font-bold text-slate-900 dark:text-white text-xs truncate">
                          <span class="text-slate-400 text-[10px] font-normal mr-1">SN:</span>{{ s.serialCode }}
                        </span>
                        <span v-if="s.machineCode" class="badge badge-purple text-[9px] py-0 px-1 font-mono">
                          MC: {{ s.machineCode }}
                        </span>
                      </div>
                    </div>

                    <span class="badge badge-success text-[9px] py-0 px-1 font-mono">In Stock</span>
                  </div>

                  <div v-if="availableSerialsForActiveRow.length === 0" class="p-4 text-center text-slate-500 dark:text-slate-400 italic bg-slate-50 dark:bg-slate-950/60 rounded-lg border border-dashed border-slate-300 dark:border-slate-800">
                    No available serial numbers found in {{ posForm.branch }} warehouse for this product.
                  </div>
                </div>
              </div>

            </div>

            <!-- Serial Modal Footer -->
            <div class="px-6 py-3.5 bg-slate-50 dark:bg-[#090d16] border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                @click="closeSaleSerialModal"
                class="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 font-bold text-xs transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                @click="saveSaleSerialModal"
                class="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      </Teleport>

      <!-- ══════════════════════════════════════════════════════════════
           POPUP: Official Sales Invoice / Bill Preview Modal
      ══════════════════════════════════════════════════════════════ -->
      <Teleport to="body">
        <div
          v-if="showInvoicePreviewModal"
          class="fixed inset-0 z-[99999] flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-150"
          style="position: fixed !important; top: 0 !important; left: 0 !important; right: 0 !important; bottom: 0 !important; width: 100vw !important; height: 100vh !important; z-index: 99999 !important; background-color: rgba(15, 23, 42, 0.75) !important; backdrop-filter: blur(8px) !important; -webkit-backdrop-filter: blur(8px) !important; display: flex !important; align-items: center !important; justify-content: center !important;"
          @click.self="showInvoicePreviewModal = false"
        >
          <div
            class="w-full rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 animate-in zoom-in-95 duration-150 relative"
            style="width: 95% !important; max-width: 860px !important; margin: auto !important; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.4) !important;"
          >
            <!-- Invoice Preview Header -->
            <div class="px-6 py-4 bg-slate-50 dark:bg-[#090d16] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
              <div class="flex items-center gap-2.5">
                <div class="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold">
                  <Receipt :size="18" />
                </div>
                <div>
                  <h3 class="text-base font-black text-slate-900 dark:text-white leading-tight">Sales Invoice Preview</h3>
                  <p class="text-xs text-slate-500 dark:text-slate-400 font-mono">
                    {{ posForm.invoiceNo || 'DRAFT-INVOICE' }} • {{ posForm.branch }} Depot
                  </p>
                </div>
              </div>

              <div class="flex items-center gap-2">
                <button
                  type="button"
                  @click="printInvoiceSlip"
                  class="btn btn-primary bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-3.5 py-1.5 flex items-center gap-1.5 rounded-lg shadow-sm cursor-pointer"
                  title="Print Invoice"
                >
                  <Printer :size="14" />
                  <span>Print Slip</span>
                </button>
                <button @click="showInvoicePreviewModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white text-lg font-bold ml-1">✕</button>
              </div>
            </div>

            <!-- Invoice Preview Body -->
            <div id="printableInvoiceSlip" class="flex-1 min-h-0 overflow-y-auto p-6 space-y-5 text-xs bg-white dark:bg-[#0f172a] custom-scrollbar">
              <!-- Top Metadata Box -->
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
                <div>
                  <span class="text-[10px] text-slate-400 block font-semibold uppercase">Customer / Hospital</span>
                  <strong class="text-slate-900 dark:text-white text-sm">{{ posForm.customer || 'Cash Customer' }}</strong>
                </div>
                <div>
                  <span class="text-[10px] text-slate-400 block font-semibold uppercase">Invoice Date</span>
                  <strong class="font-mono text-slate-800 dark:text-slate-200">{{ posForm.deliveryDate }}</strong>
                </div>
                <div>
                  <span class="text-[10px] text-slate-400 block font-semibold uppercase">Order Type</span>
                  <span class="badge badge-info text-[10px] font-mono">{{ posForm.orderType }}</span>
                </div>
                <div>
                  <span class="text-[10px] text-slate-400 block font-semibold uppercase">Payment Terms</span>
                  <span class="badge badge-success text-[10px] font-mono">{{ posForm.paymentTerms }}</span>
                </div>
              </div>

              <!-- Line Items Table with MACHINE CODE & SERIAL NUMBER -->
              <div>
                <div class="flex items-center justify-between mb-2">
                  <h4 class="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wide">
                    Equipment Line Items ({{ saleRows.length }})
                  </h4>
                  <span class="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                    {{ saleRows.reduce((sum, r) => sum + (Number(r.qty) || 0), 0) }} Total Units
                  </span>
                </div>

                <div class="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <table class="w-full text-left border-collapse">
                    <thead class="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 font-bold text-[10px] uppercase">
                      <tr>
                        <th class="py-2.5 px-3 w-10 text-center">#</th>
                        <th class="py-2.5 px-3">Product Description</th>
                        <th class="py-2.5 px-3">Machine Code & Serial Numbers</th>
                        <th class="py-2.5 px-3 w-16 text-center">Qty</th>
                        <th class="py-2.5 px-3 text-center">Unit Price</th>
                        <th class="py-2.5 px-3 text-center">Amount</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-200 dark:divide-slate-800">
                      <tr v-for="(row, idx) in saleRows" :key="idx" class="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                        <td class="py-2 px-3 text-center font-mono text-slate-400">{{ idx + 1 }}</td>
                        <td class="py-2 px-3">
                          <div class="font-bold text-slate-900 dark:text-white">{{ getProductName(row.productId) }}</div>
                          <div class="text-[10px] font-mono text-slate-400">SKU: {{ getProductSku(row.productId) }}</div>
                        </td>
                        <td class="py-2 px-3">
                          <div v-if="getRowSerialObjects(row).length > 0" class="flex flex-wrap gap-1">
                            <span
                              v-for="(s, sIdx) in getRowSerialObjects(row)"
                              :key="sIdx"
                              class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-mono"
                            >
                              <span class="text-purple-600 dark:text-purple-400 font-bold">{{ s.machineCode || '-' }}</span>
                              <span class="text-slate-400">/</span>
                              <span class="text-teal-600 dark:text-teal-400">{{ s.serialCode }}</span>
                            </span>
                          </div>
                          <span v-else class="text-[10px] text-slate-400 italic">No serials assigned</span>
                        </td>
                        <td class="py-2 px-3 text-center font-mono font-bold">{{ row.qty }}</td>
                        <td class="py-2 px-3 text-center font-mono">PKR {{ Number(row.unitPrice || 0).toLocaleString() }}</td>
                        <td class="py-2 px-3 text-center font-mono font-bold text-slate-900 dark:text-white">PKR {{ Number(row.amount || 0).toLocaleString() }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <!-- Summary Totals Grid -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div class="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 space-y-1 text-slate-500">
                  <div class="font-bold text-[10px] text-slate-700 dark:text-slate-300 uppercase">Verification & Quality</div>
                  <p class="text-[11px] leading-relaxed">
                    Serialized medical ultrasound & healthcare equipment verified against Depot Inventory database. Machine codes & serial numbers mapped.
                  </p>
                </div>

                <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div class="flex justify-between items-center">
                    <span class="text-slate-500">Subtotal:</span>
                    <span class="font-mono font-bold">PKR {{ computedSaleSubtotal.toLocaleString() }}</span>
                  </div>
                  <div class="flex justify-between items-center">
                    <span class="text-slate-500">Tax Total:</span>
                    <span class="font-mono text-amber-500">+ PKR {{ computedSaleTaxTotal.toLocaleString() }}</span>
                  </div>
                  <div v-if="posForm.discount" class="flex justify-between items-center text-rose-500">
                    <span>Discount:</span>
                    <span class="font-mono">- PKR {{ Number(posForm.discount).toLocaleString() }}</span>
                  </div>
                  <div class="flex justify-between items-center pt-2 border-t border-slate-200 dark:border-slate-700 text-sm font-black text-slate-900 dark:text-white">
                    <span>Grand Total:</span>
                    <span class="font-mono text-emerald-600 dark:text-emerald-400">PKR {{ computedSaleGrandTotal.toLocaleString() }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Footer -->
            <div class="px-6 py-3 bg-slate-50 dark:bg-[#090d16] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
              <span class="text-[10px] text-slate-400 font-mono">Status: Ready for Dispatch & Print</span>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  @click="showInvoicePreviewModal = false"
                  class="btn btn-secondary text-xs px-4 py-1.5"
                >
                  Close
                </button>
                <button
                  type="button"
                  @click="shareInvoiceOnWhatsApp()"
                  class="btn btn-secondary text-xs font-bold px-3.5 py-1.5 flex items-center gap-1.5 cursor-pointer text-emerald-700 dark:text-emerald-400 border-emerald-400/60"
                  title="Send invoice directly to party on WhatsApp"
                >
                  <span>💬 WhatsApp</span>
                </button>
                <button
                  type="button"
                  @click="printInvoiceSlip"
                  class="btn btn-primary bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-1.5 flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer :size="14" />
                  <span>Print Invoice</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </Teleport>

      <!-- ══════════════════════════════════════════════════════════════
           POPUP: + Add New Party Modal
      ══════════════════════════════════════════════════════════════ -->
      <Teleport to="body">
        <div
          v-if="showAddPartyModal"
          class="fixed inset-0 z-[99999] flex items-center justify-center p-3 animate-in fade-in duration-150"
          style="position: fixed !important; top: 0 !important; left: 0 !important; right: 0 !important; bottom: 0 !important; width: 100vw !important; height: 100vh !important; z-index: 99999 !important; background-color: rgba(15, 23, 42, 0.7) !important; backdrop-filter: blur(8px) !important; -webkit-backdrop-filter: blur(8px) !important; display: flex !important; align-items: center !important; justify-content: center !important;"
          @click.self="showAddPartyModal = false"
        >
          <div
            class="w-full rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden flex flex-col bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 animate-in zoom-in-95 duration-150 relative"
            style="width: 92% !important; max-width: 540px !important; margin: auto !important; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.35) !important;"
          >
            <!-- Modal Header -->
            <div class="px-6 py-4 bg-slate-50 dark:bg-[#090d16] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div class="flex items-center gap-2 text-slate-900 dark:text-white font-black text-sm">
                <Users :size="17" class="text-emerald-500" />
                <span>Add Party (Customer / Supplier / Vendor)</span>
              </div>
              <button type="button" @click="showAddPartyModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white font-bold text-lg">✕</button>
            </div>

            <!-- Modal Body -->
            <div class="p-6 space-y-4 text-xs bg-white dark:bg-[#0f172a]">
              <!-- PARTY NAME * -->
              <div>
                <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Party / Account Name *</label>
                <input
                  v-model="newParty.name"
                  type="text"
                  placeholder="e.g. Shifa International / Waheed & Sons"
                  class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-emerald-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>

              <!-- PARTY TYPE & BRANCH / CITY -->
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Party Type</label>
                  <select
                    v-model="newParty.type"
                    class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    <optgroup label="Sales Parties (Customers)">
                      <option value="Customer (Debtor)">Customer (Debtor)</option>
                      <option value="Hospital / Clinic">Hospital / Clinic</option>
                      <option value="Diagnostic Center / Lab">Diagnostic Center / Lab</option>
                      <option value="Doctor / Medical Specialist">Doctor / Medical Specialist</option>
                      <option value="Institutional Client / Govt">Institutional Client / Govt</option>
                      <option value="Commercial Reseller">Commercial Reseller</option>
                    </optgroup>
                    <optgroup label="Purchase Parties (Vendors / Suppliers)">
                      <option value="Supplier / Exporter (Creditor)">Supplier / Exporter (Creditor)</option>
                      <option value="OEM Manufacturer">OEM Manufacturer</option>
                      <option value="Local Vendor">Local Vendor</option>
                      <option value="Distributor">Distributor</option>
                      <option value="Clearing Agent / Freight Forwarder">Clearing Agent / Freight Forwarder</option>
                    </optgroup>
                  </select>
                </div>

                <div>
                  <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Branch / City</label>
                  <div v-if="!authStore.isSuperAdmin" class="w-full rounded-lg px-3.5 py-2.5 bg-slate-100 dark:bg-[#1e293b] text-emerald-600 dark:text-emerald-400 font-bold text-xs border border-slate-300 dark:border-slate-700 flex items-center justify-between min-h-[38px]">
                    <span class="flex items-center gap-1.5">
                      <span>📍</span>
                      <span>{{ authStore.userBranch || posForm.branch || (authStore.isSuperAdmin ? 'Peshawar' : 'Lahore') }}</span>
                    </span>
                    <span class="text-[10px] text-slate-400 font-normal">(Locked)</span>
                  </div>
                  <select
                    v-else
                    v-model="newParty.branch"
                    class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-emerald-500 cursor-pointer min-h-[38px]"
                  >
                    <option value="Peshawar">Peshawar Head Office</option>
                    <option value="Peshawar Workshop">Peshawar Workshop</option>
                    <option value="Lahore">Lahore Branch</option>
                    <option value="Multan">Multan Branch</option>
                    <option value="Islamabad">Islamabad Branch</option>
                    <option value="Karachi">Karachi Branch</option>
                  </select>
                </div>
              </div>

              <!-- PHONE NUMBER & EMAIL -->
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Phone Number</label>
                  <input
                    v-model="newParty.phone"
                    type="text"
                    placeholder="+92 300 1234567"
                    class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-medium text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-emerald-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  />
                </div>

                <div>
                  <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Email</label>
                  <input
                    v-model="newParty.email"
                    type="email"
                    placeholder="accounts@clinic.com"
                    class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-medium text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-emerald-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  />
                </div>
              </div>

              <!-- CREDIT LIMIT & OPENING BALANCE -->
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Credit Limit (PKR)</label>
                  <input
                    v-model.number="newParty.baseCreditLimit"
                    type="number"
                    placeholder="1000000"
                    class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-emerald-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  />
                </div>

                <div>
                  <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Opening Balance (PKR)</label>
                  <input
                    v-model.number="newParty.openingBalance"
                    type="number"
                    placeholder="0"
                    class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-emerald-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  />
                </div>
              </div>

              <!-- ADDRESS / NOTES -->
              <div>
                <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Address / Notes</label>
                <textarea
                  v-model="newParty.address"
                  rows="2"
                  placeholder="Full clinic address..."
                  class="w-full rounded-lg px-3.5 py-2 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-emerald-500 placeholder:text-slate-400 dark:placeholder:text-slate-500 resize-none"
                ></textarea>
              </div>
            </div>

            <!-- Modal Footer -->
            <div class="px-6 py-3.5 bg-slate-50 dark:bg-[#090d16] border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
              <button
                type="button"
                @click="showAddPartyModal = false"
                class="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 font-bold text-xs transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                :disabled="isSavingParty"
                @click="handleSaveNewParty"
                class="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <RefreshCw v-if="isSavingParty" :size="13" class="animate-spin" />
                <span>{{ isSavingParty ? 'Saving Party...' : 'Save Party' }}</span>
              </button>
            </div>
          </div>
        </div>
      </Teleport>

      <!-- ══════════════════════════════════════════════════════════════
           POPUP: + Add Payment Method Modal (Sales)
      ══════════════════════════════════════════════════════════════ -->
      <Teleport to="body">
        <div
          v-if="showAddSalePaymentMethodModal"
          class="fixed inset-0 z-[99999] flex items-center justify-center p-3 animate-in fade-in duration-150"
          style="position: fixed !important; top: 0 !important; left: 0 !important; right: 0 !important; bottom: 0 !important; width: 100vw !important; height: 100vh !important; z-index: 99999 !important; background-color: rgba(15, 23, 42, 0.7) !important; backdrop-filter: blur(8px) !important; -webkit-backdrop-filter: blur(8px) !important; display: flex !important; align-items: center !important; justify-content: center !important;"
          @click.self="showAddSalePaymentMethodModal = false"
        >
          <div
            class="w-full rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden flex flex-col bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 animate-in zoom-in-95 duration-150 relative"
            style="width: 92% !important; max-width: 480px !important; margin: auto !important; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.35) !important;"
          >
            <div class="px-6 py-4 bg-slate-50 dark:bg-[#090d16] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div class="flex items-center gap-2 text-slate-900 dark:text-white font-black text-sm">
                <CreditCard :size="17" class="text-emerald-500" />
                <span>Add Payment Method</span>
              </div>
              <button type="button" @click="showAddSalePaymentMethodModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white font-bold text-lg">✕</button>
            </div>

            <div class="p-6 space-y-4 text-xs bg-white dark:bg-[#0f172a]">
              <div>
                <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Payment Method Name *</label>
                <input
                  v-model="newSalePaymentMethodName"
                  type="text"
                  placeholder="e.g. Meezan Bank (Sales A/C 9901) or EasyPaisa"
                  @keyup.enter="handleSaveSalePaymentMethod"
                  class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-emerald-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>

              <div>
                <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Method Type / Channel</label>
                <select
                  v-model="newSalePaymentMethodType"
                  class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  <option value="Bank Account">Bank Account / Direct Transfer</option>
                  <option value="Cash Counter">Cash Counter / Till</option>
                  <option value="Digital Wallet">Digital Wallet (JazzCash / EasyPaisa / Raast)</option>
                  <option value="Cheque / Pay Order">Cheque / Pay Order</option>
                  <option value="Credit Terms">Customer Credit Terms</option>
                </select>
              </div>
            </div>

            <div class="px-6 py-3.5 bg-slate-50 dark:bg-[#090d16] border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
              <button
                type="button"
                @click="showAddSalePaymentMethodModal = false"
                class="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 font-bold text-xs transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                @click="handleSaveSalePaymentMethod"
                class="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                Save Method
              </button>
            </div>
          </div>
        </div>
      </Teleport>

      <!-- ══════════════════════════════════════════════════════════════
           POPUP: + Add New Equipment Modal (Sales)
      ══════════════════════════════════════════════════════════════ -->
      <Teleport to="body">
        <div
          v-if="showAddProductModal"
          class="fixed inset-0 z-[99999] flex items-center justify-center p-3 animate-in fade-in duration-150"
          style="position: fixed !important; top: 0 !important; left: 0 !important; right: 0 !important; bottom: 0 !important; width: 100vw !important; height: 100vh !important; z-index: 99999 !important; background-color: rgba(15, 23, 42, 0.7) !important; backdrop-filter: blur(8px) !important; -webkit-backdrop-filter: blur(8px) !important; display: flex !important; align-items: center !important; justify-content: center !important;"
          @click.self="showAddProductModal = false"
        >
          <div
            class="w-full rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden flex flex-col bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 animate-in zoom-in-95 duration-150 relative"
            style="width: 92% !important; max-width: 560px !important; margin: auto !important; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.35) !important;"
          >
            <div class="px-6 py-4 bg-slate-50 dark:bg-[#090d16] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div class="flex items-center gap-2 text-slate-900 dark:text-white font-black text-sm">
                <Package :size="17" class="text-emerald-500" />
                <span>Add New Equipment Product</span>
              </div>
              <button type="button" @click="showAddProductModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white font-bold text-lg">✕</button>
            </div>

            <div class="p-6 space-y-4 text-xs bg-white dark:bg-[#0f172a]">
              <div>
                <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Equipment Product Name *</label>
                <input
                  v-model="newProductObj.name"
                  type="text"
                  placeholder="e.g. 10 Inch Portable Ultrasound Scanner System"
                  class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-emerald-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>

              <div>
                <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Category</label>
                <select
                  v-model="newProductObj.category"
                  class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  <option value="">Select Category (Optional)</option>
                  <option v-for="cat in dataStore.productCategories" :key="cat" :value="cat">{{ cat }}</option>
                </select>
              </div>
            </div>

            <div class="px-6 py-3.5 bg-slate-50 dark:bg-[#090d16] border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
              <button
                type="button"
                @click="showAddProductModal = false"
                class="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 font-bold text-xs transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                @click="handleSaveNewProduct"
                class="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                Save Equipment
              </button>
            </div>
          </div>
        </div>
      </Teleport>

      <!-- ══════════════════════════════════════════════════════════════
           OPTICAL CAMERA BARCODE SCANNER (Live Camera Viewfinder)
      ══════════════════════════════════════════════════════════════ -->
      <BarcodeScannerModal
        :show="showSaleCameraScanner"
        @close="showSaleCameraScanner = false"
        @scan="handleSaleCameraBarcodeScanned"
      />

    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useDataStore } from '@/stores/dataStore'
import { useAuthStore } from '@/stores/authStore'
import { useUiStore } from '@/stores/uiStore'
import { getCustomItemCode } from '@/utils/itemDisplay'
import {
  ShoppingCart,
  Eye,
  EyeOff,
  Plus,
  Search,
  ChevronDown,
  Receipt,
  CheckCircle,
  UserPlus,
  Check,
  CreditCard,
  Package,
  Trash2,
  Camera,
  Layers,
  Printer,
  RefreshCw,
  Calendar
} from 'lucide-vue-next'
import BarcodeScannerModal from '@/components/BarcodeScannerModal.vue'

const dataStore = useDataStore()
const authStore = useAuthStore()
const uiStore = useUiStore()

const showSaleCameraScanner = ref(false)
const saleCameraScannerTarget = ref('product') // 'product' or 'serial'
const isPosCustomerDropdownOpen = ref(false)
const posPartySearchQuery = ref('')
const showAddPartyModal = ref(false)
const isSavingParty = ref(false)

// ── Equipment Product Modal State (Sales) ──
const showAddProductModal = ref(false)
const activeProductRowIndex = ref(0)
const newProductObj = ref({
  name: '',
  category: '',
  sku: '',
  costPrice: '',
  sellingPrice: '',
  stockQty: '',
  minStock: '',
  branch: ''
})

// ── Supplier / Vendor Rows Bar State (Same as Purchase Modal) ──
const addPartyTargetSupplierRowIndex = ref(null)
const activeSupplierRowIndex = ref(0)
const supplierRows = ref([{ id: `sprov_${Date.now()}`, name: '' }])

const activeSupplierRow = computed(() => supplierRows.value[activeSupplierRowIndex.value] || supplierRows.value[0] || null)

const allRowSuppliers = computed(() => {
  const map = new Map()
  ;(dataStore.suppliers || []).forEach(s => {
    const name = typeof s === 'string' ? s : (s?.name || s?.companyName)
    if (name && name.trim()) {
      map.set(name.trim().toLowerCase(), { name: name.trim(), branch: (typeof s === 'object' ? s.branch : '') || 'Pakistan' })
    }
  })
  ;(dataStore.customers || []).forEach(c => {
    if (c?.name && !map.has(c.name.trim().toLowerCase())) {
      map.set(c.name.trim().toLowerCase(), { name: c.name.trim(), branch: c.branch || 'Pakistan' })
    }
  })
  return Array.from(map.values())
})

function createBlankSaleRow(sRow) {
  return {
    id: `srow_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
    productId: '',
    productSearchText: '',
    productObj: null,
    supplierRowId: sRow?.id || supplierRows.value[0]?.id || '',
    supplierName: (sRow?.name || '').trim(),
    qty: 0,
    unitPrice: 0,
    taxRate: 0,
    taxAmount: 0,
    amount: 0,
    serials: []
  }
}

function selectSupplierRow(idx) {
  activeSupplierRowIndex.value = idx
  const sRow = supplierRows.value[idx]
  if (sRow) {
    posForm.value.blSupplierName = (sRow.name || '').trim()
    const hasRows = saleRows.value.some(r => r.supplierRowId === sRow.id)
    if (!hasRows) {
      saleRows.value.push(createBlankSaleRow(sRow))
    }
  }
}

function syncSupplierRowName(sRow) {
  if (!sRow) return
  const cleanName = (sRow.name || '').trim()
  saleRows.value.forEach(r => {
    if (r.supplierRowId === sRow.id || (!r.supplierRowId && sRow.id === supplierRows.value[0]?.id)) {
      r.supplierName = cleanName
    }
  })
  const firstNamed = supplierRows.value.find(sr => (sr.name || '').trim())
  posForm.value.blSupplierName = cleanName || (firstNamed ? firstNamed.name.trim() : '')
}

function getSupplierRowItemCount(sRowId) {
  return saleRows.value.filter(r => (!r.supplierRowId && sRowId === supplierRows.value[0]?.id) || r.supplierRowId === sRowId).length
}

function getVisibleSaleRowNumber(targetRow) {
  const activeId = activeSupplierRow.value?.id
  const visible = saleRows.value.filter(r => !r.supplierRowId || r.supplierRowId === activeId)
  const pos = visible.indexOf(targetRow)
  return pos >= 0 ? pos + 1 : 1
}

function addSupplierRow() {
  const newSRow = { id: `sprov_${Date.now()}_${Math.floor(Math.random() * 1000)}`, name: '' }
  supplierRows.value.push(newSRow)
  activeSupplierRowIndex.value = supplierRows.value.length - 1
  saleRows.value.push(createBlankSaleRow(newSRow))
}

function removeSupplierRow(idx) {
  if (supplierRows.value.length > 1) {
    const removed = supplierRows.value[idx]
    supplierRows.value.splice(idx, 1)
    if (removed) {
      const remainingRows = saleRows.value.filter(r => r.supplierRowId !== removed.id)
      saleRows.value = remainingRows.length > 0 ? remainingRows : [createBlankSaleRow(supplierRows.value[0])]
    }
    if (activeSupplierRowIndex.value >= supplierRows.value.length) {
      activeSupplierRowIndex.value = Math.max(0, supplierRows.value.length - 1)
    }
    const curActive = supplierRows.value[activeSupplierRowIndex.value]
    posForm.value.blSupplierName = (curActive?.name || '').trim()
  }
}

function openAddSupplierForRow(rowIndex) {
  addPartyTargetSupplierRowIndex.value = rowIndex
  const currentBranch = posForm.value.branch || authStore.userBranch || (authStore.isSuperAdmin ? 'Peshawar' : 'Lahore')
  newParty.value = {
    name: '',
    type: 'Supplier / Exporter (Creditor)',
    branch: currentBranch,
    phone: '',
    email: '',
    baseCreditLimit: 1000000,
    openingBalance: 0,
    address: ''
  }
  showAddPartyModal.value = true
}

function openAddPartyModal() {
  addPartyTargetSupplierRowIndex.value = null
  const currentBranch = posForm.value.branch || authStore.userBranch || (authStore.isSuperAdmin ? 'Peshawar' : 'Lahore')
  newParty.value = {
    name: '',
    type: 'Customer (Debtor)',
    branch: currentBranch,
    phone: '',
    email: '',
    baseCreditLimit: 1000000,
    openingBalance: 0,
    address: ''
  }
  showAddPartyModal.value = true
}

const waitingForCreatedProduct = ref(false)

function openAddProductModal(rowIndex = 0) {
  activeProductRowIndex.value = rowIndex
  waitingForCreatedProduct.value = true
  uiStore.openAddEquipmentModal()
}

function handleExternalProductCreated(e) {
  if (!uiStore.showSaleModal || !waitingForCreatedProduct.value) return
  waitingForCreatedProduct.value = false
  const created = e?.detail
  if (created && saleRows.value[activeProductRowIndex.value]) {
    saleRows.value[activeProductRowIndex.value].productId = created.id || created._id
    onSaleProductSelect(saleRows.value[activeProductRowIndex.value])
  }
}

onMounted(() => {
  window.addEventListener('product-created', handleExternalProductCreated)
})

onBeforeUnmount(() => {
  window.removeEventListener('product-created', handleExternalProductCreated)
})

async function handleSaveNewProduct() {
  if (!newProductObj.value.name.trim()) {
    uiStore.showModal('Validation Error', 'Equipment Product Name is required.', 'warning')
    return
  }
  const name = newProductObj.value.name.trim()
  const targetBranch = !authStore.isSuperAdmin
    ? (posForm.value.branch || authStore.userBranch || 'Lahore')
    : (newProductObj.value.branch || posForm.value.branch || 'Peshawar')

  const createdProd = await dataStore.addProduct({
    sku: newProductObj.value.sku || '',
    name: name,
    category: newProductObj.value.category || 'General Equipment',
    division: 'Medimage Services',
    hsnCode: '',
    taxRatio: 0,
    allocationCity: targetBranch,
    allocationCities: [targetBranch],
    costPrice: Number(newProductObj.value.costPrice) || 0,
    sellingPrice: Number(newProductObj.value.sellingPrice) || 0,
    stockQty: Number(newProductObj.value.stockQty) || 0,
    minStock: Number(newProductObj.value.minStock) || 0,
    image: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=300&q=80'
  }, authStore.user)

  if (saleRows.value[activeProductRowIndex.value]) {
    saleRows.value[activeProductRowIndex.value].productId = createdProd.id || createdProd._id
    onSaleProductSelect(saleRows.value[activeProductRowIndex.value])
  }

  showAddProductModal.value = false
  uiStore.showToast(`Equipment "${name}" registered for ${targetBranch}!`, 'success')
}

// ── Payment Methods State & Modal (Sales) ──
const paymentMethodsList = ref([
  'Cash Payment',
  'Bank Transfer (Meezan / HBL)',
  'Cheque / Pay Order',
  'Credit Terms (30 Days)',
  'Direct Online / Raast',
  'Digital Wallet'
])
const showAddSalePaymentMethodModal = ref(false)
const newSalePaymentMethodName = ref('')
const newSalePaymentMethodType = ref('Bank Account')

async function handleSaveSalePaymentMethod() {
  if (!newSalePaymentMethodName.value.trim()) {
    uiStore.showModal('Validation Error', 'Payment Method Name is required.', 'warning')
    return
  }
  const name = newSalePaymentMethodName.value.trim()
  if (!paymentMethodsList.value.includes(name)) {
    paymentMethodsList.value.push(name)
  }
  await dataStore.addPaymentMethod(name, authStore.user)
  posForm.value.paymentType = name
  showAddSalePaymentMethodModal.value = false
  uiStore.showToast(`Payment method "${name}" added and selected!`, 'success')
  newSalePaymentMethodName.value = ''
}

async function handleDeleteSale() {
  if (!uiStore.editingSaleData) return
  const invNo = posForm.value.invoiceNo || uiStore.editingSaleData.invoiceNo || uiStore.editingSaleData.id
  const confirmed = await uiStore.showConfirm(
    'Delete Sale Invoice?',
    `Are you sure you want to permanently delete Sale Invoice "${invNo}"? This will return mapped serials to stock and remove the invoice from the database.`
  )
  if (!confirmed) return

  try {
    const res = await dataStore.deleteSalesInvoice(invNo, authStore.user)
    if (res && res.success === false) {
      const altId = uiStore.editingSaleData._id || uiStore.editingSaleData.id
      if (altId && altId !== invNo) {
        const res2 = await dataStore.deleteSalesInvoice(altId, authStore.user)
        if (res2 && res2.success) {
          uiStore.closeSaleModal()
          uiStore.showToast(`Sale invoice ${invNo} deleted successfully!`, 'info')
          return
        }
      }
      uiStore.showModal('Delete Failed', res.message || 'Invoice could not be found.', 'warning')
      return
    }
    uiStore.closeSaleModal()
    uiStore.showToast(`Sale invoice ${invNo} deleted successfully!`, 'info')
  } catch (err) {
    uiStore.showModal('Delete Failed', err.message || 'Failed to delete sale invoice.', 'danger')
  }
}

const posForm = ref({
  invoiceNo: '',
  customerPhone: '',
  partyName: '',
  orderType: 'Invoice',
  customer: '',
  branch: authStore.userBranch || (authStore.isSuperAdmin ? 'Peshawar' : 'Lahore'),
  deliveryDate: new Date().toISOString().substring(0, 10),
  paymentTerms: 'Due on Receipt',
  paymentType: 'Cash Payment',
  blNumber: '',
  blSupplierName: '',
  blPartyName: '',
  description: '',
  discount: 0,
  roundOff: false,
  receivedAmount: 0
})

// ── Origin BL Typeable & Searchable Combobox State ──
const isBlDropdownOpen = ref(false)
const selectedOriginBlObj = ref(null)

const filteredBlList = computed(() => {
  const q = String(posForm.value.blNumber || '').trim().toLowerCase()
  const list = dataStore.blList || []
  if (!q) return list
  return list.filter(bl => 
    (bl.blNumber && bl.blNumber.toLowerCase().includes(q)) ||
    (bl.supplierName && bl.supplierName.toLowerCase().includes(q)) ||
    (bl.customer && bl.customer.toLowerCase().includes(q)) ||
    (bl.branch && bl.branch.toLowerCase().includes(q))
  )
})

function applyBlDataToSaleModal(bl, forcePopulateRows = false) {
  if (!bl) {
    selectedOriginBlObj.value = null
    posForm.value.blSupplierName = ''
    posForm.value.blPartyName = ''
    return
  }
  selectedOriginBlObj.value = bl
  const blNo = bl.blNumber || bl.containerNo || ''
  const suppName = (bl.supplierName || bl.supplier || bl.companyName || '').trim()
  const blParty = (bl.customer || bl.customerName || (Array.isArray(bl.customers) ? bl.customers.filter(Boolean).join(', ') : '') || '').trim()

  posForm.value.blSupplierName = suppName
  posForm.value.blPartyName = blParty
  if (blParty) {
    const primaryBlParty = blParty.split(',')[0].trim()
    if (primaryBlParty && (!posForm.value.customer || forcePopulateRows)) {
      posForm.value.customer = primaryBlParty
    }
    if (primaryBlParty && (!posForm.value.partyName || forcePopulateRows)) {
      posForm.value.partyName = primaryBlParty
    }
    const custMatch = (dataStore.customers || []).find(c => (c.name || '').trim().toLowerCase() === primaryBlParty.toLowerCase())
    if (custMatch?.phone && !posForm.value.customerPhone) {
      posForm.value.customerPhone = custMatch.phone
    }
  }

  if (bl.branch && authStore.isSuperAdmin) {
    posForm.value.branch = bl.branch
  }

  // Build supplier rows from BL supplierName / item supplierName (NOT BL customer/party)
  const blItems = Array.isArray(bl.items) && bl.items.length > 0 ? bl.items : []
  const uniqueSuppliers = []
  blItems.forEach(it => {
    const s = (it.supplierName || suppName || '').trim()
    if (s && !uniqueSuppliers.some(u => u.toLowerCase() === s.toLowerCase())) {
      uniqueSuppliers.push(s)
    }
  })
  if (uniqueSuppliers.length === 0 && suppName) {
    uniqueSuppliers.push(suppName)
  }

  const nextSupplierRows = uniqueSuppliers.length > 0
    ? uniqueSuppliers.map((name, sIdx) => ({ id: `sprov_bl_${Date.now()}_${sIdx}`, name }))
    : [{ id: `sprov_bl_${Date.now()}_0`, name: suppName || '' }]

  const findSupplierRowId = (name) => {
    const clean = (name || '').trim().toLowerCase()
    const match = nextSupplierRows.find(sr => sr.name.trim().toLowerCase() === clean)
    return (match || nextSupplierRows[0]).id
  }

  // Build product rows from BL items (or linked available serials if BL items array is empty)
  const resolvedRows = []

  if (blItems.length > 0) {
    blItems.forEach((it, idx) => {
      const prod = (dataStore.products || []).find(p =>
        (it.productId && p.id === it.productId) ||
        (it.sku && p.sku && p.sku.trim().toLowerCase() === String(it.sku).trim().toLowerCase()) ||
        (it.name && p.name && p.name.trim().toLowerCase() === String(it.name).trim().toLowerCase()) ||
        (it.productName && p.name && p.name.trim().toLowerCase() === String(it.productName).trim().toLowerCase())
      )
      const pName = prod?.name || it.name || it.productName || ''
      if (!pName) return
      const itemSupp = (it.supplierName || suppName || '').trim()
      const price = getLastCustomerProductSellingPrice(posForm.value.customer, prod || { id: it.productId, sku: it.sku, name: pName })
      resolvedRows.push({
        id: `srow_bl_${Date.now()}_${idx}`,
        productId: prod?.id || it.productId || '',
        productSearchText: pName,
        productName: pName,
        productObj: prod || null,
        supplierRowId: findSupplierRowId(itemSupp),
        supplierName: itemSupp,
        isSparePart: Boolean(prod?.isSparePart),
        qty: 0,
        unitPrice: price,
        costPrice: Number(prod?.costPrice || it.costPrice || it.unitCost || 0),
        taxRate: 0,
        taxAmount: 0,
        amount: 0,
        serials: []
      })
    })
  } else if (blNo) {
    // Fallback: group available serials linked to this BL by product
    const blLower = blNo.trim().toLowerCase()
    const linkedSerials = (dataStore.serials || []).filter(s =>
      (String(s.blNumber || '').trim().toLowerCase() === blLower || String(s.containerNo || '').trim().toLowerCase() === blLower) &&
      s.status === 'Available'
    )
    const prodMap = new Map()
    linkedSerials.forEach(s => {
      const prod = (dataStore.products || []).find(p => p.id === s.productId || (s.sku && p.sku === s.sku))
      const key = prod?.id || s.sku || s.productName
      if (key && !prodMap.has(key)) {
        prodMap.set(key, {
          prod,
          name: prod?.name || s.productName || s.sku,
          supplierName: (s.supplierName || suppName || '').trim()
        })
      }
    })
    let idx = 0
    prodMap.forEach(entry => {
      resolvedRows.push({
        id: `srow_bl_${Date.now()}_${idx++}`,
        productId: entry.prod?.id || '',
        productSearchText: entry.name,
        productName: entry.name,
        productObj: entry.prod || null,
        supplierRowId: findSupplierRowId(entry.supplierName),
        supplierName: entry.supplierName,
        isSparePart: false,
        qty: 0,
        unitPrice: getLastCustomerProductSellingPrice(posForm.value.customer, entry.prod || { name: entry.name }),
        costPrice: Number(entry.prod?.costPrice || 0),
        taxRate: 0,
        taxAmount: 0,
        amount: 0,
        serials: []
      })
    })
  }

  // Populate rows when explicitly selecting a BL or when current rows are blank
  const hasFilledRows = saleRows.value.some(r => r.productId || (r.serials && r.serials.length > 0))
  if (resolvedRows.length > 0 && (forcePopulateRows || !hasFilledRows)) {
    supplierRows.value = nextSupplierRows
    activeSupplierRowIndex.value = 0
    saleRows.value = resolvedRows
  } else if (suppName && supplierRows.value.length === 1 && !supplierRows.value[0].name) {
    supplierRows.value[0].name = suppName
    syncSupplierRowName(supplierRows.value[0])
  }
}

function selectBlNumber(blOrStr) {
  if (blOrStr && typeof blOrStr === 'object') {
    posForm.value.blNumber = blOrStr.blNumber || blOrStr.containerNo || ''
    isBlDropdownOpen.value = false
    applyBlDataToSaleModal(blOrStr, true)
    return
  }
  const blNo = String(blOrStr || '').trim()
  posForm.value.blNumber = blNo
  isBlDropdownOpen.value = false
  if (!blNo) {
    selectedOriginBlObj.value = null
    return
  }
  const matched = (dataStore.blList || []).find(bl =>
    String(bl.blNumber || bl.containerNo || '').trim().toLowerCase() === blNo.toLowerCase()
  )
  applyBlDataToSaleModal(matched || null, true)
}

function onBlNumberInput() {
  isBlDropdownOpen.value = true
  const q = String(posForm.value.blNumber || '').trim().toLowerCase()
  if (!q) {
    selectedOriginBlObj.value = null
    return
  }
  const exactMatch = (dataStore.blList || []).find(bl =>
    String(bl.blNumber || bl.containerNo || '').trim().toLowerCase() === q
  )
  if (exactMatch) {
    applyBlDataToSaleModal(exactMatch, true)
  } else {
    selectedOriginBlObj.value = null
  }
}

function resetSaleItemsAndBlFields() {
  posForm.value.blNumber = ''
  posForm.value.blSupplierName = ''
  posForm.value.blPartyName = ''
  posForm.value.discount = 0
  posForm.value.receivedAmount = 0
  selectedOriginBlObj.value = null
  const freshSRow = { id: `sprov_${Date.now()}_${Math.floor(Math.random() * 1000)}`, name: '' }
  supplierRows.value = [freshSRow]
  activeSupplierRowIndex.value = 0
  saleRows.value = [createBlankSaleRow(freshSRow)]
  activeSaleComboboxIndex.value = null
}

function clearBlNumber() {
  resetSaleItemsAndBlFields()
  isBlDropdownOpen.value = true
}

const saleRows = ref([
  {
    id: 'srow_1',
    productId: '',
    qty: 0,
    unitPrice: 0,
    taxRate: 0,
    taxAmount: 0,
    amount: 0,
    serials: []
  }
])

const newParty = ref({
  name: '',
  type: 'Customer (Debtor)',
  branch: authStore.userBranch || (authStore.isSuperAdmin ? 'Peshawar' : 'Lahore'),
  phone: '',
  email: '',
  baseCreditLimit: 1000000,
  openingBalance: 0,
  address: ''
})

// ── Sale Serial & Preview Modal State ──
const showSaleTaxColumn = ref(false)
const showSaleSerialModal = ref(false)
const showInvoicePreviewModal = ref(false)
const activeSaleRowIndex = ref(0)
const activeSaleComboboxIndex = ref(null)
const newSaleSerialInputText = ref('')
const newSaleMachineCodeInputText = ref('')
const saleSerialInputRef = ref(null)
const saleSerialGenerator = ref({
  startCode: '',
  endCode: '',
  machineCodePrefix: '',
  startSerialNum: ''
})

watch(() => uiStore.showGlobalSaleModal, (isOpen) => {
  if (isOpen) {
    if (uiStore.editingSaleData) {
      const edit = uiStore.editingSaleData
      posForm.value.invoiceNo = edit.invoiceNo || edit.id || ''
      posForm.value.branch = edit.branch || edit.allocationCity || authStore.userBranch || (authStore.isSuperAdmin ? 'Peshawar' : 'Lahore')
      posForm.value.deliveryDate = edit.deliveryDate || edit.date || edit.saleDate || new Date().toISOString().substring(0, 10)
      posForm.value.orderType = edit.orderType || (edit.quotationNo ? 'Quotation' : 'Invoice')
      posForm.value.customer = edit.customer || edit.customerName || edit.party || ''
      posForm.value.paymentTerms = edit.paymentTerms || 'Due on Receipt'
      posForm.value.paymentType = edit.paymentType || edit.paymentMethod || 'Cash Payment'
      posForm.value.blNumber = edit.blNumber || ''
      posForm.value.description = edit.description || edit.notes || ''
      posForm.value.discount = edit.discount || 0
      posForm.value.roundOff = false
      posForm.value.receivedAmount = edit.paidAmount || edit.amountPaid || edit.receivedAmount || 0

      if (edit.items && edit.items.length > 0) {
        const existingSuppNames = []
        edit.items.forEach(it => {
          const sn = (it.supplierName || edit.blSupplierName || edit.supplierName || '').trim()
          if (sn && !existingSuppNames.some(x => x.toLowerCase() === sn.toLowerCase())) {
            existingSuppNames.push(sn)
          }
        })
        supplierRows.value = existingSuppNames.length > 0
          ? existingSuppNames.map((name, sIdx) => ({ id: `sprov_edit_${Date.now()}_${sIdx}`, name }))
          : [{ id: `sprov_edit_${Date.now()}_0`, name: (edit.blSupplierName || edit.supplierName || '').trim() }]
        activeSupplierRowIndex.value = 0

        saleRows.value = edit.items.map((it, idx) => {
          let prod = (dataStore.products || []).find(p => 
            (it.productId && p.id === it.productId) ||
            (it.sku && p.sku && p.sku.trim().toLowerCase() === it.sku.trim().toLowerCase()) ||
            (it.productCode && p.sku && p.sku.trim().toLowerCase() === it.productCode.trim().toLowerCase()) ||
            (it.itemCode && p.sku && p.sku.trim().toLowerCase() === it.itemCode.trim().toLowerCase()) ||
            (it.name && p.name && p.name.trim().toLowerCase() === it.name.trim().toLowerCase()) ||
            (it.productName && p.name && p.name.trim().toLowerCase() === it.productName.trim().toLowerCase())
          )
          if (!prod && (it.name || it.productName)) {
            const targetName = (it.name || it.productName).trim().toLowerCase()
            prod = (dataStore.products || []).find(p => {
              const pName = (p.name || '').trim().toLowerCase()
              return pName.includes(targetName) || targetName.includes(pName)
            })
          }

          const qty = Number(it.qty || it.quantity || 1)
          const unitPrice = Number(it.unitPrice || it.sellingPrice || it.rate || (prod ? (prod.sellingPrice || prod.salePrice) : 650000))
          const rawTaxRate = it.taxRatio !== undefined && it.taxRatio !== null
            ? it.taxRatio
            : (it.taxRate !== undefined && it.taxRate !== null
              ? it.taxRate
              : (edit.taxRatio !== undefined && edit.taxRatio !== null ? edit.taxRatio : (Number(edit.tax || 0) === 0 ? 0 : 18)))
          const taxRate = Number(rawTaxRate)
          const taxAmount = Math.round((qty * unitPrice * taxRate) / 100)
          const amount = it.total || it.amount || (qty * unitPrice + taxAmount)
          const serials = (it.serials || []).map((s, sIdx) => {
            if (typeof s === 'string') {
              const mCode = (it.machineCodes && it.machineCodes[sIdx]) || ''
              const sDoc = (dataStore.serials || []).find(d => d.serialCode === s)
              return { origSerialCode: s, serialCode: s, machineCode: mCode || sDoc?.machineCode || '' }
            }
            const sCode = s.serialCode || s.code || ''
            return {
              origSerialCode: sCode,
              serialCode: sCode,
              machineCode: s.machineCode || ''
            }
          })
          const itemSuppName = (it.supplierName || edit.blSupplierName || edit.supplierName || '').trim()
          const matchedSuppRow = supplierRows.value.find(sr => sr.name.trim().toLowerCase() === itemSuppName.toLowerCase()) || supplierRows.value[0]
          return {
            id: `srow_${Date.now()}_${idx}`,
            productId: prod?.id || it.productId || '',
            productSearchText: prod?.name || it.name || it.productName || '',
            productName: prod?.name || it.name || it.productName || '',
            productObj: prod || null,
            supplierRowId: matchedSuppRow?.id || supplierRows.value[0]?.id || '',
            supplierName: itemSuppName,
            qty,
            unitPrice,
            taxRate,
            taxAmount,
            amount,
            serials
          }
        })
      } else {
        const initEditSRow = { id: `sprov_edit_${Date.now()}`, name: (edit.blSupplierName || edit.supplierName || '').trim() }
        supplierRows.value = [initEditSRow]
        activeSupplierRowIndex.value = 0
        const defaultProd = branchProducts.value[0] || dataStore.products?.[0]
        saleRows.value = [
          {
            id: `srow_${Date.now()}`,
            productId: defaultProd?.id || '',
            productSearchText: defaultProd?.name || '',
            productObj: defaultProd || null,
            supplierRowId: initEditSRow.id,
            supplierName: initEditSRow.name,
            qty: 0,
            unitPrice: 0,
            taxRate: 0,
            taxAmount: 0,
            amount: 0,
            serials: []
          }
        ]
      }
    } else {
      const currentBranch = authStore.isSuperAdmin
        ? (dataStore.currentActiveBranch && dataStore.currentActiveBranch !== 'All' ? dataStore.currentActiveBranch : (authStore.userBranch || 'Peshawar'))
        : (authStore.userBranch || 'Peshawar')
      posForm.value.invoiceNo = ''
      posForm.value.branch = currentBranch
      posForm.value.deliveryDate = new Date().toISOString().substring(0, 10)
      posForm.value.orderType = 'Invoice'
      posForm.value.customer = ''
      posForm.value.partyName = ''
      posForm.value.paymentTerms = 'Due on Receipt'
      posForm.value.paymentType = 'Cash Payment'
      posForm.value.blNumber = ''
      posForm.value.blSupplierName = ''
      posForm.value.blPartyName = ''
      selectedOriginBlObj.value = null
      posForm.value.description = ''
      posForm.value.discount = 0
      posForm.value.roundOff = false
      posForm.value.receivedAmount = 0

      const initSRow = { id: `sprov_${Date.now()}`, name: '' }
      supplierRows.value = [initSRow]
      activeSupplierRowIndex.value = 0
      saleRows.value = [createBlankSaleRow(initSRow)]
    }
    isPosCustomerDropdownOpen.value = false
    posPartySearchQuery.value = ''
  }
})

function getSaleBranchStock(product) {
  if (!product) return 0
  const branch = posForm.value.branch || authStore.userBranch || 'Peshawar'
  return dataStore.getProductBranchStock(product, branch)
}

const branchProducts = computed(() => {
  const branch = posForm.value.branch || authStore.userBranch || 'Peshawar'
  const prods = (dataStore.products || [])
    .map(p => ({ ...p, stockQty: dataStore.getProductBranchStock(p, branch) }))
    .filter(p => p.stockQty > 0)

  // Workshop Spare Parts integration: branch-scoped and stock > 0
  const parts = (dataStore.workshopSpareParts || [])
    .filter(sp => {
      const spQty = Number(sp.currentStock ?? sp.stockQty ?? 0)
      return spQty > 0 && dataStore.matchesBranch(sp.branch || sp.allocationCity, branch)
    })
    .map(sp => ({
      id: 'part_' + (sp.partCode || sp.id || sp.partName),
      name: `⚙️ [SPARE PART] ${sp.partName || sp.name} (${sp.partCode || 'SP'})`,
      sellingPrice: Number(sp.sellingPrice || sp.unitCost || 0),
      costPrice: Number(sp.purchasePrice || sp.costPrice || sp.unitCost || 0),
      stockQty: Number(sp.currentStock ?? sp.stockQty ?? 0),
      sku: sp.partCode || 'SP',
      branch: sp.branch || sp.allocationCity,
      isSparePart: true
    }))

  return [...prods, ...parts]
})

const filteredPosPartyList = computed(() => {
  // Unified Party Architecture: include customers + any customer from salesInvoices
  const map = new Map()
  ;(dataStore.customers || []).forEach(c => {
    const n = String(c?.name || '').trim()
    if (n && !map.has(n.toLowerCase())) map.set(n.toLowerCase(), c)
  })
  ;(dataStore.salesInvoices || []).forEach(inv => {
    const n = String(inv.customer || inv.customerName || '').trim()
    if (n && !map.has(n.toLowerCase())) {
      map.set(n.toLowerCase(), { name: n, phone: inv.customerPhone || '', branch: inv.branch || 'Peshawar', category: 'REGULAR', balance: 0 })
    }
  })
  let list = Array.from(map.values())

  // Strict Branch Isolation for non-superadmin; SuperAdmin sees all parties across branches (matches GlobalPurchaseModal)
  if (!authStore.isSuperAdmin) {
    const userCity = (authStore.userBranch || posForm.value.branch || 'Lahore').trim().toLowerCase()
    list = list.filter(c => {
      const cBranch = (c.branch || 'Peshawar').trim().toLowerCase()
      return cBranch === userCity || cBranch.includes(userCity) || userCity.includes(cBranch)
    })
  }

  // Filter live by typed customer query (or posPartySearchQuery)
  const rawQuery = String(posForm.value.customer || posPartySearchQuery.value || '').trim().toLowerCase()
  if (rawQuery) {
    // If exact match is already selected, still show all parties when opening dropdown
    const isExactSelected = list.some(c => (c?.name || '').trim().toLowerCase() === rawQuery)
    if (!isExactSelected) {
      list = list.filter(c =>
        (c?.name || '').toLowerCase().includes(rawQuery) ||
        (c?.phone && String(c.phone).toLowerCase().includes(rawQuery)) ||
        (c?.branch && String(c.branch).toLowerCase().includes(rawQuery))
      )
    }
  }
  return list
})

function getSalePartyLiveBalance(partyName, fallbackBal = 0) {
  const name = String(partyName || '').trim()
  if (!name) return { amount: 0, label: 'Bal: PKR 0', kind: 'zero' }
  const ledgerData = dataStore.getCustomerLedger(name)
  const receivable = Number(ledgerData?.outstandingBalance || 0)
  const payableSummary = dataStore.getSupplierPayableSummary(name)
  const payable = Number(payableSummary?.payableBalance || 0)
  if (receivable > 0 || payable > 0) {
    const net = receivable - payable
    if (net > 0) return { amount: net, label: `Bal: PKR ${net.toLocaleString()}`, kind: 'receivable' }
    if (net < 0) return { amount: Math.abs(net), label: `Payable: PKR ${Math.abs(net).toLocaleString()}`, kind: 'payable' }
    return { amount: 0, label: 'Bal: PKR 0', kind: 'zero' }
  }
  const fb = Number(fallbackBal || 0)
  if (fb > 0) return { amount: fb, label: `Bal: PKR ${fb.toLocaleString()}`, kind: 'receivable' }
  if (fb < 0) return { amount: Math.abs(fb), label: `Payable: PKR ${Math.abs(fb).toLocaleString()}`, kind: 'payable' }
  return { amount: 0, label: 'Bal: PKR 0', kind: 'zero' }
}

const selectedPosCustomerObj = computed(() => {
  if (!posForm.value.customer) return null
  const selectedCustClean = String(posForm.value.customer || '').trim().toLowerCase()
  return (dataStore.customers || []).find(c => (c?.name || '').trim().toLowerCase() === selectedCustClean) || {
    name: posForm.value.customer,
    branch: posForm.value.branch,
    category: 'REGULAR',
    balance: 0
  }
})

function onPosCustomerInput() {
  const typed = String(posForm.value.customer || '').trim()
  isPosCustomerDropdownOpen.value = typed.length > 0
  isBlDropdownOpen.value = false
  posForm.value.partyName = posForm.value.customer
  if (!typed) {
    posForm.value.customerPhone = ''
    resetSaleItemsAndBlFields()
  }
}

function clearCustomerSelection() {
  posForm.value.customer = ''
  posForm.value.partyName = ''
  posForm.value.customerPhone = ''
  isPosCustomerDropdownOpen.value = false
  resetSaleItemsAndBlFields()
}

function selectCustomer(c) {
  const prevCustomer = String(posForm.value.customer || '').trim().toLowerCase()
  const nextCustomer = String(c?.name || '').trim().toLowerCase()
  const customerChanged = prevCustomer !== nextCustomer

  posForm.value.customer = c.name
  posForm.value.partyName = c.name
  posForm.value.customerPhone = c.phone || ''
  isPosCustomerDropdownOpen.value = false

  if (authStore.isSuperAdmin && c.branch) {
    posForm.value.branch = c.branch
  }

  if (customerChanged) {
    resetSaleItemsAndBlFields()
    // Auto-match BL only if an Origin BL belongs to this newly selected customer
    const matchedBl = (dataStore.blList || []).find(bl => {
      const blParties = [
        bl.customer,
        bl.customerName,
        ...(Array.isArray(bl.customers) ? bl.customers : [])
      ].filter(Boolean).map(p => String(p).trim().toLowerCase())
      return blParties.includes(nextCustomer)
    })
    if (matchedBl) {
      posForm.value.blNumber = matchedBl.blNumber || matchedBl.containerNo || ''
      applyBlDataToSaleModal(matchedBl, true)
    }
  }
}

async function handleSaveNewParty() {
  if (!newParty.value.name.trim()) {
    uiStore.showModal('Validation Error', 'Party name is required.', 'warning')
    return
  }
  const partyName = newParty.value.name.trim()
  const partyBranch = !authStore.isSuperAdmin
    ? (posForm.value.branch || authStore.userBranch || 'Lahore')
    : (newParty.value.branch || posForm.value.branch || 'Peshawar')

  const isSupp = newParty.value.type?.includes('Creditor') || newParty.value.type?.includes('Supplier')

  const created = {
    id: `cust_${Date.now()}`,
    name: partyName,
    type: newParty.value.type || 'Customer (Debtor)',
    phone: newParty.value.phone || '',
    email: newParty.value.email || '',
    branch: partyBranch,
    category: isSupp ? 'SUPPLIER' : 'REGULAR',
    baseCreditLimit: Number(newParty.value.baseCreditLimit || 1000000),
    creditLimit: Number(newParty.value.baseCreditLimit || 1000000),
    balance: Number(newParty.value.openingBalance || 0),
    openingBalance: Number(newParty.value.openingBalance || 0),
    address: newParty.value.address || ''
  }

  if (!dataStore.customers) dataStore.customers = []
  dataStore.customers.unshift(created)

  if (isSupp) {
    if (!dataStore.suppliers) dataStore.suppliers = []
    if (!(dataStore.suppliers || []).some(s => (typeof s === 'string' ? s : s.name).toLowerCase() === partyName.toLowerCase())) {
      dataStore.suppliers.unshift(created)
    }
  }

  dataStore.saveState()

  isSavingParty.value = true
  // API Call to save customer/party in MongoDB
  try {
    await fetch('/api/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(created)
    })
  } catch (e) {
    console.warn('API sync warning for sale party:', e)
  } finally {
    isSavingParty.value = false
  }

  if (addPartyTargetSupplierRowIndex.value !== null && supplierRows.value[addPartyTargetSupplierRowIndex.value]) {
    supplierRows.value[addPartyTargetSupplierRowIndex.value].name = created.name
    syncSupplierRowName(supplierRows.value[addPartyTargetSupplierRowIndex.value])
    addPartyTargetSupplierRowIndex.value = null
  } else {
    posForm.value.customer = created.name
  }
  showAddPartyModal.value = false
  uiStore.showToast(`Party "${partyName}" registered for ${partyBranch}!`, 'success')
  newParty.value = {
    name: '',
    type: 'Customer (Debtor)',
    branch: partyBranch,
    phone: '',
    email: '',
    baseCreditLimit: 1000000,
    openingBalance: 0,
    address: ''
  }
}

async function autoEnsurePartyExists(rawName) {
  const partyName = (rawName || '').trim()
  if (!partyName) return null

  const existing = (dataStore.customers || []).find(
    c => (c.name || '').trim().toLowerCase() === partyName.toLowerCase()
  )
  if (existing) {
    posForm.value.customer = existing.name
    return existing
  }

  const partyBranch = posForm.value.branch || authStore.userBranch || (authStore.isSuperAdmin ? 'Peshawar' : 'Lahore')
  const created = {
    id: `cust_${Date.now()}`,
    name: partyName,
    type: 'Customer (Debtor)',
    phone: '',
    email: '',
    branch: partyBranch,
    category: 'REGULAR',
    baseCreditLimit: 2000000,
    creditLimit: 2000000,
    balance: 0,
    openingBalance: 0,
    address: ''
  }

  if (!dataStore.customers) dataStore.customers = []
  dataStore.customers.unshift(created)
  dataStore.saveState()

  try {
    await fetch('/api/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(created)
    })
  } catch (e) {
    console.warn('API sync warning for auto-created party:', e)
  }

  posForm.value.customer = created.name
  uiStore.showToast(`Party "${partyName}" automatically registered for ${partyBranch}!`, 'success')
  return created
}

function handleSaleCustomerChange() {
  if (posForm.value.customer && posForm.value.customer.trim()) {
    autoEnsurePartyExists(posForm.value.customer)
    posForm.value.partyName = posForm.value.customer
    const match = (dataStore.customers || []).find(c => (c.name || '').trim().toLowerCase() === posForm.value.customer.trim().toLowerCase())
    if (match && match.phone && !posForm.value.customerPhone) {
      posForm.value.customerPhone = match.phone
    }
  }
}


// ── Sale Rows Functions ──
function addSaleRow() {
  saleRows.value.push(createBlankSaleRow(activeSupplierRow.value))
}

function removeSaleRow(index) {
  if (saleRows.value.length > 1) {
    const target = saleRows.value[index]
    const activeId = activeSupplierRow.value?.id
    saleRows.value.splice(index, 1)
    const hasAnyFilledItem = saleRows.value.some(r => r.productId || (r.productSearchText || '').trim())
    if (!hasAnyFilledItem) {
      resetSaleItemsAndBlFields()
      return
    }
    if (target && activeId && !saleRows.value.some(r => !r.supplierRowId || r.supplierRowId === activeId)) {
      saleRows.value.push(createBlankSaleRow(activeSupplierRow.value))
    }
  } else {
    resetSaleItemsAndBlFields()
  }
}

function getRowProduct(row) {
  if (row.productObj) return row.productObj
  if (!row.productId) return null
  return (branchProducts.value || []).find(p => p.id === row.productId) || (dataStore.products || []).find(p => p.id === row.productId) || null
}

function getFilteredSaleProducts(query) {
  if (!query || !query.trim()) return []
  const list = branchProducts.value || []
  const q = query.trim().toLowerCase()
  return list.filter(p => {
    if (getSaleBranchStock(p) <= 0) return false
    return (p.name && p.name.toLowerCase().includes(q)) ||
      (p.sku && p.sku.toLowerCase().includes(q)) ||
      (p.category && p.category.toLowerCase().includes(q)) ||
      (p.containerNo && p.containerNo.toLowerCase().includes(q)) ||
      (p.blNumber && p.blNumber.toLowerCase().includes(q))
  }).slice(0, 50)
}

function getLastCustomerProductSellingPrice(customerName, product) {
  const custLower = String(customerName || '').trim().toLowerCase()
  if (!custLower || !product) return 0
  const prodId = product.id || product._id || ''
  const prodSku = String(product.sku || '').trim().toLowerCase()
  const prodName = String(product.name || '').trim().toLowerCase()

  const customerInvoices = (dataStore.salesInvoices || [])
    .filter(inv => {
      const invCust = String(inv?.customer || inv?.customerName || inv?.partyName || '').trim().toLowerCase()
      return invCust === custLower
    })
    .sort((a, b) => new Date(b.saleDate || b.date || b.createdAt || 0) - new Date(a.saleDate || a.date || a.createdAt || 0))

  for (const inv of customerInvoices) {
    const matchItem = (inv.items || []).find(it => {
      const itSku = String(it.sku || it.productCode || '').trim().toLowerCase()
      const itName = String(it.productName || it.name || '').trim().toLowerCase()
      return (prodId && it.productId === prodId) || (prodSku && itSku === prodSku) || (prodName && itName === prodName)
    })
    if (matchItem && Number(matchItem.unitPrice || matchItem.sellingPrice || matchItem.salePrice || 0) > 0) {
      return Number(matchItem.unitPrice || matchItem.sellingPrice || matchItem.salePrice || 0)
    }
  }
  return 0
}

function onSelectSaleProductItem(row, p) {
  row.productId = p.id
  row.productSearchText = p.name
  row.productObj = p
  row.unitPrice = getLastCustomerProductSellingPrice(posForm.value.customer, p)
  row.costPrice = p.costPrice || 0
  row.productName = p.name
  row.isSparePart = Boolean(p.isSparePart)
  row.serials = []
  activeSaleComboboxIndex.value = null

  // Clear machine code range defaults so inputs remain clean & empty
  saleSerialGenerator.value.startCode = ''
  saleSerialGenerator.value.endCode = ''

  // ── Auto-Detect and Auto-Select Origin BL Consignment Proper ──
  let foundBL = p.blNumber || p.containerNo || ''

  // 1. Search in dataStore.serials for this product
  if (!foundBL) {
    const matchedSerial = (dataStore.serials || []).find(s => 
      (s.productId === p.id || s.productId === p._id || (s.sku && p.sku && String(s.sku).toUpperCase() === String(p.sku).toUpperCase())) &&
      (s.blNumber || s.containerNo)
    )
    if (matchedSerial) {
      foundBL = matchedSerial.blNumber || matchedSerial.containerNo
    }
  }

  // 2. Search in dataStore.blList items
  if (!foundBL) {
    const matchedBL = (dataStore.blList || []).find(bl => 
      (bl.items || []).some(it => 
        it.productId === p.id || 
        it.productId === p._id ||
        (it.sku && p.sku && String(it.sku).toUpperCase() === String(p.sku).toUpperCase()) ||
        (it.name && p.name && String(it.name).toLowerCase() === String(p.name).toLowerCase())
      )
    )
    if (matchedBL) {
      foundBL = matchedBL.blNumber || matchedBL.containerNo
    }
  }

  // 3. Search in dataStore.containers
  if (!foundBL) {
    const matchedCon = (dataStore.containers || []).find(c => 
      (c.items || []).some(it => 
        it.productId === p.id || 
        (it.sku && p.sku && String(it.sku).toUpperCase() === String(p.sku).toUpperCase()) ||
        (it.name && p.name && String(it.name).toLowerCase() === String(p.name).toLowerCase())
      )
    )
    if (matchedCon) {
      foundBL = matchedCon.blNumber || matchedCon.containerNo
    }
  }

  // 4. Search in purchaseOrders
  if (!foundBL) {
    const matchedPO = (dataStore.purchaseOrders || []).find(po => 
      (po.items || []).some(it => 
        it.productId === p.id || 
        (it.sku && p.sku && String(it.sku).toUpperCase() === String(p.sku).toUpperCase())
      )
    )
    if (matchedPO) {
      foundBL = matchedPO.blNumber || matchedPO.containerNo
    }
  }

  // 5. Fallback to branch's first active BL consignment
  if (!foundBL && (dataStore.blList || []).length > 0) {
    const branchBL = (dataStore.blList || []).find(bl => bl.branch === posForm.value.branch)
    if (branchBL) {
      foundBL = branchBL.blNumber || branchBL.containerNo
    } else {
      foundBL = dataStore.blList[0].blNumber || dataStore.blList[0].containerNo
    }
  }

  if (foundBL) {
    posForm.value.blNumber = foundBL
    isBlDropdownOpen.value = false
    const matchedBlDoc = (dataStore.blList || []).find(bl =>
      String(bl.blNumber || bl.containerNo || '').trim().toLowerCase() === String(foundBL).trim().toLowerCase()
    )
    if (matchedBlDoc) {
      selectedOriginBlObj.value = matchedBlDoc
      const suppName = (matchedBlDoc.supplierName || matchedBlDoc.supplier || matchedBlDoc.companyName || '').trim()
      const blParty = (matchedBlDoc.customer || matchedBlDoc.customerName || (Array.isArray(matchedBlDoc.customers) ? matchedBlDoc.customers.filter(Boolean).join(', ') : '') || '').trim()
      posForm.value.blSupplierName = suppName
      posForm.value.blPartyName = blParty
      if (blParty) {
        const primaryBlParty = blParty.split(',')[0].trim()
        if (primaryBlParty && !posForm.value.customer) {
          posForm.value.customer = primaryBlParty
        }
        if (primaryBlParty && !posForm.value.partyName) {
          posForm.value.partyName = primaryBlParty
        }
      }
      if (!row.supplierName) {
        row.supplierName = suppName
      }
      if (suppName && supplierRows.value.length === 1 && !supplierRows.value[0].name) {
        supplierRows.value[0].name = suppName
        syncSupplierRowName(supplierRows.value[0])
      }
    }
  }

  calculateSaleRow(row)
}

function clearSaleProductRow(row, index) {
  row.productId = ''
  row.productSearchText = ''
  row.productName = ''
  row.productObj = null
  row.supplierName = ''
  row.isSparePart = false
  row.serials = []
  row.qty = 0
  row.unitPrice = 0
  row.costPrice = 0
  row.taxRate = 0
  row.taxAmount = 0
  row.amount = 0
  activeSaleComboboxIndex.value = null

  const hasAnyFilledItem = saleRows.value.some(r => r.productId || (r.productSearchText || '').trim())
  if (!hasAnyFilledItem) {
    resetSaleItemsAndBlFields()
  }
}

function onSaleProductInput(row, query) {
  row.productSearchText = query
  const q = String(query || '').trim().toLowerCase()
  if (!q) return
  const prod = (branchProducts.value || []).find(p => {
    const pName = (p?.name || '').toLowerCase()
    const pSku = (p?.sku || '').toLowerCase()
    return pName === q || (pSku && pSku === q) || pName.startsWith(q) || pName.includes(q) || (pSku && pSku.includes(q))
  }) || (dataStore.products || []).find(p => {
    const pName = (p?.name || '').toLowerCase()
    const pSku = (p?.sku || '').toLowerCase()
    return pName === q || (pSku && pSku === q) || pName.startsWith(q) || pName.includes(q) || (pSku && pSku.includes(q))
  })
  if (prod) {
    onSelectSaleProductItem(row, prod)
  }
}

function onSaleProductSelect(row) {
  const prod = (branchProducts.value || []).find(p => p.id === row.productId) || (dataStore.products || []).find(p => p.id === row.productId)
  if (prod) {
    onSelectSaleProductItem(row, prod)
  }
}

function onSaleQtyChange(row) {
  calculateSaleRow(row)
}

function calculateSaleRow(row) {
  const base = (Number(row.qty) || 0) * (Number(row.unitPrice) || 0)
  const tax = Math.round(base * ((Number(row.taxRate) || 0) / 100))
  row.taxAmount = tax
  row.amount = base + tax
}

// ── Sale Serial Number Modal & Machine Code Handlers ──
const activeSaleRow = computed(() => saleRows.value[activeSaleRowIndex.value])
const activeSaleRowSerials = computed(() => {
  const row = activeSaleRow.value
  if (!row || !row.serials) return []
  return row.serials.map((s, idx) => {
    if (typeof s === 'string') {
      const sDoc = (dataStore.serials || []).find(doc => doc.serialCode === s || doc.machineCode === s)
      row.serials[idx] = {
        serialCode: s,
        machineCode: sDoc?.machineCode || ''
      }
    } else if (!s.machineCode && s.serialCode) {
      const sDoc = (dataStore.serials || []).find(doc => doc.serialCode === s.serialCode)
      if (sDoc?.machineCode) s.machineCode = sDoc.machineCode
    }
    return row.serials[idx]
  })
})

const activeSaleProductName = computed(() => {
  if (!activeSaleRow.value) return ''
  const p = (dataStore.products || []).find(prod => prod.id === activeSaleRow.value.productId)
  return p ? `${p.name} (${p.sku})` : 'Medical Equipment'
})

function normalizeSerial(s) {
  if (!s) return { serialCode: '', machineCode: '' }
  if (typeof s === 'string') {
    const sDoc = (dataStore.serials || []).find(doc => doc.serialCode === s || doc.machineCode === s)
    return {
      serialCode: s,
      machineCode: sDoc?.machineCode || ''
    }
  }
  return {
    serialCode: s.serialCode || s.code || '',
    machineCode: s.machineCode || ''
  }
}

function getRowSerialObjects(row) {
  if (!row || !row.serials) return []
  return row.serials.map(s => normalizeSerial(s))
}

function getProductName(pId) {
  const p = (dataStore.products || []).find(prod => prod.id === pId)
  return p ? p.name : 'Medical Equipment'
}

function getProductSku(pId) {
  const p = (dataStore.products || []).find(prod => prod.id === pId)
  return p ? p.sku : 'MED'
}

const availableSerialsForActiveRow = computed(() => {
  const row = activeSaleRow.value
  if (!row) return []
  const rowProdId = row.productId || ''
  const rowProdName = String(row.productName || row.productSearchText || '').trim().toLowerCase()
  if (!rowProdId && !rowProdName && !row.productObj) return []

  const prod = row.productObj || (dataStore.products || []).find(p =>
    (rowProdId && (p.id === rowProdId || p._id === rowProdId)) ||
    (rowProdName && p.name && p.name.trim().toLowerCase() === rowProdName)
  )
  const targetSku = String(prod?.sku || '').trim().toLowerCase()
  const targetName = String(prod?.name || rowProdName || '').trim().toLowerCase()
  const branch = posForm.value.branch || authStore.userBranch || (authStore.isSuperAdmin ? 'Peshawar' : 'Lahore')

  return (dataStore.serials || []).filter(s => {
    const st = String(s.status || '').trim().toLowerCase()
    const isAvail = st === 'available' || st === 'in stock'
    if (!isAvail) return false

    const sSku = String(s.sku || '').trim().toLowerCase()
    const sName = String(s.productName || '').trim().toLowerCase()
    const isProd =
      (prod && (s.productId === prod.id || (prod._id && s.productId === prod._id))) ||
      (rowProdId && s.productId === rowProdId) ||
      (targetSku && sSku === targetSku) ||
      (targetName && sName === targetName)
    if (!isProd) return false

    const serialBranch = s.allocationCity || s.currentBranch || s.branch || prod?.allocationCity || ''
    return dataStore.matchesBranch(serialBranch, branch)
  })
})

function calculateSaleMachineCodeForIndex(index) {
  const raw = (saleSerialGenerator.value.startCode || saleSerialGenerator.value.machineCodePrefix || '').trim()
  if (!raw) return ''
  const parsed = parseCodeNumber(raw)
  return `${parsed.prefix}${String(parsed.num + index).padStart(parsed.pad, '0')}`
}

const nextSaleMachineCodePlaceholder = computed(() => {
  const row = activeSaleRow.value
  const currentCount = row?.serials?.length || 0
  const next = calculateSaleMachineCodeForIndex(currentCount)
  return next || 'Enter Machine Code'
})

function updateNextSaleMachineCode() {
  const row = activeSaleRow.value
  const currentCount = row?.serials?.length || 0
  if (!saleSerialGenerator.value.startCode) {
    newSaleMachineCodeInputText.value = ''
    return
  }
  const nextCode = calculateSaleMachineCodeForIndex(currentCount)
  newSaleMachineCodeInputText.value = nextCode
}

watch([() => saleSerialGenerator.value.startCode, () => activeSaleRowSerials.value.length], () => {
  if (showSaleSerialModal.value) {
    updateNextSaleMachineCode()
  }
})

function parseCodeNumber(code) {
  if (!code) return { prefix: '', num: 1, pad: 2 }
  const str = String(code).trim()
  const match = str.match(/^(.*?)(\d+)$/)
  if (match) {
    return {
      prefix: match[1],
      num: parseInt(match[2], 10),
      pad: match[2].length
    }
  }
  return { prefix: str ? (str + '-') : '', num: 1, pad: 2 }
}

const saleRangeCount = computed(() => {
  const start = parseCodeNumber(saleSerialGenerator.value.startCode)
  const end = parseCodeNumber(saleSerialGenerator.value.endCode)
  if (start.prefix !== end.prefix || end.num < start.num) {
    return 1
  }
  const diff = end.num - start.num + 1
  return Math.max(diff, 1)
})

const previewSaleRangeSummary = computed(() => {
  const s = (saleSerialGenerator.value.startCode || '').trim()
  const e = (saleSerialGenerator.value.endCode || '').trim()
  if (!s || !e) return 'Enter starting & ending machine code'
  const count = saleRangeCount.value
  return `${s} → ${e} (${count} unit${count > 1 ? 's' : ''})`
})

const previewSaleMachineCodeRange = computed(() => {
  return previewSaleRangeSummary.value
})

function openSaleSerialModal(index) {
  activeSaleRowIndex.value = index
  newSaleSerialInputText.value = ''
  newSaleMachineCodeInputText.value = ''

  const row = saleRows.value[index]
  if (row?.serials?.length > 0) {
    const firstM = typeof row.serials[0] === 'string' ? row.serials[0] : row.serials[0].machineCode
    const lastM = typeof row.serials[row.serials.length - 1] === 'string' ? row.serials[row.serials.length - 1] : row.serials[row.serials.length - 1].machineCode
    saleSerialGenerator.value.startCode = firstM || ''
    saleSerialGenerator.value.endCode = lastM || ''
  } else {
    // Fresh row: reset generator and inputs so no stale numbers show from previous rows!
    saleSerialGenerator.value.startCode = ''
    saleSerialGenerator.value.endCode = ''
  }

  showSaleSerialModal.value = true
  if (saleSerialGenerator.value.startCode) {
    updateNextSaleMachineCode()
  } else {
    newSaleMachineCodeInputText.value = ''
  }
  nextTick(() => {
    saleSerialInputRef.value?.focus()
  })
}

function closeSaleSerialModal() {
  showSaleSerialModal.value = false
  newSaleSerialInputText.value = ''
  newSaleMachineCodeInputText.value = ''
  saleSerialGenerator.value.startCode = ''
  saleSerialGenerator.value.endCode = ''
}

function findSaleDuplicateError() {
  const seenSerials = new Set()
  const seenMachines = new Set()
  for (const r of saleRows.value) {
    for (const u of (r.serials || [])) {
      const sn = String(typeof u === 'string' ? u : (u?.serialCode || '')).trim()
      const mc = String(typeof u === 'object' ? (u?.machineCode || '') : '').trim()
      if (sn) {
        const key = sn.toLowerCase()
        if (seenSerials.has(key)) {
          return `Duplicate Serial Number "${sn}" detected! Each unit must have a unique Serial Number.`
        }
        seenSerials.add(key)
      }
      if (mc) {
        const key = mc.toLowerCase()
        if (seenMachines.has(key)) {
          return `Duplicate Machine Code "${mc}" detected! Each unit must have a unique Machine Code.`
        }
        seenMachines.add(key)
      }
    }
  }
  return ''
}

function saveSaleSerialModal() {
  if (newSaleSerialInputText.value.trim()) {
    commitSaleNewSerial()
  }
  const dupErr = findSaleDuplicateError()
  if (dupErr) {
    uiStore.showModal('Duplicate Code / Serial Error', dupErr, 'danger')
    return
  }
  const row = activeSaleRow.value
  if (row) {
    row.qty = (row.serials || []).length
    calculateSaleRow(row)
  }
  showSaleSerialModal.value = false
  newSaleSerialInputText.value = ''
  newSaleMachineCodeInputText.value = ''
  saleSerialGenerator.value.startCode = ''
  saleSerialGenerator.value.endCode = ''
  uiStore.showToast(`Saved ${row?.serials?.length || 0} serial units for ${activeSaleProductName.value || 'item'}!`, 'success')
}

function isSerialAssigned(serialCode) {
  const row = activeSaleRow.value
  if (!row || !row.serials) return false
  return row.serials.some(s => {
    const code = typeof s === 'string' ? s : s.serialCode
    return code === serialCode
  })
}

function toggleSaleSerialItem(sDoc) {
  const row = activeSaleRow.value
  if (!row) return
  if (!row.serials) row.serials = []
  const sCode = sDoc.serialCode
  const mCode = sDoc.machineCode || ''
  
  const existingIdx = row.serials.findIndex(s => {
    const code = typeof s === 'string' ? s : s.serialCode
    return code === sCode
  })

  if (existingIdx >= 0) {
    row.serials.splice(existingIdx, 1)
  } else {
    const sLower = String(sCode || '').trim().toLowerCase()
    const dupInOtherRow = saleRows.value.some(r =>
      r !== row && (r.serials || []).some(s => String(typeof s === 'string' ? s : (s.serialCode || '')).trim().toLowerCase() === sLower)
    )
    if (dupInOtherRow) {
      uiStore.showModal('Duplicate Serial Number', `Serial Number "${sCode}" is already selected in another row of this Sales Invoice.`, 'danger')
      return
    }
    row.serials.push({ serialCode: sCode, machineCode: mCode })
  }
  row.qty = row.serials.length
  calculateSaleRow(row)
  updateNextSaleMachineCode()
}

function removeSaleSerialItem(idx) {
  const row = activeSaleRow.value
  if (row && row.serials) {
    row.serials.splice(idx, 1)
    row.qty = row.serials.length
    calculateSaleRow(row)
    updateNextSaleMachineCode()
  }
}

function commitSaleNewSerial() {
  const sCode = newSaleSerialInputText.value.trim().replace(/^SN-/i, '')
  const row = activeSaleRow.value
  if (!row) return
  if (!row.serials) row.serials = []

  const autoMCode = calculateSaleMachineCodeForIndex(row.serials.length)
  const mCode = newSaleMachineCodeInputText.value.trim() || autoMCode

  if (!sCode) {
    uiStore.showModal('Serial Number Required', 'Please add serial number before adding unit.', 'warning')
    return
  }

  // Immediate duplicate validation across all rows in this sales invoice
  const sLower = sCode.toLowerCase()
  const mLower = mCode ? mCode.toLowerCase() : ''
  const dupSerial = saleRows.value.some(r =>
    (r.serials || []).some(s => String(typeof s === 'string' ? s : (s.serialCode || '')).trim().toLowerCase() === sLower)
  )
  if (dupSerial) {
    uiStore.showModal('Duplicate Serial Number', `Serial Number "${sCode}" is already entered in this Sales Invoice.`, 'danger')
    return
  }
  if (mLower) {
    const dupMc = saleRows.value.some(r =>
      (r.serials || []).some(s => String(typeof s === 'object' ? (s.machineCode || '') : '').trim().toLowerCase() === mLower)
    )
    if (dupMc) {
      uiStore.showModal('Duplicate Machine Code', `Machine / Product Code "${mCode}" is already entered in this Sales Invoice.`, 'danger')
      return
    }
  }

  // Check if there is an existing unit generated in auto-range with empty serial number
  const emptySerialUnit = row.serials.find(u => {
    const s = typeof u === 'string' ? u : u.serialCode
    return (!s || s.trim() === '') && sCode
  })
  if (emptySerialUnit && sCode) {
    if (typeof emptySerialUnit === 'object') {
      emptySerialUnit.serialCode = sCode
      if (mCode && !emptySerialUnit.machineCode) emptySerialUnit.machineCode = mCode
    }
    row.qty = row.serials.length
    calculateSaleRow(row)
    newSaleSerialInputText.value = ''
    updateNextSaleMachineCode()
    nextTick(() => {
      saleSerialInputRef.value?.focus()
    })
    return
  }

  const finalMCode = mCode || autoMCode
  const finalSCode = sCode

  const alreadyExists = row.serials.some(s => {
    const code = typeof s === 'string' ? s : s.serialCode
    return code === finalSCode
  })

  if (!alreadyExists) {
    row.serials.push({ serialCode: finalSCode, machineCode: finalMCode })
    row.qty = row.serials.length
    calculateSaleRow(row)
  }

  newSaleSerialInputText.value = ''
  updateNextSaleMachineCode()
  nextTick(() => {
    saleSerialInputRef.value?.focus()
  })
}

function generateSaleSequentialSerials() {
  const row = activeSaleRow.value
  if (!row) return

  const start = parseCodeNumber(saleSerialGenerator.value.startCode)
  const end = parseCodeNumber(saleSerialGenerator.value.endCode)

  let count = 1
  if (start.prefix === end.prefix && end.num >= start.num) {
    count = Math.max(end.num - start.num + 1, 1)
  } else {
    count = 1
  }

  const list = []
  for (let i = 0; i < count; i++) {
    const curNum = start.num + i
    const mCode = `${start.prefix}${String(curNum).padStart(start.pad, '0')}`
    list.push({ serialCode: '', machineCode: mCode })
  }

  row.serials = list
  row.qty = list.length
  calculateSaleRow(row)
  updateNextSaleMachineCode()
  uiStore.showToast(`Generated ${list.length} units with machine codes (${saleSerialGenerator.value.startCode} → ${saleSerialGenerator.value.endCode})!`, 'success')
}

// ── Camera Scanner Functions (Sale & Serials) ──
function openSaleScannerModal(index) {
  activeSaleRowIndex.value = index
  saleCameraScannerTarget.value = 'product'
  showSaleCameraScanner.value = true
}

function openSaleSerialCameraScanner() {
  saleCameraScannerTarget.value = 'serial'
  showSaleCameraScanner.value = true
}

function handleSaleCameraBarcodeScanned(payload) {
  const code = (typeof payload === 'object' && payload?.code ? payload.code : String(payload || '')).trim()
  if (!code) return
  showSaleCameraScanner.value = false

  if (saleCameraScannerTarget.value === 'serial') {
    const row = activeSaleRow.value
    if (row) {
      const qLower = code.toLowerCase()
      const match = availableSerialsForActiveRow.value.find(s =>
        s.serialCode.toLowerCase() === qLower ||
        (s.machineCode && s.machineCode.toLowerCase() === qLower) ||
        s.serialCode.toLowerCase().includes(qLower)
      )
      const serialToAdd = match ? match.serialCode : code.replace(/^SN-/i, '')
      const machineToAdd = match ? (match.machineCode || '') : calculateSaleMachineCodeForIndex(row.serials.length)
      
      const alreadyExists = row.serials.some(s => {
        const c = typeof s === 'string' ? s : s.serialCode
        return c === serialToAdd
      })

      if (alreadyExists) {
        uiStore.showToast(`Duplicate Serial Number: "${serialToAdd}" is already entered!`, 'warning')
        return
      }
      row.serials.push({ serialCode: serialToAdd, machineCode: machineToAdd })
      row.qty = row.serials.length
      calculateSaleRow(row)
      uiStore.showToast(`Camera Scanned Unit: MC ${machineToAdd} / SN ${serialToAdd}`, 'success')
    }
    return
  }

  // Target is 'product'
  const q = code.toLowerCase()
  const cleanQ = code.replace(/[^a-z0-9]/gi, '').toLowerCase()
  const products = dataStore.products || []

  // Check matching product directly by barcode / sku / name
  let match = products.find(p => p.barcode && p.barcode.trim().toLowerCase() === q)
  if (!match) match = products.find(p => p.sku && p.sku.trim().toLowerCase() === q)
  if (!match && cleanQ) {
    match = products.find(p => {
      const b = (p.barcode || '').replace(/[^a-z0-9]/gi, '').toLowerCase()
      const s = (p.sku || '').replace(/[^a-z0-9]/gi, '').toLowerCase()
      return (b && b === cleanQ) || (s && s === cleanQ)
    })
  }

  // Check matching serial in store -> identify product & auto-assign serial
  let matchedSerial = null
  let matchedMachineCode = ''
  if (!match) {
    const sDoc = (dataStore.serials || []).find(s =>
      (s.serialCode && s.serialCode.trim().toLowerCase() === q) ||
      (s.machineCode && s.machineCode.trim().toLowerCase() === q)
    )
    if (sDoc) {
      match = products.find(p => p.id === sDoc.productId || p.sku === sDoc.sku)
      matchedSerial = sDoc.serialCode
      matchedMachineCode = sDoc.machineCode || ''
    }
  }

  if (!match) match = products.find(p => p.name && p.name.trim().toLowerCase() === q)
  if (!match) {
    match = products.find(p =>
      (p.barcode && p.barcode.toLowerCase().includes(q)) ||
      (p.sku && p.sku.toLowerCase().includes(q)) ||
      (p.name && p.name.toLowerCase().includes(q))
    )
  }

  const row = saleRows.value[activeSaleRowIndex.value] || saleRows.value[0]
  if (match && row) {
    row.productId = match.id
    onSaleProductSelect(row)
    if (matchedSerial) {
      const already = row.serials.some(s => (typeof s === 'string' ? s : s.serialCode) === matchedSerial)
      if (!already) {
        row.serials.push({ serialCode: matchedSerial, machineCode: matchedMachineCode })
      }
    }
    uiStore.showToast(`Camera Scanned: ${match.name} (${match.sku})! Barcode: ${code}`, 'success')
  } else {
    uiStore.showToast(`Barcode captured: ${code}. No matching product found.`, 'info')
  }
}

// ── Totals & Summary ──
const totalSaleUnits = computed(() => saleRows.value.reduce((sum, r) => sum + (Number(r.qty) || 0), 0))

const computedSaleSubtotal = computed(() => {
  return saleRows.value.reduce((sum, r) => sum + ((Number(r.qty) || 0) * (Number(r.unitPrice) || 0)), 0)
})

const computedSaleTaxTotal = computed(() => {
  return saleRows.value.reduce((sum, r) => sum + (Number(r.taxAmount) || 0), 0)
})

const computedSaleRoundOffAmount = computed(() => {
  if (!posForm.value.roundOff) return 0
  const raw = computedSaleSubtotal.value - (Number(posForm.value.discount) || 0) + computedSaleTaxTotal.value
  const rounded = Math.round(raw)
  return rounded - raw
})

const computedSaleGrandTotal = computed(() => {
  const base = computedSaleSubtotal.value - (Number(posForm.value.discount) || 0) + computedSaleTaxTotal.value
  return Math.max(0, posForm.value.roundOff ? Math.round(base) : base)
})

const computedSaleBalanceDue = computed(() => {
  return Math.max(0, computedSaleGrandTotal.value - (Number(posForm.value.receivedAmount) || 0))
})

const isSaleFullyPaidChecked = computed({
  get: () => Boolean(computedSaleGrandTotal.value > 0 && (Number(posForm.value.receivedAmount) || 0) >= computedSaleGrandTotal.value),
  set: (val) => {
    posForm.value.receivedAmount = val ? computedSaleGrandTotal.value : 0
  }
})

const previousCustomerLedgerBalance = computed(() => {
  if (!posForm.value.customer) return 0
  const excludeInv = uiStore.editingSaleData?.invoiceNo || null
  return Number(dataStore.getCustomerLedgerBalance(posForm.value.customer, excludeInv) || 0)
})

const calculatedFinalBalance = computed(() => {
  const prev = previousCustomerLedgerBalance.value
  const inv = Number(computedSaleGrandTotal.value || 0)
  const paid = Number(posForm.value.receivedAmount || 0)
  return Math.max(0, prev + inv - paid)
})

const isSubmittingSale = ref(false)
const saleTbodyRef = ref(null)
const saleHighlightIndex = ref(0)
const saleCustHighlight = ref(0)
const saleBlHighlight = ref(0)

function handleSaleHeaderDropdownKeydown(e, isOpen, list, curIdx, setIdx, keyPrefix, onPick, onClose) {
  if (!isOpen) return
  const arr = Array.isArray(list) ? list : []
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    e.stopPropagation()
    if (arr.length === 0) return
    const next = (curIdx + 1) % arr.length
    setIdx(next)
    nextTick(() => {
      const el = document.querySelector(`[data-sale-hdr-opt="${keyPrefix}-${next}"]`)
      if (el) el.scrollIntoView({ block: 'nearest' })
    })
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    e.stopPropagation()
    if (arr.length === 0) return
    const next = (curIdx - 1 + arr.length) % arr.length
    setIdx(next)
    nextTick(() => {
      const el = document.querySelector(`[data-sale-hdr-opt="${keyPrefix}-${next}"]`)
      if (el) el.scrollIntoView({ block: 'nearest' })
    })
  } else if (e.key === 'Enter') {
    if (arr.length > 0) {
      e.preventDefault()
      e.stopPropagation()
      const picked = arr[curIdx] || arr[0]
      if (picked) onPick(picked)
    }
  } else if (e.key === 'Escape') {
    e.preventDefault()
    e.stopPropagation()
    onClose()
  }
}

function handleSaleProductKeydown(e, row, rowIndex) {
  const isOpen = activeSaleComboboxIndex.value === rowIndex && (row.productSearchText || '').trim().length > 0
  if (!isOpen) return
  const list = getFilteredSaleProducts(row.productSearchText)
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    e.stopPropagation()
    if (list.length === 0) return
    saleHighlightIndex.value = (saleHighlightIndex.value + 1) % list.length
    nextTick(() => {
      const el = document.querySelector(`[data-sale-opt="${saleHighlightIndex.value}"]`)
      if (el) el.scrollIntoView({ block: 'nearest' })
    })
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    e.stopPropagation()
    if (list.length === 0) return
    saleHighlightIndex.value = (saleHighlightIndex.value - 1 + list.length) % list.length
    nextTick(() => {
      const el = document.querySelector(`[data-sale-opt="${saleHighlightIndex.value}"]`)
      if (el) el.scrollIntoView({ block: 'nearest' })
    })
  } else if (e.key === 'Enter') {
    if (list.length > 0) {
      e.preventDefault()
      e.stopPropagation()
      const picked = list[saleHighlightIndex.value] || list[0]
      if (picked) onSelectSaleProductItem(row, picked)
    }
  } else if (e.key === 'Escape') {
    e.preventDefault()
    e.stopPropagation()
    activeSaleComboboxIndex.value = null
  }
}

function navigateSaleRow(delta) {
  const tbody = saleTbodyRef.value
  if (!tbody) return
  const visibleRows = Array.from(tbody.querySelectorAll(':scope > tr')).filter(r => r.style.display !== 'none')
  if (visibleRows.length === 0) return
  const activeEl = document.activeElement
  const currentTr = activeEl && tbody.contains(activeEl) ? activeEl.closest('tr') : null
  const currentTd = activeEl && tbody.contains(activeEl) ? activeEl.closest('td') : null
  const curIdx = currentTr ? visibleRows.indexOf(currentTr) : (delta > 0 ? -1 : visibleRows.length)
  const targetIdx = Math.max(0, Math.min(visibleRows.length - 1, curIdx + delta))
  const nextRow = visibleRows[targetIdx]
  if (!nextRow) return
  const colIdx = currentTr && currentTd ? Array.from(currentTr.children).indexOf(currentTd) : -1
  const targetCell = colIdx >= 0 ? nextRow.children[colIdx] : null
  const nextInput = (targetCell && targetCell.querySelector('input:not([disabled]):not([readonly])')) ||
    nextRow.querySelector('input:not([disabled]):not([readonly])')
  if (nextInput) {
    nextInput.focus()
    nextInput.scrollIntoView({ block: 'nearest' })
    if (typeof nextInput.select === 'function') nextInput.select()
  }
}

function handleSaleTableArrowNav(e) {
  if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
  const target = e.target
  if (!target || target.tagName !== 'INPUT') return
  const td = target.closest('td')
  const tr = target.closest('tr')
  const tbody = target.closest('tbody')
  if (!td || !tr || !tbody) return
  const visibleRows = Array.from(tbody.querySelectorAll(':scope > tr')).filter(r => r.style.display !== 'none')
  const rowIdx = visibleRows.indexOf(tr)
  const nextRow = e.key === 'ArrowDown' ? visibleRows[rowIdx + 1] : visibleRows[rowIdx - 1]
  if (!nextRow) return
  const colIdx = Array.from(tr.children).indexOf(td)
  const targetCell = nextRow.children[colIdx]
  const nextInput = (targetCell && targetCell.querySelector('input:not([disabled]):not([readonly])')) ||
    nextRow.querySelector('input:not([disabled]):not([readonly])')
  if (nextInput) {
    e.preventDefault()
    nextInput.focus()
    nextInput.scrollIntoView({ block: 'nearest' })
    if (typeof nextInput.select === 'function') nextInput.select()
  }
}

function resolveWhatsAppPhone(name, directPhone = '') {
  const cleanName = String(name || '').trim().toLowerCase()
  const custDoc = (dataStore.customers || []).find(c => (c?.name || '').trim().toLowerCase() === cleanName)
  const suppDoc = (dataStore.suppliers || []).find(s => (typeof s === 'object' ? (s?.name || s?.companyName || '') : '').trim().toLowerCase() === cleanName)
  let digits = String(directPhone || custDoc?.phone || suppDoc?.phone || '').replace(/[^\d]/g, '')
  if (digits.startsWith('00')) digits = digits.slice(2)
  if (digits.startsWith('0') && digits.length === 11) {
    digits = '92' + digits.slice(1)
  } else if (digits.length === 10 && digits.startsWith('3')) {
    digits = '92' + digits
  }
  return digits
}

function buildSaleWhatsAppUrl(overrideInvoiceNo = null) {
  const custName = String(posForm.value.customer || posForm.value.partyName || 'Valued Customer').trim()
  const rawPhone = resolveWhatsAppPhone(custName, posForm.value.customerPhone)
  const invNo = overrideInvoiceNo || posForm.value.invoiceNo || 'DRAFT'
  const itemsLines = saleRows.value
    .filter(r => r.productId || (r.productSearchText || '').trim())
    .map((r, i) => {
      const name = r.productName || r.productSearchText || getProductName(r.productId)
      const serialsText = (r.serials || []).map(s => typeof s === 'string' ? s : s.serialCode).filter(Boolean).join(', ')
      return `${i + 1}. ${name} x${r.qty || 0} — PKR ${Number(r.amount || 0).toLocaleString()}${serialsText ? ` (SN: ${serialsText})` : ''}`
    })
    .join('\n')
  const message = [
    `*SALE INVOICE — ${invNo}*`,
    `Party: ${custName}`,
    `Date: ${posForm.value.deliveryDate}`,
    `Branch: ${posForm.value.branch}`,
    '',
    itemsLines || 'Equipment Items',
    '',
    `Total Amount: PKR ${computedSaleGrandTotal.value.toLocaleString()}`,
    `Received: PKR ${Number(posForm.value.receivedAmount || 0).toLocaleString()}`,
    `Balance Due: PKR ${computedSaleBalanceDue.value.toLocaleString()}`,
    '',
    'Thank you for your business!'
  ].join('\n')

  return rawPhone
    ? `https://api.whatsapp.com/send?phone=${rawPhone}&text=${encodeURIComponent(message)}`
    : `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`
}

function shareInvoiceOnWhatsApp(overrideInvoiceNo = null, preOpenedWin = null) {
  const waUrl = buildSaleWhatsAppUrl(overrideInvoiceNo)
  if (preOpenedWin && !preOpenedWin.closed) {
    preOpenedWin.location.href = waUrl
    return
  }
  const opened = window.open(waUrl, '_blank', 'noopener,noreferrer')
  if (!opened) {
    window.location.href = waUrl
  }
}

async function handleProcessSale(openWhatsAppAfterSave = false) {
  if (isSubmittingSale.value) return
  if (!posForm.value.customer || !posForm.value.customer.trim()) {
    uiStore.showModal('Validation Error', 'Please select or enter a Customer / Party account.', 'warning')
    return
  }
  // Pre-open WhatsApp tab synchronously inside click gesture so browsers never block it
  const waTab = openWhatsAppAfterSave === true ? window.open('about:blank', '_blank') : null
  let waRedirected = false
  isSubmittingSale.value = true
  try {
  await autoEnsurePartyExists(posForm.value.customer)
  if (saleRows.value.length === 0) {
    uiStore.showModal('Validation Error', 'Please add at least one equipment item to the order.', 'warning')
    return
  }

  // Validate duplicate Product Code / Serial Number across all rows before saving
  const saleDupErr = findSaleDuplicateError()
  if (saleDupErr) {
    uiStore.showModal('Duplicate Entry Error', saleDupErr, 'warning')
    return
  }

  // Validate equipment selection, quantity, and serial numbers (No auto-generation!)
  for (const r of saleRows.value) {
    if (!r.productId && !(r.productSearchText || '').trim()) {
      uiStore.showModal('Validation Error', 'Please select an Equipment Item for all rows.', 'warning')
      return
    }
    const rowQty = Number(r.qty || 0)
    if (rowQty <= 0) {
      uiStore.showModal('Serial Number Required', 'Please add serial number and quantity before saving.', 'warning')
      return
    }
    if (!r.isSparePart) {
      const validSerials = (r.serials || []).filter(s => {
        const code = typeof s === 'string' ? s : (s?.serialCode || '')
        return String(code).trim() !== ''
      })
      if (validSerials.length === 0 || validSerials.length < rowQty) {
        uiStore.showModal('Serial Number Required', 'Please add serial number for all items before saving.', 'warning')
        return
      }
    }
  }

  const paidAmt = Number(posForm.value.receivedAmount || 0)
  const grandTotal = Number(computedSaleGrandTotal.value || 0)
  const resolvedStatus = paidAmt >= grandTotal && grandTotal > 0
    ? 'Paid'
    : paidAmt > 0
    ? 'Partially Paid'
    : 'Unpaid'

  if (uiStore.editingSaleData) {
    const editInvNo = posForm.value.invoiceNo || uiStore.editingSaleData.invoiceNo || uiStore.editingSaleData.id
    const items = saleRows.value.map(r => {
      const prod = (dataStore.products || []).find(p => p.id === r.productId) || r.productObj
      const serialCodes = (r.serials || []).map(s => typeof s === 'string' ? s : s.serialCode)
      const origSerialCodes = (r.serials || []).map(s => typeof s === 'object' ? (s.origSerialCode || '') : '')
      const machineCodes = (r.serials || []).map((s, idx) => {
        if (typeof s === 'object' && s.machineCode) return s.machineCode
        const sStr = typeof s === 'string' ? s : s.serialCode
        const sDoc = (dataStore.serials || []).find(d => d.serialCode === sStr || d.serialNumber === sStr)
        return sDoc?.machineCode || ''
      })
      const linkedSuppRow = supplierRows.value.find(sr => sr.id === r.supplierRowId)
      const resolvedSuppName = (linkedSuppRow?.name || r.supplierName || posForm.value.blSupplierName || '').trim()
      return {
        productId: r.productId,
        productName: prod ? prod.name : (r.productName || 'Medical Equipment'),
        sku: prod ? prod.sku : 'MED',
        supplierName: resolvedSuppName,
        qty: Number(r.qty),
        serials: serialCodes,
        origSerials: origSerialCodes,
        machineCodes: machineCodes,
        unitPrice: Number(r.unitPrice),
        taxRatio: r.taxRate !== undefined && r.taxRate !== null && r.taxRate !== '' ? Number(r.taxRate) : 0,
        total: r.amount
      }
    })

    const effectiveEditTaxRatio = computedSaleSubtotal.value > 0
      ? Number(((computedSaleTaxTotal.value / computedSaleSubtotal.value) * 100).toFixed(2))
      : (saleRows.value[0]?.taxRate !== undefined && saleRows.value[0]?.taxRate !== null && saleRows.value[0]?.taxRate !== '' ? Number(saleRows.value[0].taxRate) : 0)

    const primaryEditSupp = (supplierRows.value.find(sr => (sr.name || '').trim())?.name || posForm.value.blSupplierName || '').trim()

    await dataStore.updateSalesInvoice(editInvNo, {
      customer: posForm.value.customer,
      partyName: posForm.value.partyName || posForm.value.customer,
      supplierName: primaryEditSupp,
      blSupplierName: primaryEditSupp,
      date: posForm.value.deliveryDate,
      deliveryDate: posForm.value.deliveryDate,
      branch: posForm.value.branch,
      paymentTerms: posForm.value.paymentTerms,
      paymentMethod: posForm.value.paymentType,
      blNumber: posForm.value.blNumber || 'Consolidated Depot Stock',
      description: posForm.value.description,
      items,
      subtotal: computedSaleSubtotal.value,
      tax: computedSaleTaxTotal.value,
      taxRatio: effectiveEditTaxRatio,
      discount: Number(posForm.value.discount || 0),
      grandTotal: grandTotal,
      totalAmount: grandTotal,
      paidAmount: paidAmt,
      paymentStatus: resolvedStatus,
      status: resolvedStatus
    }, authStore.user)

    if (openWhatsAppAfterSave === true) {
      shareInvoiceOnWhatsApp(editInvNo, waTab)
      waRedirected = true
    }
    if (typeof dataStore.syncWithBackend === 'function') {
      dataStore.syncWithBackend().catch(() => {})
    }
    uiStore.closeSaleModal()
    uiStore.showModal(
      'Sale Invoice Updated',
      `Invoice ${editInvNo} for ${posForm.value.customer} updated (${resolvedStatus} — PKR ${grandTotal.toLocaleString()})!`,
      'success'
    )
    return
  }

  // Resolve any free-typed product names in saleRows so productId & sku are always valid
  for (const r of saleRows.value) {
    if (!r.isSparePart && !r.productId && (r.productSearchText || '').trim()) {
      const q = r.productSearchText.trim().toLowerCase()
      let matched = (dataStore.products || []).find(p =>
        (p.name && p.name.trim().toLowerCase() === q) ||
        (p.sku && p.sku.trim().toLowerCase() === q)
      )
      if (!matched) {
        matched = await dataStore.addProduct({
          name: r.productSearchText.trim(),
          category: 'General Equipment',
          allocationCity: posForm.value.branch || authStore.userBranch || 'Lahore',
          allocationCities: [posForm.value.branch || authStore.userBranch || 'Lahore'],
          sellingPrice: Number(r.unitPrice || 0),
          stockQty: 0
        }, authStore.user)
      }
      if (matched) {
        r.productId = matched.id || matched._id
        r.productObj = matched
      }
    }
  }

  const invoiceNo = (posForm.value.invoiceNo || '').trim() || `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`
  const serialsToPersist = []
  const touchedSaleProducts = new Set()

  // Mark serials as sold in dataStore (and create/upsert any manually typed serials!)
  saleRows.value.forEach(r => {
    if (r.isSparePart) {
      const sp = (dataStore.workshopSpareParts || []).find(p => ('part_' + (p.partCode || p.id || p.partName)) === r.productId)
      if (sp) {
        const cur = Number(sp.currentStock ?? sp.stockQty ?? 0)
        const nextStock = Math.max(0, cur - Number(r.qty || 0))
        sp.currentStock = nextStock
        sp.stockQty = nextStock
      }
      return
    }

    const prod = (dataStore.products || []).find(p => p.id === r.productId || p._id === r.productId) || r.productObj
    ;(r.serials || []).forEach(sEntry => {
      const rawSn = String(typeof sEntry === 'string' ? sEntry : (sEntry?.serialCode || '')).trim()
      if (!rawSn) return
      const cleanSn = rawSn.replace(/^SN-/i, '')
      const mCode = (typeof sEntry === 'object' && sEntry?.machineCode) ? String(sEntry.machineCode).trim() : ''
      const sObj = (dataStore.serials || []).find(s =>
        (s.serialCode && (s.serialCode.toLowerCase() === rawSn.toLowerCase() || s.serialCode.replace(/^SN-/i, '').toLowerCase() === cleanSn.toLowerCase())) ||
        (s.machineCode && s.machineCode.toLowerCase() === rawSn.toLowerCase())
      )
      if (sObj) {
        sObj.status = 'Sold'
        sObj.customer = posForm.value.customer
        sObj.invoiceNo = invoiceNo
        sObj.soldDate = posForm.value.deliveryDate
        sObj.salePrice = Number(r.unitPrice || sObj.salePrice || 0)
        if (prod) {
          if (!sObj.productId) sObj.productId = prod.id || prod._id
          if (!sObj.sku) sObj.sku = prod.sku
        }
        if (resolvedStatus === 'Paid') {
          sObj.paymentStatus = 'Paid'
          sObj.paymentDate = posForm.value.deliveryDate
        }
        serialsToPersist.push(sObj)
      } else {
        const newSoldSerial = {
          serialCode: cleanSn,
          machineCode: mCode || `MC-${cleanSn}`,
          productId: prod ? (prod.id || prod._id) : (r.productId || ''),
          sku: prod ? prod.sku : '',
          productName: prod ? prod.name : (r.productName || r.productSearchText || ''),
          status: 'Sold',
          allocationCity: posForm.value.branch || authStore.userBranch || 'Lahore',
          registeredDate: posForm.value.deliveryDate,
          soldDate: posForm.value.deliveryDate,
          deliveryDate: posForm.value.deliveryDate,
          customer: posForm.value.customer,
          invoiceNo: invoiceNo,
          salePrice: Number(r.unitPrice || 0),
          paymentStatus: resolvedStatus === 'Paid' ? 'Paid' : 'Pending'
        }
        dataStore.serials.unshift(newSoldSerial)
        serialsToPersist.push(newSoldSerial)
      }
    })

    if (prod) {
      const remainingAvail = dataStore.getProductBranchStock(prod, 'All')
      const hasAnySerials = (dataStore.serials || []).some(s =>
        (prod.id && s.productId === prod.id) ||
        (prod._id && s.productId === prod._id) ||
        (prod.sku && s.sku && s.sku.toUpperCase() === prod.sku.toUpperCase())
      )
      if (remainingAvail > 0) {
        prod.stockQty = remainingAvail
      } else if (hasAnySerials && Number(prod.stockQty || 0) <= Number(r.qty || 0)) {
        prod.stockQty = 0
      } else {
        prod.stockQty = Math.max(0, Number(prod.stockQty || 0) - Number(r.qty || 0))
      }
      touchedSaleProducts.add(prod)
    }
  })

  // Format line items
  const items = saleRows.value.map(r => {
    const prod = (dataStore.products || []).find(p => p.id === r.productId) || r.productObj
    const serialCodes = (r.serials || []).map(s => typeof s === 'string' ? s : s.serialCode)
    const machineCodes = (r.serials || []).map((s) => {
      if (typeof s === 'object' && s.machineCode) return s.machineCode
      const sStr = typeof s === 'string' ? s : s.serialCode
      const sDoc = (dataStore.serials || []).find(d => d.serialCode === sStr || d.serialNumber === sStr)
      return sDoc?.machineCode || ''
    })
    const linkedSuppRow = supplierRows.value.find(sr => sr.id === r.supplierRowId)
    const resolvedSuppName = (linkedSuppRow?.name || r.supplierName || posForm.value.blSupplierName || '').trim()
    return {
      productId: r.productId,
      productName: prod ? prod.name : (r.productName || 'Medical Equipment'),
      sku: prod ? prod.sku : 'MED',
      supplierName: resolvedSuppName,
      qty: Number(r.qty),
      serials: serialCodes,
      machineCodes: machineCodes,
      unitPrice: Number(r.unitPrice),
      taxRatio: r.taxRate !== undefined && r.taxRate !== null && r.taxRate !== '' ? Number(r.taxRate) : 0,
      total: r.amount,
      paidAmount: resolvedStatus === 'Paid' ? r.amount : 0,
      balance: resolvedStatus === 'Paid' ? 0 : r.amount,
      paymentStatus: resolvedStatus
    }
  })

  const remainingBal = resolvedStatus === 'Paid' ? 0 : Math.max(0, grandTotal - paidAmt)
  const effectiveNewTaxRatio = computedSaleSubtotal.value > 0
    ? Number(((computedSaleTaxTotal.value / computedSaleSubtotal.value) * 100).toFixed(2))
    : (saleRows.value[0]?.taxRate !== undefined && saleRows.value[0]?.taxRate !== null && saleRows.value[0]?.taxRate !== '' ? Number(saleRows.value[0].taxRate) : 0)
  const primaryNewSupp = (supplierRows.value.find(sr => (sr.name || '').trim())?.name || posForm.value.blSupplierName || '').trim()

  // Add invoice
  const newInvoice = {
    invoiceNo,
    customer: posForm.value.customer || posForm.value.partyName,
    customerName: posForm.value.customer || posForm.value.partyName,
    partyName: posForm.value.partyName || posForm.value.customer,
    supplierName: primaryNewSupp,
    blSupplierName: primaryNewSupp,
    invoiceType: posForm.value.orderType || 'TAX INVOICE',
    orderType: posForm.value.orderType || 'TAX INVOICE',
    date: posForm.value.deliveryDate,
    saleDate: posForm.value.deliveryDate,
    deliveryDate: posForm.value.deliveryDate,
    branch: posForm.value.branch,
    salesPerson: authStore.user?.name || 'Executive Officer',
    paymentTerms: posForm.value.paymentTerms,
    paymentMethod: posForm.value.paymentType || 'Cash Payment',
    paymentType: posForm.value.paymentType || 'Cash Payment',
    blNumber: posForm.value.blNumber || 'Consolidated Depot Stock',
    description: posForm.value.description || '',
    items,
    subtotal: computedSaleSubtotal.value,
    tax: computedSaleTaxTotal.value,
    taxRatio: effectiveNewTaxRatio,
    discount: Number(posForm.value.discount || 0),
    totalAmount: grandTotal,
    grandTotal: grandTotal,
    paidAmount: paidAmt,
    paymentReceived: paidAmt,
    outstandingBalance: remainingBal,
    previousBalance: previousCustomerLedgerBalance.value,
    finalOutstandingBalance: calculatedFinalBalance.value,
    paymentStatus: resolvedStatus,
    status: resolvedStatus
  }
  dataStore.salesInvoices.unshift(newInvoice)

  // Record Payment Receipt when receivedAmount > 0 so Customer Ledger reconciles accurately!
  if (paidAmt > 0) {
    const receiptNo = `RCT-2026-${String((dataStore.paymentReceipts?.length || 0) + 1).padStart(3, '0')}`
    const paidSerialsList = []
    items.forEach(it => {
      ;(it.serials || []).forEach(sCode => {
        const sObj = (dataStore.serials || []).find(s => s.serialCode === sCode)
        if (sObj && resolvedStatus === 'Paid') {
          sObj.paymentReceiptNo = receiptNo
          sObj.paymentAmount = Number(it.unitPrice || 0)
        }
        paidSerialsList.push({
          serialCode: sCode,
          machineCode: sObj?.machineCode || '',
          productName: it.productName,
          amountAllocated: Number(it.unitPrice || 0)
        })
      })
    })
    const newReceipt = {
      receiptNo,
      invoiceNo,
      refInvoiceNo: invoiceNo,
      customer: newInvoice.customer,
      paymentDate: posForm.value.deliveryDate,
      paymentType: posForm.value.paymentType || 'Cash Payment',
      paymentMethod: posForm.value.paymentType || 'Cash Payment',
      amount: paidAmt,
      branch: posForm.value.branch,
      division: 'Medimage Services',
      description: `Payment received on Sale Invoice ${invoiceNo}`,
      paidSerials: paidSerialsList,
      receivedBy: authStore.user?.name || 'Executive Officer'
    }
    dataStore.paymentReceipts.unshift(newReceipt)
    try {
      await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReceipt)
      })
    } catch (e) {}
  }

  // API Call: Save Sale Invoice in MongoDB Database (also upserts serials & updates stockQty on server)
  try {
    await fetch('/api/sales', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newInvoice)
    })
  } catch (e) {}

  // Ensure all serials (including manually typed ones) and product stockQty are persisted BEFORE syncWithBackend
  if (serialsToPersist.length > 0) {
    try {
      await fetch('/api/serials/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(serialsToPersist)
      })
    } catch (e) {}
  }

  if (touchedSaleProducts.size > 0) {
    await Promise.allSettled(
      Array.from(touchedSaleProducts).map(prod => {
        const targetId = prod._id || prod.id || prod.sku
        if (!targetId) return Promise.resolve()
        return fetch(`/api/products/${encodeURIComponent(targetId)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stockQty: prod.stockQty })
        }).catch(() => {})
      })
    )
  }

  // Update customer balance from ledger
  const targetCust = String(posForm.value.customer || '').trim().toLowerCase()
  const cust = (dataStore.customers || []).find(c => (c?.name || '').trim().toLowerCase() === targetCust)
  const updatedLedgerBal = dataStore.getCustomerLedgerBalance(posForm.value.customer)
  if (cust) {
    cust.balance = updatedLedgerBal
    try {
      await fetch(`/api/customers/${encodeURIComponent(cust._id || cust.id || cust.name)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ balance: updatedLedgerBal })
      })
    } catch (e) {}
  }

  dataStore.saveState()

  if (openWhatsAppAfterSave === true) {
    shareInvoiceOnWhatsApp(invoiceNo, waTab)
    waRedirected = true
  }
  if (typeof dataStore.syncWithBackend === 'function') {
    dataStore.syncWithBackend().catch(() => {})
  }

  uiStore.showModal(
    'Invoice Saved Successfully',
    `Sales Invoice ${invoiceNo} generated for ${posForm.value.customer} (${resolvedStatus} — PKR ${grandTotal.toLocaleString()}) under ${posForm.value.branch} Depot.`,
    'success'
  )

  uiStore.closeSaleModal()
  } finally {
    if (waTab && !waRedirected && !waTab.closed) {
      try { waTab.close() } catch (e) {}
    }
    isSubmittingSale.value = false
  }
}

function handlePreviewInvoice() {
  showInvoicePreviewModal.value = true
}

function printInvoiceSlip() {
  window.print()
}
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 5px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: rgba(15, 23, 42, 0.6);
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(100, 116, 139, 0.5);
  border-radius: 4px;
}
</style>
