<template>
  <div>
    <!-- ══════════════════════════════════════════════════════════════
      1. DELIVERY CHALLAN MODAL (DISPATCH & GATE PASS WITH BL)
    ══════════════════════════════════════════════════════════════ -->
    <div v-if="uiStore.showDeliveryChallanModal" class="modal-backdrop z-50 flex items-center justify-center p-0 sm:p-3" @click.self="uiStore.closeDeliveryChallanModal">
      <div class="modal-content modal-pos-invoice flex flex-col overflow-hidden shadow-2xl border-0 sm:border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 rounded-none sm:rounded-xl w-full sm:w-[98vw] max-w-[1600px] h-[100dvh] sm:h-[92vh] max-h-[100dvh] sm:max-h-[92vh]">

        <!-- ── TOP HEADER BAR ── -->
        <div class="px-2.5 sm:px-5 py-2 sm:py-3 bg-slate-100 dark:bg-[#090d16] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <div class="flex items-center gap-2 sm:gap-3 min-w-0">
            <span class="text-xs sm:text-base font-black tracking-wide text-slate-900 dark:text-white uppercase flex items-center gap-1.5 shrink-0">
              <Truck :size="16" class="text-teal-600 dark:text-teal-400 shrink-0" />
              <span class="hidden sm:inline">Delivery Challan (DC)</span>
              <span class="sm:hidden">DC</span>
            </span>
            <span class="badge badge-info text-[9px] sm:text-[10px] font-mono py-0.5 px-1.5 sm:px-2 font-bold">DISPATCH &amp; GATE PASS</span>
            <!-- Challan number pill -->
            <span class="hidden sm:inline text-[11px] font-mono font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded-lg border border-teal-200 dark:border-teal-800/40">{{ dcForm.dcNumber }}</span>
          </div>
          <div class="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <div class="flex items-center gap-1 bg-slate-200 dark:bg-slate-950 px-1.5 sm:px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-800 text-[10px] sm:text-xs">
              <span v-if="!authStore.isSuperAdmin" class="font-bold text-teal-600 dark:text-teal-400">📍 {{ authStore.userBranch || 'Peshawar' }}</span>
              <select v-else v-model="dcForm.branch" class="bg-transparent text-teal-700 dark:text-teal-300 font-bold focus:outline-none cursor-pointer">
                <option value="Peshawar">Peshawar</option>
                <option value="Peshawar Workshop">Peshawar Workshop</option>
                <option value="Lahore">Lahore</option>
                <option value="Multan">Multan</option>
                <option value="Islamabad">Islamabad</option>
                <option value="Karachi">Karachi</option>
              </select>
            </div>
            <button @click="uiStore.closeDeliveryChallanModal" class="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 text-base sm:text-lg font-bold cursor-pointer">✕</button>
          </div>
        </div>

        <!-- ── METADATA HEADER BAND (Customer / Date / BL) ── -->
        <div class="px-3 sm:px-5 py-2.5 sm:py-3 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-2.5 sm:gap-3 text-xs shrink-0" @click="isDcCustomerDropdownOpen = false; isDcBlDropdownOpen = false">

          <!-- Customer (6 cols) with + Add Party -->
          <div class="sm:col-span-2 md:col-span-6 relative" @click.stop>
            <div class="flex items-center justify-between mb-1">
              <label class="font-bold text-slate-700 dark:text-slate-300 block text-xs">Customer / Consignee Party *</label>
              <button
                type="button"
                @click="uiStore.openAddPartyModal()"
                class="text-[11px] font-bold text-teal-600 dark:text-teal-400 hover:text-teal-500 bg-teal-50 dark:bg-teal-950/60 border border-teal-300 dark:border-teal-500/40 px-2 py-0.5 rounded cursor-pointer flex items-center gap-1 transition-colors"
                title="Add New Customer Party"
              >
                <Plus :size="12" />
                <span>Add Party</span>
              </button>
            </div>
            <div class="flex items-center w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 gap-2 focus-within:border-teal-500 focus-within:ring-2 focus-within:ring-teal-500/20 transition-all min-h-[36px]">
              <Search :size="14" class="text-slate-400 shrink-0 pointer-events-none" />
              <input
                v-model="dcForm.customer"
                type="text"
                @focus="isDcBlDropdownOpen = false; dcCustHighlight = 0"
                @click="isDcBlDropdownOpen = false; dcCustHighlight = 0"
                @input="onDcCustomerInput(); dcCustHighlight = 0"
                @keydown="handleQuickDropdownKeydown($event, isDcCustomerDropdownOpen, filteredDcCustomers, dcCustHighlight, v => (dcCustHighlight = v), 'dc-cust', item => selectDcCustomer(item), () => (isDcCustomerDropdownOpen = false))"
                placeholder="Type or select Customer / Consignee Party..."
                autocomplete="off"
                required
                style="border:none!important;outline:none!important;box-shadow:none!important;background:transparent!important;padding:0!important;min-height:auto!important;height:auto!important;font-size:12px!important;"
                class="flex-1 bg-transparent text-slate-900 dark:text-white font-bold focus:outline-none min-w-0"
              />
              <button v-if="dcForm.customer" type="button" @mousedown.prevent="clearDcCustomerSelection" class="text-slate-400 hover:text-rose-500 text-xs p-0.5 rounded cursor-pointer shrink-0" title="Clear customer">✕</button>
              <button type="button" @mousedown.prevent="isDcCustomerDropdownOpen = !isDcCustomerDropdownOpen; isDcBlDropdownOpen = false" class="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 rounded cursor-pointer shrink-0">
                <ChevronDown :size="14" :class="{'rotate-180':isDcCustomerDropdownOpen}" class="transition-transform" />
              </button>
            </div>
            <!-- Customer dropdown (Opaque background with high z-index) -->
            <div v-if="isDcCustomerDropdownOpen && filteredDcCustomers.length > 0"
              class="absolute left-0 top-full mt-1.5 z-[999999] bg-white dark:bg-[#0f172a] border-2 border-teal-500 rounded-xl shadow-2xl max-h-56 overflow-y-auto custom-scrollbar divide-y divide-slate-100 dark:divide-slate-800 w-full"
              style="box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); z-index: 999999 !important;"
            >
              <div v-for="(c, optIdx) in filteredDcCustomers" :key="c._id||c.name"
                :data-qa-opt="`dc-cust-${optIdx}`"
                @mouseenter="dcCustHighlight = optIdx"
                @mousedown.prevent="selectDcCustomer(c)"
                :class="[
                  'p-2.5 cursor-pointer transition-colors flex items-center justify-between gap-2 text-xs',
                  dcCustHighlight === optIdx
                    ? 'dropdown-opt-active'
                    : 'bg-white hover:bg-teal-50 dark:bg-[#0f172a] dark:hover:bg-teal-950/60'
                ]">
                <div class="min-w-0">
                  <div class="font-bold text-slate-900 dark:text-white truncate">{{ c.name }}</div>
                  <div v-if="c.phone||c.city||c.branch" class="text-[10px] text-slate-500 dark:text-slate-400 truncate">{{ c.phone || c.category || 'REGULAR' }}{{ (c.branch || c.city) ? ' · ' + (c.branch || c.city) : '' }}</div>
                </div>
                <span v-if="c.type" class="text-[9px] font-mono font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-1.5 py-0.5 rounded border border-teal-200 dark:border-teal-800/40 shrink-0">{{ c.type }}</span>
              </div>
            </div>
          </div>

          <!-- Dispatch Date (3 cols) -->
          <div class="sm:col-span-1 md:col-span-3">
            <label class="font-bold text-slate-700 dark:text-slate-300 block mb-1">Dispatch / Delivery Date *</label>
            <input v-model="dcForm.deliveryDate" type="date" required class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-mono font-bold text-xs focus:border-teal-500 focus:outline-none min-h-[36px]" />
          </div>

          <!-- Origin BL Consignment (3 cols) -->
          <div class="sm:col-span-1 md:col-span-3 relative" @click.stop>
            <label class="font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
              <span class="flex items-center gap-1.5">
                <span>Origin BL Consignment</span>
                <span class="text-[10px] text-slate-400 font-normal font-mono">(Typeable)</span>
              </span>
              <span v-if="dcForm.blNumber" class="text-[10px] text-teal-600 dark:text-teal-400 font-mono font-bold">Auto Matched</span>
            </label>
            <div class="flex items-center w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 gap-2 focus-within:border-teal-500 focus-within:ring-2 focus-within:ring-teal-500/20 transition-all min-h-[36px]">
              <Search :size="14" class="text-slate-400 shrink-0 pointer-events-none" />
              <input v-model="dcForm.blNumber" type="text" @focus="isDcCustomerDropdownOpen=false" @click="isDcCustomerDropdownOpen=false" @input="onDcBlNumberInput" placeholder="Type or search BL consignment..." autocomplete="off"
                style="border:none!important;outline:none!important;box-shadow:none!important;background:transparent!important;padding:0!important;min-height:auto!important;height:auto!important;font-size:12px!important;"
                class="flex-1 bg-transparent text-slate-900 dark:text-white font-mono font-bold focus:outline-none min-w-0" />
              <button v-if="dcForm.blNumber" type="button" @mousedown.prevent="clearDcBlNumber" class="text-slate-400 hover:text-rose-500 text-xs p-0.5 rounded cursor-pointer shrink-0" title="Clear BL">✕</button>
              <button type="button" @mousedown.prevent="isDcBlDropdownOpen=!isDcBlDropdownOpen; isDcCustomerDropdownOpen=false" class="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 rounded cursor-pointer shrink-0">
                <ChevronDown :size="14" :class="{'rotate-180':isDcBlDropdownOpen}" class="transition-transform" />
              </button>
            </div>
            <div v-if="isDcBlDropdownOpen"
              class="absolute left-0 top-full mt-1.5 z-[999999] bg-white dark:bg-[#0f172a] border-2 border-teal-500 rounded-xl shadow-2xl max-h-56 overflow-y-auto custom-scrollbar divide-y divide-slate-100 dark:divide-slate-800 w-full"
              style="box-shadow:0 25px 50px -12px rgba(0,0,0,0.5);z-index:999999!important;">
              <div @mousedown.prevent="selectDcBlNumber('')" class="p-2.5 bg-white hover:bg-teal-50 dark:bg-[#0f172a] dark:hover:bg-teal-950/60 cursor-pointer text-slate-500 dark:text-slate-400 text-xs italic">Direct Stock Consignment (None)</div>
              <div v-for="bl in filteredDcBlList" :key="bl.id || bl.blNumber" @mousedown.prevent="selectDcBlNumber(bl)"
                class="p-2.5 bg-white hover:bg-teal-50 dark:bg-[#0f172a] dark:hover:bg-teal-950/60 cursor-pointer flex items-center justify-between gap-2 text-xs">
                <div class="min-w-0">
                  <div class="font-mono font-bold text-slate-900 dark:text-white truncate">{{ bl.blNumber }}</div>
                  <div class="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    Supplier: {{ bl.supplierName || bl.supplier || 'Import Consignment' }}
                    <span v-if="bl.items && bl.items.length"> · {{ bl.items.length }} item{{ bl.items.length === 1 ? '' : 's' }}</span>
                  </div>
                </div>
                <span v-if="bl.branch" class="text-[9px] font-mono font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-1.5 py-0.5 rounded border border-teal-200 dark:border-teal-800/40 shrink-0">{{ bl.branch }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- ── SUPPLIER / VENDOR BAR (Same as Purchase & Sale Modals) ── -->
        <div class="px-3 sm:px-5 py-2 bg-slate-50/90 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 shrink-0 text-xs">
          <div class="flex flex-wrap sm:flex-nowrap items-end gap-2 p-2 rounded-lg border bg-teal-50/60 dark:bg-teal-950/25 border-teal-300 dark:border-teal-700/70">
            <div class="flex-1 min-w-[220px]">
              <div class="flex items-center justify-between mb-1">
                <div class="flex items-center gap-2">
                  <label class="font-bold text-slate-700 dark:text-slate-300 uppercase text-[11px]">Supplier / Vendor</label>
                  <span class="text-[10px] font-mono px-1.5 py-0.5 rounded font-bold bg-teal-600 text-white">
                    {{ dcRows.length }} product{{ dcRows.length === 1 ? '' : 's' }}
                  </span>
                </div>
                <button
                  type="button"
                  @click="uiStore.openAddPartyModal()"
                  class="text-[11px] font-bold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-0.5 cursor-pointer"
                  title="Add New Supplier / Vendor"
                >
                  <Plus :size="11" />
                  <span>Add Supplier / Vendor</span>
                </button>
              </div>
              <input
                v-model="dcForm.supplierName"
                type="text"
                list="dc-supplier-suggestions"
                placeholder="Select / type supplier / vendor..."
                autocomplete="off"
                class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-semibold text-xs focus:border-teal-500 focus:outline-none min-h-[36px]"
              />
              <datalist id="dc-supplier-suggestions">
                <option v-for="s in allDcSuppliers" :key="s.name" :value="s.name">
                  {{ s.name }} ({{ s.branch || 'Global' }})
                </option>
              </datalist>
            </div>
          </div>
        </div>

        <!-- ── SCROLLABLE BODY ── -->
        <form @submit.prevent="handleSaveDeliveryChallan" class="flex flex-col flex-1 overflow-hidden m-0">
          <div @click="isDcCustomerDropdownOpen=false;isDcBlDropdownOpen=false;activeDcComboboxIndex=null" class="p-3 sm:p-5 overflow-y-auto flex-1 space-y-4 text-xs bg-slate-50/50 dark:bg-transparent custom-scrollbar">

            <!-- ── FULL WIDTH ITEMS GRID TABLE (Sale & Purchase Style) ── -->
            <div class="border border-slate-200 dark:border-slate-700/80 rounded-xl bg-white dark:bg-slate-900/90 shadow-md min-h-[380px] overflow-visible">
              <div class="w-full overflow-visible">
                <table class="w-full text-left border-collapse table-fixed">
                  <thead>
                    <tr class="bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-400 uppercase text-[11px] font-black tracking-wider border-b border-slate-200 dark:border-slate-800">
                      <th class="py-3 px-3 w-10 text-center">#</th>
                      <th class="py-3 px-3 w-[40%]">
                        <div class="flex items-center justify-between">
                          <span>ITEM / EQUIPMENT PRODUCT</span>
                          <button
                            type="button"
                            @click="uiStore.openAddEquipmentModal()"
                            class="text-[10px] font-bold text-teal-600 dark:text-teal-400 hover:text-teal-500 bg-teal-50 dark:bg-teal-950/60 border border-teal-300 dark:border-teal-500/40 px-2 py-0.5 rounded cursor-pointer flex items-center gap-1 transition-colors font-sans"
                            title="Add New Equipment Product to Catalog"
                          >
                            <Plus :size="10" />
                            <span>Add Equipment</span>
                          </button>
                        </div>
                      </th>
                      <th class="py-3 px-3 w-[24%] text-center">SERIAL NUM &amp; MACHINE CODE</th>
                      <th class="py-3 px-2 w-[10%] text-center">QTY</th>
                      <th class="py-3 px-3 w-[22%]">VEHICLE / COURIER / DRIVER</th>
                      <th class="py-3 px-2 w-8 text-center"></th>
                    </tr>
                  </thead>
                  <tbody @keydown="handleQuickModalTableArrowNav" class="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-[#0f172a]">
                    <tr
                      v-for="(row, idx) in dcRows"
                      :key="row.id"
                      :class="[
                        'transition-colors',
                        activeDcComboboxIndex === idx ? 'relative z-50 bg-teal-50/20 dark:bg-slate-800/60' : 'relative z-10 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      ]"
                    >
                      <td class="py-2.5 px-3 text-center text-slate-500 dark:text-slate-400 font-mono font-bold">{{ idx + 1 }}</td>
                      <td class="py-2.5 px-3">
                        <div class="space-y-1">
                          <div class="flex items-center justify-between">
                            <span class="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase">Equipment Item</span>
                          </div>
                          <div class="relative w-full" @click.stop>
                            <div class="flex items-center w-full bg-slate-50 dark:bg-slate-950 border-2 border-slate-300 dark:border-slate-700 rounded-lg focus-within:border-teal-500 focus-within:ring-2 focus-within:ring-teal-500/20 px-2.5 py-1 gap-2 transition-all min-h-[38px]">
                              <Search :size="14" class="text-slate-400 shrink-0 pointer-events-none" />
                              <input
                                v-model="row.itemDescription"
                                type="text"
                                @focus="isDcCustomerDropdownOpen = false; isDcBlDropdownOpen = false; dcProdHighlight = 0"
                                @click="isDcCustomerDropdownOpen = false; isDcBlDropdownOpen = false; dcProdHighlight = 0"
                                @input="onDcProductInput(row, idx); dcProdHighlight = 0"
                                @keydown="handleQuickDropdownKeydown($event, activeDcComboboxIndex === idx, getFilteredDcProducts(row.itemDescription), dcProdHighlight, v => (dcProdHighlight = v), 'dc-prod', item => onSelectDcProductItem(row, item), () => (activeDcComboboxIndex = null))"
                                placeholder="Search equipment catalog or type name..."
                                autocomplete="off"
                                style="border: none !important; outline: none !important; box-shadow: none !important; background: transparent !important; padding: 0 !important; min-height: auto !important; height: auto !important; font-size: 12px !important;"
                                class="flex-1 bg-transparent text-slate-900 dark:text-white font-bold focus:outline-none min-w-0"
                              />
                              <button
                                v-if="row.itemDescription"
                                type="button"
                                @mousedown.prevent="clearDcProductRow(row, idx)"
                                class="text-slate-400 hover:text-rose-500 text-xs p-0.5 rounded cursor-pointer shrink-0"
                                title="Clear equipment"
                              >✕</button>
                              <button
                                type="button"
                                @mousedown.prevent="activeDcComboboxIndex = activeDcComboboxIndex === idx ? null : idx; isDcCustomerDropdownOpen = false; isDcBlDropdownOpen = false"
                                class="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 rounded cursor-pointer shrink-0"
                                title="Show equipment list"
                              >
                                <ChevronDown :size="14" :class="{ 'rotate-180': activeDcComboboxIndex === idx }" class="transition-transform" />
                              </button>
                            </div>

                            <!-- Floating Equipment Suggestions Dropdown -->
                            <div
                              v-if="activeDcComboboxIndex === idx"
                              class="absolute left-0 top-full mt-1.5 z-[999999] bg-white dark:bg-[#0f172a] border-2 border-teal-500 rounded-xl shadow-2xl max-h-64 overflow-y-auto custom-scrollbar divide-y divide-slate-100 dark:divide-slate-800 text-left w-full min-w-[380px]"
                              style="box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5); z-index: 999999 !important;"
                            >
                              <div
                                v-for="(p, optIdx) in getFilteredDcProducts(row.itemDescription)"
                                :key="p.id"
                                :data-qa-opt="`dc-prod-${optIdx}`"
                                @mouseenter="dcProdHighlight = optIdx"
                                @mousedown.prevent="onSelectDcProductItem(row, p)"
                                :class="[
                                  'p-2.5 cursor-pointer transition-colors flex items-center justify-between gap-2',
                                  dcProdHighlight === optIdx
                                    ? 'dropdown-opt-active'
                                    : 'bg-white hover:bg-teal-50 dark:bg-[#0f172a] dark:hover:bg-teal-950/60'
                                ]"
                              >
                                <div class="min-w-0 flex-1">
                                  <div class="font-bold text-slate-900 dark:text-white text-xs truncate">{{ p.name }}</div>
                                  <div class="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 flex-wrap">
                                    <span v-if="getCustomItemCode(p)" class="font-mono font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-1 py-0.2 rounded border border-teal-200 dark:border-teal-800/40">{{ getCustomItemCode(p) }}</span>
                                    <span v-if="p.category" class="text-slate-400">{{ p.category }}</span>
                                    <span v-if="p.containerNo || p.blNumber" class="text-[9px] font-mono text-purple-600 dark:text-purple-400">BL: {{ p.containerNo || p.blNumber }}</span>
                                  </div>
                                </div>
                                <div class="text-right shrink-0">
                                  <span :class="['badge text-[9px] font-mono py-0.2 px-1.5 font-bold', (p.stockQty || 0) > 0 ? 'badge-success' : 'badge-danger']">
                                    {{ p.stockQty || 0 }} in Stock
                                  </span>
                                </div>
                              </div>
                              <div v-if="getFilteredDcProducts(row.itemDescription).length === 0" class="p-3 text-center text-xs text-slate-500 dark:text-slate-400 italic">
                                No in-stock equipment in {{ dcForm.branch || 'this branch' }} matching "{{ row.itemDescription }}".
                              </div>
                            </div>

                            <!-- Live SKU, Stock & Supplier chip under input if equipment matched -->
                            <div v-if="row.productObj || row.supplierName" class="flex items-center gap-1.5 flex-wrap text-[10px] mt-1 pt-0.5">
                              <span v-if="row.productObj && getCustomItemCode(row.productObj)" class="font-mono font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-1.5 py-0.2 rounded border border-teal-200 dark:border-teal-800/40">
                                {{ getCustomItemCode(row.productObj) }}
                              </span>
                              <span v-if="row.productObj" class="badge badge-info text-[9px] font-mono py-0.2 px-1.5 font-bold">
                                {{ row.productObj.stockQty !== undefined ? row.productObj.stockQty : 0 }} in Stock
                              </span>
                              <span v-if="row.supplierName || dcForm.supplierName" class="text-[10px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.2 rounded">
                                Supplier: {{ row.supplierName || dcForm.supplierName }}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <!-- SERIAL NUM & MACHINE CODE Column (Matching Sale & Purchase Modals) -->
                      <td class="py-2.5 px-3 text-center">
                        <div class="space-y-1">
                          <span class="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase block">Serial Numbers</span>
                          <button
                            type="button"
                            @click="openDcSerialModal(idx)"
                            class="px-2 py-1.5 rounded-lg border flex items-center justify-center gap-1 font-mono text-xs font-bold transition-all w-full cursor-pointer min-h-[38px]"
                            :class="[
                              (row.serials || []).length >= (row.qty || 1) && (row.qty || 1) > 0
                                ? 'bg-emerald-100 dark:bg-emerald-950/80 border-emerald-300 dark:border-emerald-500/60 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-900'
                                : 'bg-slate-50 dark:bg-slate-950 border-slate-300 dark:border-slate-700 text-teal-700 dark:text-teal-400 hover:border-teal-500 hover:text-teal-600'
                            ]"
                          >
                            <span class="flex items-center gap-0.5 text-[10px] tracking-tighter opacity-80">
                              <span>1</span><span>2</span><span>3</span><span class="font-sans">≡</span>
                            </span>
                            <span>{{ (row.serials || []).length }} / {{ row.qty || 1 }} Serials</span>
                          </button>

                          <!-- In-Row Preview (Max 2 units) -->
                          <div v-if="row.serials && row.serials.length > 0" class="flex flex-col gap-1 items-center max-w-[220px] mx-auto pt-0.5">
                            <div
                              v-for="(s, sIdx) in row.serials.slice(0, 2)"
                              :key="sIdx"
                              :title="`Machine Code: ${s.machineCode || '-'} | Serial No: ${s.serialCode}`"
                              class="w-full text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/70 text-slate-700 dark:text-slate-300 flex items-center justify-between gap-1 shadow-2xs truncate"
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
                      <td class="py-2.5 px-2 text-center">
                        <div class="space-y-1">
                          <span class="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase block">Qty</span>
                          <input
                            v-model.number="row.qty"
                            type="number"
                            min="1"
                            class="w-20 mx-auto text-center bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1.5 focus:border-teal-500 focus:outline-none text-xs font-mono font-bold text-teal-700 dark:text-teal-300 min-h-[38px]"
                          />
                        </div>
                      </td>
                      <td class="py-2.5 px-3">
                        <div class="space-y-1">
                          <span class="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase block">Vehicle / Driver</span>
                          <input
                            v-model="row.vehicleNo"
                            type="text"
                            placeholder="Courier Cargo / Driver Ali"
                            class="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 focus:border-teal-500 focus:outline-none text-xs text-slate-900 dark:text-white placeholder:text-slate-400 min-h-[38px]"
                          />
                        </div>
                      </td>
                      <td class="py-2.5 px-2 text-center">
                        <button
                          type="button"
                          @click="removeDcRow(idx)"
                          v-if="dcRows.length > 1 || row.productId || (row.itemDescription || '').trim()"
                          class="text-rose-400 hover:text-rose-600 dark:text-rose-500 dark:hover:text-rose-400 p-1 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer mt-4"
                          title="Remove Row"
                        >✕</button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <!-- Table Footer: Add Row Button and Subtotal (Like Sale Modal) -->
              <div class="p-3 bg-slate-50 dark:bg-slate-950 flex items-center justify-between border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  @click="addDcRow"
                  class="btn btn-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-teal-700 dark:text-teal-300 font-bold border border-slate-300 dark:border-slate-700 flex items-center gap-1 cursor-pointer px-3 py-1.5 rounded-lg"
                >
                  <Plus :size="13" />
                  <span>ADD ROW</span>
                </button>
                <div class="flex items-center gap-4 text-xs font-bold">
                  <span class="text-slate-600 dark:text-slate-400 uppercase tracking-wider">TOTAL UNITS: {{ dcRows.reduce((s,r)=>s+(Number(r.qty)||0),0) }}</span>
                  <span class="text-slate-500 dark:text-slate-400 font-mono">{{ dcRows.length }} item(s)</span>
                </div>
              </div>
            </div>

            <!-- ── BOTTOM PANEL: Address + Notes ── -->
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <!-- Left (8 cols): Address + Notes -->
              <div class="lg:col-span-8 space-y-3">
                <!-- Delivery Address -->
                <div class="p-3 sm:p-4 bg-white dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                  <label class="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 flex items-center gap-1.5">
                    <MapPin :size="13" />
                    <span>Delivery Destination / Facility Address</span>
                  </label>
                  <input v-model="dcForm.deliveryAddress" type="text" placeholder="Hospital ward, clinic address, city..." class="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white text-xs focus:border-teal-500 focus:outline-none" />
                </div>
                <!-- Notes -->
                <div class="p-3 sm:p-4 bg-white dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                  <label class="text-xs font-bold text-slate-700 dark:text-slate-400">Notes / Invoice Terms</label>
                  <input v-model="dcForm.remarks" type="text" placeholder="Enter warranty notes, delivery details..." class="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white text-xs focus:border-teal-500 focus:outline-none" />
                </div>
              </div>

              <!-- Right (4 cols): Dispatch Summary -->
              <div class="lg:col-span-4">
                <div class="p-3 sm:p-4 bg-white dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                  <span class="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 flex items-center gap-1.5">
                    <Truck :size="13" />
                    <span>Dispatch Summary</span>
                  </span>
                  <div class="space-y-2 text-xs">
                    <div class="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-1.5">
                      <span class="text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider">Challan #</span>
                      <span class="font-mono font-bold text-teal-700 dark:text-teal-300">{{ dcForm.dcNumber }}</span>
                    </div>
                    <div class="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-1.5">
                      <span class="text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider">Date</span>
                      <span class="font-mono font-bold text-slate-900 dark:text-white">{{ dcForm.deliveryDate }}</span>
                    </div>
                    <div class="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-1.5">
                      <span class="text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider">Origin BL</span>
                      <span class="font-mono font-bold text-emerald-600 dark:text-emerald-400 truncate max-w-[140px]">{{ dcForm.blNumber || '—' }}</span>
                    </div>
                    <div class="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-1.5">
                      <span class="text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider">Items</span>
                      <span class="font-mono font-bold text-slate-900 dark:text-white">{{ dcRows.length }}</span>
                    </div>
                    <div class="flex justify-between items-center">
                      <span class="text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider">Total Units</span>
                      <span class="font-mono font-bold text-teal-700 dark:text-teal-300 text-sm">{{ dcRows.reduce((s,r)=>s+(Number(r.qty)||0),0) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- ── FOOTER BAR ── -->
          <div class="px-5 py-3.5 bg-slate-100 dark:bg-[#090d16] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
            <button type="button" @click="uiStore.closeDeliveryChallanModal" class="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors cursor-pointer">
              Cancel
            </button>
            <div class="flex items-center gap-2">
              <button type="button" @click="handlePrintDeliveryChallan" class="btn btn-secondary text-xs font-bold px-4 py-2 flex items-center gap-1.5 border border-teal-500/30 text-teal-600 dark:text-teal-400 hover:bg-teal-500/10 cursor-pointer rounded-lg">
                <Printer :size="14" />
                <span>Print DC</span>
              </button>
              <button type="submit" class="btn btn-primary bg-teal-600 hover:bg-teal-500 text-white font-black text-xs px-6 py-2.5 rounded-lg shadow-lg flex items-center gap-1.5 cursor-pointer">
                <Check :size="15" />
                <span>Save &amp; Issue DC</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      <!-- Dedicated Delivery Challan Item Serial Identification Modal (Matching Sale & Purchase) -->
      <div v-if="showDcSerialModal" class="modal-backdrop z-[999999] flex items-center justify-center p-3" @click.self="closeDcSerialModal">
        <div class="w-full rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[88vh] bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100" style="width: 92% !important; max-width: 540px !important;">
          <div class="px-6 py-4 bg-slate-50 dark:bg-[#090d16] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
            <div>
              <h3 class="text-base font-black text-slate-900 dark:text-white leading-tight">Delivery Challan Item - SERIAL NUM</h3>
              <p class="text-xs text-teal-600 dark:text-teal-400 font-bold mt-0.5 uppercase tracking-wide truncate max-w-xs">
                {{ activeDcSerialRow?.itemDescription || 'Medical Equipment' }}
              </p>
            </div>
            <button type="button" @click="closeDcSerialModal" class="text-slate-400 hover:text-slate-600 dark:hover:text-white text-lg font-bold cursor-pointer">✕</button>
          </div>

          <div class="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-4 text-xs bg-white dark:bg-[#0f172a] custom-scrollbar">
            <!-- 1. Enter Unit Identification -->
            <div class="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
              <div class="flex items-center justify-between font-bold text-slate-700 dark:text-slate-300">
                <span class="flex items-center gap-1.5">
                  <span>Enter Unit Identification</span>
                  <span class="text-[10px] text-teal-600 dark:text-teal-400 font-mono font-normal">(Machine Code &amp; Serial #)</span>
                </span>
                <span class="font-mono text-emerald-600 dark:text-emerald-300 font-black">
                  {{ (activeDcSerialRow?.serials || []).length }}/{{ activeDcSerialRow?.qty || 1 }} Entered
                </span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div class="sm:col-span-5">
                  <div class="flex items-center justify-between mb-0.5">
                    <label class="text-[10px] text-slate-600 dark:text-slate-400 font-bold">Machine Code</label>
                    <span class="text-[9px] text-teal-600 dark:text-teal-400 font-mono font-bold">Optional</span>
                  </div>
                  <input
                    v-model="dcNewMachineCode"
                    type="text"
                    placeholder="Enter machine code..."
                    @keyup.enter="commitDcSerial"
                    class="w-full rounded-lg px-3 py-2 bg-white dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500"
                  />
                </div>
                <div class="sm:col-span-7">
                  <label class="text-[10px] text-slate-600 dark:text-slate-400 font-bold block mb-0.5">Serial Number</label>
                  <div class="flex items-center gap-1.5">
                    <input
                      v-model="dcNewSerialCode"
                      type="text"
                      placeholder="Enter / Scan Serial #"
                      @keyup.enter="commitDcSerial"
                      class="flex-1 rounded-lg px-3 py-2 bg-white dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500"
                    />
                    <button
                      type="button"
                      @click="commitDcSerial"
                      class="w-9 h-8 bg-teal-600 hover:bg-teal-500 text-white rounded-lg flex items-center justify-center font-bold shadow-md cursor-pointer shrink-0"
                      title="Add Unit"
                    >
                      <Check :size="16" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- 2. Available In-Stock Serials (Click to Select) -->
            <div v-if="availableSerialsForActiveDcRow.length > 0" class="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
              <div class="flex items-center justify-between text-[11px] font-bold">
                <span class="text-slate-700 dark:text-slate-300">Available Serials in {{ dcForm.branch || authStore.userBranch || 'Stock' }} (Click to Select)</span>
                <span class="text-[10px] font-mono text-teal-600 dark:text-teal-400">{{ availableSerialsForActiveDcRow.length }} units</span>
              </div>
              <div class="max-h-48 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
                <div
                  v-for="unit in availableSerialsForActiveDcRow"
                  :key="unit.serialCode"
                  @click="toggleDcSerialUnit(unit)"
                  class="flex items-center justify-between p-2 rounded-lg border cursor-pointer transition-colors"
                  :class="isDcSerialSelected(unit) ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-500 text-teal-800 dark:text-teal-200 font-bold' : 'bg-white dark:bg-[#1e293b] border-slate-200 dark:border-slate-800 hover:border-slate-400 text-slate-700 dark:text-slate-300'"
                >
                  <div class="flex items-center gap-2 min-w-0">
                    <input type="checkbox" :checked="isDcSerialSelected(unit)" class="rounded text-teal-600 pointer-events-none shrink-0" />
                    <span class="font-mono font-bold truncate">SN: {{ unit.serialCode }}</span>
                    <span class="font-mono text-purple-600 dark:text-purple-400 truncate" v-if="unit.machineCode">MC: {{ unit.machineCode }}</span>
                  </div>
                  <span class="text-[10px] font-bold shrink-0 ml-2" :class="isDcSerialSelected(unit) ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400'">
                    {{ isDcSerialSelected(unit) ? 'Selected' : '+ Select' }}
                  </span>
                </div>
              </div>
            </div>

            <!-- 3. Assigned Units for Dispatch -->
            <div class="space-y-1.5">
              <div class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center justify-between">
                <span>Assigned Units for Dispatch</span>
                <span class="font-mono text-emerald-600 dark:text-emerald-400 font-bold">{{ (activeDcSerialRow?.serials || []).length }} assigned</span>
              </div>
              <div class="space-y-1.5 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                <div
                  v-for="(s, sIdx) in (activeDcSerialRow?.serials || [])"
                  :key="sIdx"
                  class="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#1e293b]"
                >
                  <div class="flex items-center gap-3 min-w-0">
                    <span class="w-5 h-5 rounded-full bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-[10px] font-mono font-bold flex items-center justify-center shrink-0">{{ sIdx + 1 }}</span>
                    <span class="font-mono font-bold text-slate-900 dark:text-white truncate">SN: {{ s.serialCode }}</span>
                    <span class="font-mono text-purple-600 dark:text-purple-400 truncate" v-if="s.machineCode">MC: {{ s.machineCode }}</span>
                  </div>
                  <button type="button" @click="removeDcSerial(sIdx)" class="text-slate-400 hover:text-rose-500 p-1 cursor-pointer shrink-0">✕</button>
                </div>
                <div v-if="!activeDcSerialRow?.serials || activeDcSerialRow.serials.length === 0" class="p-3 text-center text-slate-400 italic">
                  No serial numbers assigned yet. Enter above or select from available stock.
                </div>
              </div>
            </div>
          </div>

          <div class="px-6 py-3.5 bg-slate-50 dark:bg-[#090d16] border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2 shrink-0">
            <button type="button" @click="closeDcSerialModal" class="btn btn-secondary text-xs px-4 py-2 cursor-pointer">Close</button>
            <button type="button" @click="closeDcSerialModal" class="btn bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs px-5 py-2 rounded-lg cursor-pointer">Save</button>
          </div>
        </div>
      </div>
    </div>


    <!-- ══════════════════════════════════════════════════════════════
      2. PAYMENT OUT MODAL (DISBURSEMENT / VOUCHER)
    ══════════════════════════════════════════════════════════════ -->
    <div v-if="uiStore.showPaymentOutModal" class="modal-backdrop z-50 flex items-center justify-center p-0 sm:p-3" @click.self="uiStore.closePaymentOutModal">
      <div class="modal-content modal-pos-invoice flex flex-col overflow-hidden shadow-2xl border-0 sm:border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 rounded-none sm:rounded-xl w-full max-w-xl max-h-[100dvh] sm:max-h-[92vh]">
        
        <!-- Header Bar -->
        <div class="px-2.5 sm:px-5 py-2 sm:py-3.5 bg-slate-100 dark:bg-[#090d16] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-1.5 sm:gap-2 shrink-0">
          <div class="flex items-center gap-1.5 sm:gap-3 min-w-0">
            <span class="text-xs sm:text-base font-black tracking-wide text-slate-900 dark:text-white uppercase flex items-center gap-1.5 shrink-0">
              <ArrowUpRight :size="18" class="text-rose-500 shrink-0" />
              <span>Record Payment Out</span>
            </span>
            <span class="badge badge-warning text-[9px] sm:text-[10px] font-mono py-0.5 px-1.5 sm:px-2 font-bold truncate">
              DISBURSEMENT & VOUCHER
            </span>
          </div>

          <div class="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <div class="flex items-center gap-1 bg-slate-200 dark:bg-slate-950 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-800 text-[10px] sm:text-xs">
              <span class="font-bold text-rose-500 flex items-center gap-0.5">
                <span>📍 {{ authStore.userBranch || 'Lahore' }} Depot</span>
              </span>
            </div>
            <button @click="uiStore.closePaymentOutModal" class="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 text-base sm:text-lg font-bold cursor-pointer">✕</button>
          </div>
        </div>

        <!-- Form Body -->
        <form @submit.prevent="handleSavePaymentOut" class="flex flex-col flex-1 overflow-hidden m-0">
          <div class="p-3 sm:p-5 space-y-3.5 text-xs bg-slate-50/50 dark:bg-transparent flex-1 min-h-0 overflow-y-auto custom-scrollbar">
            <div>
              <label class="font-bold text-slate-700 dark:text-slate-300 block mb-1">Payee / Vendor / Party *</label>
              <input v-model="paymentOutForm.payee" list="payment-out-payee-list" type="text" placeholder="Type or select payee..." class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-bold text-xs focus:outline-none focus:border-rose-500 shadow-sm" required />
              <datalist id="payment-out-payee-list">
                <option v-for="s in dataStore.suppliers" :key="s.name || s" :value="s.name || s">{{ s.name || s }} (Supplier)</option>
                <option v-for="c in dataStore.customers" :key="c.name" :value="c.name">{{ c.name }} (Customer)</option>
              </datalist>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="font-bold text-slate-700 dark:text-slate-300 block mb-1">Amount Paid (PKR) *</label>
                <input v-model.number="paymentOutForm.amount" type="number" min="1" placeholder="0" class="w-full bg-white dark:bg-[#1e293b] border border-rose-300 dark:border-rose-800 rounded-lg px-3 py-2 text-rose-600 dark:text-rose-400 font-mono font-bold text-sm focus:outline-none focus:border-rose-500 shadow-sm" required />
              </div>
              <div>
                <label class="font-bold text-slate-700 dark:text-slate-300 block mb-1">Payment Date *</label>
                <input v-model="paymentOutForm.paymentDate" type="date" class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-bold text-xs focus:outline-none focus:border-rose-500 shadow-sm" required />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="font-bold text-slate-700 dark:text-slate-300 block mb-1">Payment Method</label>
                <select v-model="paymentOutForm.paymentMethod" class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-bold text-xs focus:outline-none focus:border-rose-500 shadow-sm cursor-pointer">
                  <option value="Cash Payment">Cash Payment</option>
                  <option value="Bank Account">Bank Account (Meezan/HBL)</option>
                  <option value="Cheque / RTGS">Cheque / RTGS</option>
                  <option value="Online Transfer">Online Transfer</option>
                </select>
              </div>
              <div>
                <label class="font-bold text-slate-700 dark:text-slate-300 block mb-1">Disbursing Branch</label>
                <select v-model="paymentOutForm.branch" :disabled="!authStore.isSuperAdmin" class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-bold text-xs focus:outline-none focus:border-rose-500 shadow-sm cursor-pointer disabled:opacity-75">
                  <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase().includes('peshawar')" value="Peshawar">Peshawar HO</option>
                  <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase().includes('peshawar')" value="Peshawar Workshop">Peshawar Workshop</option>
                  <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'lahore'" value="Lahore">Lahore Branch</option>
                  <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'multan'" value="Multan">Multan Branch</option>
                  <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'islamabad'" value="Islamabad">Islamabad Branch</option>
                  <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'karachi'" value="Karachi">Karachi Branch</option>
                </select>
              </div>
            </div>

            <div>
              <label class="font-bold text-slate-700 dark:text-slate-300 block mb-1">Reference / Cheque # / Notes</label>
              <input v-model="paymentOutForm.description" type="text" placeholder="Cheque ref, BL invoice #, receipt notes..." class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-rose-500 shadow-sm" />
            </div>
          </div>

          <!-- Bottom Footer Bar -->
          <div class="px-5 py-3.5 bg-slate-100 dark:bg-[#090d16] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
            <button
              type="button"
              @click="uiStore.closePaymentOutModal"
              class="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              class="btn btn-danger bg-rose-600 hover:bg-rose-500 text-white font-black text-xs px-6 py-2.5 rounded-lg shadow-lg flex items-center gap-1.5 cursor-pointer"
            >
              <Check :size="15" />
              <span>Save Payment Out</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════════════════
      3. PAYMENT IN MODAL (RECEIPT)
    ══════════════════════════════════════════════════════════════ -->
    <div v-if="uiStore.showPaymentInModal" class="modal-backdrop z-50 flex items-center justify-center p-0 sm:p-3" @click.self="uiStore.closePaymentInModal">
      <div class="modal-content modal-pos-invoice flex flex-col overflow-hidden shadow-2xl border-0 sm:border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 rounded-none sm:rounded-xl w-full max-w-xl max-h-[100dvh] sm:max-h-[92vh]">
        
        <!-- Header Bar -->
        <div class="px-2.5 sm:px-5 py-2 sm:py-3.5 bg-slate-100 dark:bg-[#090d16] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-1.5 sm:gap-2 shrink-0">
          <div class="flex items-center gap-1.5 sm:gap-3 min-w-0">
            <span class="text-xs sm:text-base font-black tracking-wide text-slate-900 dark:text-white uppercase flex items-center gap-1.5 shrink-0">
              <Receipt :size="18" class="text-emerald-500 shrink-0" />
              <span>Record Payment In</span>
            </span>
            <span class="badge badge-success text-[9px] sm:text-[10px] font-mono py-0.5 px-1.5 sm:px-2 font-bold truncate">
              RECEIPT & COLLECTION
            </span>
          </div>

          <div class="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <div class="flex items-center gap-1 bg-slate-200 dark:bg-slate-950 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-800 text-[10px] sm:text-xs">
              <span class="font-bold text-emerald-500 flex items-center gap-0.5">
                <span>📍 {{ paymentInForm.branch || authStore.userBranch || 'Peshawar' }}</span>
              </span>
            </div>
            <button @click="uiStore.closePaymentInModal" class="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 text-base sm:text-lg font-bold cursor-pointer">✕</button>
          </div>
        </div>

        <!-- Form Body -->
        <form @submit.prevent="handleSavePaymentIn" class="flex flex-col flex-1 overflow-hidden m-0">
          <div class="p-3 sm:p-5 space-y-3.5 text-xs bg-slate-50/50 dark:bg-transparent flex-1 min-h-0 overflow-y-auto custom-scrollbar">
            <div>
              <label class="font-bold text-slate-700 dark:text-slate-300 block mb-1">Customer / Party Name *</label>
              <input v-model="paymentInForm.customer" list="payment-in-party-list" type="text" placeholder="Type or select customer..." class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-bold text-xs focus:outline-none focus:border-emerald-500 shadow-sm" required />
              <datalist id="payment-in-party-list">
                <option v-for="c in dataStore.customers" :key="c.name" :value="c.name">
                  {{ c.name }} ({{ getPartyLiveBalance(c.name, c.balance).label }})
                </option>
              </datalist>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="font-bold text-slate-700 dark:text-slate-300 block mb-1">Amount Received (PKR) *</label>
                <input v-model.number="paymentInForm.amount" type="number" min="1" placeholder="0" class="w-full bg-white dark:bg-[#1e293b] border border-emerald-300 dark:border-emerald-800 rounded-lg px-3 py-2 text-emerald-600 dark:text-emerald-400 font-mono font-bold text-sm focus:outline-none focus:border-emerald-500 shadow-sm" required />
              </div>
              <div>
                <label class="font-bold text-slate-700 dark:text-slate-300 block mb-1">Receipt Date *</label>
                <input v-model="paymentInForm.paymentDate" type="date" class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-bold text-xs focus:outline-none focus:border-emerald-500 shadow-sm" required />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="font-bold text-slate-700 dark:text-slate-300 block mb-1">Payment Mode</label>
                <select v-model="paymentInForm.paymentMethod" class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-bold text-xs focus:outline-none focus:border-emerald-500 shadow-sm cursor-pointer">
                  <option value="Cash Payment">Cash Payment</option>
                  <option value="Bank Account">Bank Account (Meezan/HBL)</option>
                  <option value="Cheque / RTGS">Cheque / RTGS</option>
                  <option value="Online Transfer">Online Transfer</option>
                </select>
              </div>
              <div>
                <label class="font-bold text-slate-700 dark:text-slate-300 block mb-1">Depot Branch</label>
                <select v-model="paymentInForm.branch" :disabled="!authStore.isSuperAdmin" class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-bold text-xs focus:outline-none focus:border-emerald-500 shadow-sm cursor-pointer disabled:opacity-75">
                  <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase().includes('peshawar')" value="Peshawar">Peshawar HO</option>
                  <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase().includes('peshawar')" value="Peshawar Workshop">Peshawar Workshop</option>
                  <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'lahore'" value="Lahore">Lahore Branch</option>
                  <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'multan'" value="Multan">Multan Branch</option>
                  <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'islamabad'" value="Islamabad">Islamabad Branch</option>
                  <option v-if="authStore.isSuperAdmin || (authStore.userBranch || '').toLowerCase() === 'karachi'" value="Karachi">Karachi Branch</option>
                </select>
              </div>
            </div>

            <div>
              <label class="font-bold text-slate-700 dark:text-slate-300 block mb-1">Reference / Cheque No / Notes</label>
              <input v-model="paymentInForm.description" type="text" placeholder="Cheque ref, deposit slip, invoice reference..." class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-emerald-500 shadow-sm" />
            </div>
          </div>

          <!-- Bottom Footer Bar -->
          <div class="px-5 py-3.5 bg-slate-100 dark:bg-[#090d16] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
            <button
              type="button"
              @click="uiStore.closePaymentInModal"
              class="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              class="btn btn-success bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs px-6 py-2.5 rounded-lg shadow-lg flex items-center gap-1.5 cursor-pointer"
            >
              <Check :size="15" />
              <span>Record Payment In</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════════════════
      4. SALE RETURN MODAL (CREDIT NOTE) - DESKTOP VYAPAR DESIGN
    ══════════════════════════════════════════════════════════════ -->
    <div v-if="uiStore.showSaleReturnModal" class="modal-backdrop z-50 flex items-center justify-center p-0 sm:p-3" @click.self="uiStore.closeSaleReturnModal">
      <div class="modal-content modal-pos-invoice flex flex-col overflow-hidden shadow-2xl border-0 sm:border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 rounded-none sm:rounded-xl w-full sm:w-[98vw] max-w-[1600px] h-[100dvh] sm:h-[92vh] max-h-[100dvh] sm:max-h-[92vh]">
        
        <!-- Header Bar -->
        <div class="px-2.5 sm:px-5 py-2 sm:py-3.5 bg-slate-100 dark:bg-[#090d16] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-1.5 sm:gap-2 shrink-0">
          <div class="flex items-center gap-1.5 sm:gap-3 min-w-0">
            <span class="text-xs sm:text-base font-black tracking-wide text-slate-900 dark:text-white uppercase flex items-center gap-1.5 shrink-0">
              <RotateCcw :size="18" class="text-amber-500 shrink-0" />
              <span>Sale Return &amp; Credit Note</span>
            </span>
            <span class="badge badge-warning text-[9px] sm:text-[10px] font-mono py-0.5 px-1.5 sm:px-2 font-bold truncate">
              CREDIT NOTE &amp; RESTOCK
            </span>
            <span class="hidden sm:inline text-[11px] font-mono font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-lg border border-amber-200 dark:border-amber-800/40">
              {{ saleReturnForm.creditNoteNo || 'CRN-2026-001' }}
            </span>
          </div>

          <div class="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <div class="flex items-center gap-1 bg-slate-200 dark:bg-slate-950 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-800 text-[10px] sm:text-xs">
              <span v-if="!authStore.isSuperAdmin" class="font-bold text-amber-600 dark:text-amber-400 flex items-center gap-0.5">
                <span>📍 {{ authStore.userBranch || 'Peshawar' }} Depot</span>
              </span>
              <select v-else v-model="saleReturnForm.branch" class="bg-transparent text-amber-700 dark:text-amber-300 font-bold focus:outline-none cursor-pointer">
                <option value="Peshawar" class="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Peshawar Head Office</option>
                <option value="Peshawar Workshop" class="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Peshawar Workshop</option>
                <option value="Lahore" class="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Lahore Branch</option>
                <option value="Multan" class="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Multan Branch</option>
                <option value="Islamabad" class="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Islamabad Branch</option>
                <option value="Karachi" class="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Karachi Branch</option>
              </select>
            </div>
            <button type="button" @click="uiStore.closeSaleReturnModal" class="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 text-base sm:text-lg font-bold cursor-pointer">✕</button>
          </div>
        </div>

        <!-- Metadata Header Band -->
        <div class="relative z-40 px-3 sm:px-5 py-2.5 sm:py-3 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-2.5 sm:gap-3 text-xs shrink-0" @click="isSrCustomerDropdownOpen=false;isSrInvoiceDropdownOpen=false;isSrBlDropdownOpen=false">
          <!-- Customer Party (4 cols) -->
          <div class="sm:col-span-2 md:col-span-4 relative" @click.stop>
            <div class="flex items-center justify-between mb-1">
              <label class="font-bold text-slate-700 dark:text-slate-300">Customer Party *</label>
              <button
                type="button"
                @click="uiStore.openAddPartyModal()"
                class="text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:text-amber-500 bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-500/40 px-2 py-0.5 rounded cursor-pointer flex items-center gap-1 transition-colors"
              >
                <Plus :size="12" />
                <span>Add Party</span>
              </button>
            </div>
            <div class="flex items-center w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 gap-2 focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/20 transition-all min-h-[36px]">
              <Search :size="14" class="text-slate-400 shrink-0 pointer-events-none" />
              <input
                v-model="saleReturnForm.customer"
                type="text"
                @focus="isSrInvoiceDropdownOpen = false; isSrBlDropdownOpen = false; srCustHighlight = 0"
                @click="isSrInvoiceDropdownOpen = false; isSrBlDropdownOpen = false; srCustHighlight = 0"
                @input="onSaleReturnCustomerInput(); srCustHighlight = 0"
                @keydown="handleQuickDropdownKeydown($event, isSrCustomerDropdownOpen, filteredSrCustomers, srCustHighlight, v => (srCustHighlight = v), 'sr-cust', item => selectSaleReturnCustomer(item), () => (isSrCustomerDropdownOpen = false))"
                @change="onSaleReturnCustomerChange"
                placeholder="Type or select Customer / Party Account..."
                autocomplete="off"
                required
                style="border:none!important;outline:none!important;box-shadow:none!important;background:transparent!important;padding:0!important;min-height:auto!important;height:auto!important;font-size:12px!important;"
                class="flex-1 bg-transparent text-slate-900 dark:text-white font-bold focus:outline-none min-w-0"
              />
              <button v-if="saleReturnForm.customer" type="button" @mousedown.prevent="clearSaleReturnCustomer" class="text-slate-400 hover:text-rose-500 text-xs p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0" title="Clear customer and reset items">✕</button>
              <button type="button" @mousedown.prevent="isSrCustomerDropdownOpen=!isSrCustomerDropdownOpen;isSrInvoiceDropdownOpen=false;isSrBlDropdownOpen=false" class="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0">
                <ChevronDown :size="14" :class="{'rotate-180':isSrCustomerDropdownOpen}" class="transition-transform" />
              </button>
            </div>
            <!-- Customer Dropdown -->
            <div v-if="isSrCustomerDropdownOpen && filteredSrCustomers.length > 0"
              class="absolute left-0 top-full mt-1.5 z-[999999] bg-white dark:bg-[#0f172a] border-2 border-amber-500 rounded-xl shadow-2xl max-h-56 overflow-y-auto custom-scrollbar divide-y divide-slate-100 dark:divide-slate-800 w-full"
              style="box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); z-index: 999999 !important;"
            >
              <div v-for="(c, optIdx) in filteredSrCustomers" :key="c._id||c.name"
                :data-qa-opt="`sr-cust-${optIdx}`"
                @mouseenter="srCustHighlight = optIdx"
                @mousedown.prevent="selectSaleReturnCustomer(c)"
                :class="[
                  'p-2.5 cursor-pointer transition-colors flex items-center justify-between gap-2 text-xs',
                  srCustHighlight === optIdx
                    ? 'dropdown-opt-active'
                    : 'bg-white hover:bg-amber-50 dark:bg-[#0f172a] dark:hover:bg-amber-950/60'
                ]">
                <div class="min-w-0">
                  <div class="font-bold text-slate-900 dark:text-white truncate">{{ c.name }}</div>
                  <div v-if="c.phone||c.city||c.branch" class="text-[10px] text-slate-500 dark:text-slate-400 truncate">{{ c.phone || c.category || 'REGULAR' }}{{ (c.city || c.branch) ? ' · ' + (c.city || c.branch) : '' }}</div>
                </div>
                <span
                  :class="[
                    'text-[10px] font-mono font-bold shrink-0',
                    getPartyLiveBalance(c.name, c.balance).kind === 'payable'
                      ? 'text-rose-600 dark:text-rose-400'
                      : getPartyLiveBalance(c.name, c.balance).kind === 'receivable'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-400'
                  ]"
                >
                  {{ getPartyLiveBalance(c.name, c.balance).label }}
                </span>
              </div>
            </div>
          </div>

          <!-- Original Invoice # (3 cols) -->
          <div class="sm:col-span-1 md:col-span-3 relative" @click.stop>
            <label class="font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
              <span>Original Invoice #</span>
              <span v-if="saleReturnForm.invoiceNo" class="text-[10px] text-amber-600 dark:text-amber-400 font-mono font-bold">Auto Matched</span>
            </label>
            <div class="flex items-center w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 gap-2 focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/20 transition-all min-h-[36px]">
              <Search :size="14" class="text-slate-400 shrink-0 pointer-events-none" />
              <input
                v-model="saleReturnForm.invoiceNo"
                type="text"
                @focus="isSrCustomerDropdownOpen=false;isSrBlDropdownOpen=false;srInvHighlight=0"
                @click="isSrCustomerDropdownOpen=false;isSrBlDropdownOpen=false;srInvHighlight=0"
                @input="onSaleReturnInvoiceInput(); srInvHighlight=0"
                @keydown="handleQuickDropdownKeydown($event, isSrInvoiceDropdownOpen, filteredSrInvoices, srInvHighlight, v => (srInvHighlight = v), 'sr-inv', item => selectSaleReturnInvoice(item), () => (isSrInvoiceDropdownOpen = false))"
                @change="onSaleReturnInvoiceChange"
                placeholder="Type or search invoice..."
                autocomplete="off"
                style="border:none!important;outline:none!important;box-shadow:none!important;background:transparent!important;padding:0!important;min-height:auto!important;height:auto!important;font-size:12px!important;"
                class="flex-1 bg-transparent text-slate-900 dark:text-white font-mono font-bold focus:outline-none min-w-0"
              />
              <button v-if="saleReturnForm.invoiceNo" type="button" @mousedown.prevent="clearSaleReturnInvoice" class="text-slate-400 hover:text-rose-500 text-xs p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0" title="Clear invoice and reset items">✕</button>
              <button type="button" @mousedown.prevent="isSrInvoiceDropdownOpen=!isSrInvoiceDropdownOpen;isSrCustomerDropdownOpen=false;isSrBlDropdownOpen=false" class="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0">
                <ChevronDown :size="14" :class="{'rotate-180':isSrInvoiceDropdownOpen}" class="transition-transform" />
              </button>
            </div>
            <!-- Invoice Dropdown -->
            <div v-if="isSrInvoiceDropdownOpen && filteredSrInvoices.length > 0"
              class="absolute left-0 top-full mt-1.5 z-[999999] bg-white dark:bg-[#0f172a] border-2 border-amber-500 rounded-xl shadow-2xl max-h-56 overflow-y-auto custom-scrollbar divide-y divide-slate-100 dark:divide-slate-800 w-full"
              style="box-shadow:0 25px 50px -12px rgba(0,0,0,0.5);z-index:999999!important;">
              <div v-for="(inv, optIdx) in filteredSrInvoices" :key="inv.invoiceNo||inv.id"
                :data-qa-opt="`sr-inv-${optIdx}`"
                @mouseenter="srInvHighlight = optIdx"
                @mousedown.prevent="selectSaleReturnInvoice(inv)"
                :class="[
                  'p-2.5 cursor-pointer flex items-center justify-between gap-2 text-xs',
                  srInvHighlight === optIdx
                    ? 'dropdown-opt-active'
                    : 'bg-white hover:bg-amber-50 dark:bg-[#0f172a] dark:hover:bg-amber-950/60'
                ]">
                <div class="min-w-0">
                  <div class="font-mono font-bold text-slate-900 dark:text-white truncate">{{ inv.invoiceNo }}</div>
                  <div class="text-[10px] text-slate-500 dark:text-slate-400 truncate">{{ inv.customer || inv.customerName }} · PKR {{ Number(inv.grandTotal || inv.totalAmount || 0).toLocaleString() }}</div>
                </div>
                <span class="text-[9px] font-mono text-amber-600 dark:text-amber-400">{{ inv.date || inv.saleDate }}</span>
              </div>
            </div>
          </div>

          <!-- BL Consignment Number (3 cols) -->
          <div class="sm:col-span-1 md:col-span-3 relative" @click.stop>
            <label class="font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
              <span>BL Consignment #</span>
              <span v-if="saleReturnForm.blNumber" class="text-[10px] text-amber-600 dark:text-amber-400 font-mono font-bold">Auto Matched</span>
            </label>
            <div class="flex items-center w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 gap-2 focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/20 transition-all min-h-[36px]">
              <Search :size="14" class="text-slate-400 shrink-0 pointer-events-none" />
              <input
                v-model="saleReturnForm.blNumber"
                type="text"
                @focus="isSrCustomerDropdownOpen=false;isSrInvoiceDropdownOpen=false;srBlHighlight=0"
                @click="isSrCustomerDropdownOpen=false;isSrInvoiceDropdownOpen=false;srBlHighlight=0"
                @input="onSaleReturnBlInput(); srBlHighlight=0"
                @keydown="handleQuickDropdownKeydown($event, isSrBlDropdownOpen, filteredSrBlList, srBlHighlight, v => (srBlHighlight = v), 'sr-bl', item => selectSaleReturnBl(item), () => (isSrBlDropdownOpen = false))"
                placeholder="Type or search BL consignment..."
                autocomplete="off"
                style="border:none!important;outline:none!important;box-shadow:none!important;background:transparent!important;padding:0!important;min-height:auto!important;height:auto!important;font-size:12px!important;"
                class="flex-1 bg-transparent text-slate-900 dark:text-white font-mono font-bold focus:outline-none min-w-0"
              />
              <button v-if="saleReturnForm.blNumber" type="button" @mousedown.prevent="clearSaleReturnBl" class="text-slate-400 hover:text-rose-500 text-xs p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0" title="Clear BL and reset items">✕</button>
              <button type="button" @mousedown.prevent="isSrBlDropdownOpen=!isSrBlDropdownOpen;isSrCustomerDropdownOpen=false;isSrInvoiceDropdownOpen=false" class="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0">
                <ChevronDown :size="14" :class="{'rotate-180':isSrBlDropdownOpen}" class="transition-transform" />
              </button>
            </div>
            <!-- BL Dropdown -->
            <div v-if="isSrBlDropdownOpen && filteredSrBlList.length > 0"
              class="absolute left-0 top-full mt-1.5 z-[999999] bg-white dark:bg-[#0f172a] border-2 border-amber-500 rounded-xl shadow-2xl max-h-56 overflow-y-auto custom-scrollbar divide-y divide-slate-100 dark:divide-slate-800 w-full"
              style="box-shadow:0 25px 50px -12px rgba(0,0,0,0.5);z-index:999999!important;">
              <div v-for="(bl, optIdx) in filteredSrBlList" :key="bl.blNumber"
                :data-qa-opt="`sr-bl-${optIdx}`"
                @mouseenter="srBlHighlight = optIdx"
                @mousedown.prevent="selectSaleReturnBl(bl)"
                :class="[
                  'p-2.5 cursor-pointer flex items-center justify-between gap-2 text-xs',
                  srBlHighlight === optIdx
                    ? 'dropdown-opt-active'
                    : 'bg-white hover:bg-amber-50 dark:bg-[#0f172a] dark:hover:bg-amber-950/60'
                ]">
                <div class="min-w-0">
                  <div class="font-mono font-bold text-slate-900 dark:text-white truncate">{{ bl.blNumber }}</div>
                  <div class="text-[10px] text-slate-500 dark:text-slate-400 truncate">{{ bl.supplierName || 'Consignment' }}</div>
                </div>
                <span v-if="bl.branch" class="text-[9px] font-mono font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-200 dark:border-amber-800/40 shrink-0">{{ bl.branch }}</span>
              </div>
            </div>
          </div>

          <!-- Return Date (2 cols) -->
          <div class="sm:col-span-1 md:col-span-2">
            <label class="font-bold text-slate-700 dark:text-slate-300 block mb-1">Return Date *</label>
            <input v-model="saleReturnForm.returnDate" type="date" required class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-mono font-bold text-xs focus:border-amber-500 focus:outline-none min-h-[36px]" />
          </div>
        </div>

        <!-- Body: Items Grid Table -->
        <form @submit.prevent="handleSaveSaleReturn" class="flex flex-col flex-1 overflow-hidden m-0">
          <div @click="isSrCustomerDropdownOpen=false;isSrInvoiceDropdownOpen=false;isSrBlDropdownOpen=false;activeSrComboboxIndex=null" class="p-3 sm:p-5 overflow-y-auto flex-1 space-y-4 text-xs bg-slate-50/50 dark:bg-transparent custom-scrollbar">
            
            <div class="border border-slate-200 dark:border-slate-700/80 rounded-xl bg-white dark:bg-slate-900/90 shadow-md min-h-[380px] overflow-visible">
              <div class="w-full overflow-visible">
                <table class="w-full text-left border-collapse table-fixed">
                  <thead>
                    <tr class="bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-400 uppercase text-[11px] font-black tracking-wider border-b border-slate-200 dark:border-slate-800">
                      <th class="py-3 px-3 w-10 text-center">#</th>
                      <th class="py-3 px-3 w-[42%]">
                        <div class="flex items-center justify-between">
                          <span>ITEM / EQUIPMENT PRODUCT</span>
                          <button
                            type="button"
                            @click="uiStore.openAddEquipmentModal()"
                            class="text-[10px] font-bold text-amber-600 dark:text-amber-400 hover:text-amber-500 bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-500/40 px-2 py-0.5 rounded cursor-pointer flex items-center gap-1 transition-colors font-sans"
                          >
                            <Plus :size="10" />
                            <span>Add Equipment</span>
                          </button>
                        </div>
                      </th>
                      <th class="py-3 px-3 w-[22%] text-center">SERIAL NO</th>
                      <th class="py-3 px-2 w-[10%] text-center">QTY</th>
                      <th class="py-3 px-3 w-[13%] text-right">REFUND PRICE (PKR)</th>
                      <th class="py-3 px-3 w-[13%] text-right">TOTAL (PKR)</th>
                      <th class="py-3 px-2 w-8 text-center"></th>
                    </tr>
                  </thead>
                  <tbody @keydown="handleQuickModalTableArrowNav" class="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-[#0f172a]">
                    <tr
                      v-for="(row, idx) in saleReturnRows"
                      :key="row.id"
                      :class="[
                        'transition-colors',
                        activeSrComboboxIndex === idx ? 'relative z-50 bg-amber-50/20 dark:bg-slate-800/60' : 'relative z-10 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      ]"
                    >
                      <td class="py-2.5 px-3 text-center text-slate-500 dark:text-slate-400 font-mono font-bold">{{ idx + 1 }}</td>
                      <td class="py-2.5 px-3">
                        <div class="space-y-1">
                          <div class="relative w-full" @click.stop>
                            <div class="flex items-center w-full bg-slate-50 dark:bg-slate-950 border-2 border-slate-300 dark:border-slate-700 rounded-lg focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/20 px-2.5 py-1 gap-2 transition-all min-h-[38px]">
                              <Search :size="14" class="text-slate-400 shrink-0 pointer-events-none" />
                              <input
                                v-model="row.itemDescription"
                                type="text"
                                @focus="isSrCustomerDropdownOpen = false; isSrInvoiceDropdownOpen = false; isSrBlDropdownOpen = false; srProdHighlight = 0"
                                @click="isSrCustomerDropdownOpen = false; isSrInvoiceDropdownOpen = false; isSrBlDropdownOpen = false; srProdHighlight = 0"
                                @input="onSaleReturnProductInput(row, idx); srProdHighlight = 0"
                                @keydown="handleQuickDropdownKeydown($event, activeSrComboboxIndex === idx, getFilteredDcProducts(row.itemDescription), srProdHighlight, v => (srProdHighlight = v), 'sr-prod', item => onSelectSaleReturnProductItem(row, item), () => (activeSrComboboxIndex = null))"
                                placeholder="Search equipment or type product name..."
                                autocomplete="off"
                                style="border: none !important; outline: none !important; box-shadow: none !important; background: transparent !important; padding: 0 !important; min-height: auto !important; height: auto !important; font-size: 12px !important;"
                                class="flex-1 bg-transparent text-slate-900 dark:text-white font-bold focus:outline-none min-w-0"
                              />
                              <button
                                v-if="row.itemDescription"
                                type="button"
                                @mousedown.prevent="clearSaleReturnProductRow(row)"
                                class="text-slate-400 hover:text-rose-500 text-xs p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                                title="Clear equipment, serials, qty & price"
                              >✕</button>
                              <button
                                type="button"
                                @mousedown.prevent="activeSrComboboxIndex = activeSrComboboxIndex === idx ? null : idx; isSrCustomerDropdownOpen = false; isSrInvoiceDropdownOpen = false; isSrBlDropdownOpen = false"
                                class="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                                title="Show equipment list"
                              >
                                <ChevronDown :size="14" :class="{ 'rotate-180': activeSrComboboxIndex === idx }" class="transition-transform" />
                              </button>
                            </div>

                            <!-- Floating Equipment Suggestions Dropdown -->
                            <div
                              v-if="activeSrComboboxIndex === idx"
                              class="absolute left-0 top-full mt-1.5 z-[999999] bg-white dark:bg-[#0f172a] border-2 border-amber-500 rounded-xl shadow-2xl max-h-64 overflow-y-auto custom-scrollbar divide-y divide-slate-100 dark:divide-slate-800 text-left w-full min-w-[380px]"
                              style="box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5); z-index: 999999 !important;"
                            >
                              <div
                                v-for="(p, optIdx) in getFilteredDcProducts(row.itemDescription)"
                                :key="p.id"
                                :data-qa-opt="`sr-prod-${optIdx}`"
                                @mouseenter="srProdHighlight = optIdx"
                                @mousedown.prevent="onSelectSaleReturnProductItem(row, p)"
                                :class="[
                                  'p-2.5 cursor-pointer transition-colors flex items-center justify-between gap-2',
                                  srProdHighlight === optIdx
                                    ? 'dropdown-opt-active'
                                    : 'bg-white hover:bg-amber-50 dark:bg-[#0f172a] dark:hover:bg-amber-950/60'
                                ]"
                              >
                                <div class="min-w-0 flex-1">
                                  <div class="font-bold text-slate-900 dark:text-white text-xs truncate">{{ p.name }}</div>
                                  <div class="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 flex-wrap">
                                    <span v-if="getCustomItemCode(p)" class="font-mono font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-1 py-0.2 rounded border border-amber-200 dark:border-amber-800/40">{{ getCustomItemCode(p) }}</span>
                                    <span class="badge badge-info text-[9px] font-mono py-0.2 px-1.5 font-bold">{{ dataStore.getProductBranchStock(p, saleReturnForm.branch) }} in Stock</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div v-if="getCustomCode(row.sku, row.itemDescription || row.productName || row.itemName)" class="text-[10px] font-mono text-slate-400">{{ getCustomCode(row.sku, row.itemDescription || row.productName || row.itemName) }}</div>
                        </div>
                      </td>

                      <!-- SERIAL NO Column (Matching Sale & Purchase Modals) -->
                      <td class="py-2 px-2 text-center">
                        <div class="space-y-1">
                          <button
                            type="button"
                            @click="openSrSerialModal(idx)"
                            class="px-2 py-1.5 rounded-lg border flex items-center justify-center gap-1 font-mono text-xs font-bold transition-all w-full cursor-pointer min-h-[34px]"
                            :class="[
                              (row.serials || []).length >= (row.qty || 1) && (row.qty || 1) > 0
                                ? 'bg-emerald-100 dark:bg-emerald-950/80 border-emerald-300 dark:border-emerald-500/60 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-900'
                                : 'bg-slate-50 dark:bg-slate-950 border-slate-300 dark:border-slate-700 text-amber-700 dark:text-amber-400 hover:border-amber-500 hover:text-amber-600'
                            ]"
                          >
                            <span class="flex items-center gap-0.5 text-[10px] tracking-tighter opacity-80">
                              <span>1</span><span>2</span><span>3</span><span class="font-sans">≡</span>
                            </span>
                            <span>{{ (row.serials || []).length }} / {{ row.qty || 1 }} Serials</span>
                          </button>

                          <!-- In-Row Preview (Max 2 units) -->
                          <div v-if="row.serials && row.serials.length > 0" class="flex flex-col gap-1 items-center max-w-[200px] mx-auto pt-0.5">
                            <div
                              v-for="(s, sIdx) in row.serials.slice(0, 2)"
                              :key="sIdx"
                              class="w-full text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/70 text-slate-700 dark:text-slate-300 flex items-center justify-between gap-1 shadow-2xs truncate"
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

                      <td class="py-2.5 px-2 text-center">
                        <input
                          v-model.number="row.qty"
                          type="number"
                          min="0"
                          style="width: 76px !important; text-align: center !important; margin: 0 auto !important;"
                          class="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1.5 text-slate-900 dark:text-white font-mono font-bold text-xs focus:border-amber-500 focus:outline-none min-h-[36px]"
                        />
                      </td>
                      <td class="py-2.5 px-3 text-right">
                        <input
                          v-model.number="row.unitCost"
                          type="number"
                          min="0"
                          placeholder="0"
                          style="width: 124px !important; text-align: right !important; margin-left: auto !important;"
                          class="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-900 dark:text-white font-mono font-bold text-xs focus:border-amber-500 focus:outline-none min-h-[36px]"
                        />
                      </td>
                      <td class="py-2.5 px-3 text-right font-mono font-bold text-amber-600 dark:text-amber-400 text-xs">
                        PKR {{ ((Number(row.qty) || 0) * (Number(row.unitCost) || 0)).toLocaleString() }}
                      </td>
                      <td class="py-2.5 px-2 text-center">
                        <button
                          type="button"
                          @click="removeSaleReturnRow(idx)"
                          class="text-slate-400 hover:text-rose-500 p-1 rounded cursor-pointer transition-colors"
                          title="Remove row"
                        >
                          <Trash2 :size="15" />
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- Add Row Bar -->
              <div class="p-3 bg-slate-50/80 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  @click="addSaleReturnRow"
                  class="btn btn-sm bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-800/60 font-bold text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-amber-100 transition-colors cursor-pointer"
                >
                  <Plus :size="14" />
                  <span>ADD ROW</span>
                </button>
                <div class="flex items-center gap-4 text-xs font-bold">
                  <span class="text-slate-600 dark:text-slate-400">TOTAL UNITS: <span class="font-mono text-slate-900 dark:text-white">{{ saleReturnTotalQty }}</span></span>
                  <span class="text-slate-700 dark:text-slate-300">SUBTOTAL: <span class="font-mono text-amber-600 dark:text-amber-400">PKR {{ saleReturnTotalAmount.toLocaleString() }}</span></span>
                </div>
              </div>
            </div>

            <!-- Bottom Summary & Return Reason Card (Uniform Vyapar Layout) -->
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div class="lg:col-span-7 bg-white dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-2">
                <label class="font-bold text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider block">Return Reason / Credit Note Remarks</label>
                <input
                  v-model="saleReturnForm.reason"
                  type="text"
                  placeholder="e.g. Customer Equipment Return / Client exchange / Defect..."
                  class="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white text-xs focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div class="lg:col-span-5 bg-white dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-2">
                <div class="flex items-center justify-between text-xs">
                  <span class="text-slate-500 dark:text-slate-400 font-semibold">Returned Units</span>
                  <span class="font-mono font-bold text-slate-900 dark:text-white">{{ saleReturnTotalQty }} Units ({{ saleReturnRows.length }} Lines)</span>
                </div>
                <div class="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
                  <span class="font-black text-slate-800 dark:text-white text-xs uppercase">Total Credit Note Refund</span>
                  <span class="text-lg font-black font-mono text-amber-600 dark:text-amber-400">PKR {{ saleReturnTotalAmount.toLocaleString() }}</span>
                </div>
              </div>
            </div>

          </div>

          <!-- Bottom Footer Bar -->
          <div class="px-5 py-3.5 bg-slate-100 dark:bg-[#090d16] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              @click="uiStore.closeSaleReturnModal"
              style="background-color: #e2e8f0 !important; color: #334155 !important; border: 1px solid #cbd5e1 !important;"
              class="px-4 py-2 rounded-lg font-bold text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <div class="flex items-center gap-3 shrink-0">
              <div class="hidden sm:flex items-center gap-2 text-xs">
                <span class="text-slate-500 dark:text-slate-400 font-bold">Total Refund:</span>
                <span class="text-base font-black font-mono text-amber-600 dark:text-amber-400">PKR {{ saleReturnTotalAmount.toLocaleString() }}</span>
              </div>

              <button
                type="submit"
                style="background-color: #d97706 !important; color: #ffffff !important;"
                class="btn font-black text-xs px-6 py-2.5 rounded-lg shadow-lg flex items-center gap-1.5 cursor-pointer hover:opacity-95 transition-opacity"
              >
                <Check :size="15" />
                <span>Issue Credit Note</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      <!-- Dedicated Return Item Serial Identification Modal (Sale Return) -->
      <div v-if="showSrSerialModal" class="modal-backdrop z-[999999] flex items-center justify-center p-3" @click.self="closeSrSerialModal">
        <div class="w-full rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[88vh] bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100" style="width: 92% !important; max-width: 540px !important;">
          <div class="px-6 py-4 bg-slate-50 dark:bg-[#090d16] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
            <div>
              <h3 class="text-base font-black text-slate-900 dark:text-white leading-tight">Sale Return Item - SERIAL NUM</h3>
              <p class="text-xs text-amber-600 dark:text-amber-400 font-bold mt-0.5 uppercase tracking-wide truncate max-w-xs">
                {{ activeSrSerialRow?.itemDescription || 'Medical Equipment' }}
              </p>
            </div>
            <button @click="closeSrSerialModal" class="text-slate-400 hover:text-slate-600 dark:hover:text-white text-lg font-bold">✕</button>
          </div>

          <div class="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-4 text-xs bg-white dark:bg-[#0f172a] custom-scrollbar">
            <!-- 1. Enter Unit Identification -->
            <div class="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
              <div class="flex items-center justify-between font-bold text-slate-700 dark:text-slate-300">
                <span class="flex items-center gap-1.5">
                  <span>Enter Unit Identification</span>
                  <span class="text-[10px] text-amber-600 dark:text-amber-400 font-mono font-normal">(Machine Code & Serial #)</span>
                </span>
                <span class="font-mono text-emerald-600 dark:text-emerald-300 font-black">
                  {{ (activeSrSerialRow?.serials || []).length }}/{{ activeSrSerialRow?.qty || 1 }} Entered
                </span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div class="sm:col-span-5">
                  <div class="flex items-center justify-between mb-0.5">
                    <label class="text-[10px] text-slate-600 dark:text-slate-400 font-bold">Machine Code</label>
                    <span class="text-[9px] text-amber-600 dark:text-amber-400 font-mono font-bold">Auto</span>
                  </div>
                  <input
                    v-model="srNewMachineCode"
                    type="text"
                    placeholder="Enter machine code..."
                    @keyup.enter="commitSrSerial"
                    class="w-full rounded-lg px-3 py-2 bg-white dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div class="sm:col-span-7">
                  <label class="text-[10px] text-slate-600 dark:text-slate-400 font-bold block mb-0.5">Serial Number</label>
                  <div class="flex items-center gap-1.5">
                    <input
                      v-model="srNewSerialCode"
                      type="text"
                      placeholder="Enter / Scan Serial #"
                      @keyup.enter="commitSrSerial"
                      class="flex-1 rounded-lg px-3 py-2 bg-white dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-blue-500"
                    />
                    <button
                      type="button"
                      @click="commitSrSerial"
                      class="w-9 h-8 bg-amber-600 hover:bg-amber-500 text-white rounded-lg flex items-center justify-center font-bold shadow-md cursor-pointer shrink-0"
                    >
                      <Check :size="16" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- 2. Available Units from Invoice / Customer (Click to toggle) -->
            <div v-if="activeSrSerialRow?.availableSerialsList && activeSrSerialRow.availableSerialsList.length > 0" class="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
              <div class="flex items-center justify-between text-[11px] font-bold">
                <span class="text-slate-700 dark:text-slate-300">Available Units from Invoice (Click to Select)</span>
                <span class="text-[10px] font-mono text-amber-600 dark:text-amber-400">{{ activeSrSerialRow.availableSerialsList.length }} units</span>
              </div>
              <div class="max-h-48 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
                <div
                  v-for="unit in activeSrSerialRow.availableSerialsList"
                  :key="unit.serialCode"
                  @click="toggleSrSerialUnit(unit)"
                  class="flex items-center justify-between p-2 rounded-lg border cursor-pointer transition-colors"
                  :class="isSrSerialSelected(unit) ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-500 text-amber-800 dark:text-amber-200 font-bold' : 'bg-white dark:bg-[#1e293b] border-slate-200 dark:border-slate-800 hover:border-slate-400 text-slate-700 dark:text-slate-300'"
                >
                  <div class="flex items-center gap-2">
                    <input type="checkbox" :checked="isSrSerialSelected(unit)" class="rounded text-amber-600 pointer-events-none" />
                    <span class="font-mono font-bold">SN: {{ unit.serialCode }}</span>
                    <span class="font-mono text-purple-600 dark:text-purple-400" v-if="unit.machineCode">MC: {{ unit.machineCode }}</span>
                  </div>
                  <span class="text-[10px] font-bold" :class="isSrSerialSelected(unit) ? 'text-amber-600' : 'text-slate-400'">
                    {{ isSrSerialSelected(unit) ? 'Selected' : '+ Select' }}
                  </span>
                </div>
              </div>
            </div>

            <!-- 3. Registered / Selected Serial List -->
            <div class="space-y-1.5">
              <div class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center justify-between">
                <span>Registered / Active Serial List</span>
                <span class="font-mono text-teal-600 dark:text-teal-400 font-bold">{{ (activeSrSerialRow?.serials || []).length }} registered</span>
              </div>
              <div class="space-y-1.5 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                <div
                  v-for="(s, sIdx) in (activeSrSerialRow?.serials || [])"
                  :key="sIdx"
                  class="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#1e293b]"
                >
                  <div class="flex items-center gap-3">
                    <span class="w-5 h-5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-[10px] font-mono font-bold flex items-center justify-center">{{ sIdx + 1 }}</span>
                    <span class="font-mono font-bold text-slate-900 dark:text-white">SN: {{ s.serialCode }}</span>
                    <span class="font-mono text-purple-600 dark:text-purple-400" v-if="s.machineCode">MC: {{ s.machineCode }}</span>
                  </div>
                  <button type="button" @click="removeSrSerial(sIdx)" class="text-slate-400 hover:text-rose-500 p-1">✕</button>
                </div>
                <div v-if="!activeSrSerialRow?.serials || activeSrSerialRow.serials.length === 0" class="p-3 text-center text-slate-400 italic">
                  No serial numbers selected yet.
                </div>
              </div>
            </div>
          </div>

          <div class="px-6 py-3.5 bg-slate-50 dark:bg-[#090d16] border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2 shrink-0">
            <button type="button" @click="closeSrSerialModal" class="btn btn-secondary text-xs px-4 py-2">Close</button>
            <button type="button" @click="closeSrSerialModal" class="btn bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs px-5 py-2 rounded-lg">Save</button>
          </div>
        </div>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════════════════
      5. PURCHASE RETURN MODAL (DEBIT NOTE) - DESKTOP VYAPAR DESIGN
    ══════════════════════════════════════════════════════════════ -->
    <div v-if="uiStore.showPurchaseReturnModal" class="modal-backdrop z-50 flex items-center justify-center p-0 sm:p-3" @click.self="uiStore.closePurchaseReturnModal">
      <div class="modal-content modal-pos-invoice flex flex-col overflow-hidden shadow-2xl border-0 sm:border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 rounded-none sm:rounded-xl w-full sm:w-[98vw] max-w-[1600px] h-[100dvh] sm:h-[92vh] max-h-[100dvh] sm:max-h-[92vh]">
        
        <!-- Header Bar -->
        <div class="px-2.5 sm:px-5 py-2 sm:py-3.5 bg-slate-100 dark:bg-[#090d16] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-1.5 sm:gap-2 shrink-0">
          <div class="flex items-center gap-1.5 sm:gap-3 min-w-0">
            <span class="text-xs sm:text-base font-black tracking-wide text-slate-900 dark:text-white uppercase flex items-center gap-1.5 shrink-0">
              <RotateCcw :size="18" class="text-cyan-500 shrink-0" />
              <span>Purchase Return &amp; Debit Note</span>
            </span>
            <span class="badge badge-info text-[9px] sm:text-[10px] font-mono py-0.5 px-1.5 sm:px-2 font-bold truncate">
              DEBIT NOTE &amp; PAYABLE DEDUCT
            </span>
            <span class="hidden sm:inline text-[11px] font-mono font-bold text-cyan-700 dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-950/60 px-2 py-0.5 rounded-lg border border-cyan-200 dark:border-cyan-800/40">
              {{ purchaseReturnForm.debitNoteNo || 'DRN-2026-001' }}
            </span>
          </div>

          <div class="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <div class="flex items-center gap-1 bg-slate-200 dark:bg-slate-950 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-800 text-[10px] sm:text-xs">
              <span class="font-bold text-cyan-500 flex items-center gap-0.5">
                <span>📍 {{ authStore.userBranch || 'Peshawar' }} Depot</span>
              </span>
            </div>
            <button @click="uiStore.closePurchaseReturnModal" class="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 text-base sm:text-lg font-bold cursor-pointer">✕</button>
          </div>
        </div>

        <!-- Metadata Header Band -->
        <div class="px-3 sm:px-5 py-2.5 sm:py-3 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-2.5 sm:gap-3 text-xs shrink-0" @click="isPrSupplierDropdownOpen=false;isPrBlDropdownOpen=false">
          
          <!-- Supplier / Exporter Party (5 cols) -->
          <div class="sm:col-span-2 md:col-span-5 relative" @click.stop>
            <div class="flex items-center justify-between mb-1">
              <label class="font-bold text-slate-700 dark:text-slate-300">Supplier / Exporter Party *</label>
              <button
                type="button"
                @click="uiStore.openAddPartyModal()"
                class="text-[11px] font-bold text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-300 dark:border-cyan-500/40 px-2 py-0.5 rounded cursor-pointer flex items-center gap-1 transition-colors"
              >
                <Plus :size="12" />
                <span>Add Party</span>
              </button>
            </div>
            <div class="flex items-center w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 gap-2 focus-within:border-cyan-500 focus-within:ring-2 focus-within:ring-cyan-500/20 transition-all min-h-[36px]">
              <Search :size="14" class="text-slate-400 shrink-0 pointer-events-none" />
              <input
                v-model="purchaseReturnForm.supplier"
                type="text"
                @focus="isPrBlDropdownOpen = false; prSuppHighlight = 0"
                @click="isPrBlDropdownOpen = false; prSuppHighlight = 0"
                @input="onPurchaseReturnSupplierInput(); prSuppHighlight = 0"
                @keydown="handleQuickDropdownKeydown($event, isPrSupplierDropdownOpen, filteredPurchaseReturnSuppliers, prSuppHighlight, v => (prSuppHighlight = v), 'pr-supp', item => selectPurchaseReturnSupplier(item), () => (isPrSupplierDropdownOpen = false))"
                @change="onPurchaseReturnSupplierChange"
                placeholder="Type or select supplier/party..."
                autocomplete="off"
                required
                style="border:none!important;outline:none!important;box-shadow:none!important;background:transparent!important;padding:0!important;min-height:auto!important;height:auto!important;font-size:12px!important;"
                class="flex-1 bg-transparent text-slate-900 dark:text-white font-bold focus:outline-none min-w-0"
              />
              <button v-if="purchaseReturnForm.supplier" type="button" @mousedown.prevent="clearPurchaseReturnSupplier" class="text-slate-400 hover:text-rose-500 text-xs p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0" title="Clear supplier and reset items">✕</button>
              <button type="button" @mousedown.prevent="isPrSupplierDropdownOpen=!isPrSupplierDropdownOpen;isPrBlDropdownOpen=false" class="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0">
                <ChevronDown :size="14" :class="{'rotate-180':isPrSupplierDropdownOpen}" class="transition-transform" />
              </button>
            </div>
            <!-- Supplier Dropdown -->
            <div v-if="isPrSupplierDropdownOpen && filteredPurchaseReturnSuppliers.length > 0"
              class="absolute left-0 top-full mt-1.5 z-[999999] bg-white dark:bg-[#0f172a] border-2 border-cyan-500 rounded-xl shadow-2xl max-h-56 overflow-y-auto custom-scrollbar divide-y divide-slate-100 dark:divide-slate-800 w-full"
              style="box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); z-index: 999999 !important;"
            >
              <div v-for="(s, optIdx) in filteredPurchaseReturnSuppliers" :key="s._id||s.name||s"
                :data-qa-opt="`pr-supp-${optIdx}`"
                @mouseenter="prSuppHighlight = optIdx"
                @mousedown.prevent="selectPurchaseReturnSupplier(s)"
                :class="[
                  'p-2.5 cursor-pointer transition-colors flex items-center justify-between gap-2 text-xs',
                  prSuppHighlight === optIdx
                    ? 'dropdown-opt-active'
                    : 'bg-white hover:bg-cyan-50 dark:bg-[#0f172a] dark:hover:bg-cyan-950/60'
                ]">
                <div class="min-w-0">
                  <div class="font-bold text-slate-900 dark:text-white truncate">{{ s.name || s }}</div>
                  <div v-if="s.phone||s.city" class="text-[10px] text-slate-500 dark:text-slate-400 truncate">{{ s.phone }}{{ s.city ? ' · '+s.city : '' }}</div>
                </div>
                <div class="flex flex-col items-end gap-0.5 shrink-0">
                  <span
                    :class="[
                      'text-[10px] font-mono font-bold',
                      getPartyLiveBalance(s.name || s, s.balance).kind === 'payable'
                        ? 'text-rose-600 dark:text-rose-400'
                        : getPartyLiveBalance(s.name || s, s.balance).kind === 'receivable'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-400'
                    ]"
                  >
                    {{ getPartyLiveBalance(s.name || s, s.balance).label }}
                  </span>
                  <span v-if="s.type" class="text-[9px] font-mono text-cyan-600 dark:text-cyan-400">{{ s.type }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- BL Consignment / Invoice # (4 cols) -->
          <div class="sm:col-span-1 md:col-span-4 relative" @click.stop>
            <label class="font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
              <span class="flex items-center gap-1.5">
                <span>BL Consignment / Invoice #</span>
                <span class="text-[10px] text-slate-400 font-normal font-mono">(Typeable)</span>
              </span>
              <span v-if="purchaseReturnForm.blNumber" class="text-[10px] text-cyan-600 dark:text-cyan-400 font-mono font-bold">Auto Matched</span>
            </label>
            <div class="flex items-center w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 gap-2 focus-within:border-cyan-500 focus-within:ring-2 focus-within:ring-cyan-500/20 transition-all min-h-[36px]">
              <Search :size="14" class="text-slate-400 shrink-0 pointer-events-none" />
              <input
                v-model="purchaseReturnForm.blNumber"
                type="text"
                @focus="isPrSupplierDropdownOpen=false;prBlHighlight=0"
                @click="isPrSupplierDropdownOpen=false;prBlHighlight=0"
                @input="onPurchaseReturnBlInput(); prBlHighlight=0"
                @keydown="handleQuickDropdownKeydown($event, isPrBlDropdownOpen, filteredPurchaseReturnBlList, prBlHighlight, v => (prBlHighlight = v), 'pr-bl', item => selectPurchaseReturnBl(item), () => (isPrBlDropdownOpen = false))"
                @change="onPurchaseReturnBlChange"
                placeholder="Search or enter BL consignment..."
                autocomplete="off"
                style="border:none!important;outline:none!important;box-shadow:none!important;background:transparent!important;padding:0!important;min-height:auto!important;height:auto!important;font-size:12px!important;"
                class="flex-1 bg-transparent text-slate-900 dark:text-white font-mono font-bold focus:outline-none min-w-0"
              />
              <button v-if="purchaseReturnForm.blNumber" type="button" @mousedown.prevent="clearPurchaseReturnBl" class="text-slate-400 hover:text-rose-500 text-xs p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0" title="Clear BL and reset items">✕</button>
              <button type="button" @mousedown.prevent="isPrBlDropdownOpen=!isPrBlDropdownOpen;isPrSupplierDropdownOpen=false" class="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0">
                <ChevronDown :size="14" :class="{'rotate-180':isPrBlDropdownOpen}" class="transition-transform" />
              </button>
            </div>
            <!-- BL Dropdown -->
            <div v-if="isPrBlDropdownOpen && filteredPurchaseReturnBlList.length > 0"
              class="absolute left-0 top-full mt-1.5 z-[999999] bg-white dark:bg-[#0f172a] border-2 border-cyan-500 rounded-xl shadow-2xl max-h-56 overflow-y-auto custom-scrollbar divide-y divide-slate-100 dark:divide-slate-800 w-full"
              style="box-shadow:0 25px 50px -12px rgba(0,0,0,0.5);z-index:999999!important;">
              <div v-for="(bl, optIdx) in filteredPurchaseReturnBlList" :key="bl.blNumber"
                :data-qa-opt="`pr-bl-${optIdx}`"
                @mouseenter="prBlHighlight = optIdx"
                @mousedown.prevent="selectPurchaseReturnBl(bl)"
                :class="[
                  'p-2.5 cursor-pointer flex items-center justify-between gap-2 text-xs',
                  prBlHighlight === optIdx
                    ? 'dropdown-opt-active'
                    : 'bg-white hover:bg-cyan-50 dark:bg-[#0f172a] dark:hover:bg-cyan-950/60'
                ]">
                <div class="min-w-0">
                  <div class="font-mono font-bold text-slate-900 dark:text-white truncate">{{ bl.blNumber }}</div>
                  <div class="text-[10px] text-slate-500 dark:text-slate-400 truncate">{{ bl.supplierName || 'Consignment' }}</div>
                </div>
                <span v-if="bl.branch" class="text-[9px] font-mono font-bold text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-200 dark:border-cyan-800/40 shrink-0">{{ bl.branch }}</span>
              </div>
            </div>
          </div>

          <!-- Return Date (3 cols) -->
          <div class="sm:col-span-1 md:col-span-3">
            <label class="font-bold text-slate-700 dark:text-slate-300 block mb-1">Return Date *</label>
            <input v-model="purchaseReturnForm.returnDate" type="date" required class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-mono font-bold text-xs focus:border-cyan-500 focus:outline-none min-h-[36px]" />
          </div>
        </div>

        <!-- Body: Items Grid Table -->
        <form @submit.prevent="handleSavePurchaseReturn" class="flex flex-col flex-1 overflow-hidden m-0">
          <div @click="isPrSupplierDropdownOpen=false;isPrBlDropdownOpen=false;activePrComboboxIndex=null" class="p-3 sm:p-5 overflow-y-auto flex-1 space-y-4 text-xs bg-slate-50/50 dark:bg-transparent custom-scrollbar">
            
            <div class="border border-slate-200 dark:border-slate-700/80 rounded-xl bg-white dark:bg-slate-900/90 shadow-md min-h-[380px] overflow-visible">
              <div class="w-full overflow-visible">
                <table class="w-full text-left border-collapse table-fixed">
                  <thead>
                    <tr class="bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-400 uppercase text-[11px] font-black tracking-wider border-b border-slate-200 dark:border-slate-800">
                      <th class="py-3 px-3 w-10 text-center">#</th>
                      <th class="py-3 px-3 w-[42%]">
                        <div class="flex items-center justify-between">
                          <span>ITEM / EQUIPMENT PRODUCT</span>
                          <button
                            type="button"
                            @click="uiStore.openAddEquipmentModal()"
                            class="text-[10px] font-bold text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-300 dark:border-cyan-500/40 px-2 py-0.5 rounded cursor-pointer flex items-center gap-1 transition-colors font-sans"
                            title="Add New Equipment Product to Catalog"
                          >
                            <Plus :size="10" />
                            <span>Add Equipment</span>
                          </button>
                        </div>
                      </th>
                      <th class="py-3 px-3 w-[22%] text-center">SERIAL NO</th>
                      <th class="py-3 px-2 w-[10%] text-center">QTY</th>
                      <th class="py-3 px-3 w-[13%] text-right">UNIT COST (PKR)</th>
                      <th class="py-3 px-3 w-[13%] text-right">TOTAL (PKR)</th>
                      <th class="py-3 px-2 w-8 text-center"></th>
                    </tr>
                  </thead>
                  <tbody @keydown="handleQuickModalTableArrowNav" class="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-[#0f172a]">
                    <tr
                      v-for="(row, idx) in purchaseReturnRows"
                      :key="row.id"
                      :class="[
                        'transition-colors',
                        activePrComboboxIndex === idx ? 'relative z-50 bg-cyan-50/20 dark:bg-slate-800/60' : 'relative z-10 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      ]"
                    >
                      <td class="py-2.5 px-3 text-center text-slate-500 dark:text-slate-400 font-mono font-bold">{{ idx + 1 }}</td>
                      <td class="py-2.5 px-3">
                        <div class="space-y-1">
                          <div class="relative w-full" @click.stop>
                            <div class="flex items-center w-full bg-slate-50 dark:bg-slate-950 border-2 border-slate-300 dark:border-slate-700 rounded-lg focus-within:border-cyan-500 focus-within:ring-2 focus-within:ring-cyan-500/20 px-2.5 py-1 gap-2 transition-all min-h-[38px]">
                              <Search :size="14" class="text-slate-400 shrink-0 pointer-events-none" />
                              <input
                                v-model="row.itemDescription"
                                type="text"
                                @focus="activePrComboboxIndex = (row.itemDescription || '').trim() ? idx : null; prProdHighlight = 0"
                                @click="activePrComboboxIndex = (row.itemDescription || '').trim() ? idx : null; prProdHighlight = 0"
                                @input="activePrComboboxIndex = (row.itemDescription || '').trim() ? idx : null; prProdHighlight = 0"
                                @keydown="handleQuickDropdownKeydown($event, activePrComboboxIndex === idx && (row.itemDescription || '').trim().length > 0, getFilteredDcProducts(row.itemDescription), prProdHighlight, v => (prProdHighlight = v), 'pr-prod', item => onSelectPurchaseReturnProductItem(row, item), () => (activePrComboboxIndex = null))"
                                placeholder="Search equipment or type name..."
                                autocomplete="off"
                                style="border: none !important; outline: none !important; box-shadow: none !important; background: transparent !important; padding: 0 !important; min-height: auto !important; height: auto !important; font-size: 12px !important;"
                                class="flex-1 bg-transparent text-slate-900 dark:text-white font-bold focus:outline-none min-w-0"
                              />
                              <button
                                v-if="row.itemDescription"
                                type="button"
                                @click.stop="clearPurchaseReturnProductRow(row)"
                                class="text-slate-400 hover:text-rose-500 text-xs p-0.5 rounded cursor-pointer shrink-0"
                                title="Clear equipment, serials, qty & price"
                              >✕</button>
                              <button
                                type="button"
                                @click.stop="activePrComboboxIndex = (activePrComboboxIndex !== idx && (row.itemDescription || '').trim()) ? idx : null"
                                class="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 rounded cursor-pointer shrink-0"
                              >
                                <ChevronDown :size="14" :class="{ 'rotate-180': activePrComboboxIndex === idx && (row.itemDescription || '').trim() }" class="transition-transform" />
                              </button>
                            </div>

                            <!-- Dropdown for Equipment Suggestions -->
                            <div
                              v-if="activePrComboboxIndex === idx && (row.itemDescription || '').trim().length > 0"
                              class="absolute left-0 top-full mt-1.5 z-[999999] bg-white dark:bg-[#0f172a] border-2 border-cyan-500 rounded-xl shadow-2xl max-h-64 overflow-y-auto custom-scrollbar divide-y divide-slate-100 dark:divide-slate-800 text-left w-full min-w-[380px]"
                              style="box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5); z-index: 999999 !important;"
                            >
                              <div
                                v-for="(p, optIdx) in getFilteredDcProducts(row.itemDescription)"
                                :key="p.id"
                                :data-qa-opt="`pr-prod-${optIdx}`"
                                @mouseenter="prProdHighlight = optIdx"
                                @click="onSelectPurchaseReturnProductItem(row, p)"
                                :class="[
                                  'p-2.5 cursor-pointer transition-colors flex items-center justify-between gap-2',
                                  prProdHighlight === optIdx
                                    ? 'dropdown-opt-active'
                                    : 'bg-white hover:bg-cyan-50 dark:bg-[#0f172a] dark:hover:bg-cyan-950/60'
                                ]"
                              >
                                <div class="min-w-0 flex-1">
                                  <div class="font-bold text-slate-900 dark:text-white text-xs truncate">{{ p.name }}</div>
                                  <div class="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 flex-wrap">
                                    <span v-if="getCustomItemCode(p)" class="font-mono font-bold text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/60 px-1 py-0.2 rounded border border-cyan-200 dark:border-cyan-800/40">{{ getCustomItemCode(p) }}</span>
                                    <span class="badge badge-info text-[9px] font-mono py-0.2 px-1.5 font-bold">{{ dataStore.getProductBranchStock(p, purchaseReturnForm.branch) }} in Stock</span>
                                    <span v-if="p.containerNo || p.blNumber" class="text-[9px] font-mono text-purple-600 dark:text-purple-400">BL: {{ p.containerNo || p.blNumber }}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div v-if="getCustomCode(row.sku, row.itemDescription || row.productName || row.itemName)" class="text-[10px] font-mono text-slate-400">{{ getCustomCode(row.sku, row.itemDescription || row.productName || row.itemName) }}</div>
                        </div>
                      </td>

                      <!-- SERIAL NO Column (Matching Sale & Purchase Modals) -->
                      <td class="py-2 px-2 text-center">
                        <div class="space-y-1">
                          <button
                            type="button"
                            @click="openPrSerialModal(idx)"
                            class="px-2 py-1.5 rounded-lg border flex items-center justify-center gap-1 font-mono text-xs font-bold transition-all w-full cursor-pointer min-h-[34px]"
                            :class="[
                              (row.serials || []).length >= (row.qty || 1) && (row.qty || 1) > 0
                                ? 'bg-emerald-100 dark:bg-emerald-950/80 border-emerald-300 dark:border-emerald-500/60 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-900'
                                : 'bg-slate-50 dark:bg-slate-950 border-slate-300 dark:border-slate-700 text-teal-700 dark:text-teal-400 hover:border-cyan-500 hover:text-cyan-600'
                            ]"
                          >
                            <span class="flex items-center gap-0.5 text-[10px] tracking-tighter opacity-80">
                              <span>1</span><span>2</span><span>3</span><span class="font-sans">≡</span>
                            </span>
                            <span>{{ (row.serials || []).length }} / {{ row.qty || 1 }} Serials</span>
                          </button>

                          <!-- In-Row Preview (Max 2 units) -->
                          <div v-if="row.serials && row.serials.length > 0" class="flex flex-col gap-1 items-center max-w-[200px] mx-auto pt-0.5">
                            <div
                              v-for="(s, sIdx) in row.serials.slice(0, 2)"
                              :key="sIdx"
                              class="w-full text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/70 text-slate-700 dark:text-slate-300 flex items-center justify-between gap-1 shadow-2xs truncate"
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

                      <!-- Qty -->
                      <td class="py-2.5 px-2 text-center">
                        <input
                          v-model.number="row.qty"
                          type="number"
                          min="0"
                          class="w-16 mx-auto bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1.5 text-slate-900 dark:text-white font-mono font-bold text-xs text-center focus:border-cyan-500 focus:outline-none min-h-[36px]"
                        />
                      </td>

                      <!-- Unit Cost -->
                      <td class="py-2.5 px-3 text-right">
                        <input
                          v-model.number="row.unitCost"
                          type="number"
                          min="0"
                          placeholder="0"
                          class="w-28 ml-auto bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-900 dark:text-white font-mono font-bold text-xs text-right focus:border-cyan-500 focus:outline-none min-h-[36px]"
                        />
                      </td>

                      <!-- Total -->
                      <td class="py-2.5 px-3 text-right font-mono font-bold text-cyan-600 dark:text-cyan-400 text-xs">
                        PKR {{ ((Number(row.qty) || 0) * (Number(row.unitCost) || 0)).toLocaleString() }}
                      </td>

                      <!-- Remove -->
                      <td class="py-2.5 px-2 text-center">
                        <button
                          type="button"
                          @click="removePurchaseReturnRow(idx)"
                          class="text-slate-400 hover:text-rose-500 p-1 rounded cursor-pointer transition-colors"
                          title="Remove row"
                        >
                          <Trash2 :size="15" />
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- Add Row Bar -->
              <div class="p-3 bg-slate-50/80 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  @click="addPurchaseReturnRow"
                  class="btn btn-sm bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-300 border border-cyan-300 dark:border-cyan-800/60 font-bold text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-cyan-100 transition-colors cursor-pointer"
                >
                  <Plus :size="14" />
                  <span>ADD ROW</span>
                </button>
                <span class="text-xs text-slate-500 dark:text-slate-400">Total Lines: {{ purchaseReturnRows.length }}</span>
              </div>
            </div>

          </div>

          <!-- Bottom Footer Bar -->
          <div class="px-5 py-3.5 bg-slate-100 dark:bg-[#090d16] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
            <div class="flex-1 max-w-md">
              <input
                v-model="purchaseReturnForm.reason"
                type="text"
                placeholder="Return Reason / Damage Notes (e.g. Defective Consignment Unit)..."
                class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-slate-900 dark:text-white text-xs focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div class="flex items-center gap-4 shrink-0">
              <div class="flex items-center gap-2">
                <span class="text-xs text-slate-500 dark:text-slate-400 font-bold">Total Units: <span class="font-mono text-slate-900 dark:text-white">{{ purchaseReturnTotalQty }}</span></span>
                <span class="text-xs text-slate-400">|</span>
                <span class="text-xs font-bold text-slate-700 dark:text-slate-300">Total Return:</span>
                <span class="text-base sm:text-lg font-black font-mono text-cyan-600 dark:text-cyan-400">PKR {{ purchaseReturnTotalAmount.toLocaleString() }}</span>
              </div>

              <div class="flex items-center gap-2">
                <button
                  type="button"
                  @click="uiStore.closePurchaseReturnModal"
                  class="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  class="btn bg-cyan-600 hover:bg-cyan-500 text-white font-black text-xs px-6 py-2.5 rounded-lg shadow-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <Check :size="15" />
                  <span>Issue Debit Note</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>

      <!-- Dedicated Return Item Serial Identification Modal (Purchase Return - Matches Second Screenshot) -->
      <div v-if="showPrSerialModal" class="modal-backdrop z-[999999] flex items-center justify-center p-3" @click.self="closePrSerialModal">
        <div class="w-full rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[88vh] bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100" style="width: 92% !important; max-width: 540px !important;">
          <!-- Header -->
          <div class="px-6 py-4 bg-slate-50 dark:bg-[#090d16] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
            <div>
              <h3 class="text-base font-black text-slate-900 dark:text-white leading-tight">Purchase Return - SERIAL NUM</h3>
              <p class="text-xs text-teal-600 dark:text-teal-400 font-bold mt-0.5 uppercase tracking-wide truncate max-w-xs">
                {{ activePrSerialRow?.itemDescription || 'Medical Equipment' }}
              </p>
            </div>
            <button @click="closePrSerialModal" class="text-slate-400 hover:text-slate-600 dark:hover:text-white text-lg font-bold">✕</button>
          </div>

          <!-- Body -->
          <div class="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-4 text-xs bg-white dark:bg-[#0f172a] custom-scrollbar">
            <!-- 1. Enter Unit Identification -->
            <div class="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
              <div class="flex items-center justify-between font-bold text-slate-700 dark:text-slate-300">
                <span class="flex items-center gap-1.5">
                  <span>Enter Unit Identification</span>
                  <span class="text-[10px] text-teal-600 dark:text-teal-400 font-mono font-normal">(Machine Code & Serial #)</span>
                </span>
                <span class="font-mono text-teal-600 dark:text-teal-300 font-black">
                  {{ (activePrSerialRow?.serials || []).length }}/{{ activePrSerialRow?.qty || 1 }} Entered
                </span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div class="sm:col-span-5">
                  <div class="flex items-center justify-between mb-0.5">
                    <label class="text-[10px] text-slate-600 dark:text-slate-400 font-bold">Machine Code</label>
                    <span class="text-[9px] text-teal-600 dark:text-teal-400 font-mono font-bold">Auto</span>
                  </div>
                  <input
                    v-model="prNewMachineCode"
                    type="text"
                    placeholder="Enter machine code..."
                    @keyup.enter="commitPrSerial"
                    class="w-full rounded-lg px-3 py-2 bg-white dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500"
                  />
                </div>
                <div class="sm:col-span-7">
                  <label class="text-[10px] text-slate-600 dark:text-slate-400 font-bold block mb-0.5">Serial Number</label>
                  <div class="flex items-center gap-1.5">
                    <input
                      v-model="prNewSerialCode"
                      type="text"
                      placeholder="Enter / Scan Serial #"
                      @keyup.enter="commitPrSerial"
                      class="flex-1 rounded-lg px-3 py-2 bg-white dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-blue-500"
                    />
                    <button
                      type="button"
                      @click="commitPrSerial"
                      class="w-9 h-8 bg-blue-600 hover:bg-blue-500 text-white rounded-lg flex items-center justify-center font-bold shadow-md cursor-pointer shrink-0"
                    >
                      <Check :size="16" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- 2. Available Units from BL (Click to toggle) -->
            <div v-if="activePrSerialRow?.availableSerialsList && activePrSerialRow.availableSerialsList.length > 0" class="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
              <div class="flex items-center justify-between text-[11px] font-bold">
                <span class="text-slate-700 dark:text-slate-300">Available Units in BL (Click to Select / Return)</span>
                <span class="text-[10px] font-mono text-cyan-600 dark:text-cyan-400">{{ activePrSerialRow.availableSerialsList.length }} units</span>
              </div>
              <div class="max-h-48 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
                <div
                  v-for="unit in activePrSerialRow.availableSerialsList"
                  :key="unit.serialCode"
                  @click="togglePrSerialUnit(unit)"
                  class="flex items-center justify-between p-2 rounded-lg border cursor-pointer transition-colors"
                  :class="isPrSerialSelected(unit) ? 'bg-cyan-50 dark:bg-cyan-950/60 border-cyan-500 text-cyan-800 dark:text-cyan-200 font-bold' : 'bg-white dark:bg-[#1e293b] border-slate-200 dark:border-slate-800 hover:border-slate-400 text-slate-700 dark:text-slate-300'"
                >
                  <div class="flex items-center gap-2">
                    <input type="checkbox" :checked="isPrSerialSelected(unit)" class="rounded text-cyan-600 pointer-events-none" />
                    <span class="font-mono font-bold">SN: {{ unit.serialCode }}</span>
                    <span class="font-mono text-purple-600 dark:text-purple-400" v-if="unit.machineCode">MC: {{ unit.machineCode }}</span>
                  </div>
                  <span class="text-[10px] font-bold" :class="isPrSerialSelected(unit) ? 'text-cyan-600' : 'text-slate-400'">
                    {{ isPrSerialSelected(unit) ? 'Selected' : '+ Select' }}
                  </span>
                </div>
              </div>
            </div>

            <!-- 3. Registered / Active Serial List -->
            <div class="space-y-1.5">
              <div class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center justify-between">
                <span>Registered / Active Serial List</span>
                <span class="font-mono text-teal-600 dark:text-teal-400 font-bold">{{ (activePrSerialRow?.serials || []).length }} registered</span>
              </div>
              <div class="space-y-1.5 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                <div
                  v-for="(s, sIdx) in (activePrSerialRow?.serials || [])"
                  :key="sIdx"
                  class="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#1e293b]"
                >
                  <div class="flex items-center gap-3">
                    <span class="w-5 h-5 rounded-full bg-cyan-100 dark:bg-cyan-950 text-cyan-700 dark:text-cyan-300 text-[10px] font-mono font-bold flex items-center justify-center">{{ sIdx + 1 }}</span>
                    <span class="font-mono font-bold text-slate-900 dark:text-white">SN: {{ s.serialCode }}</span>
                    <span class="font-mono text-purple-600 dark:text-purple-400" v-if="s.machineCode">MC: {{ s.machineCode }}</span>
                  </div>
                  <button type="button" @click="removePrSerial(sIdx)" class="text-slate-400 hover:text-rose-500 p-1">✕</button>
                </div>
                <div v-if="!activePrSerialRow?.serials || activePrSerialRow.serials.length === 0" class="p-3 text-center text-slate-400 italic">
                  No serial numbers selected yet.
                </div>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="px-6 py-3.5 bg-slate-50 dark:bg-[#090d16] border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2 shrink-0">
            <button type="button" @click="closePrSerialModal" class="btn btn-secondary text-xs px-4 py-2">Close</button>
            <button type="button" @click="closePrSerialModal" class="btn bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs px-5 py-2 rounded-lg">Save</button>
          </div>
        </div>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════════════════
      6. PARTY TO PARTY TRANSFER MODAL (CONTRA ENTRY)
    ══════════════════════════════════════════════════════════════ -->
    <div v-if="uiStore.showPartyToPartyModal" class="modal-backdrop z-50 flex items-center justify-center p-0 sm:p-3" @click.self="uiStore.closePartyToPartyModal">
      <div class="modal-content modal-pos-invoice flex flex-col overflow-hidden shadow-2xl border-0 sm:border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 rounded-none sm:rounded-xl w-full max-w-xl max-h-[100dvh] sm:max-h-[92vh]">
        
        <!-- Header Bar -->
        <div class="px-2.5 sm:px-5 py-2 sm:py-3.5 bg-slate-100 dark:bg-[#090d16] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-1.5 sm:gap-2 shrink-0">
          <div class="flex items-center gap-1.5 sm:gap-3 min-w-0">
            <span class="text-xs sm:text-base font-black tracking-wide text-slate-900 dark:text-white uppercase flex items-center gap-1.5 shrink-0">
              <ArrowRightLeft :size="18" class="text-blue-500 shrink-0" />
              <span>Party to Party Transfer</span>
            </span>
            <span class="badge badge-info text-[9px] sm:text-[10px] font-mono py-0.5 px-1.5 sm:px-2 font-bold truncate">
              CONTRA LEDGER ADJUSTMENT
            </span>
          </div>

          <div class="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <div class="flex items-center gap-1 bg-slate-200 dark:bg-slate-950 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-800 text-[10px] sm:text-xs">
              <span class="font-bold text-blue-500 flex items-center gap-0.5">
                <span>📍 {{ authStore.userBranch || 'Lahore' }}</span>
              </span>
            </div>
            <button @click="uiStore.closePartyToPartyModal" class="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 text-base sm:text-lg font-bold cursor-pointer">✕</button>
          </div>
        </div>

        <!-- Form Body -->
        <form @submit.prevent="handleSavePartyToParty" class="flex flex-col flex-1 overflow-hidden m-0">
          <div class="p-3 sm:p-5 space-y-3.5 text-xs bg-slate-50/50 dark:bg-transparent flex-1 min-h-0 overflow-y-auto custom-scrollbar">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="font-bold text-slate-700 dark:text-slate-300 block mb-1">Transfer From (Source Party) *</label>
                <input v-model="partyTransferForm.fromParty" list="p2p-from-list" type="text" placeholder="Select source party..." class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-bold text-xs focus:outline-none focus:border-blue-500 shadow-sm" required />
                <datalist id="p2p-from-list">
                  <option v-for="c in dataStore.customers" :key="c.name" :value="c.name">
                    {{ c.name }} ({{ getPartyLiveBalance(c.name, c.balance).label }})
                  </option>
                </datalist>
              </div>
              <div>
                <label class="font-bold text-slate-700 dark:text-slate-300 block mb-1">Transfer To (Destination Party) *</label>
                <input v-model="partyTransferForm.toParty" list="p2p-to-list" type="text" placeholder="Select destination party..." class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-bold text-xs focus:outline-none focus:border-blue-500 shadow-sm" required />
                <datalist id="p2p-to-list">
                  <option v-for="c in dataStore.customers" :key="c.name" :value="c.name">
                    {{ c.name }} ({{ getPartyLiveBalance(c.name, c.balance).label }})
                  </option>
                </datalist>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="font-bold text-slate-700 dark:text-slate-300 block mb-1">Transfer Amount (PKR) *</label>
                <input v-model.number="partyTransferForm.amount" type="number" min="1" placeholder="0" class="w-full bg-white dark:bg-[#1e293b] border border-blue-300 dark:border-blue-800 rounded-lg px-3 py-2 text-blue-600 dark:text-blue-400 font-mono font-bold text-sm focus:outline-none focus:border-blue-500 shadow-sm" required />
              </div>
              <div>
                <label class="font-bold text-slate-700 dark:text-slate-300 block mb-1">Transfer Date *</label>
                <input v-model="partyTransferForm.date" type="date" class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-bold text-xs focus:outline-none focus:border-blue-500 shadow-sm" required />
              </div>
            </div>

            <div>
              <label class="font-bold text-slate-700 dark:text-slate-300 block mb-1">Transfer Remarks / Description</label>
              <input v-model="partyTransferForm.remarks" type="text" placeholder="e.g. Account settlement / Credit adjustment" class="w-full bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-blue-500 shadow-sm" />
            </div>
          </div>

          <!-- Bottom Footer Bar -->
          <div class="px-5 py-3.5 bg-slate-100 dark:bg-[#090d16] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
            <button
              type="button"
              @click="uiStore.closePartyToPartyModal"
              class="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              class="btn bg-blue-600 hover:bg-blue-500 text-white font-black text-xs px-6 py-2.5 rounded-lg shadow-lg flex items-center gap-1.5 cursor-pointer"
            >
              <Check :size="15" />
              <span>Execute Transfer</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════════════════
      7. ADD CUSTOMER / PARTY MODAL (EXACT MATCH TO media_1795373489375.png)
    ══════════════════════════════════════════════════════════════ -->
    <div v-if="uiStore.showAddPartyModal" class="modal-backdrop z-50 flex items-center justify-center p-0 sm:p-3" @click.self="uiStore.closeAddPartyModal">
      <div class="w-full max-w-lg bg-white dark:bg-[#1e2530] rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-700 flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-150 relative">
        
        <!-- Header matching Screenshot media_1795373489375.png -->
        <div class="px-6 py-4 bg-white dark:bg-[#1e2530] border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div class="flex items-center gap-2">
            <UserPlus :size="18" class="text-slate-800 dark:text-white" />
            <h3 class="font-bold text-base text-slate-900 dark:text-white">Add New Party</h3>
          </div>
          <button @click="uiStore.closeAddPartyModal" class="text-slate-400 hover:text-slate-600 dark:hover:text-white text-lg font-bold cursor-pointer">✕</button>
        </div>

        <!-- Form Body -->
        <form @submit.prevent="handleSaveNewParty" class="flex flex-col flex-1 overflow-hidden m-0">
          <div class="p-6 space-y-4 text-xs bg-white dark:bg-[#1e2530] flex-1 min-h-0 overflow-y-auto custom-scrollbar">
            
            <!-- PARTY NAME * -->
            <div>
              <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Party Name *</label>
              <input
                v-model="newPartyForm.name"
                type="text"
                required
                placeholder="e.g. HOSPITEX RAWALPINDI"
                class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500 placeholder:text-slate-400"
              />
            </div>

            <!-- PARTY TYPE & BRANCH / CITY -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Party Type</label>
                <select
                  v-model="newPartyForm.type"
                  class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500 cursor-pointer"
                >
                  <optgroup label="Sales Parties (Customers)">
                    <option value="Customer (Debtor)">Customer (Debtor)</option>
                    <option value="Hospital / Clinic">Hospital / Clinic</option>
                    <option value="Diagnostic Center / Lab">Diagnostic Center / Lab</option>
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
                <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider flex items-center justify-between">
                  <span>Branch / City</span>
                  <span v-if="!authStore.isSuperAdmin" class="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">🔒 Locked</span>
                </label>
                <div
                  v-if="!authStore.isSuperAdmin"
                  class="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-white font-bold text-xs flex items-center justify-between select-none cursor-not-allowed"
                >
                  <span>📍 {{ authStore.userBranch || 'Peshawar' }}</span>
                  <span class="badge badge-success text-[10px] py-0 px-1.5 font-mono">Assigned</span>
                </div>
                <select
                  v-else
                  v-model="newPartyForm.city"
                  class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500 cursor-pointer"
                >
                  <option value="Peshawar">Peshawar</option>
                  <option value="Peshawar Workshop">Peshawar Workshop</option>
                  <option value="Lahore">Lahore</option>
                  <option value="Multan">Multan</option>
                  <option value="Islamabad">Islamabad</option>
                  <option value="Karachi">Karachi</option>
                </select>
              </div>
            </div>

            <!-- PHONE NUMBER & EMAIL -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Phone Number</label>
                <input
                  v-model="newPartyForm.phone"
                  type="text"
                  placeholder="+92 300 1234567"
                  class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500 placeholder:text-slate-400"
                />
              </div>
              <div>
                <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Email</label>
                <input
                  v-model="newPartyForm.email"
                  type="email"
                  placeholder="accounts@clinic.com"
                  class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500 placeholder:text-slate-400"
                />
              </div>
            </div>

            <!-- CREDIT LIMIT (PKR) & OPENING BALANCE (PKR) -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Credit Limit (PKR)</label>
                <input
                  v-model.number="newPartyForm.creditLimit"
                  type="number"
                  step="100000"
                  placeholder="1000000"
                  class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500 placeholder:text-slate-400"
                />
              </div>
              <div>
                <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Opening Balance (PKR)</label>
                <input
                  v-model.number="newPartyForm.openingBalance"
                  type="number"
                  placeholder="0"
                  class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white font-mono font-bold text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500 placeholder:text-slate-400"
                />
              </div>
            </div>

            <!-- ADDRESS / NOTES -->
            <div>
              <label class="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">Address / Notes</label>
              <textarea
                v-model="newPartyForm.address"
                rows="3"
                placeholder="Full clinic address..."
                class="w-full rounded-lg px-3.5 py-2.5 bg-slate-50 dark:bg-[#1e293b] text-slate-900 dark:text-white text-xs border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-teal-500 placeholder:text-slate-400 resize-none"
              ></textarea>
            </div>
          </div>

          <!-- Footer matching Screenshot media_1795373489375.png -->
          <div class="px-6 py-4 bg-slate-50 dark:bg-[#090d16] border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="button"
              @click="uiStore.closeAddPartyModal"
              class="px-5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 font-bold text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="px-6 py-2 rounded-lg bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 font-black text-xs shadow-sm hover:shadow transition-all cursor-pointer"
            >
              Save Party
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════════════════
      8. ADD EQUIPMENT MODAL
    ══════════════════════════════════════════════════════════════ -->
    <AddEquipmentModal :show="uiStore.showAddEquipmentModal" @close="uiStore.closeAddEquipmentModal" />
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useUiStore } from '@/stores/uiStore'
import { useDataStore } from '@/stores/dataStore'
import { useAuthStore } from '@/stores/authStore'
import { getCustomItemCode, getCustomCode } from '@/utils/itemDisplay'
import AddEquipmentModal from '@/components/AddEquipmentModal.vue'
import {
  Truck,
  ArrowUpRight,
  Receipt,
  RotateCcw,
  ArrowRightLeft,
  Users,
  UserPlus,
  Check,
  Printer,
  Search,
  ChevronDown,
  Plus,
  MapPin,
  Trash2,
  Camera,
  Layers
} from 'lucide-vue-next'

const uiStore = useUiStore()
const dataStore = useDataStore()
const authStore = useAuthStore()

const dcCustHighlight = ref(0)
const dcProdHighlight = ref(0)
const srCustHighlight = ref(0)
const srInvHighlight = ref(0)
const srBlHighlight = ref(0)
const srProdHighlight = ref(0)
const prSuppHighlight = ref(0)
const prBlHighlight = ref(0)
const prProdHighlight = ref(0)

function onSaleReturnProductInput(row, idx) {
  if (!row) return
  const typed = String(row.itemDescription || '').trim()
  activeSrComboboxIndex.value = typed.length > 0 ? idx : null
  isSrCustomerDropdownOpen.value = false
  isSrInvoiceDropdownOpen.value = false
  isSrBlDropdownOpen.value = false
  if (!typed) {
    row.productId = ''
    row.sku = ''
    row.serials = []
    row.availableSerialsList = []
    row.qty = 0
    row.unitCost = 0
    saleReturnForm.value.refundAmount = saleReturnTotalAmount.value
  }
}

function onSelectSaleReturnProductItem(row, p) {
  if (!row || !p) return
  row.productId = p.id || ''
  row.itemDescription = p.name || ''
  row.sku = p.sku || ''
  row.unitCost = Number(p.salePrice || p.sellingPrice || row.unitCost || 0)

  const targetCustomerLower = String(saleReturnForm.value.customer || '').trim().toLowerCase()
  const targetInvLower = String(saleReturnForm.value.invoiceNo || '').trim().toLowerCase()
  const matchedSerials = (targetCustomerLower || targetInvLower)
    ? (dataStore.serials || []).filter(s => {
        if (s.status && s.status !== 'Sold') return false
        const matchesProd =
          (p.id && s.productId === p.id) ||
          (p.sku && s.sku && String(s.sku).trim().toLowerCase() === String(p.sku).trim().toLowerCase()) ||
          (p.name && s.productName && String(s.productName).trim().toLowerCase() === String(p.name).trim().toLowerCase())
        if (!matchesProd) return false
        if (targetInvLower) {
          return String(s.invoiceNo || '').trim().toLowerCase() === targetInvLower
        }
        return String(s.customer || '').trim().toLowerCase() === targetCustomerLower
      })
    : []

  row.availableSerialsList = matchedSerials.map(s => ({
    serialCode: s.serialCode,
    machineCode: s.machineCode || s.serialCode
  }))
  if (row.availableSerialsList.length > 0) {
    row.serials = row.availableSerialsList.slice(0, 1)
    row.qty = row.serials.length
  } else {
    row.serials = []
    row.qty = Number(row.qty) > 0 ? Number(row.qty) : 1
  }
  saleReturnForm.value.refundAmount = saleReturnTotalAmount.value
  activeSrComboboxIndex.value = null
}

function handleQuickDropdownKeydown(e, isOpen, list, curIdx, setIdx, keyPrefix, onPick, onClose) {
  if (!isOpen) return
  const arr = Array.isArray(list) ? list : []
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    e.stopPropagation()
    if (arr.length === 0) return
    const next = (curIdx + 1) % arr.length
    setIdx(next)
    setTimeout(() => {
      const el = document.querySelector(`[data-qa-opt="${keyPrefix}-${next}"]`)
      if (el) el.scrollIntoView({ block: 'nearest' })
    }, 0)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    e.stopPropagation()
    if (arr.length === 0) return
    const next = (curIdx - 1 + arr.length) % arr.length
    setIdx(next)
    setTimeout(() => {
      const el = document.querySelector(`[data-qa-opt="${keyPrefix}-${next}"]`)
      if (el) el.scrollIntoView({ block: 'nearest' })
    }, 0)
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

function handleQuickModalTableArrowNav(e) {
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

// 1. Delivery Challan Form & Line Items
const dcForm = ref({
  dcNumber: `DC-2026-${String(Math.floor(Math.random() * 900) + 100)}`,
  deliveryDate: new Date().toISOString().substring(0, 10),
  blNumber: '',
  supplierName: '',
  customer: '',
  branch: authStore.userBranch || 'Peshawar',
  vehicleNo: '',
  itemDescription: '',
  qty: 1,
  serials: '',
  deliveryAddress: '',
  remarks: ''
})

function createBlankDcRow() {
  return {
    id: `dc_row_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
    productId: '',
    productObj: null,
    supplierName: '',
    itemDescription: '',
    serials: [],
    availableSerialsList: [],
    qty: 1,
    vehicleNo: ''
  }
}

const dcRows = ref([createBlankDcRow()])

const showDcSerialModal = ref(false)
const activeDcSerialRowIndex = ref(0)
const dcNewMachineCode = ref('')
const dcNewSerialCode = ref('')

const activeDcSerialRow = computed(() => dcRows.value[activeDcSerialRowIndex.value] || null)

function normalizeDcSerialEntry(s) {
  if (!s) return null
  if (typeof s === 'string') {
    const trimmed = s.trim()
    if (!trimmed) return null
    if (trimmed.includes('|')) {
      const parts = trimmed.split('|').map(x => x.trim())
      return { machineCode: parts[0] || '', serialCode: parts[1] || parts[0] }
    }
    return { serialCode: trimmed, machineCode: '' }
  }
  if (typeof s === 'object') {
    const code = String(s.serialCode || s.code || s.serialNumber || '').trim()
    const mCode = String(s.machineCode || '').trim()
    if (!code && !mCode) return null
    return { serialCode: code || mCode, machineCode: mCode }
  }
  return null
}

function formatDcRowSerialsText(row) {
  if (!row) return ''
  if (typeof row.serials === 'string') return row.serials
  if (!Array.isArray(row.serials) || row.serials.length === 0) return ''
  return row.serials.map(s => {
    const obj = normalizeDcSerialEntry(s)
    if (!obj) return ''
    return obj.machineCode && obj.machineCode !== obj.serialCode
      ? `${obj.machineCode} | ${obj.serialCode}`
      : obj.serialCode
  }).filter(Boolean).join(', ')
}

const availableSerialsForActiveDcRow = computed(() => {
  const row = activeDcSerialRow.value
  if (!row) return []
  const map = new Map()
  const addUnit = (u) => {
    const norm = normalizeDcSerialEntry(u)
    if (!norm || !norm.serialCode) return
    const key = norm.serialCode.toLowerCase()
    if (!map.has(key)) {
      map.set(key, norm)
    } else if (norm.machineCode && !map.get(key).machineCode) {
      map.set(key, norm)
    }
  }
  ;(row.availableSerialsList || []).forEach(addUnit)
  const prod = row.productObj
  const branch = dcForm.value.branch || authStore.userBranch || ''
  ;(dataStore.serials || []).forEach(s => {
    if (!s || s.status === 'Sold') return
    const matchesProd =
      (row.productId && s.productId === row.productId) ||
      (prod?.sku && s.sku && String(s.sku).toLowerCase() === String(prod.sku).toLowerCase()) ||
      (row.itemDescription && s.productName && String(s.productName).toLowerCase() === String(row.itemDescription).toLowerCase())
    if (!matchesProd) return
    if (branch && branch !== 'All' && !dataStore.matchesBranch(s.allocationCity || s.branch, branch)) return
    addUnit(s)
  })
  return Array.from(map.values())
})

function openDcSerialModal(idx) {
  activeDcSerialRowIndex.value = idx
  const row = dcRows.value[idx]
  if (row && !Array.isArray(row.serials)) {
    const parsed = typeof row.serials === 'string' && row.serials.trim()
      ? row.serials.split(',').map(normalizeDcSerialEntry).filter(Boolean)
      : []
    row.serials = parsed
  }
  dcNewMachineCode.value = ''
  dcNewSerialCode.value = ''
  showDcSerialModal.value = true
}

function closeDcSerialModal() {
  showDcSerialModal.value = false
}

function commitDcSerial() {
  const code = dcNewSerialCode.value.trim()
  const m = dcNewMachineCode.value.trim()
  if (!code && !m) return
  if (!activeDcSerialRow.value) return
  if (!Array.isArray(activeDcSerialRow.value.serials)) activeDcSerialRow.value.serials = []
  const finalCode = code || m
  const exists = activeDcSerialRow.value.serials.some(
    s => String(s.serialCode || '').toLowerCase() === finalCode.toLowerCase()
  )
  if (!exists) {
    activeDcSerialRow.value.serials.push({
      serialCode: finalCode,
      machineCode: m || ''
    })
  }
  if (activeDcSerialRow.value.serials.length > (Number(activeDcSerialRow.value.qty) || 0)) {
    activeDcSerialRow.value.qty = activeDcSerialRow.value.serials.length
  }
  dcNewSerialCode.value = ''
  dcNewMachineCode.value = ''
}

function removeDcSerial(sIdx) {
  if (activeDcSerialRow.value && Array.isArray(activeDcSerialRow.value.serials)) {
    activeDcSerialRow.value.serials.splice(sIdx, 1)
  }
}

function isDcSerialSelected(unit) {
  if (!activeDcSerialRow.value || !Array.isArray(activeDcSerialRow.value.serials)) return false
  return activeDcSerialRow.value.serials.some(
    s => String(s.serialCode || '').toLowerCase() === String(unit.serialCode || '').toLowerCase()
  )
}

function toggleDcSerialUnit(unit) {
  if (!activeDcSerialRow.value) return
  if (!Array.isArray(activeDcSerialRow.value.serials)) activeDcSerialRow.value.serials = []
  const idx = activeDcSerialRow.value.serials.findIndex(
    s => String(s.serialCode || '').toLowerCase() === String(unit.serialCode || '').toLowerCase()
  )
  if (idx !== -1) {
    activeDcSerialRow.value.serials.splice(idx, 1)
  } else {
    activeDcSerialRow.value.serials.push({
      serialCode: unit.serialCode,
      machineCode: unit.machineCode || ''
    })
    if (activeDcSerialRow.value.serials.length > (Number(activeDcSerialRow.value.qty) || 0)) {
      activeDcSerialRow.value.qty = activeDcSerialRow.value.serials.length
    }
  }
}

const allDcSuppliers = computed(() => {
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

function resetDcItemsAndBlFields() {
  dcForm.value.blNumber = ''
  dcForm.value.supplierName = ''
  dcForm.value.itemDescription = ''
  dcForm.value.serials = ''
  dcForm.value.qty = 1
  dcForm.value.vehicleNo = ''
  dcRows.value = [createBlankDcRow()]
  activeDcComboboxIndex.value = null
}

function addDcRow() {
  dcRows.value.push(createBlankDcRow())
}

function removeDcRow(idx) {
  if (dcRows.value.length > 1) {
    dcRows.value.splice(idx, 1)
    const hasAnyFilled = dcRows.value.some(r => r.productId || (r.itemDescription || '').trim())
    if (!hasAnyFilled) {
      resetDcItemsAndBlFields()
    }
  } else {
    resetDcItemsAndBlFields()
  }
}

function clearDcProductRow(row, idx) {
  row.productId = ''
  row.productObj = null
  row.itemDescription = ''
  row.supplierName = ''
  row.serials = []
  row.availableSerialsList = []
  row.qty = 1
  row.vehicleNo = ''
  activeDcComboboxIndex.value = null
  const hasAnyFilled = dcRows.value.some(r => r.productId || (r.itemDescription || '').trim())
  if (!hasAnyFilled) {
    resetDcItemsAndBlFields()
  }
}

function onDcProductInput(row, idx) {
  isDcCustomerDropdownOpen.value = false
  isDcBlDropdownOpen.value = false
  const typed = String(row.itemDescription || '').trim()
  activeDcComboboxIndex.value = typed.length > 0 ? idx : null
  if (!typed) {
    clearDcProductRow(row, idx)
  }
}

const isDcBlDropdownOpen = ref(false)
const isDcCustomerDropdownOpen = ref(false)
const activeDcComboboxIndex = ref(null)

function getFilteredDcProducts(query) {
  const branch = dcForm.value.branch || authStore.userBranch || dataStore.currentActiveBranch || 'All'
  const prods = (dataStore.products || [])
    .map(p => ({ ...p, stockQty: dataStore.getProductBranchStock(p, branch) }))
    .filter(p => p.stockQty > 0)
  const parts = (dataStore.workshopSpareParts || [])
    .filter(sp => {
      const spQty = Number(sp.currentStock ?? sp.stockQty ?? 0)
      return spQty > 0 && (branch === 'All' || dataStore.matchesBranch(sp.branch || sp.allocationCity, branch))
    })
    .map(sp => ({
      id: 'part_' + (sp.partCode || sp.id || sp.partName),
      name: `⚙️ [SPARE PART] ${sp.partName || sp.name} (${sp.partCode || 'SP'})`,
      sku: sp.partCode || 'SP',
      category: 'Spare Part',
      stockQty: Number(sp.currentStock ?? sp.stockQty ?? 0),
      branch: sp.branch || sp.allocationCity,
      isSparePart: true
    }))
  const list = [...prods, ...parts]
  const q = String(query || '').trim().toLowerCase()
  if (!q) return list.slice(0, 50)
  const isExactSelected = list.some(p => (p.name || '').trim().toLowerCase() === q)
  if (isExactSelected) return list.slice(0, 50)
  return list.filter(p =>
    (p.name && p.name.toLowerCase().includes(q)) ||
    (p.sku && p.sku.toLowerCase().includes(q)) ||
    (p.category && p.category.toLowerCase().includes(q)) ||
    (p.containerNo && p.containerNo.toLowerCase().includes(q)) ||
    (p.blNumber && p.blNumber.toLowerCase().includes(q))
  ).slice(0, 50)
}

function onSelectDcProductItem(row, p) {
  row.productId = p.id
  row.itemDescription = p.name
  row.productObj = p
  row.qty = Number(row.qty || 1) > 0 ? Number(row.qty || 1) : 1
  activeDcComboboxIndex.value = null

  // Auto-detect & Select Origin BL Consignment
  let foundBL = p.blNumber || p.containerNo || ''
  if (!foundBL) {
    const matchedSerial = (dataStore.serials || []).find(s =>
      (s.productId === p.id || (s.sku && p.sku && String(s.sku).toUpperCase() === String(p.sku).toUpperCase())) &&
      (s.blNumber || s.containerNo)
    )
    if (matchedSerial) foundBL = matchedSerial.blNumber || matchedSerial.containerNo
  }
  if (!foundBL) {
    const matchedBL = (dataStore.blList || []).find(bl =>
      (bl.items || []).some(it =>
        it.productId === p.id ||
        (it.sku && p.sku && String(it.sku).toUpperCase() === String(p.sku).toUpperCase()) ||
        (it.name && p.name && String(it.name).toLowerCase() === String(p.name).toLowerCase())
      )
    )
    if (matchedBL) foundBL = matchedBL.blNumber || matchedBL.containerNo
  }

  if (foundBL) {
    dcForm.value.blNumber = foundBL
    const matchedBlDoc = (dataStore.blList || []).find(bl =>
      String(bl.blNumber || bl.containerNo || '').trim().toLowerCase() === String(foundBL).trim().toLowerCase()
    )
    if (matchedBlDoc) {
      const suppName = (matchedBlDoc.supplierName || matchedBlDoc.supplier || matchedBlDoc.companyName || '').trim()
      if (suppName) {
        dcForm.value.supplierName = suppName
        row.supplierName = suppName
      }
    }
  }

  // Pre-fill available serial & machine code if in stock
  const availSerials = (dataStore.serials || []).filter(s =>
    (s.productId === p.id || (s.sku && p.sku && s.sku === p.sku)) && s.status !== 'Sold'
  )
  row.availableSerialsList = availSerials.map(normalizeDcSerialEntry).filter(Boolean)
  if (!Array.isArray(row.serials)) row.serials = []
  if (row.availableSerialsList.length > 0 && row.serials.length === 0) {
    row.serials = row.availableSerialsList.slice(0, 1).map(u => ({ ...u }))
  }
}

function applyBlDataToDcModal(bl, forcePopulateRows = false) {
  if (!bl) {
    resetDcItemsAndBlFields()
    return
  }
  const blNo = bl.blNumber || bl.containerNo || ''
  const suppName = (bl.supplierName || bl.supplier || bl.companyName || '').trim()
  const blParty = (bl.customer || bl.customerName || (Array.isArray(bl.customers) ? bl.customers.filter(Boolean).join(', ') : '') || '').trim()

  dcForm.value.blNumber = blNo
  dcForm.value.supplierName = suppName
  if (blParty) {
    const primaryParty = blParty.split(',')[0].trim()
    if (primaryParty && (!dcForm.value.customer || forcePopulateRows)) {
      dcForm.value.customer = primaryParty
    }
    const custMatch = (dataStore.customers || []).find(c => (c.name || '').trim().toLowerCase() === primaryParty.toLowerCase())
    if (custMatch?.address && !dcForm.value.deliveryAddress) {
      dcForm.value.deliveryAddress = custMatch.address
    }
  }
  if (bl.branch && authStore.isSuperAdmin) {
    dcForm.value.branch = bl.branch
  }

  const branch = dcForm.value.branch || bl.branch || authStore.userBranch || 'All'
  const blItems = Array.isArray(bl.items) && bl.items.length > 0 ? bl.items : []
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
      const prodWithStock = prod ? { ...prod, stockQty: dataStore.getProductBranchStock(prod, branch) } : null
      const serialObjs = (it.serials || it.serialNumbers || []).map(normalizeDcSerialEntry).filter(Boolean)
      resolvedRows.push({
        id: `dc_row_bl_${Date.now()}_${idx}`,
        productId: prod?.id || it.productId || '',
        productObj: prodWithStock,
        supplierName: (it.supplierName || suppName || '').trim(),
        itemDescription: pName,
        serials: serialObjs,
        availableSerialsList: serialObjs.map(u => ({ ...u })),
        qty: Number(it.qty || it.quantity || serialObjs.length || 1),
        vehicleNo: ''
      })
    })
  }

  const hasFilledRows = dcRows.value.some(r => r.productId || (r.itemDescription || '').trim())
  if (resolvedRows.length > 0 && (forcePopulateRows || !hasFilledRows)) {
    dcRows.value = resolvedRows
  }
}

function selectDcBlNumber(blOrStr) {
  isDcBlDropdownOpen.value = false
  if (blOrStr && typeof blOrStr === 'object') {
    applyBlDataToDcModal(blOrStr, true)
    return
  }
  const blNo = String(blOrStr || '').trim()
  if (!blNo) {
    resetDcItemsAndBlFields()
    return
  }
  dcForm.value.blNumber = blNo
  const matched = (dataStore.blList || []).find(bl =>
    String(bl.blNumber || bl.containerNo || '').trim().toLowerCase() === blNo.toLowerCase()
  )
  if (matched) applyBlDataToDcModal(matched, true)
}

function onDcBlNumberInput() {
  const q = String(dcForm.value.blNumber || '').trim()
  isDcBlDropdownOpen.value = q.length > 0
  isDcCustomerDropdownOpen.value = false
  if (!q) {
    resetDcItemsAndBlFields()
    return
  }
  const exactMatch = (dataStore.blList || []).find(bl =>
    String(bl.blNumber || bl.containerNo || '').trim().toLowerCase() === q.toLowerCase()
  )
  if (exactMatch) {
    applyBlDataToDcModal(exactMatch, true)
  }
}

function clearDcBlNumber() {
  resetDcItemsAndBlFields()
  isDcBlDropdownOpen.value = false
}

const filteredDcCustomers = computed(() => {
  const raw = String(dcForm.value.customer || '').trim()
  const q = raw.replace(/\s+/g, ' ').toLowerCase()
  const list = dataStore.customers || []
  if (!q) return list
  const isExactSelected = list.some(c => String(c.name || '').replace(/\s+/g, ' ').toLowerCase() === q)
  if (isExactSelected) return list
  return list.filter(c => {
    const cName = String(c.name || '').replace(/\s+/g, ' ').toLowerCase()
    const cPhone = String(c.phone || '').toLowerCase()
    const cCity = String(c.city || c.branch || '').toLowerCase()
    return cName.includes(q) || cPhone.includes(q) || cCity.includes(q)
  })
})

const filteredDcBlList = computed(() => {
  const q = String(dcForm.value.blNumber || '').trim().toLowerCase()
  const list = dataStore.blList || []
  if (!q) return list
  const isExactSelected = list.some(bl => String(bl.blNumber || '').trim().toLowerCase() === q)
  if (isExactSelected) return list
  return list.filter(bl =>
    (bl.blNumber && bl.blNumber.toLowerCase().includes(q)) ||
    (bl.supplierName && bl.supplierName.toLowerCase().includes(q)) ||
    (bl.customer && bl.customer.toLowerCase().includes(q)) ||
    (bl.branch && bl.branch.toLowerCase().includes(q))
  )
})

function onDcCustomerInput() {
  const typed = String(dcForm.value.customer || '').trim()
  isDcCustomerDropdownOpen.value = typed.length > 0
  isDcBlDropdownOpen.value = false
  if (!typed) {
    dcForm.value.deliveryAddress = ''
    resetDcItemsAndBlFields()
  }
}

function clearDcCustomerSelection() {
  dcForm.value.customer = ''
  dcForm.value.deliveryAddress = ''
  isDcCustomerDropdownOpen.value = false
  resetDcItemsAndBlFields()
}

function selectDcCustomer(c) {
  const prevCustomer = String(dcForm.value.customer || '').trim().toLowerCase()
  const nextCustomer = String(c?.name || '').trim().toLowerCase()
  dcForm.value.customer = c.name
  isDcCustomerDropdownOpen.value = false
  if (prevCustomer !== nextCustomer) {
    dcForm.value.deliveryAddress = c.address || ''
    if (authStore.isSuperAdmin && c.branch) {
      dcForm.value.branch = c.branch
    }
    resetDcItemsAndBlFields()
  }
  onDcCustomerChange()
}

function onDcCustomerChange() {
  const rawCustomer = String(dcForm.value.customer || '').trim()
  if (!rawCustomer) {
    dcForm.value.deliveryAddress = ''
    resetDcItemsAndBlFields()
    return
  }

  // Normalize whitespace: replace multiple consecutive spaces with a single space
  const cleanQ = rawCustomer.replace(/\s+/g, ' ').toLowerCase()

  // 1. Auto-fill delivery address from customer record (strict or normalized match)
  const customerRecord = (dataStore.customers || []).find(c => {
    if (!c || !c.name) return false
    const cNorm = c.name.replace(/\s+/g, ' ').toLowerCase()
    return cNorm === cleanQ || cleanQ.includes(cNorm) || cNorm.includes(cleanQ)
  })

  if (customerRecord) {
    dcForm.value.customer = customerRecord.name
    if (customerRecord.address) {
      dcForm.value.deliveryAddress = customerRecord.address
    }
    if (customerRecord.branch && authStore.isSuperAdmin) {
      dcForm.value.branch = customerRecord.branch
    }
  }

  // 2. Find matching sales invoices for this customer (normalized search)
  const customerSales = (dataStore.salesInvoices || [])
    .filter(inv => {
      if (!inv) return false
      const invCust = String(inv.customer || inv.customerName || inv.party || '').replace(/\s+/g, ' ').toLowerCase()
      const invNo = String(inv.invoiceNo || inv.id || '').toLowerCase()
      return invCust === cleanQ ||
        cleanQ.includes(invCust) ||
        (invCust && invCust.includes(cleanQ)) ||
        (invNo && cleanQ.includes(invNo))
    })
    .sort((a, b) => new Date(b.date || b.createdAt || 0) - new Date(a.date || a.createdAt || 0))

  if (customerSales.length > 0) {
    const lastSale = customerSales[0]
    if (lastSale.blNumber) dcForm.value.blNumber = lastSale.blNumber
    if (lastSale.supplierName || lastSale.blSupplierName) dcForm.value.supplierName = lastSale.supplierName || lastSale.blSupplierName
    if (lastSale.branch && authStore.isSuperAdmin) dcForm.value.branch = lastSale.branch
    if ((lastSale.deliveryAddress || lastSale.address) && !dcForm.value.deliveryAddress) {
      dcForm.value.deliveryAddress = lastSale.deliveryAddress || lastSale.address
    }

    const branch = dcForm.value.branch || authStore.userBranch || 'All'
    const saleItems = lastSale.items || []
    if (saleItems.length > 0) {
      dcRows.value = saleItems.map((it, idx) => {
        const prod = (dataStore.products || []).find(p => p.id === it.productId || p.sku === it.sku || p.name === it.productName)
        const prodWithStock = prod ? { ...prod, stockQty: dataStore.getProductBranchStock(prod, branch) } : null
        const serialObjs = (it.serials || it.serialNumbers || []).map(normalizeDcSerialEntry).filter(Boolean)
        if (serialObjs.length === 0 && prod) {
          const matchedSerials = (dataStore.serials || []).filter(s => (s.productId === prod.id || s.sku === prod.sku))
          matchedSerials.slice(0, Number(it.qty || 1)).forEach(s => {
            const norm = normalizeDcSerialEntry(s)
            if (norm) serialObjs.push(norm)
          })
        }
        return {
          id: `dc_row_${Date.now()}_${idx}`,
          productId: prod?.id || it.productId || '',
          productObj: prodWithStock,
          supplierName: (it.supplierName || dcForm.value.supplierName || '').trim(),
          itemDescription: it.productName || it.name || it.description || (prod ? prod.name : ''),
          serials: serialObjs,
          availableSerialsList: serialObjs.map(u => ({ ...u })),
          qty: Number(it.qty || it.quantity || serialObjs.length || 1),
          vehicleNo: lastSale.vehicleNo || it.vehicleNo || dcForm.value.vehicleNo || ''
        }
      })

      const firstRow = dcRows.value[0]
      dcForm.value.itemDescription = firstRow.itemDescription
      dcForm.value.serials = formatDcRowSerialsText(firstRow)
      dcForm.value.qty = firstRow.qty
      if (firstRow.vehicleNo) dcForm.value.vehicleNo = firstRow.vehicleNo
    }
  } else if (dataStore.blList && dataStore.blList.length > 0) {
    // No past sale found — check if an Origin BL belongs to this customer and populate its products & supplier
    const matchedBl = dataStore.blList.find(b => {
      const blParties = [
        b.customer,
        b.customerName,
        ...(Array.isArray(b.customers) ? b.customers : [])
      ].filter(Boolean).map(p => String(p).replace(/\s+/g, ' ').trim().toLowerCase())
      return blParties.includes(cleanQ)
    })
    if (matchedBl) {
      applyBlDataToDcModal(matchedBl, true)
    }
  }
}

function handleSaveDeliveryChallan() {
  uiStore.showToast(`Delivery Challan ${dcForm.value.dcNumber} issued successfully!`, 'success')
  uiStore.closeDeliveryChallanModal()
}

function handlePrintDeliveryChallan() {
  const printWindow = window.open('', '_blank')
  if (!printWindow) {
    uiStore.showToast('Please allow popups to print Delivery Challan', 'warning')
    return
  }

  const rowsHtml = dcRows.value.map((row, idx) => `
    <tr>
      <td style="text-align: center;">${idx + 1}</td>
      <td><strong>${row.itemDescription || 'Equipment'}</strong></td>
      <td><code>${formatDcRowSerialsText(row) || 'N/A'}</code></td>
      <td style="text-align: center; font-weight: bold;">${row.qty || 1}</td>
      <td>${row.vehicleNo || dcForm.value.vehicleNo || 'Self Dispatch'}</td>
    </tr>
  `).join('')

  printWindow.document.write(`
    <html>
      <head>
        <title>Delivery Challan - ${dcForm.value.dcNumber}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 24px; color: #1e293b; }
          .header { display: flex; justify-content: space-between; border-bottom: 2px solid #0d9488; padding-bottom: 12px; margin-bottom: 20px; }
          .title { font-size: 20px; font-weight: bold; color: #0d9488; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 20px; font-size: 13px; }
          table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
          th, td { border: 1px solid #cbd5e1; padding: 8px 12px; text-align: left; }
          th { background: #f8fafc; font-weight: bold; }
          .footer { margin-top: 40px; display: flex; justify-content: space-between; font-size: 12px; border-top: 1px dashed #cbd5e1; padding-top: 16px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="title">MedImage ERP — Delivery Challan (DC)</div>
            <div style="font-size: 12px; color: #64748b;">Medical Equipment Sales & Dispatch Division</div>
          </div>
          <div style="text-align: right; font-size: 13px;">
            <div>Challan #: <strong>${dcForm.value.dcNumber}</strong></div>
            <div>Date: <strong>${dcForm.value.deliveryDate}</strong></div>
            ${dcForm.value.blNumber ? `<div>Origin BL: <strong>${dcForm.value.blNumber}</strong></div>` : ''}
          </div>
        </div>
        <div class="grid">
          <div>
            <div><strong>Consignee / Customer:</strong> ${dcForm.value.customer}</div>
            <div><strong>Delivery Facility:</strong> ${dcForm.value.deliveryAddress || 'Customer Premises'}</div>
          </div>
          <div>
            <div><strong>Vehicle / Driver:</strong> ${dcForm.value.vehicleNo || 'Self Dispatch'}</div>
            <div><strong>Dispatch Branch:</strong> ${dcForm.value.branch || authStore.userBranch || 'Peshawar'} Depot</div>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th style="width: 40px; text-align: center;">#</th>
              <th>Item / Equipment Description</th>
              <th>Serial Numbers &amp; Machine Codes</th>
              <th style="text-align: center; width: 60px;">Qty</th>
              <th>Vehicle / Courier</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
        <div style="margin-top: 16px; font-size: 12px; color: #475569;">
          <strong>Remarks:</strong> ${dcForm.value.remarks || 'Received equipment in sealed and operational condition.'}
        </div>
        <div class="footer">
          <div>Prepared By: <strong>${authStore.user?.name || 'Administrator'}</strong></div>
          <div>Receiver's Signature & Stamp: _______________________</div>
        </div>
      </body>
    </html>
  `)
  printWindow.document.close()
  printWindow.focus()
  setTimeout(() => printWindow.print(), 300)
}

function getQuickActionDefaultBranch() {
  if (authStore.isSuperAdmin) {
    return (dataStore.currentActiveBranch && dataStore.currentActiveBranch !== 'All')
      ? dataStore.currentActiveBranch
      : (authStore.userBranch || 'Peshawar')
  }
  return authStore.userBranch || 'Peshawar'
}

// 2. Payment Out Form
const paymentOutForm = ref({
  payee: '',
  amount: null,
  paymentDate: new Date().toISOString().substring(0, 10),
  paymentMethod: 'Cash Payment',
  category: 'Vendor Payment',
  branch: getQuickActionDefaultBranch(),
  description: ''
})

watch(() => uiStore.showPaymentOutModal, (isOpen) => {
  if (isOpen) {
    paymentOutForm.value.branch = getQuickActionDefaultBranch()
  }
})

async function handleSavePaymentOut() {
  if (!paymentOutForm.value.payee || !paymentOutForm.value.amount) return
  await dataStore.recordPaymentOut({
    payee: paymentOutForm.value.payee,
    amount: paymentOutForm.value.amount,
    paymentDate: paymentOutForm.value.paymentDate,
    paymentMethod: paymentOutForm.value.paymentMethod,
    paymentType: paymentOutForm.value.paymentMethod,
    category: paymentOutForm.value.category,
    branch: paymentOutForm.value.branch || getQuickActionDefaultBranch(),
    description: paymentOutForm.value.description
  }, authStore.user)
  uiStore.showToast(`Payment Out of PKR ${Number(paymentOutForm.value.amount).toLocaleString()} recorded!`, 'success')
  uiStore.closePaymentOutModal()
}

// 3. Payment In Form
const paymentInForm = ref({
  customer: '',
  amount: null,
  paymentDate: new Date().toISOString().substring(0, 10),
  paymentMethod: 'Cash Payment',
  branch: getQuickActionDefaultBranch(),
  description: ''
})

watch(() => uiStore.showPaymentInModal, (isOpen) => {
  if (isOpen) {
    paymentInForm.value.branch = getQuickActionDefaultBranch()
  }
})

async function handleSavePaymentIn() {
  if (!paymentInForm.value.customer || !paymentInForm.value.amount) return
  await dataStore.recordPaymentIn({
    customer: paymentInForm.value.customer,
    amount: paymentInForm.value.amount,
    paymentDate: paymentInForm.value.paymentDate,
    paymentType: paymentInForm.value.paymentMethod,
    paymentMethod: paymentInForm.value.paymentMethod,
    branch: paymentInForm.value.branch,
    description: paymentInForm.value.description
  }, authStore.user)
  uiStore.showToast(`Payment In of PKR ${Number(paymentInForm.value.amount).toLocaleString()} received!`, 'success')
  uiStore.closePaymentInModal()
}

// 4. Sale Return Form & Line Items
const saleReturnForm = ref({
  customer: '',
  invoiceNo: '',
  blNumber: '',
  branch: authStore.userBranch || 'Peshawar',
  creditNoteNo: `CRN-2026-${String(Math.floor(Math.random() * 900) + 100)}`,
  returnDate: new Date().toISOString().substring(0, 10),
  refundAmount: 0,
  serialCode: '',
  reason: 'Customer Equipment Return'
})

const saleReturnRows = ref([
  {
    id: `sr_row_${Date.now()}`,
    productId: '',
    sku: '',
    itemDescription: '',
    serials: [],
    availableSerialsList: [],
    qty: 1,
    unitCost: 0
  }
])

const isSrCustomerDropdownOpen = ref(false)
const isSrInvoiceDropdownOpen = ref(false)
const isSrBlDropdownOpen = ref(false)
const activeSrComboboxIndex = ref(null)

// Dedicated Serial Modal State for Sale Return
const showSrSerialModal = ref(false)
const activeSrSerialRowIndex = ref(0)
const srNewMachineCode = ref('')
const srNewSerialCode = ref('')

const activeSrSerialRow = computed(() => saleReturnRows.value[activeSrSerialRowIndex.value] || null)

function openSrSerialModal(idx) {
  activeSrSerialRowIndex.value = idx
  srNewMachineCode.value = ''
  srNewSerialCode.value = ''
  showSrSerialModal.value = true
}

function closeSrSerialModal() {
  showSrSerialModal.value = false
}

function commitSrSerial() {
  const code = srNewSerialCode.value.trim()
  const m = srNewMachineCode.value.trim()
  if (!code && !m) return
  if (!activeSrSerialRow.value) return
  if (!Array.isArray(activeSrSerialRow.value.serials)) activeSrSerialRow.value.serials = []

  const exists = activeSrSerialRow.value.serials.some(s => s.serialCode === code || (m && s.machineCode === m))
  if (!exists) {
    activeSrSerialRow.value.serials.push({
      serialCode: code || m,
      machineCode: m || code
    })
  }
  activeSrSerialRow.value.qty = activeSrSerialRow.value.serials.length
  saleReturnForm.value.refundAmount = saleReturnTotalAmount.value
  srNewSerialCode.value = ''
  srNewMachineCode.value = ''
}

function removeSrSerial(sIdx) {
  if (activeSrSerialRow.value && activeSrSerialRow.value.serials) {
    activeSrSerialRow.value.serials.splice(sIdx, 1)
    activeSrSerialRow.value.qty = activeSrSerialRow.value.serials.length
    saleReturnForm.value.refundAmount = saleReturnTotalAmount.value
  }
}

function isSrSerialSelected(unit) {
  if (!activeSrSerialRow.value || !activeSrSerialRow.value.serials) return false
  return activeSrSerialRow.value.serials.some(s => s.serialCode === unit.serialCode)
}

function toggleSrSerialUnit(unit) {
  if (!activeSrSerialRow.value) return
  if (!Array.isArray(activeSrSerialRow.value.serials)) activeSrSerialRow.value.serials = []

  const idx = activeSrSerialRow.value.serials.findIndex(s => s.serialCode === unit.serialCode)
  if (idx !== -1) {
    activeSrSerialRow.value.serials.splice(idx, 1)
  } else {
    activeSrSerialRow.value.serials.push({
      serialCode: unit.serialCode,
      machineCode: unit.machineCode || unit.serialCode
    })
  }
  activeSrSerialRow.value.qty = activeSrSerialRow.value.serials.length
  saleReturnForm.value.refundAmount = saleReturnTotalAmount.value
}

function getPartyLiveBalance(partyName, fallbackBal = 0) {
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

const filteredSrCustomers = computed(() => {
  const raw = String(saleReturnForm.value.customer || '').trim()
  const q = raw.replace(/\s+/g, ' ').toLowerCase()
  const map = new Map()
  ;(dataStore.customers || []).forEach(c => {
    const n = String(c?.name || '').trim()
    if (n && !map.has(n.toLowerCase())) map.set(n.toLowerCase(), c)
  })
  ;(dataStore.salesInvoices || []).forEach(inv => {
    const n = String(inv.customer || inv.customerName || '').trim()
    if (n && !map.has(n.toLowerCase())) {
      map.set(n.toLowerCase(), { name: n, phone: inv.customerPhone || '', city: inv.branch || '', balance: 0 })
    }
  })
  const list = Array.from(map.values())
  if (!q) return list
  return list.filter(c => {
    const cName = String(c.name || '').replace(/\s+/g, ' ').toLowerCase()
    return cName.includes(q)
  })
})

const filteredSrInvoices = computed(() => {
  const q = String(saleReturnForm.value.invoiceNo || '').trim().toLowerCase()
  const custQ = String(saleReturnForm.value.customer || '').trim().replace(/\s+/g, ' ').toLowerCase()
  const list = dataStore.salesInvoices || []
  if (!q) {
    if (custQ) {
      const custMatched = list.filter(inv => {
        const invCust = String(inv.customer || inv.customerName || inv.party || '').trim().replace(/\s+/g, ' ').toLowerCase()
        return invCust === custQ
      })
      if (custMatched.length > 0) return custMatched.slice(0, 30)
    }
    return list.slice(0, 30)
  }
  return list.filter(inv =>
    (inv.invoiceNo && inv.invoiceNo.toLowerCase().includes(q)) ||
    (inv.customer && inv.customer.toLowerCase().includes(q)) ||
    (inv.customerName && inv.customerName.toLowerCase().includes(q))
  ).slice(0, 30)
})

const filteredSrBlList = computed(() => {
  const q = String(saleReturnForm.value.blNumber || '').trim().toLowerCase()
  const list = []
  const seen = new Set()
  const addBl = (blNo, supplierName = '', branch = '') => {
    const clean = String(blNo || '').trim()
    if (!clean) return
    const key = clean.toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      list.push({ blNumber: clean, supplierName, branch })
    }
  }
  ;(dataStore.blList || []).forEach(b => addBl(b.blNumber || b.containerNo, b.supplierName || b.supplier || '', b.branch || ''))
  ;(dataStore.salesInvoices || []).forEach(inv => addBl(inv.blNumber, inv.customer || inv.customerName || '', inv.branch || ''))
  ;(dataStore.containers || []).forEach(c => addBl(c.blNumber || c.containerNo, c.supplierName || '', c.branch || ''))
  ;(dataStore.serials || []).forEach(s => addBl(s.blNumber || s.containerNo, s.supplierName || s.customer || '', s.allocationCity || ''))
  if (!q) return list.slice(0, 30)
  return list.filter(bl =>
    bl.blNumber.toLowerCase().includes(q) ||
    (bl.supplierName && bl.supplierName.toLowerCase().includes(q))
  ).slice(0, 30)
})

const saleReturnTotalQty = computed(() => {
  return saleReturnRows.value.reduce((acc, r) => acc + Number(r.qty || 0), 0)
})

const saleReturnTotalAmount = computed(() => {
  return saleReturnRows.value.reduce((acc, r) => acc + (Number(r.qty || 0) * Number(r.unitCost || 0)), 0)
})

function addSaleReturnRow() {
  saleReturnRows.value.push({
    id: `sr_row_${Date.now()}_${Math.random()}`,
    productId: '',
    sku: '',
    itemDescription: '',
    serials: [],
    availableSerialsList: [],
    qty: 1,
    unitCost: 0
  })
}

function resetSaleReturnRows() {
  saleReturnRows.value = [{
    id: `sr_row_${Date.now()}_${Math.random()}`,
    productId: '',
    sku: '',
    itemDescription: '',
    serials: [],
    availableSerialsList: [],
    qty: 0,
    unitCost: 0
  }]
  saleReturnForm.value.refundAmount = 0
  activeSrComboboxIndex.value = null
}

function resetSaleReturnDependentFields() {
  saleReturnForm.value.invoiceNo = ''
  saleReturnForm.value.blNumber = ''
  saleReturnForm.value.refundAmount = 0
  saleReturnForm.value.serialCode = ''
  resetSaleReturnRows()
}

function resetSaleReturnModalState() {
  saleReturnForm.value = {
    customer: '',
    invoiceNo: '',
    blNumber: '',
    branch: authStore.userBranch || 'Peshawar',
    creditNoteNo: `CRN-2026-${String(Math.floor(Math.random() * 900) + 100)}`,
    returnDate: new Date().toISOString().substring(0, 10),
    refundAmount: 0,
    serialCode: '',
    reason: 'Customer Equipment Return'
  }
  isSrCustomerDropdownOpen.value = false
  isSrInvoiceDropdownOpen.value = false
  isSrBlDropdownOpen.value = false
  showSrSerialModal.value = false
  resetSaleReturnRows()
}

function clearSaleReturnCustomer() {
  saleReturnForm.value.customer = ''
  isSrCustomerDropdownOpen.value = false
  isSrInvoiceDropdownOpen.value = false
  isSrBlDropdownOpen.value = false
  resetSaleReturnDependentFields()
}

function clearSaleReturnInvoice() {
  saleReturnForm.value.invoiceNo = ''
  saleReturnForm.value.blNumber = ''
  saleReturnForm.value.refundAmount = 0
  isSrInvoiceDropdownOpen.value = false
  isSrBlDropdownOpen.value = false
  resetSaleReturnRows()
}

function clearSaleReturnBl() {
  saleReturnForm.value.blNumber = ''
  saleReturnForm.value.invoiceNo = ''
  saleReturnForm.value.refundAmount = 0
  isSrBlDropdownOpen.value = false
  isSrInvoiceDropdownOpen.value = false
  resetSaleReturnRows()
}

function clearSaleReturnProductRow(row) {
  if (!row) return
  row.productId = ''
  row.sku = ''
  row.itemDescription = ''
  row.serials = []
  row.availableSerialsList = []
  row.qty = 0
  row.unitCost = 0
  saleReturnForm.value.refundAmount = saleReturnTotalAmount.value
  activeSrComboboxIndex.value = null
}

function removeSaleReturnRow(idx) {
  if (saleReturnRows.value.length > 1) {
    saleReturnRows.value.splice(idx, 1)
    saleReturnForm.value.refundAmount = saleReturnTotalAmount.value
  } else {
    resetSaleReturnRows()
  }
}

function populateSaleReturnFromInvoice(inv) {
  if (!inv) return
  saleReturnForm.value.invoiceNo = inv.invoiceNo || ''
  if (inv.customer || inv.customerName) {
    saleReturnForm.value.customer = inv.customer || inv.customerName
  }
  if (inv.blNumber) {
    saleReturnForm.value.blNumber = inv.blNumber
  }

  const items = inv.items || []
  if (items.length > 0) {
    saleReturnRows.value = items.map((it, idx) => {
      const prod = (dataStore.products || []).find(p => p.id === it.productId || p.sku === it.sku || p.name === it.productName)
      
      let availableList = []
      if (it.serials && it.serials.length > 0) {
        availableList = it.serials.map(s => {
          if (typeof s === 'string') return { serialCode: s, machineCode: s }
          return {
            serialCode: s.serialCode || s.code || '',
            machineCode: s.machineCode || s.serialCode || s.code || ''
          }
        }).filter(s => s.serialCode)
      }

      // Strictly filter dataStore.serials to ONLY serials originally sold to this specific customer / invoice
      const targetCustomerLower = String(inv.customer || inv.customerName || saleReturnForm.value.customer || '').trim().toLowerCase()
      const matched = (dataStore.serials || []).filter(s => {
        const matchesInvoice = Boolean(inv.invoiceNo && s.invoiceNo && String(s.invoiceNo).trim().toLowerCase() === String(inv.invoiceNo).trim().toLowerCase())
        const matchesCustomer = Boolean(targetCustomerLower && s.customer && String(s.customer).trim().toLowerCase() === targetCustomerLower)
        if (!matchesInvoice && !matchesCustomer) return false
        const matchesProd =
          (it.productId && s.productId === it.productId) ||
          (it.sku && s.sku && String(s.sku).trim().toLowerCase() === String(it.sku).trim().toLowerCase()) ||
          (prod && (s.productId === prod.id || (prod.sku && s.sku === prod.sku))) ||
          (it.productName && s.productName && String(s.productName).trim().toLowerCase() === String(it.productName).trim().toLowerCase())
        return matchesProd
      })
      
      matched.forEach(m => {
        if (!availableList.some(a => a.serialCode === m.serialCode)) {
          availableList.push({
            serialCode: m.serialCode,
            machineCode: m.machineCode || m.serialCode
          })
        }
      })

      if (matched.length > 0 && matched[0].blNumber && !saleReturnForm.value.blNumber) {
        saleReturnForm.value.blNumber = matched[0].blNumber
      }

      // Default selected: first item (matching qty)
      const selectedSerials = availableList.slice(0, Number(it.qty || 1))

      return {
        id: `sr_row_${Date.now()}_${idx}`,
        productId: it.productId || prod?.id || '',
        sku: it.sku || prod?.sku || '',
        itemDescription: it.productName || it.name || prod?.name || 'Equipment Item',
        availableSerialsList: availableList,
        serials: selectedSerials,
        qty: Number(it.qty || it.quantity || 1),
        unitCost: Number(it.unitPrice || it.salePrice || (it.total ? it.total / (it.qty || 1) : 0) || 0)
      }
    })

    saleReturnForm.value.refundAmount = saleReturnTotalAmount.value
  }
}

function onSaleReturnCustomerInput() {
  const typed = String(saleReturnForm.value.customer || '').trim()
  isSrCustomerDropdownOpen.value = typed.length > 0
  isSrInvoiceDropdownOpen.value = false
  isSrBlDropdownOpen.value = false
  if (!typed) {
    resetSaleReturnDependentFields()
  }
}

function selectSaleReturnCustomer(c) {
  const name = typeof c === 'string' ? c : (c?.name || '')
  saleReturnForm.value.customer = name
  isSrCustomerDropdownOpen.value = false
  isSrInvoiceDropdownOpen.value = false
  isSrBlDropdownOpen.value = false
  if (authStore.isSuperAdmin && c && typeof c === 'object' && c.branch) {
    saleReturnForm.value.branch = c.branch
  }
  resetSaleReturnDependentFields()
  if (name.trim()) {
    matchSaleReturnCustomerRecords(name)
  }
}

function matchSaleReturnCustomerRecords(rawCustomerName) {
  const rawCustomer = String(rawCustomerName || '').trim()
  if (!rawCustomer) return
  const cleanQ = rawCustomer.replace(/\s+/g, ' ').toLowerCase()

  const customerSales = (dataStore.salesInvoices || [])
    .filter(inv => {
      if (!inv) return false
      const invCust = String(inv.customer || inv.customerName || inv.party || '').trim().replace(/\s+/g, ' ').toLowerCase()
      return invCust === cleanQ
    })
    .sort((a, b) => new Date(b.date || b.createdAt || 0) - new Date(a.date || a.createdAt || 0))

  if (customerSales.length > 0) {
    populateSaleReturnFromInvoice(customerSales[0])
  } else {
    const custSerials = (dataStore.serials || []).filter(s => {
      const sCust = String(s.customer || '').trim().replace(/\s+/g, ' ').toLowerCase()
      return sCust === cleanQ
    })
    if (custSerials.length > 0) {
      saleReturnForm.value.blNumber = custSerials[0].blNumber || ''
      const allAvail = custSerials.map(s => ({
        serialCode: s.serialCode,
        machineCode: s.machineCode || s.serialCode
      }))
      saleReturnRows.value = [{
        id: `sr_row_${Date.now()}`,
        productId: custSerials[0].productId || '',
        sku: custSerials[0].sku || '',
        itemDescription: custSerials[0].productName || 'Equipment Item',
        availableSerialsList: allAvail,
        serials: allAvail.slice(0, 1),
        qty: 1,
        unitCost: Number(custSerials[0].salePrice || custSerials[0].sellingPrice || 0)
      }]
      saleReturnForm.value.refundAmount = saleReturnTotalAmount.value
    }
  }
}

function onSaleReturnCustomerChange() {
  const rawCustomer = String(saleReturnForm.value.customer || '').trim()
  if (!rawCustomer) {
    resetSaleReturnDependentFields()
    return
  }
  const cleanQ = rawCustomer.replace(/\s+/g, ' ').toLowerCase()
  const exactInv = (dataStore.salesInvoices || []).find(inv => {
    const invCust = String(inv?.customer || inv?.customerName || inv?.party || '').trim().replace(/\s+/g, ' ').toLowerCase()
    return invCust === cleanQ
  })
  const exactSerial = (dataStore.serials || []).find(s =>
    String(s?.customer || '').trim().replace(/\s+/g, ' ').toLowerCase() === cleanQ
  )
  if (exactInv || exactSerial) {
    resetSaleReturnDependentFields()
    matchSaleReturnCustomerRecords(rawCustomer)
  }
}

function onSaleReturnInvoiceInput() {
  const typed = String(saleReturnForm.value.invoiceNo || '').trim()
  isSrInvoiceDropdownOpen.value = typed.length > 0
  isSrCustomerDropdownOpen.value = false
  isSrBlDropdownOpen.value = false
  if (!typed) {
    saleReturnForm.value.blNumber = ''
    saleReturnForm.value.refundAmount = 0
    resetSaleReturnRows()
    return
  }
  const exactInv = (dataStore.salesInvoices || []).find(inv =>
    inv.invoiceNo && inv.invoiceNo.toLowerCase() === typed.toLowerCase()
  )
  if (exactInv) {
    populateSaleReturnFromInvoice(exactInv)
  }
}

function selectSaleReturnInvoice(inv) {
  if (!inv) return
  saleReturnForm.value.invoiceNo = inv.invoiceNo || ''
  isSrInvoiceDropdownOpen.value = false
  isSrCustomerDropdownOpen.value = false
  isSrBlDropdownOpen.value = false
  resetSaleReturnRows()
  populateSaleReturnFromInvoice(inv)
}

function onSaleReturnInvoiceChange() {
  const invNo = String(saleReturnForm.value.invoiceNo || '').trim().toLowerCase()
  if (!invNo) {
    saleReturnForm.value.blNumber = ''
    saleReturnForm.value.refundAmount = 0
    resetSaleReturnRows()
    return
  }
  const matchedInv = (dataStore.salesInvoices || []).find(inv =>
    inv.invoiceNo && inv.invoiceNo.toLowerCase() === invNo
  )
  if (matchedInv) {
    populateSaleReturnFromInvoice(matchedInv)
  }
}

function onSaleReturnBlInput() {
  const typed = String(saleReturnForm.value.blNumber || '').trim()
  isSrBlDropdownOpen.value = typed.length > 0
  isSrCustomerDropdownOpen.value = false
  isSrInvoiceDropdownOpen.value = false
  if (!typed) {
    saleReturnForm.value.invoiceNo = ''
    saleReturnForm.value.refundAmount = 0
    resetSaleReturnRows()
    return
  }
  const exactInv = (dataStore.salesInvoices || []).find(inv =>
    inv.blNumber && String(inv.blNumber).trim().toLowerCase() === typed.toLowerCase()
  )
  if (exactInv) {
    populateSaleReturnFromInvoice(exactInv)
  }
}

function selectSaleReturnBl(bl) {
  const blNo = typeof bl === 'string' ? bl : (bl?.blNumber || '')
  saleReturnForm.value.blNumber = blNo
  isSrBlDropdownOpen.value = false
  isSrCustomerDropdownOpen.value = false
  isSrInvoiceDropdownOpen.value = false
  if (!blNo.trim()) {
    clearSaleReturnBl()
    return
  }
  const cleanBl = blNo.trim().toLowerCase()
  const custQ = String(saleReturnForm.value.customer || '').trim().toLowerCase()
  const matchedInv = (dataStore.salesInvoices || []).find(inv => {
    const invBl = String(inv.blNumber || '').trim().toLowerCase()
    if (invBl !== cleanBl) return false
    if (!custQ) return true
    const invCust = String(inv.customer || inv.customerName || '').trim().toLowerCase()
    return invCust === custQ
  }) || (dataStore.salesInvoices || []).find(inv => String(inv.blNumber || '').trim().toLowerCase() === cleanBl)

  if (matchedInv) {
    populateSaleReturnFromInvoice(matchedInv)
  }
}

const isQuickSaving = ref(false)

async function handleSaveSaleReturn() {
  if (isQuickSaving.value) return
  if (!saleReturnForm.value.customer) {
    uiStore.showToast('Please select a Customer', 'warning')
    return
  }
  isQuickSaving.value = true
  try {
    const totalRefund = saleReturnTotalAmount.value || saleReturnForm.value.refundAmount || 0
    const returnSerials = []
    saleReturnRows.value.forEach(row => {
      (row.serials || []).forEach(s => {
        returnSerials.push({
          serialCode: s.serialCode,
          machineCode: s.machineCode,
          refundAmount: Number(row.unitCost || 0)
        })
      })
    })

    await dataStore.processSalesReturn({
      customer: saleReturnForm.value.customer,
      invoiceNo: saleReturnForm.value.invoiceNo || 'DIRECT-RET',
      blNumber: saleReturnForm.value.blNumber || '',
      branch: saleReturnForm.value.branch || authStore.userBranch || 'Peshawar',
      serials: returnSerials,
      items: saleReturnRows.value.map(r => ({
        productName: r.itemDescription,
        sku: r.sku || '',
        qty: Number(r.qty || 1),
        unitPrice: Number(r.unitCost || 0),
        totalPrice: Number(r.qty || 1) * Number(r.unitCost || 0),
        serials: (r.serials || []).map(s => s.serialCode)
      })),
      totalRefundAmount: totalRefund,
      reason: saleReturnForm.value.reason,
      payoutRefund: true,
      paymentMethod: 'Cash Payment'
    })
    uiStore.showToast(`Sales Return recorded & credit note issued!`, 'success')
    if (typeof dataStore.syncWithBackend === 'function') {
      dataStore.syncWithBackend().catch(() => {})
    }
    uiStore.closeSaleReturnModal()
  } finally {
    isQuickSaving.value = false
  }
}

// 5. Purchase Return Form & Line Items (Debit Note)
const purchaseReturnForm = ref({
  supplier: '',
  blNumber: '',
  debitNoteNo: `DRN-2026-${String(Math.floor(Math.random() * 900) + 100)}`,
  returnDate: new Date().toISOString().substring(0, 10),
  totalReturnAmount: 0,
  serialCode: '',
  reason: 'Defective Consignment Unit'
})

const purchaseReturnRows = ref([
  {
    id: `pr_row_${Date.now()}`,
    productId: '',
    sku: '',
    itemDescription: '',
    serials: [],
    availableSerialsList: [],
    qty: 1,
    unitCost: 0
  }
])

const isPrSupplierDropdownOpen = ref(false)
const isPrBlDropdownOpen = ref(false)
const activePrComboboxIndex = ref(null)

// Dedicated Serial Modal State for Purchase Return
const showPrSerialModal = ref(false)
const activePrSerialRowIndex = ref(0)
const prNewMachineCode = ref('')
const prNewSerialCode = ref('')

const activePrSerialRow = computed(() => purchaseReturnRows.value[activePrSerialRowIndex.value] || null)

function openPrSerialModal(idx) {
  activePrSerialRowIndex.value = idx
  prNewMachineCode.value = ''
  prNewSerialCode.value = ''
  showPrSerialModal.value = true
}

function closePrSerialModal() {
  showPrSerialModal.value = false
}

function commitPrSerial() {
  const code = prNewSerialCode.value.trim()
  const m = prNewMachineCode.value.trim()
  if (!code && !m) return
  if (!activePrSerialRow.value) return
  if (!Array.isArray(activePrSerialRow.value.serials)) activePrSerialRow.value.serials = []

  const exists = activePrSerialRow.value.serials.some(s => s.serialCode === code || (m && s.machineCode === m))
  if (!exists) {
    activePrSerialRow.value.serials.push({
      serialCode: code || m,
      machineCode: m || code
    })
  }
  activePrSerialRow.value.qty = activePrSerialRow.value.serials.length
  purchaseReturnForm.value.totalReturnAmount = purchaseReturnTotalAmount.value
  prNewSerialCode.value = ''
  prNewMachineCode.value = ''
}

function removePrSerial(sIdx) {
  if (activePrSerialRow.value && activePrSerialRow.value.serials) {
    activePrSerialRow.value.serials.splice(sIdx, 1)
    activePrSerialRow.value.qty = activePrSerialRow.value.serials.length
    purchaseReturnForm.value.totalReturnAmount = purchaseReturnTotalAmount.value
  }
}

function isPrSerialSelected(unit) {
  if (!activePrSerialRow.value || !activePrSerialRow.value.serials) return false
  return activePrSerialRow.value.serials.some(s => s.serialCode === unit.serialCode)
}

function togglePrSerialUnit(unit) {
  if (!activePrSerialRow.value) return
  if (!Array.isArray(activePrSerialRow.value.serials)) activePrSerialRow.value.serials = []

  const idx = activePrSerialRow.value.serials.findIndex(s => s.serialCode === unit.serialCode)
  if (idx !== -1) {
    activePrSerialRow.value.serials.splice(idx, 1)
  } else {
    activePrSerialRow.value.serials.push({
      serialCode: unit.serialCode,
      machineCode: unit.machineCode || unit.serialCode
    })
  }
  activePrSerialRow.value.qty = activePrSerialRow.value.serials.length
  purchaseReturnForm.value.totalReturnAmount = purchaseReturnTotalAmount.value
}

const filteredPurchaseReturnSuppliers = computed(() => {
  const raw = String(purchaseReturnForm.value.supplier || '').trim()
  const q = raw.replace(/\s+/g, ' ').toLowerCase()
  const combined = [...(dataStore.suppliers || []), ...(dataStore.customers || [])]
  const seen = new Set()
  const unique = []
  const addParty = (objOrName, fallbackType = 'Supplier') => {
    const sName = String(typeof objOrName === 'string' ? objOrName : (objOrName?.name || objOrName?.companyName || '')).trim()
    if (sName && !seen.has(sName.toLowerCase())) {
      seen.add(sName.toLowerCase())
      unique.push(typeof objOrName === 'object' && objOrName ? objOrName : { name: sName, type: fallbackType })
    }
  }
  combined.forEach(s => addParty(s, 'Supplier'))
  ;(dataStore.blList || []).forEach(bl => {
    addParty(bl.supplierName || bl.supplier || bl.companyName, 'Supplier')
    ;(bl.items || []).forEach(it => addParty(it.customer || it.customerName, 'Supplier'))
  })
  ;(dataStore.purchaseOrders || []).forEach(po => addParty(po.supplier || po.supplierName || po.companyName, 'Supplier'))
  if (!q) return unique
  return unique.filter(s => {
    const sName = String(s.name || s).replace(/\s+/g, ' ').toLowerCase()
    return sName.includes(q)
  })
})

const filteredPurchaseReturnBlList = computed(() => {
  const q = String(purchaseReturnForm.value.blNumber || '').trim().toLowerCase()
  const list = [...(dataStore.blList || [])]
  const seen = new Set(list.map(b => b.blNumber))
  ;(dataStore.containers || []).forEach(c => {
    const bl = c.blNumber || c.containerNo
    if (bl && !seen.has(bl)) {
      seen.add(bl)
      list.push({ blNumber: bl, supplierName: c.supplierName, branch: c.branch })
    }
  })
  ;(dataStore.serials || []).forEach(s => {
    const bl = s.blNumber || s.containerNo
    if (bl && !seen.has(bl)) {
      seen.add(bl)
      list.push({ blNumber: bl, supplierName: s.supplierName, branch: s.allocationCity })
    }
  })
  if (!q) return list
  return list.filter(bl =>
    (bl.blNumber && bl.blNumber.toLowerCase().includes(q)) ||
    (bl.supplierName && bl.supplierName.toLowerCase().includes(q))
  )
})

const purchaseReturnTotalQty = computed(() => {
  return purchaseReturnRows.value.reduce((acc, r) => acc + Number(r.qty || 0), 0)
})

const purchaseReturnTotalAmount = computed(() => {
  return purchaseReturnRows.value.reduce((acc, r) => acc + (Number(r.qty || 0) * Number(r.unitCost || 0)), 0)
})

function addPurchaseReturnRow() {
  purchaseReturnRows.value.push({
    id: `pr_row_${Date.now()}_${Math.random()}`,
    productId: '',
    sku: '',
    itemDescription: '',
    serials: [],
    availableSerialsList: [],
    qty: 1,
    unitCost: 0
  })
}

function resetPurchaseReturnRows() {
  purchaseReturnRows.value = [{
    id: `pr_row_${Date.now()}_${Math.random()}`,
    productId: '',
    sku: '',
    itemDescription: '',
    serials: [],
    availableSerialsList: [],
    qty: 0,
    unitCost: 0
  }]
  purchaseReturnForm.value.totalReturnAmount = 0
  activePrComboboxIndex.value = null
}

function clearPurchaseReturnSupplier() {
  purchaseReturnForm.value.supplier = ''
  purchaseReturnForm.value.blNumber = ''
  purchaseReturnForm.value.totalReturnAmount = 0
  isPrSupplierDropdownOpen.value = false
  isPrBlDropdownOpen.value = false
  resetPurchaseReturnRows()
}

function clearPurchaseReturnBl() {
  purchaseReturnForm.value.blNumber = ''
  purchaseReturnForm.value.totalReturnAmount = 0
  isPrBlDropdownOpen.value = false
  resetPurchaseReturnRows()
}

function clearPurchaseReturnProductRow(row) {
  if (!row) return
  row.productId = ''
  row.sku = ''
  row.itemDescription = ''
  row.serials = []
  row.availableSerialsList = []
  row.qty = 0
  row.unitCost = 0
  activePrComboboxIndex.value = null
}

function removePurchaseReturnRow(idx) {
  if (purchaseReturnRows.value.length > 1) {
    purchaseReturnRows.value.splice(idx, 1)
  } else {
    resetPurchaseReturnRows()
  }
}

function onSelectPurchaseReturnProductItem(row, p) {
  row.productId = p.id
  row.sku = p.sku || ''
  row.itemDescription = p.name
  row.qty = 1
  row.unitCost = Number(p.costPrice || p.unitCost || 0)
  activePrComboboxIndex.value = null

  if (p.containerNo || p.blNumber) {
    if (!purchaseReturnForm.value.blNumber) {
      purchaseReturnForm.value.blNumber = p.containerNo || p.blNumber
    }
  }

  const matchedSerials = (dataStore.serials || []).filter(s =>
    (s.productId === p.id || s.sku === p.sku) &&
    (!purchaseReturnForm.value.blNumber || s.blNumber === purchaseReturnForm.value.blNumber || s.containerNo === purchaseReturnForm.value.blNumber)
  )
  row.availableSerialsList = matchedSerials.map(s => ({
    serialCode: s.serialCode,
    machineCode: s.machineCode || s.serialCode
  }))
  row.serials = row.availableSerialsList.slice(0, 1)
  row.qty = row.serials.length
  purchaseReturnForm.value.totalReturnAmount = purchaseReturnTotalAmount.value
}

function doesPurchaseRecordMatchParty(rec, cleanParty) {
  if (!rec || !cleanParty) return false
  const norm = v => String(v || '').trim().replace(/\s+/g, ' ').toLowerCase()
  const directFields = [
    rec.supplierName,
    rec.supplier,
    rec.companyName,
    rec.customer,
    rec.customerName,
    rec.party
  ]
  if (directFields.some(f => norm(f) === cleanParty)) return true
  if (Array.isArray(rec.customers) && rec.customers.some(c => norm(c) === cleanParty)) return true
  if (Array.isArray(rec.items) && rec.items.some(it =>
    norm(it?.supplierName) === cleanParty ||
    norm(it?.supplier) === cleanParty ||
    norm(it?.customer) === cleanParty ||
    norm(it?.customerName) === cleanParty
  )) return true
  return false
}

function populatePurchaseReturnItemsFromBl(blRef, supplierStr) {
  const cleanBL = String(blRef || '').trim().toUpperCase()
  const cleanSupp = String(supplierStr || '').trim().replace(/\s+/g, ' ').toLowerCase()

  const norm = v => String(v || '').trim().replace(/\s+/g, ' ').toLowerCase()

  // 1. Find the matching purchase record from containers, blList, or purchaseOrders
  const allContainers = dataStore.containers || []
  const allBlList = dataStore.blList || []
  const allPOs = dataStore.purchaseOrders || []

  const findByBl = (arr) => arr.find(rec => {
    if (!rec || !cleanBL) return false
    const rBl = String(rec.blNumber || rec.containerNo || rec.poNumber || rec.invoiceNumber || rec.invoiceNo || '').trim().toUpperCase()
    return rBl === cleanBL
  })

  const findByParty = (arr) => arr.find(rec => doesPurchaseRecordMatchParty(rec, cleanSupp))

  const matchedRecord =
    (cleanBL && (findByBl(allContainers) || findByBl(allBlList) || findByBl(allPOs))) ||
    (cleanSupp && (findByParty(allContainers) || findByParty(allBlList) || findByParty(allPOs))) ||
    null

  const resolvedBL = cleanBL || String(matchedRecord?.blNumber || matchedRecord?.containerNo || matchedRecord?.poNumber || '').trim().toUpperCase()
  if (resolvedBL && !purchaseReturnForm.value.blNumber) {
    purchaseReturnForm.value.blNumber = resolvedBL
  }
  if (!purchaseReturnForm.value.supplier && matchedRecord) {
    purchaseReturnForm.value.supplier = matchedRecord.supplierName || matchedRecord.supplier || matchedRecord.companyName || matchedRecord.customer || ''
  }

  // 2. If the matched purchase record has items, populate directly from it (like Sale Return does from invoice)
  if (matchedRecord && Array.isArray(matchedRecord.items) && matchedRecord.items.length > 0) {
    const recordItems = matchedRecord.items.filter(it => {
      // If multiple parties exist on the BL and a specific party row matches, filter to that party; otherwise keep all items
      if (!cleanSupp) return true
      const recTopMatches = [matchedRecord.supplierName, matchedRecord.supplier, matchedRecord.companyName].some(f => norm(f) === cleanSupp)
      if (recTopMatches) return true
      const hasItemParty = matchedRecord.items.some(x => norm(x?.customer || x?.customerName || x?.supplierName) === cleanSupp)
      if (!hasItemParty) return true
      return norm(it?.customer || it?.customerName || it?.supplierName) === cleanSupp
    })

    const sourceItems = recordItems.length > 0 ? recordItems : matchedRecord.items

    purchaseReturnRows.value = sourceItems.map((it, idx) => {
      const prod = (dataStore.products || []).find(p =>
        (it.productId && p.id === it.productId) ||
        (it.sku && p.sku && norm(p.sku) === norm(it.sku)) ||
        (it.name && p.name && norm(p.name) === norm(it.name)) ||
        (it.productName && p.name && norm(p.name) === norm(it.productName))
      )

      const serialsList = []
      const pushSerial = (sCode, mCode) => {
        const cleanS = String(sCode || '').trim()
        if (!cleanS) return
        if (!serialsList.some(x => x.serialCode === cleanS)) {
          serialsList.push({ serialCode: cleanS, machineCode: String(mCode || cleanS).trim() })
        }
      }

      ;(it.serialNumbers || it.serials || []).forEach(s => {
        if (typeof s === 'string') pushSerial(s, s)
        else if (s) pushSerial(s.serialCode || s.code, s.machineCode || s.serialCode || s.code)
      })

      // Also pull matching serials from dataStore.serials for this BL/product
      ;(dataStore.serials || []).forEach(s => {
        if (!s) return
        const sBl = String(s.blNumber || s.containerNo || s.purchaseInvoiceNo || '').trim().toUpperCase()
        const matchesBl = resolvedBL && sBl === resolvedBL
        const matchesSupp = cleanSupp && [s.supplierName, s.supplier, s.companyName, s.customer].some(f => norm(f) === cleanSupp)
        if (!matchesBl && !matchesSupp) return
        const matchesProd =
          (it.productId && s.productId === it.productId) ||
          (it.sku && s.sku && norm(s.sku) === norm(it.sku)) ||
          (prod && (s.productId === prod.id || (prod.sku && s.sku === prod.sku))) ||
          ((it.productName || it.name) && s.productName && norm(s.productName) === norm(it.productName || it.name))
        if (matchesProd) {
          pushSerial(s.serialCode || s.code, s.machineCode)
        }
      })

      const rowQty = Number(it.qty || it.quantity || serialsList.length || 1)
      const selectedSerials = serialsList.slice(0, rowQty)
      const unitCostVal = Number(
        it.unitCost || it.costPrice || it.unitPrice || it.purchasePrice ||
        (it.total && rowQty ? it.total / rowQty : 0) ||
        (it.amount && rowQty ? it.amount / rowQty : 0) ||
        prod?.costPrice || 0
      )

      return {
        id: `pr_row_${Date.now()}_${idx}`,
        productId: it.productId || prod?.id || '',
        sku: it.sku || prod?.sku || '',
        itemDescription: it.productName || it.name || prod?.name || 'Equipment Item',
        availableSerialsList: serialsList,
        serials: selectedSerials,
        qty: rowQty,
        unitCost: unitCostVal
      }
    })
    purchaseReturnForm.value.totalReturnAmount = purchaseReturnTotalAmount.value
    return
  }

  // 3. Fallback: group directly from dataStore.serials matching BL or supplier
  const allSerials = dataStore.serials || []
  const matchingSerials = allSerials.filter(s => {
    if (!s) return false
    const sBl = String(s.blNumber || s.containerNo || s.purchaseInvoiceNo || '').trim().toUpperCase()
    if (resolvedBL && sBl === resolvedBL) return true
    if (cleanSupp && [s.supplierName, s.supplier, s.companyName, s.customer].some(f => norm(f) === cleanSupp)) return true
    return false
  })

  if (matchingSerials.length > 0) {
    if (!purchaseReturnForm.value.blNumber && (matchingSerials[0].blNumber || matchingSerials[0].containerNo)) {
      purchaseReturnForm.value.blNumber = matchingSerials[0].blNumber || matchingSerials[0].containerNo
    }
    const groups = {}
    matchingSerials.forEach(s => {
      const key = s.productId || s.sku || s.productName || 'unknown'
      if (!groups[key]) {
        const prod = (dataStore.products || []).find(p => p.id === s.productId || p.sku === s.sku || p.name === s.productName)
        groups[key] = {
          productId: s.productId || prod?.id || '',
          sku: s.sku || prod?.sku || '',
          itemDescription: s.productName || prod?.name || s.sku || 'Equipment Item',
          unitCost: Number(s.costPrice || s.unitCost || prod?.costPrice || 0),
          allSerials: []
        }
      }
      const sCode = s.serialCode || s.code || ''
      const mCode = s.machineCode || ''
      if (sCode && !groups[key].allSerials.some(x => x.serialCode === sCode)) {
        groups[key].allSerials.push({
          serialCode: sCode,
          machineCode: mCode || sCode
        })
      }
    })

    const newRows = Object.values(groups).map((g, idx) => ({
      id: `pr_row_${Date.now()}_${idx}`,
      productId: g.productId,
      sku: g.sku,
      itemDescription: g.itemDescription,
      availableSerialsList: g.allSerials,
      serials: g.allSerials,
      qty: g.allSerials.length || 1,
      unitCost: g.unitCost
    }))

    if (newRows.length > 0) {
      purchaseReturnRows.value = newRows
      purchaseReturnForm.value.totalReturnAmount = purchaseReturnTotalAmount.value
    }
  }
}

function resetPurchaseReturnModalState() {
  purchaseReturnForm.value = {
    supplier: '',
    blNumber: '',
    debitNoteNo: `DRN-2026-${String(Math.floor(Math.random() * 900) + 100)}`,
    returnDate: new Date().toISOString().substring(0, 10),
    totalReturnAmount: 0,
    serialCode: '',
    reason: 'Defective Consignment Unit'
  }
  isPrSupplierDropdownOpen.value = false
  isPrBlDropdownOpen.value = false
  showPrSerialModal.value = false
  resetPurchaseReturnRows()
}

function onPurchaseReturnSupplierInput() {
  const typed = String(purchaseReturnForm.value.supplier || '').trim()
  isPrSupplierDropdownOpen.value = typed.length > 0
  isPrBlDropdownOpen.value = false
  if (!typed) {
    purchaseReturnForm.value.blNumber = ''
    purchaseReturnForm.value.totalReturnAmount = 0
    resetPurchaseReturnRows()
  }
}

function selectPurchaseReturnSupplier(s) {
  const name = typeof s === 'string' ? s : (s?.name || '')
  purchaseReturnForm.value.supplier = name
  isPrSupplierDropdownOpen.value = false
  isPrBlDropdownOpen.value = false
  purchaseReturnForm.value.blNumber = ''
  purchaseReturnForm.value.totalReturnAmount = 0
  resetPurchaseReturnRows()
  if (name.trim()) {
    onPurchaseReturnSupplierChange()
  }
}

function onPurchaseReturnSupplierChange() {
  const rawSupplier = String(purchaseReturnForm.value.supplier || '').trim()
  if (!rawSupplier) {
    purchaseReturnForm.value.blNumber = ''
    purchaseReturnForm.value.totalReturnAmount = 0
    resetPurchaseReturnRows()
    return
  }

  const cleanQ = rawSupplier.replace(/\s+/g, ' ').toLowerCase()
  const containerList = dataStore.containers || []
  const blList = dataStore.blList || []
  const poList = dataStore.purchaseOrders || []

  let matchedBl = ''

  const cMatch = containerList.find(c => doesPurchaseRecordMatchParty(c, cleanQ))
  const blMatch = blList.find(b => doesPurchaseRecordMatchParty(b, cleanQ))
  const poMatch = poList.find(p => doesPurchaseRecordMatchParty(p, cleanQ))

  if (cMatch) {
    matchedBl = cMatch.blNumber || cMatch.containerNo || ''
  } else if (blMatch) {
    matchedBl = blMatch.blNumber || blMatch.containerNo || ''
  } else if (poMatch) {
    matchedBl = poMatch.blNumber || poMatch.poNumber || ''
  } else {
    const matchedSerial = (dataStore.serials || []).find(s =>
      [s?.supplierName, s?.supplier, s?.companyName, s?.customer].some(
        f => String(f || '').trim().replace(/\s+/g, ' ').toLowerCase() === cleanQ
      )
    )
    if (matchedSerial) {
      matchedBl = matchedSerial.blNumber || matchedSerial.containerNo || matchedSerial.purchaseInvoiceNo || ''
    }
  }

  if (matchedBl) {
    purchaseReturnForm.value.blNumber = matchedBl
  }

  populatePurchaseReturnItemsFromBl(matchedBl, rawSupplier)
}

function onPurchaseReturnBlInput() {
  const typed = String(purchaseReturnForm.value.blNumber || '').trim()
  isPrBlDropdownOpen.value = typed.length > 0
  isPrSupplierDropdownOpen.value = false
  if (!typed) {
    purchaseReturnForm.value.totalReturnAmount = 0
    resetPurchaseReturnRows()
    return
  }
  const exactBl = (filteredPurchaseReturnBlList.value || []).find(bl =>
    bl.blNumber && bl.blNumber.toLowerCase() === typed.toLowerCase()
  )
  if (exactBl) {
    populatePurchaseReturnItemsFromBl(exactBl.blNumber, purchaseReturnForm.value.supplier)
  }
}

function selectPurchaseReturnBl(bl) {
  const blNo = typeof bl === 'string' ? bl : (bl?.blNumber || '')
  purchaseReturnForm.value.blNumber = blNo
  isPrBlDropdownOpen.value = false
  isPrSupplierDropdownOpen.value = false
  if (!blNo.trim()) {
    clearPurchaseReturnBl()
    return
  }
  resetPurchaseReturnRows()
  populatePurchaseReturnItemsFromBl(blNo, purchaseReturnForm.value.supplier)
}

function onPurchaseReturnBlChange() {
  const blVal = String(purchaseReturnForm.value.blNumber || '').trim()
  if (!blVal) {
    purchaseReturnForm.value.totalReturnAmount = 0
    resetPurchaseReturnRows()
    return
  }
  populatePurchaseReturnItemsFromBl(blVal, purchaseReturnForm.value.supplier)
}

async function handleSavePurchaseReturn() {
  if (isQuickSaving.value) return
  if (!purchaseReturnForm.value.supplier) {
    uiStore.showToast('Please select a Supplier / Exporter', 'warning')
    return
  }
  isQuickSaving.value = true
  try {
    const serialItems = []
    purchaseReturnRows.value.forEach(row => {
      (row.serials || []).forEach(s => {
        serialItems.push({
          serialCode: s.serialCode,
          machineCode: s.machineCode,
          costPrice: Number(row.unitCost || 0)
        })
      })
    })

    const totalReturnVal = purchaseReturnTotalAmount.value || purchaseReturnForm.value.totalReturnAmount || 0

    await dataStore.processPurchaseReturn({
      supplier: purchaseReturnForm.value.supplier,
      blNumber: purchaseReturnForm.value.blNumber || 'BL-RETURN',
      returnDate: purchaseReturnForm.value.returnDate || new Date().toISOString().substring(0, 10),
      branch: authStore.userBranch || 'Peshawar',
      serials: serialItems,
      items: purchaseReturnRows.value.map(r => ({
        productName: r.itemDescription,
        sku: r.sku || '',
        qty: Number(r.qty || 1),
        unitCost: Number(r.unitCost || 0),
        totalCost: Number(r.qty || 1) * Number(r.unitCost || 0),
        serials: (r.serials || []).map(s => s.serialCode)
      })),
      totalReturnAmount: totalReturnVal,
      reason: purchaseReturnForm.value.reason,
      refundMethod: 'Vendor Credit Balance'
    })

    uiStore.showToast(`Purchase Return recorded & Debit Note generated!`, 'success')
    if (typeof dataStore.syncWithBackend === 'function') {
      dataStore.syncWithBackend().catch(() => {})
    }
    uiStore.closePurchaseReturnModal()
  } finally {
    isQuickSaving.value = false
  }
}

// 6. Party to Party Form
const partyTransferForm = ref({
  fromParty: '',
  toParty: '',
  amount: null,
  date: new Date().toISOString().substring(0, 10),
  remarks: 'Account balance settlement transfer'
})

function handleSavePartyToParty() {
  if (!partyTransferForm.value.fromParty || !partyTransferForm.value.toParty || !partyTransferForm.value.amount) return
  const amt = Number(partyTransferForm.value.amount)
  const fromP = dataStore.customers.find(c => c.name === partyTransferForm.value.fromParty)
  const toP = dataStore.customers.find(c => c.name === partyTransferForm.value.toParty)

  if (fromP) {
    fromP.balance = Math.max(0, (Number(fromP.balance) || 0) - amt)
  }
  if (toP) {
    toP.balance = (Number(toP.balance) || 0) + amt
  }

  uiStore.showToast(`Transferred PKR ${amt.toLocaleString()} from ${partyTransferForm.value.fromParty} to ${partyTransferForm.value.toParty}!`, 'success')
  uiStore.closePartyToPartyModal()
}

// 7. Add Party Form (Matching media_1795373489375.png)
const newPartyForm = ref({
  name: '',
  type: 'Customer (Debtor)',
  city: authStore.userBranch || 'Peshawar',
  phone: '',
  email: '',
  creditLimit: 1000000,
  openingBalance: 0,
  address: ''
})

async function handleSaveNewParty() {
  if (!newPartyForm.value.name.trim()) return
  const isSupplier = ['Supplier', 'Supplier / Exporter (Creditor)', 'OEM Manufacturer', 'Local Vendor', 'Distributor', 'Clearing Agent / Freight Forwarder'].includes(newPartyForm.value.type)
  const partyObj = {
    id: `cust_${Date.now()}`,
    name: newPartyForm.value.name.trim(),
    category: isSupplier ? 'SUPPLIER' : 'REGULAR',
    partyType: newPartyForm.value.type,
    type: newPartyForm.value.type,
    branch: newPartyForm.value.city || authStore.userBranch || 'Peshawar',
    city: newPartyForm.value.city || authStore.userBranch || 'Peshawar',
    phone: newPartyForm.value.phone || '',
    email: newPartyForm.value.email || '',
    address: newPartyForm.value.address || '',
    baseCreditLimit: Number(newPartyForm.value.creditLimit || 1000000),
    creditLimit: Number(newPartyForm.value.creditLimit || 1000000),
    balance: Number(newPartyForm.value.openingBalance || 0),
    openingBalance: Number(newPartyForm.value.openingBalance || 0),
    paymentDays: 30,
    status: 'active',
    overrides: []
  }

  await dataStore.addCustomer(partyObj, authStore.user)
  if (isSupplier) {
    if (!dataStore.suppliers) dataStore.suppliers = []
    if (!(dataStore.suppliers || []).some(s => (typeof s === 'string' ? s : s.name).toLowerCase() === partyObj.name.toLowerCase())) {
      dataStore.suppliers.push({
        id: `supp_${Date.now()}`,
        name: partyObj.name,
        branch: partyObj.branch,
        category: 'SUPPLIER'
      })
    }
  }

  uiStore.showToast(`Party "${partyObj.name}" created and saved!`, 'success')
  uiStore.closeAddPartyModal()
  
  // Reset form
  newPartyForm.value = {
    name: '',
    type: 'Customer (Debtor)',
    city: authStore.userBranch || 'Peshawar',
    phone: '',
    email: '',
    creditLimit: 1000000,
    openingBalance: 0,
    address: ''
  }
}

watch(() => uiStore.showSaleReturnModal, (isOpen) => {
  if (isOpen) {
    resetSaleReturnModalState()
    if (uiStore.saleReturnInitialData) {
      populateSaleReturnFromInvoice(uiStore.saleReturnInitialData)
    }
  } else {
    resetSaleReturnModalState()
  }
})

watch(() => uiStore.showPurchaseReturnModal, (isOpen) => {
  if (isOpen) {
    resetPurchaseReturnModalState()
    if (uiStore.purchaseReturnInitialData) {
      const data = uiStore.purchaseReturnInitialData
      if (data.supplier) purchaseReturnForm.value.supplier = data.supplier
      if (data.blNumber) purchaseReturnForm.value.blNumber = data.blNumber
      populatePurchaseReturnItemsFromBl(data.blNumber || '', data.supplier || '')
    }
  } else {
    resetPurchaseReturnModalState()
  }
})

</script>
