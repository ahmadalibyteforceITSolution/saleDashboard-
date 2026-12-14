<template>
  <div v-if="uiStore.showGlobalPurchaseModal" class="modal-backdrop z-50 flex items-center justify-center p-0 sm:p-3" @click.self="uiStore.closePurchaseModal">
    <div class="modal-content modal-pos-invoice flex flex-col overflow-hidden shadow-2xl border-0 sm:border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 rounded-none sm:rounded-xl w-full sm:w-[98vw] max-w-[98vw] h-[100dvh] sm:h-[92vh] max-h-[100dvh] sm:max-h-[92vh]">
      
      <!-- ══════════════════════════════════════════════════════════════
           MODAL TOP HEADER: Vyapar Desktop Invoice Bar
      ══════════════════════════════════════════════════════════════ -->
      <div class="px-2.5 sm:px-5 py-2 sm:py-3.5 bg-slate-100 dark:bg-[#090d16] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-1.5 sm:gap-2 shrink-0">
        <div class="flex items-center gap-1.5 sm:gap-3 min-w-0">
          <div class="flex items-center gap-1 sm:gap-2 min-w-0">
            <span class="text-xs sm:text-base md:text-lg font-black tracking-wide text-slate-900 dark:text-white uppercase flex items-center gap-1 shrink-0">
              <Anchor :size="16" class="text-teal-600 dark:text-teal-400 shrink-0" />
              <span class="hidden sm:inline">Purchase / Bill of Lading (BL)</span>
              <span class="sm:hidden">Purchase / BL</span>
            </span>
            <span :class="['badge text-[9px] sm:text-[10px] font-mono py-0.5 px-1.5 sm:px-2 font-bold truncate max-w-[110px] sm:max-w-none', uiStore.editingPurchaseData ? 'badge-warning' : 'badge-info']">
              {{ uiStore.editingPurchaseData ? `EDIT: ${form.blNumber}` : 'IMPORT & PO' }}
            </span>
          </div>
        </div>

        <div class="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <!-- Optional Tax / HSN Toggle (OFF by default) -->
          <button
            type="button"
            @click="showPurchaseTaxColumn = !showPurchaseTaxColumn"
            :class="[
              'px-2 py-1 rounded-lg border text-[10px] font-bold transition-colors cursor-pointer',
              showPurchaseTaxColumn
                ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 text-amber-700 dark:text-amber-300'
                : 'bg-slate-200 dark:bg-slate-950 border-slate-300 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
            ]"
            title="Toggle optional Tax / HSN column (OFF by default)"
          >
            Tax/HSN: {{ showPurchaseTaxColumn ? 'ON' : 'OFF' }}
          </button>

          <!-- Branch Selector (or Locked badge) -->
          <div class="flex items-center gap-1 bg-slate-200 dark:bg-slate-950 px-1.5 sm:px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-800 text-[10px] sm:text-xs">
            <span v-if="!authStore.isSuperAdmin" class="font-bold text-teal-600 dark:text-teal-400 flex items-center gap-0.5">
              <span>📍 {{ authStore.userBranch || 'Lahore' }}</span>
            </span>
            <select v-else v-model="form.branch" class="bg-transparent text-teal-700 dark:text-teal-300 font-bold focus:outline-none cursor-pointer">
              <option value="Peshawar" class="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Peshawar Head Office</option>
              <option value="Peshawar Workshop" class="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Peshawar Workshop</option>
              <option value="Lahore" class="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Lahore Branch</option>
              <option value="Multan" class="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Multan Branch</option>
              <option value="Islamabad" class="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Islamabad Branch</option>
              <option value="Karachi" class="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Karachi Branch</option>
            </select>
          </div>

          <button @click="uiStore.closePurchaseModal" class="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 text-base sm:text-lg font-bold">✕</button>
        </div>
      </div>

      <!-- ══════════════════════════════════════════════════════════════
           METADATA HEADER: Party Selection, BL No, Purchasing Date
      ══════════════════════════════════════════════════════════════ -->
      <div class="px-3 sm:px-5 py-2.5 sm:py-3 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-2.5 sm:gap-3 text-xs shrink-0">
        
        <!-- Left Col: Supplier / Party Select with + Add Party Button Above -->
        <div class="sm:col-span-2 md:col-span-3">
          <div class="flex items-center justify-between mb-1">
            <label class="font-bold text-slate-700 dark:text-slate-300">Supplier / Exporter *</label>
            <button
              type="button"
              @click="showAddSupplierModal = true"
              class="text-[11px] font-bold text-teal-700 dark:text-teal-300 hover:text-teal-800 bg-teal-50 dark:bg-teal-950/60 border border-teal-300 dark:border-teal-500/40 px-2 py-0.5 rounded cursor-pointer flex items-center gap-1 transition-colors"
            >
              <Plus :size="12" />
              <span>Add Party</span>
            </button>
          </div>
          <div class="relative">
            <input
              v-model="form.supplier"
              type="text"
              list="global-purchase-supplier-suggestions"
              @change="handlePurchaseSupplierChange"
              @blur="handlePurchaseSupplierChange"
              placeholder="Type or select Supplier / Exporter..."
              required
              autocomplete="off"
              class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-bold text-xs focus:border-teal-500 focus:outline-none min-h-[36px]"
            />
            <datalist id="global-purchase-supplier-suggestions">
              <option v-for="s in allSuppliers" :key="s.name" :value="s.name">
                {{ s.name }} ({{ s.type || 'Supplier' }} — {{ s.branch || 'Global' }})
              </option>
            </datalist>
          </div>
        </div>

        <!-- Principal Col (e.g. Jerry, HU) -->
        <div class="sm:col-span-1 md:col-span-2">
          <label class="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Principal (Jerry / HU)</label>
          <input
            v-model="form.principal"
            type="text"
            list="global-purchase-principal-suggestions"
            placeholder="e.g. Jerry, HU..."
            autocomplete="off"
            class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-indigo-700 dark:text-indigo-300 font-bold text-xs focus:border-teal-500 focus:outline-none min-h-[36px]"
          />
          <datalist id="global-purchase-principal-suggestions">
            <option v-for="pr in availablePrincipals" :key="pr" :value="pr">{{ pr }}</option>
          </datalist>
        </div>

        <!-- Middle Col: BL Number -->
        <div class="sm:col-span-1 md:col-span-2">
          <label class="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Bill / BL No *</label>
          <input
            v-model="form.blNumber"
            type="text"
            required
            placeholder="e.g. BL-MED-2026-04"
            class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-mono font-bold text-xs focus:border-teal-500 focus:outline-none min-h-[36px]"
          />
        </div>

        <!-- Separate Col: Purchase Invoice Number -->
        <div class="sm:col-span-1 md:col-span-3">
          <label class="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Invoice Number *</label>
          <input
            v-model="form.invoiceNumber"
            type="text"
            required
            placeholder="e.g. INV-2026-004"
            class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-mono font-bold text-xs focus:border-teal-500 focus:outline-none min-h-[36px]"
          />
        </div>

        <!-- Right Col: Purchasing Date -->
        <div class="sm:col-span-1 md:col-span-2">
          <label class="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Purchasing Date *</label>
          <input
            v-model="form.blDate"
            type="date"
            required
            class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-mono font-bold text-xs focus:border-teal-500 focus:outline-none min-h-[36px]"
          />
        </div>
      </div>

      <!-- ══════════════════════════════════════════════════════════════
           CUSTOMER ROWS BAR (Below Supplier / BL / Invoice / Date Header)
      ══════════════════════════════════════════════════════════════ -->
      <div class="px-3 sm:px-5 py-2.5 bg-slate-50/90 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 shrink-0 space-y-2 text-xs">
        <div
          v-for="(cRow, cIdx) in customerRows"
          :key="cRow.id"
          @click="selectCustomerRow(cIdx)"
          :class="[
            'flex flex-wrap sm:flex-nowrap items-end gap-2 p-2 rounded-lg border transition-colors cursor-pointer',
            activeCustomerRowIndex === cIdx
              ? 'bg-teal-50/70 dark:bg-teal-950/30 border-teal-400 dark:border-teal-600'
              : 'bg-white/70 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
          ]"
        >
          <div class="flex-1 min-w-[220px]">
            <div class="flex items-center justify-between mb-1">
              <div class="flex items-center gap-2">
                <label class="font-bold text-slate-700 dark:text-slate-300 uppercase text-[11px] cursor-pointer">
                  Supplier / Vendor {{ customerRows.length > 1 ? `#${cIdx + 1}` : '' }}
                </label>
                <span
                  :class="[
                    'text-[10px] font-mono px-1.5 py-0.5 rounded font-bold',
                    activeCustomerRowIndex === cIdx
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  ]"
                >
                  {{ getCustomerRowItemCount(cRow.id) }} product{{ getCustomerRowItemCount(cRow.id) === 1 ? '' : 's' }}
                </span>
                <span v-if="activeCustomerRowIndex === cIdx && customerRows.length > 1" class="text-[10px] font-bold text-teal-600 dark:text-teal-400">
                  ● Active
                </span>
              </div>
              <button
                type="button"
                @click.stop="openAddPartyForRow(cIdx)"
                class="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-0.5 cursor-pointer"
                title="Add New Supplier / Vendor"
              >
                <Plus :size="11" />
                <span>Add Supplier / Vendor</span>
              </button>
            </div>
            <input
              v-model="cRow.name"
              type="text"
              list="global-purchase-row-customers"
              @focus="selectCustomerRow(cIdx)"
              @input="syncCustomerRowName(cRow)"
              placeholder="Select / type supplier / vendor..."
              autocomplete="off"
              class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-semibold text-xs focus:border-teal-500 focus:outline-none min-h-[36px]"
            />
          </div>

          <div class="flex items-center gap-1.5 pb-0.5">
            <button
              v-if="cIdx === customerRows.length - 1"
              type="button"
              @click.stop="addCustomerRow"
              class="px-3 py-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950/60 border border-slate-300 dark:border-slate-700 hover:border-teal-500 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center gap-1 cursor-pointer transition-colors min-h-[36px]"
              title="Add another Customer row with its own products"
            >
              <Plus :size="13" />
              <span>Add Row</span>
            </button>
            <button
              v-if="customerRows.length > 1"
              type="button"
              @click.stop="removeCustomerRow(cIdx)"
              class="px-2.5 py-2 rounded-lg bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 font-bold text-xs cursor-pointer transition-colors min-h-[36px]"
              title="Remove customer row"
            >
              ✕
            </button>
          </div>
        </div>
        <datalist id="global-purchase-row-customers">
          <option v-for="c in allRowCustomers" :key="c.name" :value="c.name">
            {{ c.name }} ({{ c.branch || 'Global' }})
          </option>
        </datalist>
      </div>

      <!-- ══════════════════════════════════════════════════════════════
           MAIN BODY (SCROLLABLE): Full Width Items Grid & Calculations
      ══════════════════════════════════════════════════════════════ -->
      <form @submit.prevent="handleCreateBL" class="flex flex-col flex-1 overflow-hidden m-0">
        <div @click="activePurchaseComboboxIndex = null" class="p-3 sm:p-5 overflow-y-auto flex-1 space-y-4 text-xs bg-slate-50/50 dark:bg-transparent">
          
          <!-- ── FULL WIDTH ITEMS GRID TABLE (Vyapar Style) ── -->
          <div class="border border-slate-200 dark:border-slate-700/80 rounded-xl bg-white dark:bg-slate-900/90 shadow-md min-h-[380px] overflow-visible">
            <div class="w-full overflow-visible">
              <table class="w-full text-left border-collapse table-fixed">
                <thead>
                  <tr class="bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-400 uppercase text-[11px] font-black tracking-wider border-b border-slate-200 dark:border-slate-800">
                    <th class="py-2.5 px-2 w-8 text-center">#</th>
                    <th class="py-2.5 px-2.5 w-[38%]">ITEM / EQUIPMENT PRODUCT</th>
                    <th class="py-2.5 px-2 w-[20%] text-center">SERIAL NUM & MACHINE CODE</th>
                    <th class="py-2.5 px-1.5 w-[8%] text-center">QTY</th>
                    <th class="py-2.5 px-2 w-[14%] text-center">PURCHASE PRICE (PKR)</th>
                    <th v-if="showPurchaseTaxColumn" class="py-2.5 px-1.5 w-[9%] text-center">TAX (%)</th>
                    <th class="py-2.5 px-2 w-[11%] text-right">AMOUNT (PKR)</th>
                    <th class="py-2.5 px-1 w-7 text-center"></th>
                  </tr>
                </thead>
                <tbody ref="purchaseTbodyRef" @keydown="handlePurchaseTableArrowNav" class="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-[#0f172a]">
                  <tr
                    v-for="(row, index) in rows"
                    :key="row.id"
                    v-show="!row.customerRowId || row.customerRowId === activeCustomerRow?.id"
                    :class="[
                      'transition-colors',
                      activePurchaseComboboxIndex === index ? 'relative z-50 bg-teal-50/20 dark:bg-slate-800/60' : 'relative z-10 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    ]"
                  >
                    <!-- Column 1: Row Index -->
                    <td class="py-2 px-2 text-center text-slate-500 dark:text-slate-400 font-mono font-bold">{{ getVisibleRowNumber(row) }}</td>

                    <!-- Column 2: Item Name / Category Selector + Scan Barcode & Add New Equipment Above -->
                    <td class="py-2 px-2.5">
                      <div class="space-y-1">
                        <!-- Top Action Row above the selector -->
                        <div class="flex items-center justify-between">
                          <span class="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase">
                            {{ row.isNewPart ? 'New Equipment Entry' : 'Select From Catalog' }}
                          </span>
                          <div class="flex items-center gap-1.5">
                            <button
                              type="button"
                              @click="openAddProductModal(index)"
                              class="text-[10px] text-teal-700 dark:text-teal-300 hover:text-teal-900 dark:hover:text-white font-bold flex items-center gap-1 px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950/80 border border-teal-300 dark:border-teal-500/40 cursor-pointer"
                              title="Register and Add New Equipment Item"
                            >
                              <Plus :size="11" />
                              <span>Add Equipment</span>
                            </button>
                            <button
                              type="button"
                              @click="row.isNewPart = !row.isNewPart"
                              :class="[
                                'text-[10px] font-bold border transition-colors px-2 py-0.5 rounded cursor-pointer flex items-center gap-1',
                                row.isNewPart ? 'bg-amber-100 dark:bg-amber-900/80 border-amber-300 dark:border-amber-500 text-amber-800 dark:text-amber-300' : 'bg-slate-100 dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                              ]"
                              :title="row.isNewPart ? 'Switch to Existing SKU' : 'Quick Inline Entry'"
                            >
                              <span>{{ row.isNewPart ? '📦 Select Existing' : '⚡ Quick Inline' }}</span>
                            </button>
                          </div>
                        </div>

                        <!-- Full Width Selector (Existing SKU vs New Equipment) -->
                        <div v-if="!row.isNewPart" class="relative w-full" @click.stop>
                          <div class="flex items-center w-full bg-slate-50 dark:bg-slate-950 border-2 border-slate-300 dark:border-slate-700 rounded-lg focus-within:border-teal-500 focus-within:ring-2 focus-within:ring-teal-500/20 px-2.5 py-1 gap-2 transition-all min-h-[38px]">
                            <Search :size="15" class="text-slate-400 shrink-0 pointer-events-none" />
                            <input
                              v-model="row.productSearchText"
                              type="text"
                              @focus="activePurchaseComboboxIndex = (row.productSearchText || '').trim() ? index : null; purchaseHighlightIndex = 0"
                              @click="activePurchaseComboboxIndex = (row.productSearchText || '').trim() ? index : null; purchaseHighlightIndex = 0"
                              @input="activePurchaseComboboxIndex = (row.productSearchText || '').trim() ? index : null; purchaseHighlightIndex = 0"
                              @keydown="handlePurchaseProductKeydown($event, row, index)"
                              placeholder="Type or search equipment by name, SKU..."
                              autocomplete="off"
                              style="border: none !important; outline: none !important; box-shadow: none !important; background: transparent !important; padding: 0 !important; min-height: auto !important; height: auto !important; font-size: 12px !important;"
                              class="flex-1 bg-transparent text-slate-900 dark:text-white font-bold focus:outline-none min-w-0"
                            />
                            <button
                              v-if="row.productSearchText"
                              type="button"
                              @click.stop="clearPurchaseProductRow(row, index)"
                              class="text-slate-400 hover:text-rose-500 text-xs p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                              title="Clear equipment"
                            >
                              ✕
                            </button>
                            <button
                              type="button"
                              @click.stop="activePurchaseComboboxIndex = (activePurchaseComboboxIndex !== index && (row.productSearchText || '').trim()) ? index : null"
                              class="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                            >
                              <ChevronDown :size="14" :class="{ 'rotate-180': activePurchaseComboboxIndex === index && (row.productSearchText || '').trim() }" class="transition-transform" />
                            </button>
                          </div>

                          <!-- Floating Searchable Results Dropdown (Only shows when user types) -->
                          <div
                            v-if="activePurchaseComboboxIndex === index && (row.productSearchText || '').trim().length > 0"
                            class="absolute left-0 top-full mt-1.5 z-[99999] bg-white dark:bg-[#0f172a] border-2 border-teal-500 rounded-xl shadow-2xl max-h-72 overflow-y-auto custom-scrollbar divide-y divide-slate-100 dark:divide-slate-800 text-left w-full min-w-[420px]"
                            style="box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.45); z-index: 99999 !important;"
                          >
                            <div
                              v-for="(p, optIdx) in getFilteredPurchaseProducts(row.productSearchText)"
                              :key="p.id"
                              :data-purchase-opt="optIdx"
                              @mouseenter="purchaseHighlightIndex = optIdx"
                              @click="onSelectPurchaseProductItem(row, p)"
                              :class="[
                                'p-2.5 cursor-pointer transition-colors flex items-center justify-between gap-2',
                                purchaseHighlightIndex === optIdx
                                  ? 'dropdown-opt-active'
                                  : 'hover:bg-teal-50 dark:hover:bg-teal-950/40'
                              ]"
                            >
                              <div class="min-w-0 flex-1">
                                <div class="font-bold text-slate-900 dark:text-white text-xs truncate">{{ p.name }}</div>
                                <div class="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 flex-wrap">
                                  <span v-if="getCustomItemCode(p)" class="font-mono font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-1 py-0.2 rounded border border-teal-200 dark:border-teal-800/40">
                                    {{ getCustomItemCode(p) }}
                                  </span>
                                  <span v-if="p.category" class="text-slate-400">{{ p.category }}</span>
                                </div>
                              </div>
                              <div class="text-right shrink-0 flex flex-col items-end gap-0.5">
                                <span :class="['badge text-[9px] font-mono py-0.2 px-1.5 font-bold', getPurchaseBranchStock(p) > 0 ? 'badge-info' : 'badge-neutral']">
                                  {{ getPurchaseBranchStock(p) }} in Stock
                                </span>
                              </div>
                            </div>

                            <div v-if="getFilteredPurchaseProducts(row.productSearchText).length === 0" class="p-3 text-center space-y-1.5">
                              <div class="text-xs text-slate-500 dark:text-slate-400 italic">
                                No in-stock equipment in {{ form.branch }} matching "{{ row.productSearchText }}"
                              </div>
                              <button
                                type="button"
                                @click="openAddProductModal(index)"
                                class="text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline flex items-center justify-center gap-1 mx-auto"
                              >
                                <Plus :size="12" />
                                <span>Add New Equipment</span>
                              </button>
                            </div>
                          </div>

                          <!-- Live Info Strip like Workshop Spare Parts -->
                          <div v-if="row.productObj || getPurchaseRowProduct(row)" class="flex items-center gap-1.5 flex-wrap text-[10px] mt-1 pt-0.5">
                            <span v-if="getCustomItemCode(row.productObj || getPurchaseRowProduct(row))" class="font-mono font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-1.5 py-0.2 rounded border border-teal-200 dark:border-teal-800/40">
                              {{ getCustomItemCode(row.productObj || getPurchaseRowProduct(row)) }}
                            </span>
                            <span class="badge badge-info text-[9px] font-mono py-0.2 px-1.5 font-bold">
                              {{ getPurchaseBranchStock(row.productObj || getPurchaseRowProduct(row)) }} in Stock
                            </span>
                          </div>
                        </div>

                        <!-- If inline New Equipment mode is activated for this row -->
                        <div v-else class="grid grid-cols-2 gap-2">
                          <input
                            v-model="row.newPartName"
                            type="text"
                            placeholder="New Equipment Name"
                            class="bg-slate-50 dark:bg-slate-950 border border-amber-300 dark:border-amber-500/60 rounded-lg px-2.5 py-1.5 text-slate-900 dark:text-white font-bold text-xs focus:outline-none min-h-[34px]"
                          />
                          <select
                            v-model="row.newPartCategory"
                            class="bg-slate-50 dark:bg-slate-950 border border-amber-300 dark:border-amber-500/60 rounded-lg px-2.5 py-1.5 text-amber-700 dark:text-amber-300 font-bold text-xs focus:outline-none min-h-[34px] cursor-pointer"
                          >
                            <option value="">Select Category (Optional)</option>
                            <option v-for="cat in dataStore.productCategories" :key="cat" :value="cat">{{ cat }}</option>
                          </select>
                        </div>
                      </div>
                    </td>

                    <!-- Column 2.5: Row Customer / Party (Optional per-row customer for shared BL) -->
                    <!-- Column 3: SERIAL NO Trigger Button (Opens Dedicated Modal) with Scan Button Above -->
                    <td class="py-2 px-2 text-center">
                      <div class="space-y-1">
                        <div class="flex items-center justify-center">
                          <button
                            type="button"
                            @click="openScannerModal(index)"
                            class="text-[10px] text-indigo-700 dark:text-indigo-300 hover:text-indigo-900 dark:hover:text-white font-bold flex items-center gap-1 px-2.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-300 dark:border-indigo-500/40 cursor-pointer shadow-2xs hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors"
                            title="Scan Product Barcode with Camera"
                          >
                            <Camera :size="11" />
                            <span>Scan</span>
                          </button>
                        </div>
                        <button
                          type="button"
                          @click="openSerialModal(index)"
                          class="px-2 py-1.5 rounded-lg border flex items-center justify-center gap-1 font-mono text-xs font-bold transition-all w-full cursor-pointer min-h-[34px]"
                          :class="[
                            row.serials.length >= row.qty && row.qty > 0
                              ? 'bg-emerald-100 dark:bg-emerald-950/80 border-emerald-300 dark:border-emerald-500/60 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-900'
                              : 'bg-slate-50 dark:bg-slate-950 border-slate-300 dark:border-slate-700 text-teal-700 dark:text-teal-400 hover:border-teal-500 hover:text-teal-600'
                          ]"
                        >
                          <!-- 1 2 3 Icon -->
                          <span class="flex items-center gap-0.5 text-[10px] tracking-tighter opacity-80">
                            <span>1</span><span>2</span><span>3</span><span class="font-sans">≡</span>
                          </span>
                          <span>{{ row.serials.length }} / {{ row.qty }} Serials</span>
                        </button>

                        <!-- Machine Code & Serial Number In-Row Preview (Identical to Sale Modal) -->
                        <div v-if="row.serials && row.serials.length > 0" class="flex flex-col gap-1 items-center max-w-[200px] mx-auto pt-0.5">
                          <div
                            v-for="(s, sIdx) in getRowPurchaseSerialObjects(row).slice(0, 2)"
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

                    <!-- Column 4: QTY -->
                    <td class="py-2 px-1 text-center">
                      <input
                        v-model.number="row.qty"
                        type="number"
                        min="0"
                        max="1000"
                        @input="onQtyChange(row)"
                        class="w-full text-center bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-1 py-1.5 text-slate-900 dark:text-white font-mono font-bold text-xs focus:border-teal-500 focus:outline-none min-h-[34px]"
                      />
                    </td>

                    <!-- Column 5: PRICE (PKR) -->
                    <td class="py-2 px-1.5 text-center">
                      <input
                        v-model.number="row.unitPrice"
                        type="number"
                        min="0"
                        required
                        @input="calculateRow(row)"
                        placeholder="0"
                        class="w-full text-center bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1.5 text-emerald-600 dark:text-emerald-400 font-mono font-bold text-xs focus:border-emerald-500 focus:outline-none min-h-[34px]"
                      />
                    </td>

                    <!-- Column 6: TAX (%) (OFF by default) -->
                    <td v-if="showPurchaseTaxColumn" class="py-2 px-1 text-center">
                      <select
                        v-model.number="row.taxRate"
                        @change="calculateRow(row)"
                        class="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-1 py-1.5 text-slate-900 dark:text-white font-mono font-semibold text-xs focus:border-teal-500 focus:outline-none min-h-[34px]"
                      >
                        <option :value="0">NONE (0%)</option>
                        <option :value="18">18% HSN</option>
                        <option :value="5">5% Custom</option>
                        <option :value="10">10% Tariff</option>
                      </select>
                    </td>

                    <!-- Column 7: ROW AMOUNT -->
                    <td class="py-2 px-2 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400 text-xs">
                      PKR {{ (row.amount || 0).toLocaleString() }}
                    </td>

                    <!-- Column 8: Delete Row Button -->
                    <td class="py-2 px-1 text-center">
                      <button
                        v-if="rows.length > 1"
                        type="button"
                        @click="removeRow(index)"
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

            <!-- Table Footer: + Add Row Button and Subtotal -->
            <div class="p-3 bg-slate-50 dark:bg-slate-950 flex items-center justify-between border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                @click="addRow"
                class="btn btn-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-teal-700 dark:text-teal-300 font-bold border border-slate-300 dark:border-slate-700 flex items-center gap-1 cursor-pointer px-3 py-1.5 rounded-lg"
              >
                <Plus :size="13" />
                <span>ADD ROW</span>
              </button>

              <div class="flex items-center gap-4 text-xs font-bold">
                <span class="text-slate-600 dark:text-slate-400 uppercase tracking-wider">TOTAL ITEMS: {{ totalItemsCount }}</span>
                <span class="text-slate-700 dark:text-slate-300">SUBTOTAL: <span class="font-mono text-slate-900 dark:text-white text-sm">PKR {{ computedSubtotal.toLocaleString() }}</span></span>
              </div>
            </div>
          </div>

          <!-- ── BOTTOM PANEL: Left Inbound Details & Right Financial Summary ── -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
            
            <!-- LEFT COLUMN (7 Cols): Payment Type, Inbound Expenses Breakdown, Description -->
            <div class="lg:col-span-7 space-y-3">
              
              <!-- Compact Direct & Indirect Expenses Card (Popup for Detailed Entry) -->
              <div class="bg-white dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 shadow-sm">
                <div class="flex items-center justify-between gap-2 flex-wrap">
                  <div class="flex items-center gap-2 min-w-0">
                    <Truck :size="15" class="text-blue-500 shrink-0" />
                    <div>
                      <div class="font-bold text-slate-800 dark:text-slate-200 text-xs uppercase tracking-wider">Direct &amp; Indirect Expenses</div>
                      <div class="text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-2 flex-wrap mt-0.5">
                        <span>Direct: <strong class="text-amber-600 dark:text-amber-400">PKR {{ computedDirectExpenses.toLocaleString() }}</strong></span>
                        <span>•</span>
                        <span>Indirect: <strong class="text-purple-600 dark:text-purple-400">PKR {{ computedIndirectExpenses.toLocaleString() }}</strong></span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    @click="showExpensesModal = true"
                    class="px-3 py-1.5 rounded-lg bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/70 border border-teal-300 dark:border-teal-700 text-teal-700 dark:text-teal-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
                  >
                    <Plus :size="13" />
                    <span>Enter / Edit Expenses</span>
                  </button>
                </div>
              </div>

              <!-- Payment Type & Description -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div class="bg-white dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-800 p-3 shadow-xs">
                  <div class="flex items-center justify-between mb-1.5">
                    <label class="text-slate-700 dark:text-slate-400 font-bold text-xs">Payment Type</label>
                    <button
                      type="button"
                      @click="showAddPaymentMethodModal = true"
                      class="text-[11px] font-bold text-teal-700 dark:text-teal-400 hover:text-teal-800 bg-teal-50 dark:bg-teal-950/60 border border-teal-300 dark:border-teal-500/40 px-2 py-0.5 rounded cursor-pointer flex items-center gap-1 transition-colors"
                      title="Add Custom Payment Method"
                    >
                      <Plus :size="12" />
                      <span>Add Method</span>
                    </button>
                  </div>
                  <select
                    v-model="form.paymentType"
                    class="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-900 dark:text-white font-bold text-xs focus:border-teal-500 focus:outline-none cursor-pointer"
                  >
                    <option v-for="m in paymentMethodsList" :key="m" :value="m">{{ m }}</option>
                  </select>
                </div>
                <div class="bg-white dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-800 p-3 shadow-xs">
                  <label class="text-slate-700 dark:text-slate-400 block mb-1.5 font-bold text-xs">Inbound Notes / Description</label>
                  <input
                    v-model="form.description"
                    type="text"
                    placeholder="Enter vessel notes, container seal #, etc."
                    class="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-900 dark:text-white text-xs focus:border-teal-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <!-- RIGHT COLUMN (5 Cols): Vyapar Financial Summary & Balance Matrix -->
            <div class="lg:col-span-5 bg-white dark:bg-slate-900/95 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 shadow-md flex flex-col justify-between">
              <div class="space-y-2">
                <!-- Subtotal Row -->
                <div class="flex items-center justify-between text-xs py-1 border-b border-slate-200 dark:border-slate-800/80">
                  <span class="text-slate-600 dark:text-slate-400 font-bold">Subtotal (Base Value)</span>
                  <span class="font-mono font-bold text-slate-900 dark:text-white">PKR {{ computedSubtotal.toLocaleString() }}</span>
                </div>

                <!-- Discount Row -->
                <div class="flex items-center justify-between text-xs py-1 border-b border-slate-200 dark:border-slate-800/80">
                  <span class="text-slate-600 dark:text-slate-400">Discount (PKR)</span>
                  <input
                    v-model.number="form.discount"
                    type="number"
                    min="0"
                    placeholder="0"
                    class="w-28 text-right bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded px-2 py-1 text-slate-900 dark:text-white font-mono text-xs focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <!-- Direct Inbound Expenses Row -->
                <div v-if="computedDirectExpenses > 0" class="flex items-center justify-between text-xs py-1 border-b border-slate-200 dark:border-slate-800/80">
                  <span class="text-slate-600 dark:text-slate-400">Direct Inbound Expenses</span>
                  <span class="font-mono text-amber-600 dark:text-amber-300 font-bold">+ PKR {{ computedDirectExpenses.toLocaleString() }}</span>
                </div>

                <!-- Indirect Operating Expenses Row (Second Value) -->
                <div v-if="computedIndirectExpenses > 0" class="flex items-center justify-between text-xs py-1 border-b border-slate-200 dark:border-slate-800/80">
                  <span class="text-slate-600 dark:text-slate-400">Indirect Operating Expenses</span>
                  <span class="font-mono text-purple-600 dark:text-purple-300 font-bold">+ PKR {{ computedIndirectExpenses.toLocaleString() }}</span>
                </div>

                <!-- Fallback if both 0 -->
                <div v-if="computedDirectExpenses === 0 && computedIndirectExpenses === 0" class="flex items-center justify-between text-xs py-1 border-b border-slate-200 dark:border-slate-800/80">
                  <span class="text-slate-600 dark:text-slate-400">Inbound Landing Expenses</span>
                  <span class="font-mono text-slate-500 dark:text-slate-400 font-bold">+ PKR 0</span>
                </div>

                <!-- Total Tax Row (Only when Tax/HSN enabled or non-zero) -->
                <div v-if="showPurchaseTaxColumn || computedTaxTotal > 0" class="flex items-center justify-between text-xs py-1 border-b border-slate-200 dark:border-slate-800/80">
                  <span class="text-slate-600 dark:text-slate-400">Total Tax / HSN</span>
                  <span class="font-mono text-amber-600 dark:text-amber-300 font-bold">+ PKR {{ computedTaxTotal.toLocaleString() }}</span>
                </div>

                <!-- Round Off Row -->
                <div class="flex items-center justify-between text-xs py-1 border-b border-slate-200 dark:border-slate-800/80">
                  <label class="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 cursor-pointer">
                    <input type="checkbox" v-model="form.roundOff" class="rounded border-slate-300 dark:border-slate-700" />
                    <span>Round Off</span>
                  </label>
                  <span class="font-mono text-slate-500 dark:text-slate-400">PKR {{ computedRoundOffAmount }}</span>
                </div>

                <!-- GRAND TOTAL -->
                <div class="p-3 bg-teal-50/80 dark:bg-slate-950 rounded-lg border border-teal-300 dark:border-teal-500/40 flex items-center justify-between">
                  <span class="font-black uppercase tracking-wider text-xs text-teal-800 dark:text-teal-400">Total Bill Amount</span>
                  <span class="font-mono font-black text-lg sm:text-xl text-teal-700 dark:text-emerald-400">PKR {{ computedGrandTotal.toLocaleString() }}</span>
                </div>

                <!-- Paid Amount Field -->
                <div class="flex items-center justify-between text-xs py-1 pt-2">
                  <div class="flex items-center gap-2">
                    <span class="text-slate-700 dark:text-slate-300 font-bold">Paid / Advance (PKR)</span>
                    <label class="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-600/40 px-2 py-0.5 rounded select-none hover:bg-emerald-100 transition-colors">
                      <input
                        type="checkbox"
                        v-model="isFullyPaidChecked"
                        class="w-3.5 h-3.5 rounded text-emerald-600 bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 focus:ring-emerald-500 cursor-pointer"
                      />
                      <span>Paid</span>
                    </label>
                  </div>
                  <input
                    v-model.number="form.paidAmount"
                    type="number"
                    min="0"
                    placeholder="0"
                    class="w-36 text-right bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-emerald-600 dark:text-emerald-400 font-mono font-bold text-xs focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <!-- Payable Balance Due (Vyapar RED highlight when > 0) -->
                <div
                  :class="[
                    'flex items-center justify-between text-xs py-2 px-3 rounded-lg border',
                    computedBalanceDue > 0
                      ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-700/70'
                      : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-700/50'
                  ]"
                >
                  <span
                    :class="[
                      'font-bold uppercase tracking-wider',
                      computedBalanceDue > 0 ? 'text-rose-700 dark:text-rose-300' : 'text-emerald-700 dark:text-emerald-300'
                    ]"
                  >
                    Payable Balance
                  </span>
                  <span
                    :class="[
                      'font-mono font-black text-sm',
                      computedBalanceDue > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                    ]"
                  >
                    PKR {{ computedBalanceDue.toLocaleString() }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ══════════════════════════════════════════════════════════════
             FOOTER ACTIONS: Close, Share, Save (Vyapar Desktop Style)
        ══════════════════════════════════════════════════════════════ -->
        <div class="px-5 py-3.5 bg-slate-100 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div class="flex items-center gap-2">
            <button
              type="button"
              @click="uiStore.closePurchaseModal"
              class="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors"
            >
              Cancel
            </button>
            <button
              v-if="uiStore.editingPurchaseData"
              type="button"
              @click="handleDeleteConsignment"
              class="btn btn-secondary text-rose-500 hover:text-rose-400 border-rose-500/30 hover:border-rose-500/60 font-bold text-xs px-3.5 py-2 flex items-center gap-1.5 cursor-pointer shadow-sm"
              title="Delete this purchase / BL consignment"
            >
              <Trash2 :size="14" />
              <span>Delete Consignment</span>
            </button>
          </div>

          <div class="flex items-center gap-3">
            <button
              type="button"
              @click="handlePreviewBill"
              class="btn btn-secondary text-xs font-bold px-4 py-2 flex items-center gap-1.5"
            >
              <span>Share / Print</span>
              <ChevronDown :size="13" />
            </button>

            <button
              type="button"
              :disabled="isSubmittingPurchase"
              @click="handleCreateBL(true)"
              class="btn btn-secondary text-xs font-bold px-3.5 py-2 flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 border-emerald-400/60 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 disabled:opacity-50 cursor-pointer"
              title="Save Purchase Bill & open direct WhatsApp message to this party"
            >
              <span>💬 Save &amp; WhatsApp</span>
            </button>

            <button
              type="submit"
              :disabled="isSubmittingPurchase"
              class="btn btn-primary bg-teal-600 hover:bg-teal-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black text-xs sm:text-sm px-6 py-2.5 rounded-lg shadow-lg flex items-center gap-2 cursor-pointer"
            >
              <Check :size="16" />
              <span>{{ isSubmittingPurchase ? 'Saving...' : (uiStore.editingPurchaseData ? 'Update & Save BL Record' : 'Save & Register Bill') }}</span>
            </button>
          </div>
        </div>
      </form>

      <!-- ══════════════════════════════════════════════════════════════
           POPUP: Dedicated Barcode & SKU Scanner Modal
      ══════════════════════════════════════════════════════════════ -->
      <Teleport to="body">
        <div
          v-if="showScannerModal"
          class="fixed inset-0 z-[99999] flex items-center justify-center p-3 animate-in fade-in duration-150"
          style="position: fixed !important; top: 0 !important; left: 0 !important; right: 0 !important; bottom: 0 !important; width: 100vw !important; height: 100vh !important; z-index: 99999 !important; background-color: rgba(15, 23, 42, 0.7) !important; backdrop-filter: blur(8px) !important; -webkit-backdrop-filter: blur(8px) !important; display: flex !important; align-items: center !important; justify-content: center !important;"
          @click.self="showScannerModal = false"
        >
          <div
            class="w-full rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[85vh] bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 animate-in zoom-in-95 duration-150 relative"
            style="width: 92% !important; max-width: 500px !important; margin: auto !important; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.35) !important;"
          >
            <div class="px-5 py-3.5 bg-slate-50 dark:bg-[#090d16] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
              <div class="flex items-center gap-2">
                <div class="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950 border border-indigo-200 dark:border-indigo-500/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <QrCode :size="18" />
                </div>
                <div>
                  <h3 class="text-sm font-bold text-slate-900 dark:text-white">Equipment Barcode & SKU Scanner</h3>
                  <p class="text-[11px] text-slate-500 dark:text-slate-400">Scan hardware barcode or type SKU / Model</p>
                </div>
              </div>
              <button @click="showScannerModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white font-bold text-lg">✕</button>
            </div>

            <div class="p-5 space-y-4 text-xs bg-white dark:bg-[#0f172a] flex-1 min-h-0 overflow-y-auto custom-scrollbar">
              <!-- Live Camera Barcode Scanner Trigger Button -->
              <button
                type="button"
                @click="openCameraFromCatalogModal"
                class="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-teal-600 via-emerald-600 to-teal-700 hover:from-teal-500 hover:to-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2.5 shadow-md hover:shadow-lg transition-all cursor-pointer group"
              >
                <div class="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Camera :size="16" />
                </div>
                <div class="text-left">
                  <div class="leading-tight font-extrabold text-sm">Scan with Device Camera</div>
                  <div class="text-[10px] text-teal-100 font-normal">Live optical viewfinder to capture barcode directly</div>
                </div>
              </button>

              <div class="flex items-center gap-3">
                <div class="h-px bg-slate-200 dark:bg-slate-800 flex-1"></div>
                <span class="text-[10px] text-slate-400 uppercase tracking-widest font-bold">OR TYPE / HARDWARE LASER</span>
                <div class="h-px bg-slate-200 dark:bg-slate-800 flex-1"></div>
              </div>

              <div class="relative">
                <input
                  ref="scannerInputRef"
                  v-model="scannerSearchQuery"
                  type="text"
                  placeholder="Scan or type Barcode / SKU / Equipment Name..."
                  @keyup.enter="handleScanSubmit"
                  class="w-full rounded-xl px-4 py-3 text-sm bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono placeholder:text-slate-400 dark:placeholder:text-slate-500 border-2 border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
                <button
                  type="button"
                  @click="handleScanSubmit"
                  class="absolute right-2 top-1/2 -translate-y-1/2 btn btn-xs bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-3 py-1.5 rounded-lg"
                >
                  Lookup
                </button>
              </div>

              <div class="space-y-2">
                <div class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Matching Equipment Catalog ({{ filteredScannerProducts.length }})
                </div>
                <div class="max-h-60 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
                  <div
                    v-for="p in filteredScannerProducts"
                    :key="p.id"
                    @click="selectScannedProduct(p)"
                    class="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#1e293b] hover:border-teal-500 hover:bg-teal-50/50 dark:hover:bg-slate-800/60 cursor-pointer flex items-center justify-between transition-colors"
                  >
                    <div class="min-w-0 flex-1">
                      <div class="font-bold text-slate-900 dark:text-white text-xs truncate">{{ p.name }}</div>
                      <div class="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                        <span v-if="getCustomItemCode(p)" class="text-teal-600 dark:text-teal-400 font-bold">{{ getCustomItemCode(p) }}</span>
                        <span v-if="p.barcode">| Barcode: {{ p.barcode }}</span>
                        <span v-if="p.hsnCode">| HSN: {{ p.hsnCode }}</span>
                      </div>
                    </div>
                    <div class="text-right shrink-0 ml-3">
                      <div class="font-mono text-emerald-600 dark:text-emerald-400 font-bold">PKR {{ (p.costPrice || 0).toLocaleString() }}</div>
                      <button type="button" class="btn btn-xs bg-teal-600 hover:bg-teal-500 text-white text-[10px] py-0.5 px-2 rounded mt-1">Select</button>
                    </div>
                  </div>

                  <div v-if="filteredScannerProducts.length === 0" class="p-6 text-center text-slate-500 dark:text-slate-400 italic bg-slate-50 dark:bg-slate-950/40 rounded-lg border border-dashed border-slate-300 dark:border-slate-800">
                    No matching equipment found for "{{ scannerSearchQuery }}".
                  </div>
                </div>
              </div>
            </div>

            <div class="px-5 py-3 bg-slate-50 dark:bg-[#090d16] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs shrink-0">
              <span class="text-slate-500 dark:text-slate-400 text-[11px]">Hardware laser scanners automatically trigger lookup on scan.</span>
              <button type="button" @click="showScannerModal = false" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 text-xs font-bold">Close</button>
            </div>
          </div>
        </div>
      </Teleport>

      <!-- ══════════════════════════════════════════════════════════════
           POPUP: Dedicated Serial Number Modal
      ══════════════════════════════════════════════════════════════ -->
      <Teleport to="body">
        <div
          v-if="showSerialModal"
          class="fixed inset-0 z-[99999] flex items-center justify-center p-2 sm:p-3 animate-in fade-in duration-150"
          style="position: fixed !important; top: 0 !important; left: 0 !important; right: 0 !important; bottom: 0 !important; width: 100vw !important; height: 100vh !important; z-index: 99999 !important; background-color: rgba(15, 23, 42, 0.75) !important; backdrop-filter: blur(8px) !important; -webkit-backdrop-filter: blur(8px) !important; display: flex !important; align-items: center !important; justify-content: center !important; padding: 12px !important; box-sizing: border-box !important;"
          @click.self="closeSerialModal"
        >
          <div
            class="w-full rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden flex flex-col bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 animate-in zoom-in-95 duration-150 relative"
            style="width: 95% !important; max-width: 520px !important; max-height: calc(100vh - 24px) !important; height: auto !important; margin: auto !important; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.35) !important; display: flex !important; flex-direction: column !important;"
          >
            <!-- Serial Modal Header -->
            <div class="px-5 py-3.5 bg-slate-50 dark:bg-[#090d16] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
              <div>
                <h3 class="text-base font-black text-slate-900 dark:text-white leading-tight">Purchase Item - SERIAL NUM</h3>
                <p class="text-xs text-teal-600 dark:text-teal-400 font-bold mt-0.5 uppercase tracking-wide truncate max-w-xs">
                  {{ activeSerialRow?.isNewPart ? (activeSerialRow?.newPartName || 'New Equipment') : (activeProductName || 'Medical Device') }}
                </p>
              </div>
              <button @click="closeSerialModal" class="text-slate-400 hover:text-slate-600 dark:hover:text-white text-lg font-bold">✕</button>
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
                    <Layers :size="13" class="text-teal-600 dark:text-teal-400" />
                    <span class="tracking-wide">Machine Range Generator</span>
                    <span class="badge badge-success text-[8px] py-0 px-1 font-mono uppercase">Unlimited</span>
                  </span>
                  <button
                    type="button"
                    @click="generateSequentialSerials"
                    class="text-teal-700 dark:text-teal-300 hover:text-teal-800 font-bold text-[10px] flex items-center gap-1 bg-teal-50 dark:bg-teal-950/70 border border-teal-300 dark:border-teal-500/40 px-2.5 py-1 rounded cursor-pointer transition-colors shadow-sm"
                  >
                    ⚡ Generate Range ({{ purchaseRangeCount }})
                  </button>
                </div>

                <div class="grid grid-cols-2 gap-2.5">
                  <div>
                    <label class="text-[10px] text-slate-600 dark:text-slate-400 font-bold block mb-0.5">Starting Machine Code *</label>
                    <input
                      v-model="serialGenerator.startCode"
                      type="text"
                      placeholder="e.g. 101"
                      class="w-full rounded px-2.5 py-1.5 bg-white dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500 placeholder:text-slate-400"
                    />
                  </div>
                  <div>
                    <label class="text-[10px] text-slate-600 dark:text-slate-400 font-bold block mb-0.5">Ending Machine Code *</label>
                    <input
                      v-model="serialGenerator.endCode"
                      type="text"
                      placeholder="e.g. 110"
                      class="w-full rounded px-2.5 py-1.5 bg-white dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500 placeholder:text-slate-400"
                    />
                  </div>
                </div>
                <div class="flex items-center justify-between text-[10px] font-mono pt-0.5">
                  <span class="text-teal-600 dark:text-teal-400 font-bold truncate">
                    {{ previewPurchaseRangeSummary }}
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
                  <span class="font-mono text-teal-600 dark:text-teal-300 font-black">{{ activeRowSerials.length }}/{{ activeSerialRow?.qty || 1 }} Entered</span>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <!-- Machine Code Field -->
                  <div class="sm:col-span-5">
                    <div class="flex items-center justify-between mb-0.5">
                      <label class="text-[10px] text-slate-600 dark:text-slate-400 font-bold">Machine Code</label>
                      <span class="text-[9px] text-teal-600 dark:text-teal-400 font-mono font-bold">Auto</span>
                    </div>
                    <input
                      v-model="newMachineCodeInputText"
                      type="text"
                      :placeholder="nextMachineCodePlaceholder"
                      @keyup.enter="commitNewSerial"
                      class="w-full rounded-lg px-3 py-2 bg-white dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500 placeholder:text-slate-400"
                    />
                  </div>

                  <!-- Serial Number Field + Camera + Add -->
                  <div class="sm:col-span-7">
                    <label class="text-[10px] text-slate-600 dark:text-slate-400 font-bold block mb-0.5">Serial Number</label>
                    <div class="flex items-center gap-1.5">
                      <input
                        ref="serialInputRef"
                        v-model="newSerialInputText"
                        type="text"
                        placeholder="Enter / Scan Serial #"
                        @keyup.enter="commitNewSerial"
                        class="flex-1 rounded-lg px-3 py-2 bg-white dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-blue-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                      />
                      <button
                        type="button"
                        @click="openSerialCameraScanner"
                        class="w-9 h-8 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg flex items-center justify-center font-bold shadow-md cursor-pointer shrink-0"
                        title="Scan Serial Barcode with Camera"
                      >
                        <Camera :size="15" />
                      </button>
                      <button
                        type="button"
                        @click="commitNewSerial"
                        class="w-9 h-8 bg-blue-600 hover:bg-blue-500 text-white rounded-lg flex items-center justify-center font-bold shadow-md cursor-pointer shrink-0"
                        title="Add Unit (Machine Code + Serial Number)"
                      >
                        <Check :size="16" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Registered Serial List -->
              <div class="space-y-1.5">
                <div class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center justify-between">
                  <span>Registered / Active Serial List</span>
                  <span class="font-mono text-teal-600 dark:text-teal-400 font-bold">{{ activeRowSerials.length }} registered</span>
                </div>

                <!-- Immediate Duplicate Warning Banner -->
                <div
                  v-if="purchaseSerialDuplicateError"
                  class="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-400 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-2"
                >
                  <span>⚠️</span>
                  <span>{{ purchaseSerialDuplicateError }}</span>
                </div>

                <div
                  class="space-y-1.5 overflow-y-auto pr-1 custom-scrollbar"
                  style="max-height: 200px !important; overflow-y: auto !important;"
                >
                  <div
                    v-for="(s, sIdx) in activeRowSerials"
                    :key="sIdx"
                    :class="[
                      'flex items-center justify-between p-2 rounded-lg border transition-colors gap-2',
                      isPurchaseMachineDup(s.machineCode, sIdx) || isPurchaseSerialDup(s.serialCode, sIdx)
                        ? 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/30'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#1e293b] hover:border-blue-500/60'
                    ]"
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
                          :class="[
                            'w-24 px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border font-mono font-bold text-xs focus:outline-none',
                            isPurchaseMachineDup(s.machineCode, sIdx)
                              ? 'border-rose-500 text-rose-600 dark:text-rose-400 ring-1 ring-rose-500'
                              : 'border-slate-300 dark:border-slate-700 text-purple-600 dark:text-purple-400 focus:border-purple-500'
                          ]"
                        />
                      </div>

                      <!-- Serial Number Editable Field (Separate Add / Edit) -->
                      <div class="flex items-center gap-1 flex-1 min-w-[140px]">
                        <span class="text-teal-600 dark:text-teal-400 text-[10px] font-bold">SN:</span>
                        <input
                          v-model="s.serialCode"
                          type="text"
                          placeholder="Enter / Scan Serial #"
                          :class="[
                            'w-full px-2 py-0.5 rounded bg-white dark:bg-slate-900 border font-mono font-bold text-xs focus:outline-none',
                            isPurchaseSerialDup(s.serialCode, sIdx)
                              ? 'border-rose-500 text-rose-600 dark:text-rose-400 ring-1 ring-rose-500'
                              : 'border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:border-teal-500'
                          ]"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      @click="removeSerialItem(sIdx)"
                      class="text-rose-500 hover:text-rose-700 font-bold p-1 text-xs shrink-0"
                      title="Delete unit"
                    >
                      ✕
                    </button>
                  </div>

                  <div v-if="activeRowSerials.length === 0" class="p-6 text-center text-slate-500 dark:text-slate-400 italic bg-slate-50 dark:bg-slate-950/60 rounded-lg border border-dashed border-slate-300 dark:border-slate-800">
                    No serial numbers added yet. Type a serial number above or click "Generate All".
                  </div>
                </div>
              </div>
            </div>

            <!-- Serial Modal Footer -->
            <div class="px-6 py-3.5 bg-slate-50 dark:bg-[#090d16] border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                @click="closeSerialModal"
                class="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 font-bold text-xs transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                @click="saveSerialModal"
                style="background-color: #2563eb !important; color: #ffffff !important;"
                class="px-5 py-2 rounded-lg font-bold text-xs shadow-md transition-all cursor-pointer hover:opacity-95"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      </Teleport>

      <!-- ══════════════════════════════════════════════════════════════
           POPUP: + Add New Party Modal
      ══════════════════════════════════════════════════════════════ -->
      <Teleport to="body">
        <div
          v-if="showAddSupplierModal"
          class="fixed inset-0 z-[99999] flex items-center justify-center p-3 animate-in fade-in duration-150"
          style="position: fixed !important; top: 0 !important; left: 0 !important; right: 0 !important; bottom: 0 !important; width: 100vw !important; height: 100vh !important; z-index: 99999 !important; background-color: rgba(15, 23, 42, 0.7) !important; backdrop-filter: blur(8px) !important; -webkit-backdrop-filter: blur(8px) !important; display: flex !important; align-items: center !important; justify-content: center !important;"
          @click.self="showAddSupplierModal = false"
        >
          <div
            class="w-full rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden flex flex-col bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 animate-in zoom-in-95 duration-150 relative"
            style="width: 92% !important; max-width: 540px !important; margin: auto !important; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.35) !important;"
          >
            <!-- Modal Header -->
            <div class="px-6 py-4 bg-slate-50 dark:bg-[#090d16] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div class="flex items-center gap-2 text-slate-900 dark:text-white font-black text-sm">
                <Users :size="17" class="text-teal-600 dark:text-teal-400" />
                <span>Add Party (Customer / Supplier / Vendor)</span>
              </div>
              <button type="button" @click="showAddSupplierModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white font-bold text-lg">✕</button>
            </div>

            <!-- Modal Body -->
            <div class="p-6 space-y-4 text-xs bg-white dark:bg-[#0f172a]">
              <!-- PARTY NAME * -->
              <div>
                <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Party / Account Name *</label>
                <input
                  v-model="newSupplierObj.name"
                  type="text"
                  placeholder="e.g. Shifa International / Waheed & Sons"
                  class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>

              <!-- PARTY TYPE & BRANCH / CITY -->
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Party Type</label>
                  <select
                    v-model="newSupplierObj.type"
                    class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500 cursor-pointer"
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
                  <div v-if="!authStore.isSuperAdmin" class="w-full rounded-lg px-3.5 py-2.5 bg-slate-100 dark:bg-[#1e293b] text-teal-600 dark:text-teal-400 font-bold text-xs border border-slate-300 dark:border-slate-700 flex items-center justify-between min-h-[38px]">
                    <span class="flex items-center gap-1.5">
                      <span>📍</span>
                      <span>{{ authStore.userBranch || form.branch || 'Peshawar' }}</span>
                    </span>
                    <span class="text-[10px] text-slate-400 font-normal">(Locked)</span>
                  </div>
                  <select
                    v-else
                    v-model="newSupplierObj.branch"
                    class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500 cursor-pointer min-h-[38px]"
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
                    v-model="newSupplierObj.phone"
                    type="text"
                    placeholder="+92 300 1234567"
                    class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-medium text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  />
                </div>

                <div>
                  <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Email</label>
                  <input
                    v-model="newSupplierObj.email"
                    type="email"
                    placeholder="accounts@clinic.com"
                    class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-medium text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  />
                </div>
              </div>

              <!-- CREDIT LIMIT & OPENING BALANCE -->
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Credit Limit (PKR)</label>
                  <input
                    v-model.number="newSupplierObj.creditLimit"
                    type="number"
                    placeholder="1000000"
                    class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  />
                </div>

                <div>
                  <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Opening Balance (PKR)</label>
                  <input
                    v-model.number="newSupplierObj.openingBalance"
                    type="number"
                    placeholder="0"
                    class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  />
                </div>
              </div>

              <!-- ADDRESS / NOTES -->
              <div>
                <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Address / Notes</label>
                <textarea
                  v-model="newSupplierObj.address"
                  rows="2"
                  placeholder="Full clinic address..."
                  class="w-full rounded-lg px-3.5 py-2 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500 placeholder:text-slate-400 dark:placeholder:text-slate-500 resize-none"
                ></textarea>
              </div>
            </div>

            <!-- Modal Footer -->
            <div class="px-6 py-3.5 bg-slate-50 dark:bg-[#090d16] border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
              <button
                type="button"
                @click="showAddSupplierModal = false"
                class="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 font-bold text-xs transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                :disabled="isSavingSupplier"
                @click="handleSaveNewSupplier"
                class="px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <RefreshCw v-if="isSavingSupplier" :size="13" class="animate-spin" />
                <span>{{ isSavingSupplier ? 'Saving Party...' : 'Save Party' }}</span>
              </button>
            </div>
          </div>
        </div>
      </Teleport>

      <!-- ══════════════════════════════════════════════════════════════
           POPUP: + Add Payment Method Modal
      ══════════════════════════════════════════════════════════════ -->
      <Teleport to="body">
        <div
          v-if="showAddPaymentMethodModal"
          class="fixed inset-0 z-[99999] flex items-center justify-center p-3 animate-in fade-in duration-150"
          style="position: fixed !important; top: 0 !important; left: 0 !important; right: 0 !important; bottom: 0 !important; width: 100vw !important; height: 100vh !important; z-index: 99999 !important; background-color: rgba(15, 23, 42, 0.7) !important; backdrop-filter: blur(8px) !important; -webkit-backdrop-filter: blur(8px) !important; display: flex !important; align-items: center !important; justify-content: center !important;"
          @click.self="showAddPaymentMethodModal = false"
        >
          <div
            class="w-full rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden flex flex-col bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 animate-in zoom-in-95 duration-150 relative"
            style="width: 92% !important; max-width: 480px !important; margin: auto !important; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.35) !important;"
          >
            <div class="px-6 py-4 bg-slate-50 dark:bg-[#090d16] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div class="flex items-center gap-2 text-slate-900 dark:text-white font-black text-sm">
                <CreditCard :size="17" class="text-teal-600 dark:text-teal-400" />
                <span>Add Payment Method</span>
              </div>
              <button type="button" @click="showAddPaymentMethodModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white font-bold text-lg">✕</button>
            </div>

            <div class="p-6 space-y-4 text-xs bg-white dark:bg-[#0f172a]">
              <div>
                <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Payment Method Name *</label>
                <input
                  v-model="newPaymentMethodName"
                  type="text"
                  placeholder="e.g. Meezan Bank (Corp A/C 9901) or JazzCash Corporate"
                  @keyup.enter="handleSaveNewPaymentMethod"
                  class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>

              <div>
                <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Method Type / Channel</label>
                <select
                  v-model="newPaymentMethodType"
                  class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500 cursor-pointer"
                >
                  <option value="Bank Account">Bank Account / Direct Wire</option>
                  <option value="Cash Counter">Cash Counter / Till</option>
                  <option value="Digital Wallet">Digital Wallet (JazzCash / EasyPaisa / Raast)</option>
                  <option value="Cheque / Pay Order">Cheque / Pay Order</option>
                  <option value="Letter of Credit">Letter of Credit (LC / LC at Sight)</option>
                </select>
              </div>
            </div>

            <div class="px-6 py-3.5 bg-slate-50 dark:bg-[#090d16] border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
              <button
                type="button"
                @click="showAddPaymentMethodModal = false"
                class="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 font-bold text-xs transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                @click="handleSaveNewPaymentMethod"
                class="px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                Save Method
              </button>
            </div>
          </div>
        </div>
      </Teleport>

      <!-- ══════════════════════════════════════════════════════════════
           POPUP: + Add New Equipment Modal (Purchases)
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
                <Package :size="17" class="text-teal-600 dark:text-teal-400" />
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
                  class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>

              <div>
                <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Category</label>
                <select
                  v-model="newProductObj.category"
                  class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500 cursor-pointer"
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
                class="px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                Save Equipment
              </button>
            </div>
          </div>
        </div>
      </Teleport>

      <!-- ══════════════════════════════════════════════════════════════
           POPUP: Direct & Indirect Inbound Expenses Modal
      ══════════════════════════════════════════════════════════════ -->
      <Teleport to="body">
        <div
          v-if="showExpensesModal"
          class="fixed inset-0 z-[99999] flex items-center justify-center p-3 animate-in fade-in duration-150"
          style="position: fixed !important; top: 0 !important; left: 0 !important; right: 0 !important; bottom: 0 !important; width: 100vw !important; height: 100vh !important; z-index: 99999 !important; background-color: rgba(15, 23, 42, 0.7) !important; backdrop-filter: blur(8px) !important; -webkit-backdrop-filter: blur(8px) !important; display: flex !important; align-items: center !important; justify-content: center !important;"
          @click.self="showExpensesModal = false"
        >
          <div
            class="w-full rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden flex flex-col bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 relative"
            style="width: 92% !important; max-width: 600px !important; margin: auto !important;"
          >
            <div class="px-5 py-3.5 bg-slate-50 dark:bg-[#090d16] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div class="flex items-center gap-2 font-black text-sm text-slate-900 dark:text-white">
                <Truck :size="16" class="text-teal-500" />
                <span>Direct &amp; Indirect Inbound Expenses</span>
              </div>
              <button type="button" @click="showExpensesModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white font-bold text-lg cursor-pointer">✕</button>
            </div>
            <div class="p-5 space-y-4 text-xs">
              <div>
                <div class="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-2">Direct Inbound Expenses</div>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label class="text-slate-600 dark:text-slate-400 block mb-1">Customs Duty &amp; Tariffs</label>
                    <input v-model.number="form.directCustomsDuty" type="number" min="0" placeholder="0" class="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 text-amber-700 dark:text-amber-300 font-mono font-bold" />
                  </div>
                  <div>
                    <label class="text-slate-600 dark:text-slate-400 block mb-1">Freight &amp; Port Clearance</label>
                    <input v-model.number="form.directFreightPort" type="number" min="0" placeholder="0" class="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 text-amber-700 dark:text-amber-300 font-mono font-bold" />
                  </div>
                  <div>
                    <label class="text-slate-600 dark:text-slate-400 block mb-1">Demurrage / Landing</label>
                    <input v-model.number="form.directDemurrageLanding" type="number" min="0" placeholder="0" class="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 text-amber-700 dark:text-amber-300 font-mono font-bold" />
                  </div>
                </div>
              </div>
              <div class="pt-3 border-t border-slate-200 dark:border-slate-800">
                <div class="text-[11px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 mb-2">Indirect Operating Expenses</div>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label class="text-slate-600 dark:text-slate-400 block mb-1">Inland Transportation</label>
                    <input v-model.number="form.indirectTransportation" type="number" min="0" placeholder="0" class="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 text-purple-700 dark:text-purple-300 font-mono font-bold" />
                  </div>
                  <div>
                    <label class="text-slate-600 dark:text-slate-400 block mb-1">Marine Transit Insurance</label>
                    <input v-model.number="form.indirectInsurance" type="number" min="0" placeholder="0" class="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 text-purple-700 dark:text-purple-300 font-mono font-bold" />
                  </div>
                  <div>
                    <label class="text-slate-600 dark:text-slate-400 block mb-1">Warehousing &amp; Misc</label>
                    <input v-model.number="form.indirectWarehousingMisc" type="number" min="0" placeholder="0" class="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 text-purple-700 dark:text-purple-300 font-mono font-bold" />
                  </div>
                </div>
              </div>
            </div>
            <div class="px-5 py-3 bg-slate-50 dark:bg-[#090d16] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
              <span class="font-mono font-bold text-slate-600 dark:text-slate-300">Total Expenses: PKR {{ (computedDirectExpenses + computedIndirectExpenses).toLocaleString() }}</span>
              <button type="button" @click="showExpensesModal = false" class="px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-bold cursor-pointer">Done</button>
            </div>
          </div>
        </div>
      </Teleport>

      <!-- ══════════════════════════════════════════════════════════════
           OPTICAL CAMERA BARCODE SCANNER (Live Camera Viewfinder)
      ══════════════════════════════════════════════════════════════ -->
      <BarcodeScannerModal
        :show="showCameraScannerModal"
        @close="showCameraScannerModal = false"
        @scan="handleCameraBarcodeScanned"
      />

    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useAuthStore } from '../stores/authStore'
import { useDataStore } from '../stores/dataStore'
import { useUiStore } from '../stores/uiStore'
import { getCustomItemCode } from '../utils/itemDisplay'
import {
  Anchor,
  FileText,
  Package,
  Plus,
  QrCode,
  Truck,
  Layers,
  ChevronDown,
  Search,
  Check,
  Users,
  UserPlus,
  CreditCard,
  Trash2,
  Camera,
  RefreshCw
} from 'lucide-vue-next'
import BarcodeScannerModal from '@/components/BarcodeScannerModal.vue'

const authStore = useAuthStore()
const dataStore = useDataStore()
const uiStore = useUiStore()

// ── Payment Methods State & Modal ──
const paymentMethodsList = ref([
  'Cash Payment',
  'Bank Transfer (Meezan / HBL)',
  'Cheque / Pay Order',
  'Credit / Import Letter of Credit',
  'Direct Wire / TT Transfer',
  'Digital Wallet'
])
const showAddPaymentMethodModal = ref(false)
const newPaymentMethodName = ref('')
const newPaymentMethodType = ref('Bank Account')

async function handleSaveNewPaymentMethod() {
  if (!newPaymentMethodName.value.trim()) {
    uiStore.showModal('Validation Error', 'Payment Method Name is required.', 'warning')
    return
  }
  const name = newPaymentMethodName.value.trim()
  if (!paymentMethodsList.value.includes(name)) {
    paymentMethodsList.value.push(name)
  }
  await dataStore.addPaymentMethod(name, authStore.user)
  form.value.paymentType = name
  showAddPaymentMethodModal.value = false
  uiStore.showToast(`Payment method "${name}" added and selected!`, 'success')
  newPaymentMethodName.value = ''
}

async function handleDeleteConsignment() {
  if (!uiStore.editingPurchaseData) return
  const blNo = form.value.blNumber || uiStore.editingPurchaseData.blNumber || uiStore.editingPurchaseData.id
  const confirmed = await uiStore.showConfirm(
    'Delete Purchase Consignment?',
    `Are you sure you want to permanently delete Consignment "${blNo}"? This will remove the BL and purchase order records from the database.`
  )
  if (!confirmed) return

  try {
    await dataStore.deleteBL(blNo, authStore.user)
    await dataStore.deletePurchaseOrder(blNo, authStore.user)
    uiStore.closePurchaseModal()
    uiStore.showToast(`Consignment ${blNo} deleted successfully!`, 'info')
  } catch (err) {
    uiStore.showModal('Delete Failed', err.message || 'Failed to delete consignment.', 'danger')
  }
}

// ── Add Equipment Product State & Modal ──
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
  hsnCode: '',
  barcode: ''
})

const waitingForCreatedProduct = ref(false)

function openAddProductModal(index = 0) {
  activeProductRowIndex.value = index
  waitingForCreatedProduct.value = true
  uiStore.openAddEquipmentModal()
}

function handleExternalProductCreated(e) {
  if (!uiStore.showPurchaseModal || !waitingForCreatedProduct.value) return
  waitingForCreatedProduct.value = false
  const created = e?.detail
  if (created && rows.value[activeProductRowIndex.value]) {
    rows.value[activeProductRowIndex.value].productId = created.id || created._id
    rows.value[activeProductRowIndex.value].isNewPart = false
    onProductSelect(rows.value[activeProductRowIndex.value])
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
    ? (authStore.userBranch || form.value.branch || 'Peshawar')
    : (form.value.branch || getDefaultPurchaseBranch())

  const createdProd = await dataStore.addProduct({
    id: `prod_${Date.now()}`,
    name: name,
    category: newProductObj.value.category || 'General Equipment',
    sku: newProductObj.value.sku || '',
    barcode: newProductObj.value.barcode || '',
    hsnCode: newProductObj.value.hsnCode || '',
    allocationCity: targetBranch,
    allocationCities: [targetBranch],
    costPrice: Number(newProductObj.value.costPrice) || 0,
    sellingPrice: Number(newProductObj.value.sellingPrice) || 0,
    stockQty: Number(newProductObj.value.stockQty) || 0,
    minStock: Number(newProductObj.value.minStock) || 0,
    image: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=300&q=80'
  }, authStore.user)

  if (rows.value[activeProductRowIndex.value]) {
    rows.value[activeProductRowIndex.value].productId = createdProd.id || createdProd._id
    rows.value[activeProductRowIndex.value].isNewPart = false
    onProductSelect(rows.value[activeProductRowIndex.value])
  }

  showAddProductModal.value = false
  uiStore.showToast(`Equipment "${name}" registered for ${targetBranch}!`, 'success')
}

function getDefaultPurchaseBranch() {
  if (authStore.isSuperAdmin) {
    return (dataStore.currentActiveBranch && dataStore.currentActiveBranch !== 'All')
      ? dataStore.currentActiveBranch
      : (authStore.userBranch || 'Peshawar')
  }
  return authStore.userBranch || 'Peshawar'
}

// ── Header & Consignment Form State ──
const form = ref({
  blNumber: '',
  invoiceNumber: '',
  blDate: new Date().toISOString().substring(0, 10),
  supplier: '',
  principal: '',
  shipmentDetails: 'Vessel MAERSK 40ft HQ / Karachi Port',
  branch: getDefaultPurchaseBranch(),
  paymentTerms: 'Due on Receipt',
  paymentType: 'Cash Payment',
  description: '',
  directCustomsDuty: 0,
  directFreightPort: 0,
  directDemurrageLanding: 0,
  indirectTransportation: 0,
  indirectInsurance: 0,
  indirectWarehousingMisc: 0,
  discount: 0,
  roundOff: false,
  paidAmount: 0
})

// ── Multi-Item Rows ──
const rows = ref([
  {
    id: 'row_1',
    productId: '',
    isNewPart: false,
    newPartName: '',
    newPartSku: '',
    newPartCategory: 'Ultrasound Machines',
    newPartSellingPrice: 0,
    newPartMinStock: 0,
    qty: 0,
    unitPrice: 0,
    taxRate: 0,
    taxAmount: 0,
    amount: 0,
    serials: [] // Array of { serialCode, machineCode }
  }
])

// ── Supplier Search & Party Modal ──
const isSupplierDropdownOpen = ref(false)
const supplierSearchQuery = ref('')
const showAddSupplierModal = ref(false)
const isSavingSupplier = ref(false)
const addPartyTargetRowIndex = ref(null)
const activeCustomerRowIndex = ref(0)
const customerRows = ref([{ id: `crow_${Date.now()}`, name: '' }])

const activeCustomerRow = computed(() => customerRows.value[activeCustomerRowIndex.value] || customerRows.value[0] || null)

function createBlankProductRow(cRow) {
  return {
    id: `row_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
    productId: '',
    productSearchText: '',
    productObj: null,
    customerRowId: cRow?.id || customerRows.value[0]?.id || '',
    customer: (cRow?.name || '').trim(),
    isNewPart: false,
    newPartName: '',
    newPartSku: '',
    newPartCategory: '',
    newPartSellingPrice: 0,
    newPartMinStock: 0,
    qty: 0,
    unitPrice: 0,
    taxRate: 0,
    taxAmount: 0,
    amount: 0,
    serials: []
  }
}

function selectCustomerRow(idx) {
  activeCustomerRowIndex.value = idx
  const cRow = customerRows.value[idx]
  if (cRow) {
    const hasRows = rows.value.some(r => r.customerRowId === cRow.id)
    if (!hasRows) {
      rows.value.push(createBlankProductRow(cRow))
    }
  }
}

function syncCustomerRowName(cRow) {
  if (!cRow) return
  const cleanName = (cRow.name || '').trim()
  rows.value.forEach(r => {
    if (r.customerRowId === cRow.id) {
      r.customer = cleanName
    }
  })
}

function getCustomerRowItemCount(cRowId) {
  return rows.value.filter(r => (!r.customerRowId && cRowId === customerRows.value[0]?.id) || r.customerRowId === cRowId).length
}

function getVisibleRowNumber(targetRow) {
  const activeId = activeCustomerRow.value?.id
  const visible = rows.value.filter(r => !r.customerRowId || r.customerRowId === activeId)
  const pos = visible.indexOf(targetRow)
  return pos >= 0 ? pos + 1 : 1
}

function addCustomerRow() {
  const newCRow = { id: `crow_${Date.now()}_${Math.floor(Math.random() * 1000)}`, name: '' }
  customerRows.value.push(newCRow)
  activeCustomerRowIndex.value = customerRows.value.length - 1
  rows.value.push(createBlankProductRow(newCRow))
}

function removeCustomerRow(idx) {
  if (customerRows.value.length > 1) {
    const removed = customerRows.value[idx]
    customerRows.value.splice(idx, 1)
    if (removed) {
      const remainingRows = rows.value.filter(r => r.customerRowId !== removed.id)
      rows.value = remainingRows.length > 0 ? remainingRows : [createBlankProductRow(customerRows.value[0])]
    }
    if (activeCustomerRowIndex.value >= customerRows.value.length) {
      activeCustomerRowIndex.value = Math.max(0, customerRows.value.length - 1)
    }
  }
}

const newSupplierObj = ref({
  name: '',
  type: 'Supplier / Exporter (Creditor)',
  branch: 'Peshawar',
  phone: '',
  email: '',
  creditLimit: 1000000,
  openingBalance: 0,
  address: ''
})

function openAddPartyForRow(rowIndex) {
  addPartyTargetRowIndex.value = rowIndex
  newSupplierObj.value = {
    name: '',
    type: 'Supplier / Exporter (Creditor)',
    branch: form.value.branch || authStore.userBranch || 'Peshawar',
    phone: '',
    email: '',
    creditLimit: 1000000,
    openingBalance: 0,
    address: ''
  }
  showAddSupplierModal.value = true
}

// ── Barcode Scanner Modal State ──
const showScannerModal = ref(false)
const showCameraScannerModal = ref(false)
const cameraScannerTarget = ref('product') // 'product' or 'serial'
const activeScannerRowIndex = ref(0)
const scannerSearchQuery = ref('')
const scannerInputRef = ref(null)

// ── Serial Number Modal State (Center popup) ──
const showSerialModal = ref(false)
const activeSerialRowIndex = ref(0)
const newSerialInputText = ref('')
const newMachineCodeInputText = ref('')
const serialInputRef = ref(null)
const serialGenerator = ref({
  startCode: '',
  endCode: '',
  machineCodePrefix: '',
  startSerialNum: ''
})

// Reset / Populate on Modal Open
watch(() => uiStore.showGlobalPurchaseModal, (isOpen) => {
  if (isOpen) {
    if (uiStore.editingPurchaseData) {
      const edit = uiStore.editingPurchaseData
      form.value.blNumber = edit.blNumber || edit.containerNo || ''
      form.value.invoiceNumber = edit.invoiceNumber || edit.invoiceNo || edit.purchaseInvoiceNo || ''
      form.value.blDate = edit.blDate || edit.arrivalDate || edit.receivingDate || new Date().toISOString().substring(0, 10)
      form.value.supplier = edit.supplierName || edit.supplier || edit.companyName || ''
      form.value.principal = edit.principal || ''
      form.value.shipmentDetails = edit.shipmentDetails || 'Vessel MAERSK 40ft HQ / Karachi Port'
      form.value.branch = !authStore.isSuperAdmin
        ? (authStore.userBranch || edit.branch || edit.destinationCity || 'Peshawar')
        : (edit.branch || edit.destinationCity || getDefaultPurchaseBranch())
      form.value.paymentTerms = edit.paymentTerms || 'Due on Receipt'
      form.value.paymentType = edit.paymentType || 'Cash Payment'
      form.value.description = edit.description || edit.notes || ''

      const directExp = edit.directExpenses || {}
      const indirectExp = edit.indirectExpenses || {}
      form.value.directCustomsDuty = directExp.customsDuty || edit.directCustomsDuty || Math.round((edit.landingCost || 0) * 0.4)
      form.value.directFreightPort = directExp.freightPort || edit.directFreightPort || Math.round((edit.landingCost || 0) * 0.3)
      form.value.directDemurrageLanding = directExp.demurrageLanding || edit.directDemurrageLanding || 0
      form.value.indirectTransportation = indirectExp.transportation || edit.indirectTransportation || Math.round((edit.landingCost || 0) * 0.15)
      form.value.indirectInsurance = indirectExp.insurance || edit.indirectInsurance || Math.round((edit.landingCost || 0) * 0.1)
      form.value.indirectWarehousingMisc = indirectExp.warehousingMisc || edit.indirectWarehousingMisc || Math.round((edit.landingCost || 0) * 0.05)
      form.value.discount = edit.discount || 0
      form.value.roundOff = false
      form.value.paidAmount = edit.paidAmount || edit.amountPaid || 0

      // Populate customer rows below header
      const existingCustNames = []
      if (Array.isArray(edit.customers) && edit.customers.length > 0) {
        edit.customers.forEach(c => {
          const n = String(c || '').trim()
          if (n && !existingCustNames.includes(n)) existingCustNames.push(n)
        })
      } else if (edit.customer || edit.customerName) {
        String(edit.customer || edit.customerName).split(',').forEach(c => {
          const n = c.trim()
          if (n && !existingCustNames.includes(n)) existingCustNames.push(n)
        })
      }
      if (existingCustNames.length === 0 && Array.isArray(edit.items)) {
        edit.items.forEach(it => {
          const n = String(it.customer || it.customerName || '').trim()
          if (n && !existingCustNames.includes(n)) existingCustNames.push(n)
        })
      }
      customerRows.value = existingCustNames.length > 0
        ? existingCustNames.map((name, cIdx) => ({ id: `crow_${Date.now()}_${cIdx}`, name }))
        : [{ id: `crow_${Date.now()}`, name: '' }]
      activeCustomerRowIndex.value = 0

      // Populate item rows
      if (edit.items && edit.items.length > 0) {
        rows.value = edit.items.map((it, idx) => {
          let prod = (allAvailableProducts.value || []).find(p => 
            (it.productId && p.id === it.productId) ||
            (it.sku && p.sku && p.sku.trim().toLowerCase() === it.sku.trim().toLowerCase()) ||
            (it.productCode && p.sku && p.sku.trim().toLowerCase() === it.productCode.trim().toLowerCase()) ||
            (it.itemCode && p.sku && p.sku.trim().toLowerCase() === it.itemCode.trim().toLowerCase()) ||
            (it.name && p.name && p.name.trim().toLowerCase() === it.name.trim().toLowerCase()) ||
            (it.productName && p.name && p.name.trim().toLowerCase() === it.productName.trim().toLowerCase())
          ) || (dataStore.products || []).find(p => 
            (it.productId && p.id === it.productId) ||
            (it.sku && p.sku && p.sku.trim().toLowerCase() === it.sku.trim().toLowerCase()) ||
            (it.productCode && p.sku && p.sku.trim().toLowerCase() === it.productCode.trim().toLowerCase()) ||
            (it.itemCode && p.sku && p.sku.trim().toLowerCase() === it.itemCode.trim().toLowerCase()) ||
            (it.name && p.name && p.name.trim().toLowerCase() === it.name.trim().toLowerCase()) ||
            (it.productName && p.name && p.name.trim().toLowerCase() === it.productName.trim().toLowerCase())
          )

          // If still not matched, check linked serials for this BL
          if (!prod) {
            const blNo = edit.blNumber || edit.containerNo || edit.id || edit.poNumber
            const rowSerials = it.serials || []
            const sMatch = (dataStore.serials || []).find(s => 
              (s.containerNo === blNo || s.blNumber === blNo || s.purchaseInvoiceNo === blNo) &&
              (
                (rowSerials.length > 0 && rowSerials.some(rs => (rs.serialCode && rs.serialCode === s.serialCode) || (rs.machineCode && rs.machineCode === s.machineCode) || (typeof rs === 'string' && rs === s.serialCode))) ||
                (!it.sku || s.sku === it.sku || s.productName === it.name)
              ) &&
              (s.productId || s.sku || s.productName)
            )
            if (sMatch) {
              prod = (allAvailableProducts.value || []).find(p => 
                (sMatch.productId && p.id === sMatch.productId) ||
                (sMatch.sku && p.sku && p.sku.trim().toLowerCase() === sMatch.sku.trim().toLowerCase()) ||
                (sMatch.productName && p.name && p.name.trim().toLowerCase() === sMatch.productName.trim().toLowerCase())
              ) || (dataStore.products || []).find(p => 
                (sMatch.productId && p.id === sMatch.productId) ||
                (sMatch.sku && p.sku && p.sku.trim().toLowerCase() === sMatch.sku.trim().toLowerCase()) ||
                (sMatch.productName && p.name && p.name.trim().toLowerCase() === sMatch.productName.trim().toLowerCase())
              )
            }
          }

          // If still not matched, try substring/partial name match
          if (!prod && (it.name || it.productName)) {
            const targetName = (it.name || it.productName).trim().toLowerCase()
            prod = (allAvailableProducts.value || []).find(p => {
              const pName = (p.name || '').trim().toLowerCase()
              return pName.includes(targetName) || targetName.includes(pName)
            }) || (dataStore.products || []).find(p => {
              const pName = (p.name || '').trim().toLowerCase()
              return pName.includes(targetName) || targetName.includes(pName)
            })
          }

          // If still not matched in catalog, auto-register item in dataStore.products so it has a valid catalog SKU & ID
          if (!prod && (it.name || it.productName || it.sku)) {
            const rawName = (it.name || it.productName || 'Equipment Item').trim()
            const cleanSku = (it.sku || it.productCode || rawName.replace(/[^A-Za-z0-9]/g, '').substring(0, 8).toUpperCase() || 'EQP-MED')
            prod = {
              id: `prd_auto_${Date.now()}_${idx}`,
              sku: cleanSku,
              name: rawName,
              category: it.category || 'Ultrasound Machines',
              division: 'Medimage Services',
              hsnCode: '',
              taxRatio: Number(it.taxRate ?? 0),
              allocationCity: form.value.branch || 'Peshawar',
              allocationCities: [form.value.branch || 'Peshawar'],
              storageBin: `BIN-${cleanSku}-01`,
              costPrice: Number(it.costPrice || it.unitPrice || it.unitCost || 0),
              purchasePrice: Number(it.costPrice || it.unitPrice || it.unitCost || 0),
              sellingPrice: Number(it.salePrice || it.sellingPrice || 0),
              stockQty: Number(it.quantity || it.qty || 1),
              minStock: 2,
              image: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=300&q=80'
            }
            dataStore.products.unshift(prod)
          }

          const qty = Number(it.quantity || it.qty || 1)
          const unitPrice = Number(it.costPrice ?? it.unitPrice ?? it.unitCost ?? 0)
          
          let itemSerials = []
          const findStoreSerial = (code) => {
            const clean = String(code || '').trim().toLowerCase()
            if (!clean) return null
            return (dataStore.serials || []).find(ds => String(ds.serialCode || '').trim().toLowerCase() === clean) || null
          }
          if (it.serials && it.serials.length > 0) {
            itemSerials = it.serials.map(s => {
              const sCode = typeof s === 'string' ? s : (s.serialCode || s.machineCode || '')
              const mCode = typeof s === 'string' ? s : (s.machineCode || s.serialCode || '')
              const storeDoc = findStoreSerial(sCode)
              return {
                _id: storeDoc?._id || s?._id || undefined,
                origSerialCode: sCode,
                serialCode: sCode,
                machineCode: storeDoc?.machineCode || mCode
              }
            })
          } else {
            // Find linked serials from dataStore.serials for this container / BL
            const blNo = edit.blNumber || edit.containerNo || edit.id || edit.poNumber
            const matchedSerials = (dataStore.serials || []).filter(s => 
              (s.containerNo === blNo || s.blNumber === blNo || s.purchaseInvoiceNo === blNo) &&
              (!it.sku || s.sku === it.sku || s.sku === prod?.sku || s.productId === it.productId || s.productId === prod?.id || s.productName === (it.name || prod?.name))
            )
            if (matchedSerials.length > 0) {
              itemSerials = matchedSerials.map(s => ({
                _id: s._id || undefined,
                origSerialCode: s.serialCode,
                serialCode: s.serialCode,
                machineCode: s.machineCode || s.serialCode
              }))
            }
          }

          const itemCustName = String(it.customer || it.customerName || '').trim()
          const matchedCustRow = customerRows.value.find(c => c.name.trim().toLowerCase() === itemCustName.toLowerCase()) || customerRows.value[0]
          return {
            id: `row_${Date.now()}_${idx}`,
            productId: prod?.id || it.productId || '',
            productObj: prod || null,
            productSearchText: prod?.name || it.name || it.productName || '',
            productName: prod?.name || it.name || it.productName || '',
            customerRowId: matchedCustRow?.id || '',
            customer: itemCustName || matchedCustRow?.name || '',
            isNewPart: false,
            newPartName: '',
            newPartSku: '',
            newPartCategory: prod?.category || '',
            newPartSellingPrice: Number(it.salePrice || it.sellingPrice || prod?.sellingPrice || (unitPrice * 1.35)),
            newPartMinStock: 2,
            qty,
            unitPrice,
            taxRate: it.taxRate || 0,
            taxAmount: it.taxAmount || 0,
            amount: qty * unitPrice,
            serials: itemSerials
          }
        })
      } else {
        let prod = (allAvailableProducts.value || []).find(p => 
          (edit.productId && p.id === edit.productId) ||
          (edit.productCode && p.sku === edit.productCode) ||
          (edit.productName && p.name && p.name.trim().toLowerCase() === edit.productName.trim().toLowerCase())
        ) || (dataStore.products || []).find(p => 
          (edit.productId && p.id === edit.productId) ||
          (edit.productCode && p.sku === edit.productCode) ||
          (edit.productName && p.name && p.name.trim().toLowerCase() === edit.productName.trim().toLowerCase())
        ) || dataStore.products?.[0]
        const qty = Number(edit.totalUnits || edit.quantity || 0)
        const unitPrice = Number(edit.purchaseCost && qty > 0 ? (edit.purchaseCost / qty) : (prod?.costPrice || 0))
        
        let serialsList = []
        const findStoreSerialFallback = (code) => {
          const clean = String(code || '').trim().toLowerCase()
          if (!clean) return null
          return (dataStore.serials || []).find(ds => String(ds.serialCode || '').trim().toLowerCase() === clean) || null
        }
        if (edit.serialNumbers && edit.serialNumbers.length > 0) {
          serialsList = edit.serialNumbers.map(s => {
            const sCode = typeof s === 'string' ? s : (s.serialCode || s.machineCode || '')
            const mCode = typeof s === 'string' ? s : (s.machineCode || s.serialCode || '')
            const storeDoc = findStoreSerialFallback(sCode)
            return { _id: storeDoc?._id || undefined, origSerialCode: sCode, serialCode: sCode, machineCode: storeDoc?.machineCode || mCode }
          })
        } else if (edit.serials && edit.serials.length > 0) {
          serialsList = edit.serials.map(s => {
            const sCode = typeof s === 'string' ? s : (s.serialCode || s.machineCode || '')
            const mCode = typeof s === 'string' ? s : (s.machineCode || s.serialCode || '')
            const storeDoc = findStoreSerialFallback(sCode)
            return { _id: storeDoc?._id || undefined, origSerialCode: sCode, serialCode: sCode, machineCode: storeDoc?.machineCode || mCode }
          })
        } else {
          const blNo = edit.blNumber || edit.containerNo || edit.id || edit.poNumber
          const matchedSerials = (dataStore.serials || []).filter(s => s.containerNo === blNo || s.blNumber === blNo || s.purchaseInvoiceNo === blNo)
          if (matchedSerials.length > 0) {
            serialsList = matchedSerials.map(s => ({
              _id: s._id || undefined,
              origSerialCode: s.serialCode,
              serialCode: s.serialCode,
              machineCode: s.machineCode || s.serialCode
            }))
          }
        }

        rows.value = [{
          id: `row_${Date.now()}`,
          productId: prod?.id || '',
          productObj: prod || null,
          productSearchText: prod?.name || edit.productName || '',
          productName: prod?.name || edit.productName || '',
          customer: edit.customer || edit.customerName || '',
          isNewPart: false,
          newPartName: '',
          newPartSku: '',
          newPartCategory: prod?.category || '',
          newPartSellingPrice: prod?.sellingPrice || 0,
          newPartMinStock: 2,
          qty,
          unitPrice,
          taxRate: 0,
          taxAmount: 0,
          amount: qty * unitPrice,
          serials: serialsList
        }]
      }
    } else {
      const currentBranch = getDefaultPurchaseBranch()
      const blCount = (dataStore.blList?.length || 0) + 1
      form.value.blNumber = `BL-MED-2026-${String(blCount).padStart(2, '0')}`
      form.value.invoiceNumber = `INV-PUR-2026-${String(blCount).padStart(2, '0')}`
      form.value.blDate = new Date().toISOString().substring(0, 10)
      form.value.supplier = ''
      form.value.shipmentDetails = 'Vessel MAERSK 40ft HQ / Karachi Port'
      form.value.branch = currentBranch
      form.value.paymentTerms = 'Due on Receipt'
      form.value.paymentType = 'Cash Payment'
      form.value.description = ''
      form.value.directCustomsDuty = 0
      form.value.directFreightPort = 0
      form.value.directDemurrageLanding = 0
      form.value.indirectTransportation = 0
      form.value.indirectInsurance = 0
      form.value.indirectWarehousingMisc = 0
      form.value.discount = 0
      form.value.roundOff = false
      form.value.paidAmount = 0
      const initCRow = { id: `crow_${Date.now()}`, name: '' }
      customerRows.value = [initCRow]
      activeCustomerRowIndex.value = 0

      rows.value = [createBlankProductRow(initCRow)]
    }
    isSupplierDropdownOpen.value = false
    supplierSearchQuery.value = ''
  }
})

// ── Party Search Computation — only real suppliers/vendors (NO customers) ──
const allSuppliers = computed(() => {
  const map = new Map()

  // 1. Load verified suppliers from dataStore.suppliers
  ;(dataStore.suppliers || []).forEach(s => {
    const name = typeof s === 'string' ? s : (s.name || s.companyName)
    if (name) {
      const key = name.trim().toLowerCase()
      if (!map.has(key)) {
        map.set(key, {
          name: name.trim(),
          type: (typeof s === 'object' && s.type) ? s.type : 'Supplier / Exporter (Creditor)',
          branch: (typeof s === 'object' && s.branch) ? s.branch : 'Peshawar'
        })
      }
    }
  })

  // 2. Load suppliers from dataStore.blList consignments
  ;(dataStore.blList || []).forEach(b => {
    const name = b.supplierName || b.supplier || b.companyName
    if (name) {
      const key = name.trim().toLowerCase()
      if (!map.has(key)) {
        map.set(key, {
          name: name.trim(),
          type: 'Supplier / Exporter (Creditor)',
          branch: b.branch || 'Peshawar'
        })
      }
    }
  })

  // 3. Load all parties from dataStore.customers (Unified Party System: Sales & Purchase)
  ;(dataStore.customers || []).forEach(c => {
    if (c.name) {
      const key = c.name.trim().toLowerCase()
      if (!map.has(key)) {
        map.set(key, {
          name: c.name.trim(),
          type: c.type || (c.category === 'SUPPLIER' ? 'Supplier / Vendor' : 'Customer (Debtor)'),
          branch: c.branch || 'Pakistan'
        })
      }
    }
  })

  const all = Array.from(map.values())
  // Strict Branch Isolation: non-superadmin only sees parties of their assigned branch
  if (!authStore.isSuperAdmin) {
    const userCity = (authStore.userBranch || form.value.branch || 'Lahore').trim().toLowerCase()
    return all.filter(s => {
      const b = (s.branch || '').trim().toLowerCase()
      return b === userCity || b.includes(userCity) || userCity.includes(b)
    })
  }
  // Superadmin sees every supplier across all branches
  return all
})

async function handleSaveNewSupplier() {
  if (!newSupplierObj.value.name.trim()) {
    uiStore.showModal('Validation Error', 'Party name is required.', 'warning')
    return
  }
  const sName = newSupplierObj.value.name.trim()
  const partyBranch = !authStore.isSuperAdmin
    ? (authStore.userBranch || form.value.branch || 'Peshawar')
    : (newSupplierObj.value.branch || form.value.branch || getDefaultPurchaseBranch())

  const partyDoc = {
    id: `sup_${Date.now()}`,
    name: sName,
    type: newSupplierObj.value.type || 'Supplier / Exporter (Creditor)',
    branch: partyBranch,
    phone: newSupplierObj.value.phone || '',
    email: newSupplierObj.value.email || '',
    creditLimit: Number(newSupplierObj.value.creditLimit || 1000000),
    balance: Number(newSupplierObj.value.openingBalance || 0),
    openingBalance: Number(newSupplierObj.value.openingBalance || 0),
    address: newSupplierObj.value.address || '',
    category: 'SUPPLIER'
  }

  if (!dataStore.customers) dataStore.customers = []
  dataStore.customers.unshift(partyDoc)

  if (!dataStore.suppliers) dataStore.suppliers = []
  if (!(dataStore.suppliers || []).some(s => (typeof s === 'string' ? s : s.name).toLowerCase() === sName.toLowerCase())) {
    dataStore.suppliers.unshift(partyDoc)
  }
  dataStore.saveState()

  isSavingSupplier.value = true
  // API Call to save supplier/party in MongoDB Atlas (triggers global interactive loader)
  try {
    await fetch('/api/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(partyDoc)
    })
  } catch (e) {
    console.warn('API sync warning for supplier party:', e)
  } finally {
    isSavingSupplier.value = false
  }

  if (addPartyTargetRowIndex.value !== null && customerRows.value[addPartyTargetRowIndex.value]) {
    customerRows.value[addPartyTargetRowIndex.value].name = sName
    syncCustomerRowName(customerRows.value[addPartyTargetRowIndex.value])
    addPartyTargetRowIndex.value = null
  } else {
    form.value.supplier = sName
  }
  showAddSupplierModal.value = false
  uiStore.showToast(`Party "${sName}" registered for ${partyBranch}!`, 'success')
  newSupplierObj.value = {
    name: '',
    type: 'Supplier / Exporter (Creditor)',
    branch: partyBranch,
    phone: '',
    email: '',
    creditLimit: 1000000,
    openingBalance: 0,
    address: ''
  }
}

async function autoEnsureSupplierExists(rawName) {
  const sName = (rawName || '').trim()
  if (!sName) return null

  const existing = (dataStore.customers || []).find(
    c => (c.name || '').trim().toLowerCase() === sName.toLowerCase()
  ) || (dataStore.suppliers || []).find(
    s => (typeof s === 'string' ? s : s.name || '').trim().toLowerCase() === sName.toLowerCase()
  )
  if (existing) {
    const existingName = typeof existing === 'string' ? existing : existing.name
    form.value.supplier = existingName
    return existing
  }

  const partyBranch = !authStore.isSuperAdmin
    ? (authStore.userBranch || form.value.branch || 'Peshawar')
    : (form.value.branch || getDefaultPurchaseBranch())
  const partyDoc = {
    id: `supp_${Date.now()}`,
    name: sName,
    type: 'Supplier / Exporter (Creditor)',
    branch: partyBranch,
    phone: '',
    email: '',
    creditLimit: 5000000,
    openingBalance: 0,
    balance: 0,
    address: '',
    category: 'SUPPLIER'
  }

  if (!dataStore.customers) dataStore.customers = []
  dataStore.customers.unshift(partyDoc)

  if (!dataStore.suppliers) dataStore.suppliers = []
  if (!(dataStore.suppliers || []).some(s => (typeof s === 'string' ? s : s.name).toLowerCase() === sName.toLowerCase())) {
    dataStore.suppliers.unshift(partyDoc)
  }
  dataStore.saveState()

  try {
    await fetch('/api/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(partyDoc)
    })
  } catch (e) {
    console.warn('API sync warning for auto-created supplier:', e)
  }

  form.value.supplier = sName
  uiStore.showToast(`Supplier party "${sName}" automatically registered for ${partyBranch}!`, 'success')
  return partyDoc
}

function handlePurchaseSupplierChange() {
  if (form.value.supplier && form.value.supplier.trim()) {
    autoEnsureSupplierExists(form.value.supplier)
  }
}


// ── Row Manipulations & Calculation ──
function addRow() {
  rows.value.push(createBlankProductRow(activeCustomerRow.value))
}

function removeRow(index) {
  if (rows.value.length > 1) {
    const target = rows.value[index]
    rows.value.splice(index, 1)
    if (target?.customerRowId) {
      const stillHasRows = rows.value.some(r => r.customerRowId === target.customerRowId)
      if (!stillHasRows && activeCustomerRow.value?.id === target.customerRowId) {
        rows.value.push(createBlankProductRow(activeCustomerRow.value))
      }
    }
  }
}

const allRowCustomers = computed(() => {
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

function getPurchaseBranchStock(product) {
  if (!product) return 0
  const branch = form.value.branch || getDefaultPurchaseBranch()
  return dataStore.getProductBranchStock(product, branch)
}

const allAvailableProducts = computed(() => {
  const branch = form.value.branch || getDefaultPurchaseBranch()
  const prods = (dataStore.products || [])
    .map(p => ({ ...p, stockQty: dataStore.getProductBranchStock(p, branch) }))
    .filter(p => p.stockQty > 0)
  const parts = (dataStore.workshopSpareParts || [])
    .filter(sp => {
      const spQty = Number(sp.currentStock ?? sp.stockQty ?? 0)
      return spQty > 0 && dataStore.matchesBranch(sp.branch || sp.allocationCity, branch)
    })
    .map(sp => ({
      id: 'part_' + (sp.partCode || sp.id || sp.partName),
      name: `⚙️ [SPARE PART] ${sp.partName || sp.name} (${sp.partCode || 'SP'})`,
      costPrice: Number(sp.purchasePrice || sp.costPrice || sp.unitCost || 0),
      sellingPrice: Number(sp.sellingPrice || sp.unitCost || 0),
      stockQty: Number(sp.currentStock ?? sp.stockQty ?? 0),
      sku: sp.partCode || 'SP',
      branch: sp.branch || sp.allocationCity,
      isSparePart: true
    }))
  return [...prods, ...parts]
})

function getPurchaseRowProduct(row) {
  if (row.productObj) return row.productObj
  if (!row.productId) return null
  return (allAvailableProducts.value || []).find(p => p.id === row.productId) || (dataStore.products || []).find(p => p.id === row.productId) || null
}

const activePurchaseComboboxIndex = ref(null)

function getFilteredPurchaseProducts(query) {
  const q = String(query || '').trim().toLowerCase()
  if (!q) return []
  return (allAvailableProducts.value || []).filter(p => {
    if (getPurchaseBranchStock(p) <= 0) return false
    const name = (p.name || '').toLowerCase()
    const sku = (p.sku || '').toLowerCase()
    const cat = (p.category || '').toLowerCase()
    return name.includes(q) || sku.includes(q) || cat.includes(q)
  }).slice(0, 30)
}

function onSelectPurchaseProductItem(row, p) {
  row.productId = p.id
  row.productObj = p
  row.productSearchText = p.name
  row.productName = p.name
  row.unitPrice = 0
  row.newPartSellingPrice = p.sellingPrice || p.salePrice || 0
  row.isSparePart = Boolean(p.isSparePart)
  calculateRow(row)
  activePurchaseComboboxIndex.value = null
}

function clearPurchaseProductRow(row, index) {
  row.productId = ''
  row.productObj = null
  row.productSearchText = ''
  row.productName = ''
  activePurchaseComboboxIndex.value = index
}

function onPurchaseProductInput(row, query) {
  row.productSearchText = query
  const q = String(query || '').trim().toLowerCase()
  if (!q) return
  const prod = (allAvailableProducts.value || []).find(p => {
    const pName = (p?.name || '').toLowerCase()
    const pSku = (p?.sku || '').toLowerCase()
    return pName === q || (pSku && pSku === q) || pName.startsWith(q) || pName.includes(q) || (pSku && pSku.includes(q))
  }) || (dataStore.products || []).find(p => {
    const pName = (p?.name || '').toLowerCase()
    const pSku = (p?.sku || '').toLowerCase()
    return pName === q || (pSku && pSku === q) || pName.startsWith(q) || pName.includes(q) || (pSku && pSku.includes(q))
  })
  if (prod) {
    row.productId = prod.id
    row.productObj = prod
    row.productSearchText = prod.name
    row.unitPrice = 0
    row.newPartSellingPrice = prod.sellingPrice || prod.salePrice || 0
    row.productName = prod.name
    calculateRow(row)
  }
}

function onProductSelect(row) {
  const prod = (allAvailableProducts.value || []).find(p => p.id === row.productId) || (dataStore.products || []).find(p => p.id === row.productId)
  if (prod) {
    row.unitPrice = 0
    row.newPartSellingPrice = prod.sellingPrice || 0
    row.productName = prod.name
    row.isSparePart = Boolean(prod.isSparePart)
    calculateRow(row)
  }
}

function onQtyChange(row) {
  calculateRow(row)
}

function calculateRow(row) {
  const base = (Number(row.qty) || 0) * (Number(row.unitPrice) || 0)
  const tax = Math.round(base * ((Number(row.taxRate) || 0) / 100))
  row.taxAmount = tax
  row.amount = base + tax
}

// ── Barcode Scanner Modal Logic ──
function openScannerModal(index) {
  activeScannerRowIndex.value = index
  scannerSearchQuery.value = ''
  cameraScannerTarget.value = 'product'
  showCameraScannerModal.value = true
}

function openCameraFromCatalogModal() {
  showScannerModal.value = false
  cameraScannerTarget.value = 'product'
  showCameraScannerModal.value = true
}

function openCatalogModalFromRow(index) {
  activeScannerRowIndex.value = index
  scannerSearchQuery.value = ''
  showScannerModal.value = true
  nextTick(() => {
    scannerInputRef.value?.focus()
  })
}

function openSerialCameraScanner() {
  cameraScannerTarget.value = 'serial'
  showCameraScannerModal.value = true
}

function handleCameraBarcodeScanned(payload) {
  const code = (typeof payload === 'object' && payload?.code ? payload.code : String(payload || '')).trim()
  if (!code) return
  showCameraScannerModal.value = false

  if (cameraScannerTarget.value === 'serial') {
    const row = activeSerialRow.value
    if (row) {
      if (!row.serials) row.serials = []
      const cleanCode = code.replace(/^SN-/i, '')
      const mCode = newMachineCodeInputText.value.trim() || calculateMachineCodeForIndex(row.serials.length)
      row.serials.push({ serialCode: cleanCode, machineCode: mCode })
      row.qty = row.serials.length
      calculateRow(row)
      updateNextMachineCode()
      uiStore.showToast(`Scanned Serial: ${cleanCode} (Assigned Machine: ${mCode})`, 'success')
    }
    return
  }

  scannerSearchQuery.value = code
  const q = code.toLowerCase()
  const cleanQ = code.replace(/[^a-z0-9]/gi, '').toLowerCase()
  const products = dataStore.products || []

  let match = products.find(p => p.barcode && p.barcode.trim().toLowerCase() === q)
  if (!match) match = products.find(p => p.sku && p.sku.trim().toLowerCase() === q)
  if (!match && cleanQ) {
    match = products.find(p => {
      const b = (p.barcode || '').replace(/[^a-z0-9]/gi, '').toLowerCase()
      const s = (p.sku || '').replace(/[^a-z0-9]/gi, '').toLowerCase()
      return (b && b === cleanQ) || (s && s === cleanQ)
    })
  }
  if (!match) {
    const sDoc = (dataStore.serials || []).find(s =>
      (s.serialCode && s.serialCode.trim().toLowerCase() === q) ||
      (s.machineCode && s.machineCode.trim().toLowerCase() === q)
    )
    if (sDoc) match = products.find(p => p.id === sDoc.productId || p.sku === sDoc.sku)
  }
  if (!match) match = products.find(p => p.name && p.name.trim().toLowerCase() === q)
  if (!match) {
    match = products.find(p =>
      (p.barcode && p.barcode.toLowerCase().includes(q)) ||
      (p.sku && p.sku.toLowerCase().includes(q)) ||
      (p.name && p.name.toLowerCase().includes(q))
    )
  }

  if (match) {
    selectScannedProduct(match)
    uiStore.showToast(`Camera Scanned: ${match.name} (${match.sku})! Barcode: ${code}`, 'success')
  } else {
    showScannerModal.value = true
    uiStore.showToast(`Barcode captured: ${code}. Select equipment from list.`, 'info')
  }
}

const filteredScannerProducts = computed(() => {
  const list = dataStore.products || []
  const rawQ = (scannerSearchQuery.value || '').trim()
  if (!rawQ) return list.slice(0, 20)
  const q = rawQ.toLowerCase()
  const cleanQ = rawQ.replace(/[^a-z0-9]/gi, '').toLowerCase()

  return list.filter(p => {
    const name = (p.name || '').toLowerCase()
    const sku = (p.sku || '').toLowerCase()
    const barcode = (p.barcode || '').toLowerCase()
    const hsn = (p.hsnCode || '').toLowerCase()
    const cat = (p.category || '').toLowerCase()
    const model = (p.model || '').toLowerCase()

    if (
      name.includes(q) ||
      sku.includes(q) ||
      barcode.includes(q) ||
      hsn.includes(q) ||
      cat.includes(q) ||
      model.includes(q)
    ) {
      return true
    }

    if (cleanQ) {
      const cleanBarcode = barcode.replace(/[^a-z0-9]/gi, '')
      const cleanSku = sku.replace(/[^a-z0-9]/gi, '')
      if ((cleanBarcode && cleanBarcode.includes(cleanQ)) || (cleanSku && cleanSku.includes(cleanQ))) {
        return true
      }
    }

    // Match if product has serial or machine code matching q
    const hasSerial = (dataStore.serials || []).some(s =>
      (s.productId === p.id || s.sku === p.sku) &&
      ((s.serialCode && s.serialCode.toLowerCase().includes(q)) || (s.machineCode && s.machineCode.toLowerCase().includes(q)))
    )
    return hasSerial
  })
})

function selectScannedProduct(prod) {
  const targetRow = rows.value[activeScannerRowIndex.value]
  if (targetRow && prod) {
    targetRow.productId = prod.id
    targetRow.isNewPart = false
    onProductSelect(targetRow)
  }
  showScannerModal.value = false
}

function handleScanSubmit() {
  const rawQ = (scannerSearchQuery.value || '').trim()
  if (!rawQ) return
  const q = rawQ.toLowerCase()
  const cleanQ = rawQ.replace(/[^a-z0-9]/gi, '').toLowerCase()
  const products = dataStore.products || []

  // 1. Exact match on barcode
  let match = products.find(p => p.barcode && p.barcode.trim().toLowerCase() === q)

  // 2. Exact match on SKU
  if (!match) {
    match = products.find(p => p.sku && p.sku.trim().toLowerCase() === q)
  }

  // 3. Clean alphanumeric exact match on barcode or SKU (e.g. barcode "123" or "SKU8058")
  if (!match && cleanQ) {
    match = products.find(p => {
      const b = (p.barcode || '').replace(/[^a-z0-9]/gi, '').toLowerCase()
      const s = (p.sku || '').replace(/[^a-z0-9]/gi, '').toLowerCase()
      return (b && b === cleanQ) || (s && s === cleanQ)
    })
  }

  // 4. Exact match on serial code or machine code
  if (!match) {
    const sDoc = (dataStore.serials || []).find(s =>
      (s.serialCode && s.serialCode.trim().toLowerCase() === q) ||
      (s.machineCode && s.machineCode.trim().toLowerCase() === q)
    )
    if (sDoc) {
      match = products.find(p => p.id === sDoc.productId || p.sku === sDoc.sku)
    }
  }

  // 5. Exact match on Product Name
  if (!match) {
    match = products.find(p => p.name && p.name.trim().toLowerCase() === q)
  }

  // 6. Partial match on Barcode or SKU
  if (!match) {
    match = products.find(p =>
      (p.barcode && p.barcode.toLowerCase().includes(q)) ||
      (p.sku && p.sku.toLowerCase().includes(q))
    )
  }

  // 7. Partial match on Product Name
  if (!match) {
    match = products.find(p => p.name && p.name.toLowerCase().includes(q))
  }

  // 8. If filtered list has matches, pick top match
  if (!match && filteredScannerProducts.value.length > 0) {
    match = filteredScannerProducts.value[0]
  }

  if (match) {
    selectScannedProduct(match)
    uiStore.showToast(`Scanned & Selected: ${match.name} (${match.sku})`, 'success')
  } else {
    uiStore.showModal('Barcode Not Found', `No equipment found matching barcode or SKU "${rawQ}".`, 'warning')
  }
}

// ── Serial Number Modal Handlers ──
const activeSerialRow = computed(() => rows.value[activeSerialRowIndex.value])
const activeRowSerials = computed(() => activeSerialRow.value?.serials || [])

function getRowPurchaseSerialObjects(row) {
  if (!row || !row.serials) return []
  return row.serials.map(s => {
    if (typeof s === 'string') return { serialCode: s, machineCode: s }
    return {
      serialCode: s.serialCode || s.code || '',
      machineCode: s.machineCode || ''
    }
  })
}
const activeProductName = computed(() => {
  if (!activeSerialRow.value) return ''
  if (activeSerialRow.value.isNewPart) return activeSerialRow.value.newPartName || 'New Equipment'
  const p = (dataStore.products || []).find(prod => prod.id === activeSerialRow.value.productId)
  return p ? `${p.name} (${p.sku})` : 'Medical Equipment'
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

function calculateMachineCodeForIndex(index) {
  const raw = (serialGenerator.value.startCode || serialGenerator.value.machineCodePrefix || '').trim()
  if (!raw) return ''
  const parsed = parseCodeNumber(raw)
  return `${parsed.prefix}${String(parsed.num + index).padStart(parsed.pad, '0')}`
}

const nextMachineCodePlaceholder = computed(() => {
  const row = activeSerialRow.value
  const currentCount = row?.serials?.length || 0
  const next = calculateMachineCodeForIndex(currentCount)
  return next || 'Enter machine code...'
})

function updateNextMachineCode() {
  const row = activeSerialRow.value
  const currentCount = row?.serials?.length || 0
  if (!serialGenerator.value.startCode) {
    newMachineCodeInputText.value = ''
    return
  }
  const nextCode = calculateMachineCodeForIndex(currentCount)
  newMachineCodeInputText.value = nextCode
}

watch([() => serialGenerator.value.startCode, () => activeRowSerials.value.length], () => {
  if (showSerialModal.value) {
    updateNextMachineCode()
  }
})

const purchaseRangeCount = computed(() => {
  const start = String(serialGenerator.value.startCode || '').trim()
  const end = String(serialGenerator.value.endCode || '').trim()
  if (!start || !end) return 0

  const pStart = parseCodeNumber(start)
  const pEnd = parseCodeNumber(end)

  if (pStart.prefix === pEnd.prefix && pEnd.num >= pStart.num) {
    return pEnd.num - pStart.num + 1
  }
  return 1
})

const previewPurchaseRangeSummary = computed(() => {
  const start = String(serialGenerator.value.startCode || '').trim()
  const end = String(serialGenerator.value.endCode || '').trim()
  if (!start || !end) return 'Enter start & end machine code'
  const count = purchaseRangeCount.value
  return `${start} → ${end} (${count} unit${count > 1 ? 's' : ''})`
})

function openSerialModal(index) {
  activeSerialRowIndex.value = index
  newSerialInputText.value = ''
  newMachineCodeInputText.value = ''

  const row = rows.value[index]
  if (row?.serials?.length > 0) {
    const firstM = row.serials[0].machineCode
    const lastM = row.serials[row.serials.length - 1].machineCode
    serialGenerator.value.startCode = firstM || ''
    serialGenerator.value.endCode = lastM || ''
  } else {
    // Fresh row: reset generator and machine code input so no stale numbers show from previous rows!
    serialGenerator.value.startCode = ''
    serialGenerator.value.endCode = ''
  }

  showSerialModal.value = true
  if (serialGenerator.value.startCode) {
    updateNextMachineCode()
  } else {
    newMachineCodeInputText.value = ''
  }
  nextTick(() => {
    serialInputRef.value?.focus()
  })
}

function closeSerialModal() {
  showSerialModal.value = false
  newSerialInputText.value = ''
  newMachineCodeInputText.value = ''
  serialGenerator.value.startCode = ''
  serialGenerator.value.endCode = ''
}

function findPurchaseDuplicateError() {
  const seenSerials = new Set()
  const seenMachines = new Set()
  for (const r of rows.value) {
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

const purchaseSerialDuplicateError = computed(() => findPurchaseDuplicateError())

function isPurchaseMachineDup(mcVal, selfIdx) {
  const key = String(mcVal || '').trim().toLowerCase()
  if (!key) return false
  let count = 0
  for (const r of rows.value) {
    for (const u of (r.serials || [])) {
      const m = String(typeof u === 'object' ? (u?.machineCode || '') : '').trim().toLowerCase()
      if (m && m === key) count++
    }
  }
  return count > 1
}

function isPurchaseSerialDup(snVal, selfIdx) {
  const key = String(snVal || '').trim().toLowerCase()
  if (!key) return false
  let count = 0
  for (const r of rows.value) {
    for (const u of (r.serials || [])) {
      const s = String(typeof u === 'string' ? u : (u?.serialCode || '')).trim().toLowerCase()
      if (s && s === key) count++
    }
  }
  return count > 1
}

function saveSerialModal() {
  if (newSerialInputText.value.trim()) {
    const added = commitNewSerial()
    if (added === false) return
  }
  const dupErr = findPurchaseDuplicateError()
  if (dupErr) {
    uiStore.showModal('Duplicate Code / Serial Error', dupErr, 'danger')
    return
  }
  const row = activeSerialRow.value
  if (row) {
    row.qty = (row.serials || []).length
    calculateRow(row)
  }
  showSerialModal.value = false
  newSerialInputText.value = ''
  newMachineCodeInputText.value = ''
  serialGenerator.value.startCode = ''
  serialGenerator.value.endCode = ''
  uiStore.showToast(`Saved ${row?.serials?.length || 0} serial units for ${activeProductName.value || 'item'}!`, 'success')
}

function commitNewSerial() {
  const sCode = newSerialInputText.value.trim().replace(/^SN-/i, '')
  const row = activeSerialRow.value
  if (!row) return
  if (!row.serials) row.serials = []

  const autoMCode = calculateMachineCodeForIndex(row.serials.length)
  const mCode = newMachineCodeInputText.value.trim() || autoMCode

  if (!sCode) {
    uiStore.showModal('Serial Number Required', 'Please add serial number before adding unit.', 'warning')
    return
  }

  // Immediate duplicate check across all rows in this purchase bill (Serial Number & Machine Code)
  const sLower = sCode.toLowerCase()
  const mLower = mCode ? mCode.toLowerCase() : ''
  const duplicateSerial = rows.value.some(r =>
    (r.serials || []).some(u => {
      const existingS = String(typeof u === 'string' ? u : (u.serialCode || '')).trim().toLowerCase()
      return existingS && existingS === sLower
    })
  )
  if (duplicateSerial) {
    uiStore.showModal('Duplicate Serial Number', `Serial Number "${sCode}" is already entered in this Purchase Bill.`, 'danger')
    return false
  }
  if (mLower) {
    const duplicateMc = rows.value.some(r =>
      (r.serials || []).some(u => {
        const existingM = String(typeof u === 'object' ? (u.machineCode || '') : '').trim().toLowerCase()
        return existingM && existingM === mLower
      })
    )
    if (duplicateMc) {
      uiStore.showModal('Duplicate Machine Code', `Machine / Product Code "${mCode}" is already entered in this Purchase Bill.`, 'danger')
      return false
    }
  }

  // Check if there is an existing unit generated in auto-range with empty serial number
  const emptySerialUnit = row.serials.find(u => !u.serialCode || u.serialCode.trim() === '')
  if (emptySerialUnit && sCode) {
    emptySerialUnit.serialCode = sCode
    if (mCode && !emptySerialUnit.machineCode) emptySerialUnit.machineCode = mCode
    row.qty = row.serials.length
    calculateRow(row)
    newSerialInputText.value = ''
    updateNextMachineCode()
    nextTick(() => {
      serialInputRef.value?.focus()
    })
    return
  }

  const finalMCode = mCode || autoMCode
  const finalSCode = sCode

  row.serials.push({ serialCode: finalSCode, machineCode: finalMCode })
  row.qty = row.serials.length
  calculateRow(row)

  newSerialInputText.value = ''
  updateNextMachineCode()
  nextTick(() => {
    serialInputRef.value?.focus()
  })
}

function removeSerialItem(idx) {
  const row = activeSerialRow.value
  if (row && row.serials) {
    row.serials.splice(idx, 1)
    row.qty = row.serials.length
    calculateRow(row)
    updateNextMachineCode()
  }
}

function generateSequentialSerials() {
  const row = activeSerialRow.value
  if (!row) return

  const start = String(serialGenerator.value.startCode || '').trim()
  const end = String(serialGenerator.value.endCode || '').trim()
  if (!start) return

  const pStart = parseCodeNumber(start)
  const pEnd = parseCodeNumber(end)

  let count = 1
  if (pStart.prefix === pEnd.prefix && pEnd.num >= pStart.num) {
    count = Math.max(pEnd.num - pStart.num + 1, 1)
  }

  const list = []
  for (let i = 0; i < count; i++) {
    const curNum = pStart.num + i
    const mCode = `${pStart.prefix}${String(curNum).padStart(pStart.pad, '0')}`
    list.push({ serialCode: '', machineCode: mCode })
  }

  row.serials = list
  row.qty = list.length
  calculateRow(row)
  updateNextMachineCode()
  uiStore.showToast(`Generated ${list.length} units with machine codes (${start} → ${end})!`, 'success')
}

// ── Totals & Financial Calculations ──
const totalItemsCount = computed(() => rows.value.reduce((sum, r) => sum + (Number(r.qty) || 0), 0))

const computedSubtotal = computed(() => {
  return rows.value.reduce((sum, r) => sum + ((Number(r.qty) || 0) * (Number(r.unitPrice) || 0)), 0)
})

const computedTaxTotal = computed(() => {
  return rows.value.reduce((sum, r) => sum + (Number(r.taxAmount) || 0), 0)
})

const computedDirectExpenses = computed(() => {
  return Number(form.value.directCustomsDuty || 0) +
         Number(form.value.directFreightPort || 0) +
         Number(form.value.directDemurrageLanding || 0)
})

const computedIndirectExpenses = computed(() => {
  return Number(form.value.indirectTransportation || 0) +
         Number(form.value.indirectInsurance || 0) +
         Number(form.value.indirectWarehousingMisc || 0)
})

const computedTotalLandedCost = computed(() => {
  return computedSubtotal.value + computedDirectExpenses.value + computedIndirectExpenses.value
})

const computedLandedCostPerUnit = computed(() => {
  const count = totalItemsCount.value || 1
  return Math.round(computedTotalLandedCost.value / count)
})

const computedRoundOffAmount = computed(() => {
  if (!form.value.roundOff) return 0
  const raw = computedSubtotal.value - (Number(form.value.discount) || 0) + computedTaxTotal.value + computedDirectExpenses.value + computedIndirectExpenses.value
  const rounded = Math.round(raw)
  return rounded - raw
})

const computedGrandTotal = computed(() => {
  const base = computedSubtotal.value - (Number(form.value.discount) || 0) + computedTaxTotal.value + computedDirectExpenses.value + computedIndirectExpenses.value
  return Math.max(0, form.value.roundOff ? Math.round(base) : base)
})

const computedBalanceDue = computed(() => {
  return Math.max(0, computedGrandTotal.value - (Number(form.value.paidAmount) || 0))
})

const isFullyPaidChecked = computed({
  get: () => Boolean(computedGrandTotal.value > 0 && (Number(form.value.paidAmount) || 0) >= computedGrandTotal.value),
  set: (val) => {
    form.value.paidAmount = val ? computedGrandTotal.value : 0
  }
})

const availablePrincipals = computed(() => {
  const set = new Set(['Jerry', 'HU'])
  ;(dataStore.products || []).forEach(p => { if (p?.principal) set.add(String(p.principal).trim()) })
  ;(dataStore.containers || []).forEach(c => { if (c?.principal) set.add(String(c.principal).trim()) })
  ;(dataStore.blList || []).forEach(b => { if (b?.principal) set.add(String(b.principal).trim()) })
  return Array.from(set).filter(Boolean)
})

const showPurchaseTaxColumn = ref(false)
const showExpensesModal = ref(false)
const isSubmittingPurchase = ref(false)
const purchaseTbodyRef = ref(null)
const purchaseHighlightIndex = ref(0)

function handlePurchaseProductKeydown(e, row, rowIndex) {
  const isOpen = activePurchaseComboboxIndex.value === rowIndex && (row.productSearchText || '').trim().length > 0
  if (!isOpen) return
  const list = getFilteredPurchaseProducts(row.productSearchText)
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    e.stopPropagation()
    if (list.length === 0) return
    purchaseHighlightIndex.value = (purchaseHighlightIndex.value + 1) % list.length
    nextTick(() => {
      const el = document.querySelector(`[data-purchase-opt="${purchaseHighlightIndex.value}"]`)
      if (el) el.scrollIntoView({ block: 'nearest' })
    })
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    e.stopPropagation()
    if (list.length === 0) return
    purchaseHighlightIndex.value = (purchaseHighlightIndex.value - 1 + list.length) % list.length
    nextTick(() => {
      const el = document.querySelector(`[data-purchase-opt="${purchaseHighlightIndex.value}"]`)
      if (el) el.scrollIntoView({ block: 'nearest' })
    })
  } else if (e.key === 'Enter') {
    if (list.length > 0) {
      e.preventDefault()
      e.stopPropagation()
      const picked = list[purchaseHighlightIndex.value] || list[0]
      if (picked) onSelectPurchaseProductItem(row, picked)
    }
  } else if (e.key === 'Escape') {
    e.preventDefault()
    e.stopPropagation()
    activePurchaseComboboxIndex.value = null
  }
}

function navigatePurchaseRow(delta) {
  const tbody = purchaseTbodyRef.value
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

function handlePurchaseTableArrowNav(e) {
  if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
  const target = e.target
  if (!target || (target.tagName !== 'INPUT' && target.tagName !== 'SELECT')) return
  if (target.tagName === 'SELECT') return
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

function sharePurchaseOnWhatsApp(overrideBlNo = null, preOpenedWin = null) {
  const partyName = String(form.value.supplier || 'Supplier').trim()
  const partyLower = partyName.toLowerCase()
  const partyDoc = (dataStore.customers || []).find(c => (c?.name || '').trim().toLowerCase() === partyLower)
  const suppDoc = (dataStore.suppliers || []).find(s => (typeof s === 'object' ? (s?.name || s?.companyName || '') : '').trim().toLowerCase() === partyLower)
  let rawPhone = String(form.value.phone || partyDoc?.phone || suppDoc?.phone || '').replace(/[^\d]/g, '')
  if (rawPhone.startsWith('00')) rawPhone = rawPhone.slice(2)
  if (rawPhone.startsWith('0') && rawPhone.length === 11) {
    rawPhone = '92' + rawPhone.slice(1)
  } else if (rawPhone.length === 10 && rawPhone.startsWith('3')) {
    rawPhone = '92' + rawPhone
  }
  const blRef = overrideBlNo || form.value.blNumber || 'DRAFT'
  const invRef = form.value.invoiceNumber?.trim() || `INV-${blRef}`
  const itemsLines = rows.value
    .filter(r => r.productId || (r.productSearchText || '').trim() || (r.isNewPart && (r.newPartName || '').trim()))
    .map((r, i) => {
      const name = r.isNewPart ? r.newPartName : (r.productName || r.productSearchText || 'Equipment')
      const serialsText = (r.serials || []).map(s => typeof s === 'string' ? s : s.serialCode).filter(Boolean).join(', ')
      return `${i + 1}. ${name} x${r.qty || 0} — PKR ${Number(r.amount || 0).toLocaleString()}${serialsText ? ` (SN: ${serialsText})` : ''}`
    })
    .join('\n')
  const balanceDue = Math.max(0, Number(computedGrandTotal.value || 0) - Number(form.value.paidAmount || 0))
  const message = [
    `*PURCHASE BILL — ${invRef}*`,
    `BL Ref: ${blRef}`,
    `Party: ${partyName}`,
    `Date: ${form.value.blDate}`,
    `Branch: ${form.value.branch}`,
    '',
    itemsLines || 'Consignment Items',
    '',
    `Total Amount: PKR ${computedGrandTotal.value.toLocaleString()}`,
    `Paid: PKR ${Number(form.value.paidAmount || 0).toLocaleString()}`,
    `Payable Balance: PKR ${balanceDue.toLocaleString()}`
  ].join('\n')
  const waUrl = rawPhone
    ? `https://api.whatsapp.com/send?phone=${rawPhone}&text=${encodeURIComponent(message)}`
    : `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`
  if (preOpenedWin && !preOpenedWin.closed) {
    preOpenedWin.location.href = waUrl
    return
  }
  const opened = window.open(waUrl, '_blank', 'noopener,noreferrer')
  if (!opened) {
    window.location.href = waUrl
  }
}

// ── Submit & Register Bill ──
async function handleCreateBL(openWhatsAppAfterSave = false) {
  if (isSubmittingPurchase.value) return
  if (!form.value.blNumber.trim()) {
    uiStore.showModal('Validation Error', 'Please specify a valid BL Number.', 'warning')
    return
  }
  if (!form.value.supplier.trim()) {
    const firstRowParty = (customerRows.value.find(c => (c.name || '').trim())?.name || '').trim()
    if (firstRowParty) {
      form.value.supplier = firstRowParty
    }
  }
  if (!form.value.supplier.trim()) {
    uiStore.showModal('Validation Error', 'Please select or enter a Supplier / Exporter.', 'warning')
    return
  }
  // Pre-open WhatsApp tab synchronously inside click gesture so browsers never block it
  const waTab = openWhatsAppAfterSave === true ? window.open('about:blank', '_blank') : null
  let waRedirected = false
  await autoEnsureSupplierExists(form.value.supplier)

  // Filter out untouched blank placeholder rows when other populated rows exist
  const populatedRows = rows.value.filter(r =>
    r.productId || (r.productSearchText || '').trim() || (r.isNewPart && (r.newPartName || '').trim()) || Number(r.qty || 0) > 0 || (r.serials || []).length > 0
  )
  const submissionRows = populatedRows.length > 0 ? populatedRows : rows.value

  // Validate duplicate serial numbers / machine codes across all rows before saving
  const billDupErr = findPurchaseDuplicateError()
  if (billDupErr) {
    uiStore.showModal('Duplicate Code / Serial Error', billDupErr, 'danger')
    return
  }

  // Validate serial numbers for all rows (No auto-generation!)
  for (const r of submissionRows) {
    const rowQty = Number(r.qty || 0)
    if (rowQty <= 0) {
      uiStore.showModal('Serial Number Required', 'Please add serial number and quantity before saving.', 'warning')
      return
    }
    if (!r.isSparePart) {
      const validSerials = (r.serials || []).filter(s => String(s?.serialCode || '').trim() !== '')
      if (validSerials.length === 0 || validSerials.length < rowQty) {
        uiStore.showModal('Serial Number Required', 'Please add serial number for all items before saving.', 'warning')
        return
      }
    }
    if (r.customer && r.customer.trim()) {
      const rowCust = r.customer.trim()
      const existsCust = (dataStore.customers || []).some(c => (c.name || '').trim().toLowerCase() === rowCust.toLowerCase())
      if (!existsCust) {
        const custDoc = {
          id: `cust_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          name: rowCust,
          type: 'Customer (Debtor)',
          category: 'REGULAR',
          branch: !authStore.isSuperAdmin ? (authStore.userBranch || 'Peshawar') : (form.value.branch || getDefaultPurchaseBranch()),
          baseCreditLimit: 2000000,
          creditLimit: 2000000,
          balance: 0,
          openingBalance: 0
        }
        dataStore.customers.unshift(custDoc)
        try {
          await fetch('/api/customers', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(custDoc)
          })
        } catch (e) {}
      }
    }
  }

  // Auto-register any typed customers from Customer Rows bar below header
  const headerCustomers = []
  for (const cRow of customerRows.value) {
    const cName = (cRow.name || '').trim()
    if (!cName) continue
    if (!headerCustomers.includes(cName)) headerCustomers.push(cName)
    const existsCust = (dataStore.customers || []).some(c => (c.name || '').trim().toLowerCase() === cName.toLowerCase())
    if (!existsCust) {
      const custDoc = {
        id: `sup_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        name: cName,
        type: 'Supplier / Exporter (Creditor)',
        category: 'SUPPLIER',
        branch: !authStore.isSuperAdmin ? (authStore.userBranch || 'Peshawar') : (form.value.branch || getDefaultPurchaseBranch()),
        baseCreditLimit: 2000000,
        creditLimit: 2000000,
        balance: 0,
        openingBalance: 0
      }
      dataStore.customers.unshift(custDoc)
      try {
        await fetch('/api/customers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(custDoc)
        })
      } catch (e) {}
    }
  }
  const primaryCustomer = headerCustomers.join(', ')

  isSubmittingPurchase.value = true
  try {
    const generatedSerialsList = []
    const poItems = []
    const containerItems = []
    const blNo = form.value.blNumber.trim().toUpperCase()
    const partyName = form.value.supplier.trim()
    const branchName = !authStore.isSuperAdmin
      ? (authStore.userBranch || 'Peshawar')
      : (form.value.branch || getDefaultPurchaseBranch())
    const blDate = form.value.blDate || new Date().toISOString().substring(0, 10)

    const touchedProducts = new Set()

    for (const r of submissionRows) {
      let targetProduct = null

      if (r.isNewPart) {
        if (!r.newPartName.trim()) {
          uiStore.showModal('Validation Error', 'Please enter New Equipment Name.', 'warning')
          return
        }
        const rawName = r.newPartName.trim()
        const cleanSku = (r.newPartSku && r.newPartSku.trim()) 
          ? r.newPartSku.trim().toUpperCase() 
          : ''
        
        targetProduct = await dataStore.addProduct({
          sku: cleanSku,
          name: rawName,
          category: r.newPartCategory || 'Ultrasound Machines',
          division: 'Medimage Services',
          hsnCode: '',
          taxRatio: Number(r.taxRate ?? 0),
          allocationCity: branchName,
          allocationCities: [branchName],
          costPrice: Number(r.unitPrice || 0),
          sellingPrice: Number(r.newPartSellingPrice || 0),
          stockQty: 0,
          minStock: Number(r.newPartMinStock || 2),
          image: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=300&q=80'
        }, authStore.user)
        targetProduct.stockQty = Number(targetProduct.stockQty || 0) + Number(r.qty || 0)
        touchedProducts.add(targetProduct)
      } else {
        if (!r.productId) {
          // Attempt to resolve product by productSearchText, productName or name
          const query = String(r.productSearchText || r.productName || r.name || '').trim().toLowerCase()
          if (query) {
            let matched = (dataStore.products || []).find(p => 
              (p.name && p.name.trim().toLowerCase() === query) ||
              (p.sku && p.sku.trim().toLowerCase() === query)
            ) || (dataStore.products || []).find(p => 
              (p.name && p.name.toLowerCase().includes(query)) ||
              (p.sku && p.sku.toLowerCase().includes(query)) ||
              (query.includes((p.name || '').toLowerCase()))
            )
            if (matched) {
              r.productId = matched.id
              r.productObj = matched
            } else {
              // Auto-register as equipment product in catalog & MongoDB
              const autoProd = await dataStore.addProduct({
                name: (r.productSearchText || r.productName || 'Equipment Item').trim(),
                category: 'Ultrasound Machines',
                division: 'Medimage Services',
                hsnCode: '',
                taxRatio: Number(r.taxRate ?? 0),
                allocationCity: branchName,
                allocationCities: [branchName],
                costPrice: Number(r.unitPrice || 0),
                sellingPrice: Number(r.newPartSellingPrice || 0),
                stockQty: 0,
                minStock: 2,
                image: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=300&q=80'
              }, authStore.user)
              r.productId = autoProd.id
              r.productObj = autoProd
            }
          }
        }

        if (!r.productId) {
          uiStore.showModal('Validation Error', 'Please select a valid Equipment Product SKU for all rows.', 'warning')
          return
        }
        targetProduct = dataStore.products.find(p => p.id === r.productId || p._id === r.productId)
        if (targetProduct) {
          if (uiStore.editingPurchaseData) {
            // Only adjust stock difference if editing
            const prevItem = (uiStore.editingPurchaseData.items || []).find(it => 
              it.productId === targetProduct.id || 
              (it.sku && targetProduct.sku && it.sku.toLowerCase() === targetProduct.sku.toLowerCase())
            )
            const prevQty = Number(prevItem?.quantity || prevItem?.qty || 0)
            const diffQty = Number(r.qty) - prevQty
            targetProduct.stockQty = Math.max(0, (targetProduct.stockQty || 0) + diffQty)
          } else {
            targetProduct.stockQty = (targetProduct.stockQty || 0) + Number(r.qty)
          }
          if (!Array.isArray(targetProduct.allocationCities)) {
            targetProduct.allocationCities = targetProduct.allocationCity
              ? String(targetProduct.allocationCity).split(',').map(s => s.trim()).filter(Boolean)
              : []
          }
          if (!targetProduct.allocationCities.includes(branchName)) targetProduct.allocationCities.push(branchName)
          targetProduct.allocationCity = targetProduct.allocationCities.join(', ')
          touchedProducts.add(targetProduct)
        }
      }

      if (!targetProduct) continue

      // Serials for this row (strictly manual / entered serials — no auto-generation)
      const rowQty = Number(r.qty) || 0
      const linkedCustRow = customerRows.value.find(c => c.id === r.customerRowId)
      const rowCustomer = (linkedCustRow?.name || r.customer || '').trim() || primaryCustomer

      for (let i = 0; i < rowQty; i++) {
        const sItem = r.serials[i]
        const machineCode = (sItem?.machineCode || '').trim()
        const serialCode = (sItem?.serialCode || '').trim()
        const origSerialCode = (sItem?.origSerialCode || '').trim()
        const origId = sItem?._id || undefined
        if (!serialCode) continue

        // Match existing serial strictly by _id or origSerialCode first (in-place edit — NEVER duplicate!)
        let existingSerialIdx = -1
        if (origId) {
          existingSerialIdx = (dataStore.serials || []).findIndex(s => s._id && String(s._id) === String(origId))
        }
        if (existingSerialIdx === -1 && origSerialCode) {
          const origLower = origSerialCode.toLowerCase()
          existingSerialIdx = (dataStore.serials || []).findIndex(s => String(s.serialCode || '').trim().toLowerCase() === origLower)
        }
        if (existingSerialIdx === -1) {
          const snLower = serialCode.toLowerCase()
          existingSerialIdx = (dataStore.serials || []).findIndex(s =>
            String(s.serialCode || '').trim().toLowerCase() === snLower ||
            (s.containerNo === blNo && s.supplierName === partyName && machineCode && s.machineCode === machineCode)
          )
        }

        const existingObj = existingSerialIdx !== -1 ? dataStore.serials[existingSerialIdx] : null
        const isAlreadySold = existingObj && String(existingObj.status || '').toLowerCase() === 'sold'

        const serialDoc = {
          serialCode,
          machineCode,
          productId: targetProduct.id,
          sku: targetProduct.sku,
          productName: targetProduct.name,
          status: isAlreadySold ? existingObj.status : 'Available',
          allocationCity: branchName,
          binLocation: targetProduct.storageBin || 'HQ-PEW-01',
          registeredDate: blDate,
          purchaseInvoiceNo: form.value.invoiceNumber.trim() || `INV-${blNo}`,
          invoiceNo: isAlreadySold ? existingObj.invoiceNo : (form.value.invoiceNumber.trim() || `INV-${blNo}`),
          purchaseDate: blDate,
          blNumber: blNo,
          containerNo: blNo,
          supplierName: partyName,
          principal: (form.value.principal || '').trim(),
          assignedCustomer: rowCustomer || '',
          costPrice: Number(r.unitPrice),
          paymentStatus: isAlreadySold ? existingObj.paymentStatus : (form.value.paidAmount >= computedGrandTotal.value ? 'Paid' : 'Pending'),
          hsnCode: targetProduct.hsnCode || '',
          taxRatio: r.taxRate !== undefined && r.taxRate !== null && r.taxRate !== '' ? Number(r.taxRate) : 0,
          salePrice: isAlreadySold ? existingObj.salePrice : (targetProduct.sellingPrice || 0)
        }

        if (existingSerialIdx !== -1) {
          const prevCode = existingObj.serialCode
          dataStore.serials[existingSerialIdx] = {
            ...existingObj,
            ...serialDoc
          }
          generatedSerialsList.push({
            ...dataStore.serials[existingSerialIdx],
            _id: existingObj._id || origId,
            origSerialCode: origSerialCode || prevCode
          })
        } else {
          dataStore.serials.unshift(serialDoc)
          generatedSerialsList.push({
            ...serialDoc,
            origSerialCode: origSerialCode || undefined
          })
        }
      }

      poItems.push({
        productId: targetProduct.id,
        productName: targetProduct.name,
        sku: targetProduct.sku,
        customer: rowCustomer,
        customerName: rowCustomer,
        qty: rowQty,
        unitCost: Number(r.unitPrice)
      })

      containerItems.push({
        productId: targetProduct.id,
        name: targetProduct.name,
        sku: targetProduct.sku,
        customer: rowCustomer,
        customerName: rowCustomer,
        quantity: rowQty,
        costPrice: Number(r.unitPrice),
        totalCost: r.amount,
        serials: (r.serials || []).map(s => ({ serialCode: s.serialCode, machineCode: s.machineCode }))
      })
    }

    if (uiStore.editingPurchaseData) {
      const origId = uiStore.editingPurchaseData.id ||
        uiStore.editingPurchaseData._id ||
        uiStore.editingPurchaseData.blNumber ||
        uiStore.editingPurchaseData.containerNo ||
        uiStore.editingPurchaseData.poNumber ||
        blNo

      const origBlLower = String(uiStore.editingPurchaseData.blNumber || uiStore.editingPurchaseData.containerNo || blNo).trim().toLowerCase()
      const origSuppLower = String(uiStore.editingPurchaseData.supplierName || uiStore.editingPurchaseData.supplier || partyName).trim().toLowerCase()

      // 1. Subtract stock for any product that was removed completely during edit
      const newProductIds = new Set(containerItems.map(ci => ci.productId).filter(Boolean))
      const newProductSkus = new Set(containerItems.map(ci => String(ci.sku || '').toLowerCase()).filter(Boolean))
      ;(uiStore.editingPurchaseData.items || []).forEach(prevIt => {
        const stillExists = (prevIt.productId && newProductIds.has(prevIt.productId)) ||
          (prevIt.sku && newProductSkus.has(String(prevIt.sku).toLowerCase()))
        if (!stillExists) {
          const prod = (dataStore.products || []).find(p =>
            (prevIt.productId && p.id === prevIt.productId) ||
            (prevIt.sku && p.sku && p.sku.toLowerCase() === String(prevIt.sku).toLowerCase())
          )
          if (prod) {
            const removedQty = Number(prevIt.quantity || prevIt.qty || 0)
            prod.stockQty = Math.max(0, Number(prod.stockQty || 0) - removedQty)
          }
        }
      })

      // 2. Prune Available serials that were removed when decreasing quantity during edit (never touch Sold serials)
      const keptSerialCodes = new Set(generatedSerialsList.map(s => String(s.serialCode || '').trim().toLowerCase()).filter(Boolean))
      const renamedFromCodes = new Set(
        generatedSerialsList
          .filter(s => s.origSerialCode && String(s.origSerialCode).trim().toLowerCase() !== String(s.serialCode || '').trim().toLowerCase())
          .map(s => String(s.origSerialCode).trim().toLowerCase())
      )
      const removedSerialCodes = []
      dataStore.serials = (dataStore.serials || []).filter(s => {
        const sBl = String(s.blNumber || s.containerNo || '').trim().toLowerCase()
        const sSupp = String(s.supplierName || '').trim().toLowerCase()
        const belongsToThisBL = (sBl === origBlLower || sBl === blNo.toLowerCase()) && (!origSuppLower || !sSupp || sSupp === origSuppLower)
        if (!belongsToThisBL) return true
        if (String(s.status || '').toLowerCase() === 'sold') return true
        const codeLower = String(s.serialCode || '').trim().toLowerCase()
        const keep = keptSerialCodes.has(codeLower)
        if (!keep && s.serialCode && !renamedFromCodes.has(codeLower)) removedSerialCodes.push(s.serialCode)
        return keep
      })

      // Also check original items on editingPurchaseData in case any removed serial didn't match blNumber/supplierName
      const origItemSerials = []
      ;(uiStore.editingPurchaseData.items || []).forEach(it => {
        ;(it.serials || []).forEach(s => {
          const c = typeof s === 'string' ? s : (s?.serialCode || '')
          if (c && c.trim()) origItemSerials.push(c.trim())
        })
      })
      ;(uiStore.editingPurchaseData.serialNumbers || []).forEach(s => {
        const c = typeof s === 'string' ? s : (s?.serialCode || '')
        if (c && c.trim()) origItemSerials.push(c.trim())
      })
      for (const origCode of origItemSerials) {
        const oLower = origCode.toLowerCase()
        if (!keptSerialCodes.has(oLower) && !renamedFromCodes.has(oLower)) {
          const stillSold = (dataStore.serials || []).some(s => String(s.serialCode || '').trim().toLowerCase() === oLower && String(s.status || '').toLowerCase() === 'sold')
          if (!stillSold && !removedSerialCodes.some(c => c.toLowerCase() === oLower)) {
            removedSerialCodes.push(origCode)
            dataStore.serials = (dataStore.serials || []).filter(s => String(s.serialCode || '').trim().toLowerCase() !== oLower)
          }
        }
      }

      // Persist pruned and updated serials + product stockQty to MongoDB
      if (removedSerialCodes.length > 0) {
        await Promise.allSettled(
          removedSerialCodes.map(code => fetch(`/api/serials/${encodeURIComponent(code)}`, { method: 'DELETE' }).catch(() => {}))
        )
      }
      if (generatedSerialsList.length > 0) {
        try {
          await fetch('/api/serials/bulk', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(generatedSerialsList)
          })
        } catch (e) {}
      }
      for (const prod of touchedProducts) {
        const availCount = dataStore.getProductBranchStock(prod, 'All')
        prod.stockQty = availCount > 0 ? availCount : Math.max(0, Number(prod.stockQty || 0))
        const targetId = prod._id || prod.id || prod.sku
        if (targetId) {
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
      }

      // 3. Re-sync paymentOutVouchers for this BL in state AND MongoDB if paidAmount changed
      const paidVal = Number(form.value.paidAmount || 0)
      const matchingVoucher = (dataStore.paymentOutVouchers || []).find(v =>
        (String(v.refInvoiceNo || '').trim().toLowerCase() === origBlLower || String(v.refInvoiceNo || '').trim().toLowerCase() === blNo.toLowerCase()) &&
        (!origSuppLower || String(v.payee || v.supplier || '').trim().toLowerCase() === origSuppLower || String(v.payee || v.supplier || '').trim().toLowerCase() === partyName.toLowerCase())
      )
      if (matchingVoucher) {
        matchingVoucher.amount = paidVal
        matchingVoucher.payee = partyName
        matchingVoucher.refInvoiceNo = blNo
        matchingVoucher.paymentType = form.value.paymentType || matchingVoucher.paymentType || 'Bank Transfer'
        if (matchingVoucher.voucherNo) {
          try {
            await fetch(`/api/payments-out/${encodeURIComponent(matchingVoucher.voucherNo)}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(matchingVoucher)
            })
          } catch (e) {}
        }
      } else if (paidVal > 0) {
        try {
          await dataStore.recordPaymentOut({
            payee: partyName,
            category: 'Equipment Purchase Payment',
            paymentDate: blDate,
            paymentType: form.value.paymentType || 'Bank Transfer',
            amount: paidVal,
            branch: branchName,
            refInvoiceNo: blNo,
            description: `Purchase Payment for BL Consignment ${blNo}`
          }, authStore.user)
        } catch (e) {}
      }

      try {
        await dataStore.updateBL(origId, {
          blNumber: blNo,
          invoiceNumber: form.value.invoiceNumber.trim() || `INV-${blNo}`,
          invoiceNo: form.value.invoiceNumber.trim() || `INV-${blNo}`,
          blDate: blDate,
          supplier: partyName,
          supplierName: partyName,
          companyName: partyName,
          principal: (form.value.principal || '').trim(),
          customer: primaryCustomer,
          customerName: primaryCustomer,
          customers: headerCustomers,
          shipmentDetails: form.value.shipmentDetails || `${branchName} Inbound Warehouse Consignment`,
          destinationCity: branchName,
          branch: branchName,
          receivingDate: blDate,
          arrivalDate: blDate,
          paidAmount: paidVal,
          paymentType: form.value.paymentType || 'Bank Transfer',
          balance: Math.max(0, computedGrandTotal.value - paidVal),
          directExpenses: {
            customsDuty: Number(form.value.directCustomsDuty || 0),
            freightPort: Number(form.value.directFreightPort || 0),
            demurrageLanding: Number(form.value.directDemurrageLanding || 0),
            totalDirect: computedDirectExpenses.value
          },
          indirectExpenses: {
            transportation: Number(form.value.indirectTransportation || 0),
            insurance: Number(form.value.indirectInsurance || 0),
            warehousingMisc: Number(form.value.indirectWarehousingMisc || 0),
            totalIndirect: computedIndirectExpenses.value
          },
          basePurchaseCost: computedSubtotal.value,
          purchaseCost: computedSubtotal.value,
          discount: Number(form.value.discount || 0),
          landingCost: computedDirectExpenses.value + computedIndirectExpenses.value,
          totalCostValue: computedGrandTotal.value,
          totalUnits: totalItemsCount.value,
          items: containerItems,
          serialNumbers: generatedSerialsList.map(s => s.serialCode),
          machineCodes: generatedSerialsList.map(s => s.machineCode),
          serials: generatedSerialsList.map(s => ({ serialCode: s.serialCode, machineCode: s.machineCode }))
        }, authStore.user)
      } catch (updErr) {
        console.warn('updateBL caught gracefully:', updErr)
        dataStore.saveState()
      }

      if (openWhatsAppAfterSave === true) {
        sharePurchaseOnWhatsApp(blNo, waTab)
        waRedirected = true
      }
      if (typeof dataStore.syncWithBackend === 'function') {
        dataStore.syncWithBackend().catch(() => {})
      }
      uiStore.closePurchaseModal()
      uiStore.showModal(
        'BL Consignment Updated',
        `Consignment ${blNo} for ${partyName} updated successfully! Total Cost: PKR ${computedGrandTotal.value.toLocaleString()}`,
        'success'
      )
      return
    }

    // Register Container Consignment (unique id so shared BL with different supplier/customer stays distinct)
    const uniqueSuffix = Date.now().toString().slice(-4)
    const basePoNo = `PO-${blNo}`
    const poExists = (dataStore.purchaseOrders || []).some(p => p.poNumber === basePoNo)
    const resolvedPoNumber = poExists ? `${basePoNo}-${uniqueSuffix}` : basePoNo

    const newContainer = {
      id: `con_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      containerNo: blNo,
      blNumber: blNo,
      invoiceNumber: form.value.invoiceNumber.trim() || `INV-${blNo}`,
      invoiceNo: form.value.invoiceNumber.trim() || `INV-${blNo}`,
      blDate: blDate,
      companyName: partyName,
      supplierName: partyName,
      principal: (form.value.principal || '').trim(),
      customer: primaryCustomer,
      customerName: primaryCustomer,
      customers: headerCustomers,
      shipmentDetails: form.value.shipmentDetails || `${branchName} Inbound Warehouse Consignment`,
      destinationCity: branchName,
      branch: branchName,
      receivingDate: blDate,
      arrivalDate: blDate,
      status: 'In Stock',
      blStatus: 'In Process',
      directExpenses: {
        customsDuty: Number(form.value.directCustomsDuty || 0),
        freightPort: Number(form.value.directFreightPort || 0),
        demurrageLanding: Number(form.value.directDemurrageLanding || 0),
        totalDirect: computedDirectExpenses.value
      },
      indirectExpenses: {
        transportation: Number(form.value.indirectTransportation || 0),
        insurance: Number(form.value.indirectInsurance || 0),
        warehousingMisc: Number(form.value.indirectWarehousingMisc || 0),
        totalIndirect: computedIndirectExpenses.value
      },
      basePurchaseCost: computedSubtotal.value,
      purchaseCost: computedSubtotal.value,
      discount: Number(form.value.discount || 0),
      landingCost: computedDirectExpenses.value + computedIndirectExpenses.value,
      totalCostValue: computedGrandTotal.value,
      paidAmount: Number(form.value.paidAmount) || 0,
      paymentType: form.value.paymentType || 'Bank Transfer',
      totalUnits: totalItemsCount.value,
      items: containerItems,
      serialNumbers: generatedSerialsList.map(s => s.serialCode),
      machineCodes: generatedSerialsList.map(s => s.machineCode),
      serials: generatedSerialsList.map(s => ({ serialCode: s.serialCode, machineCode: s.machineCode }))
    }
    dataStore.containers.unshift(newContainer)

    // Automatically record Money Out Voucher for this Purchase Payment if paidAmount > 0
    if (Number(form.value.paidAmount) > 0) {
      try {
        await dataStore.recordPaymentOut({
          payee: partyName,
          category: 'Equipment Purchase Payment',
          paymentDate: blDate,
          paymentType: form.value.paymentType || 'Bank Transfer',
          amount: Number(form.value.paidAmount),
          branch: branchName,
          refInvoiceNo: blNo,
          description: `Purchase Payment for BL Consignment ${blNo} (${poItems.map(i => i.productName).join(', ') || 'Machines'})`
        }, authStore.user)
      } catch (e) {}
    }

    // API Call: Save Container Consignment in MongoDB Database
    try {
      await fetch('/api/containers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newContainer)
      })
    } catch (e) {}

    // Register Purchase Order (which triggers POST /api/purchases)
    // skipStockUpdate & skipSerialsBulkSave prevent double-counting since POST /api/containers + bulk serials handle it below
    await dataStore.createPurchaseOrder({
      poNumber: resolvedPoNumber,
      supplier: partyName,
      principal: (form.value.principal || '').trim(),
      allocationCity: branchName,
      branch: branchName,
      blNumber: blNo,
      orderDate: blDate,
      items: poItems,
      generatedSerials: generatedSerialsList,
      alreadyUpdatedStock: true,
      skipStockUpdate: true,
      skipSerialsBulkSave: true,
      discount: Number(form.value.discount || 0),
      totalAmount: computedGrandTotal.value,
      paidAmount: Number(form.value.paidAmount) || 0,
      paymentType: form.value.paymentType,
      description: form.value.description
    }, authStore.user)

    // API Call: Bulk save new serials in MongoDB
    if (generatedSerialsList.length > 0) {
      try {
        await fetch('/api/serials/bulk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(generatedSerialsList)
        })
      } catch (e) {}
    }

    // Sync touched products' stockQty & allocationCities to MongoDB
    for (const prod of touchedProducts) {
      const availCount = dataStore.getProductBranchStock(prod, 'All')
      if (availCount > 0) prod.stockQty = availCount
      const targetId = prod._id || prod.id || prod.sku
      if (targetId) {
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
    }

    dataStore.saveState()

    if (openWhatsAppAfterSave === true) {
      sharePurchaseOnWhatsApp(blNo, waTab)
      waRedirected = true
    }
    if (typeof dataStore.syncWithBackend === 'function') {
      dataStore.syncWithBackend().catch(() => {})
    }

    // Automatically and immediately close the modal
    uiStore.closePurchaseModal()
    uiStore.showToast(`Purchase Bill & BL Consignment ${blNo} saved successfully!`, 'success')
  } catch (err) {
    uiStore.showModal('Save Error', err.message || 'An unexpected error occurred while saving the bill.', 'danger')
  } finally {
    if (waTab && !waRedirected && !waTab.closed) {
      try { waTab.close() } catch (e) {}
    }
    isSubmittingPurchase.value = false
  }
}

function handlePreviewBill() {
  uiStore.showModal(
    'Print & Share Bill',
    `Bill ${form.value.blNumber || 'Draft'} ready for printing / sharing with ${form.value.supplier || 'Party'}. Total: PKR ${computedGrandTotal.value.toLocaleString()}`,
    'info'
  )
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
