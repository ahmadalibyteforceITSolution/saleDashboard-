<template>
  <div class="vyapar-items-view flex flex-col h-[calc(100vh-64px)] overflow-hidden">
    
    <!-- ── 1. Top Sub-Header Navigation Bar (Matching Vyapar screenshot) ────── -->
    <div class="vyapar-sub-header flex items-center justify-between px-6 sm:px-8 lg:px-9 bg-white dark:bg-[#1e2530] border-b border-slate-200 dark:border-slate-700/80 shrink-0 select-none">
      <div class="flex items-center gap-6 sm:gap-8 text-xs font-extrabold uppercase tracking-wider overflow-x-auto">
        <!-- Products (Active Tab) -->
        <button
          @click="activeSubNav = 'products'"
          class="subnav-item py-3 px-1 border-b-2 transition-colors whitespace-nowrap"
          :class="activeSubNav === 'products' ? 'border-sky-600 text-sky-600 dark:text-sky-400 font-black' : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'"
        >
          PRODUCTS
        </button>

        <!-- Services -->
        <button
          @click="activeSubNav = 'services'"
          class="subnav-item py-3 px-1 border-b-2 transition-colors whitespace-nowrap"
          :class="activeSubNav === 'services' ? 'border-sky-600 text-sky-600 dark:text-sky-400 font-black' : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'"
        >
          SERVICES
        </button>

        <!-- Category -->
        <button
          @click="activeSubNav = 'category'"
          class="subnav-item py-3 px-1 border-b-2 transition-colors whitespace-nowrap"
          :class="activeSubNav === 'category' ? 'border-sky-600 text-sky-600 dark:text-sky-400 font-black' : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'"
        >
          CATEGORY
        </button>

        <!-- Units -->
        <button
          @click="activeSubNav = 'units'"
          class="subnav-item py-3 px-1 border-b-2 transition-colors whitespace-nowrap"
          :class="activeSubNav === 'units' ? 'border-sky-600 text-sky-600 dark:text-sky-400 font-black' : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'"
        >
          UNITS
        </button>

        <!-- Principals (Jerry / HU / Principal-Wise Stock, Purchase & Sales) -->
        <button
          @click="activeSubNav = 'principals'"
          class="subnav-item py-3 px-1 border-b-2 transition-colors whitespace-nowrap"
          :class="activeSubNav === 'principals' ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 font-black' : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'"
        >
          PRINCIPALS
        </button>

        <!-- My Online Store -->
        <button
          @click="activeSubNav = 'store'"
          class="subnav-item py-3 px-1 border-b-2 transition-colors whitespace-nowrap"
          :class="activeSubNav === 'store' ? 'border-sky-600 text-sky-600 dark:text-sky-400 font-black' : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'"
        >
          MY ONLINE STORE
        </button>
      </div>

      <!-- Right Utility Actions -->
      <div class="flex items-center gap-2">
        <button
          @click="openOtherCityStockModal()"
          class="btn btn-xs bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/60 dark:hover:bg-sky-900/70 text-sky-700 dark:text-sky-300 border border-sky-300 dark:border-sky-700 font-bold flex items-center gap-1 cursor-pointer"
          title="Open separate window to check stock in another city (e.g. Peshawar, Lahore)"
        >
          <span>📍 Check Other City Stock</span>
        </button>
        <button
          v-if="authStore.isSuperAdmin"
          @click="showTransferModal = true"
          class="btn btn-xs btn-ghost text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-1"
          title="Branch Stock Transfer"
        >
          <ArrowRightLeft :size="12" class="text-indigo-400" />
          <span>Transfer</span>
        </button>
        <button
          @click="showFileImportModal = true"
          class="btn btn-xs btn-ghost text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-1"
          title="Import Products"
        >
          <UploadCloud :size="12" class="text-amber-400" />
          <span>Import</span>
        </button>
      </div>
    </div>

    <!-- ── 2. Main 2-Column Split Workspace ────────────────────────────────── -->
    <div v-if="activeSubNav === 'products'" class="main-split flex-1 flex overflow-hidden min-h-0 bg-[#f1f5f9] dark:bg-[#0f172a]">
      
      <!-- ── LEFT COLUMN: Items Directory ─────────────────────────── -->
      <div
        class="items-left-pane w-84 xl:w-[410px] flex flex-col bg-white dark:bg-[#1e2530] border-r border-slate-200 dark:border-slate-700/80 shrink-0 h-full min-h-0 overflow-hidden"
        :class="{ 'mobile-view-hidden': showMobileDetail }"
      >
        
        <!-- Search & + Add Item Action Row -->
        <div class="px-5 sm:px-6 py-3.5 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800">
          <!-- Search input -->
          <div class="relative flex-1">
            <Search class="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" :size="14" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search items..."
              class="w-full pl-8 pr-2.5 py-1.5 bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-md text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-500"
            />
          </div>

          <!-- + Add Item Button -->
          <div class="relative">
            <button
              @click="showAddModal = true"
              class="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-md shadow-sm active:scale-95 transition-all whitespace-nowrap cursor-pointer"
              style="background-color: #f59e0b !important; color: #ffffff !important;"
              title="Add New Equipment Item"
            >
              <Plus :size="14" />
              <span>Add Item</span>
            </button>
          </div>

          <!-- 3-Dots Menu -->
          <button
            type="button"
            class="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            title="Item Options"
            @click="triggerExportProducts('xlsx')"
          >
            <MoreVertical :size="14" />
          </button>
        </div>

        <!-- List Header with Red Funnel Filter Popover -->
        <div class="px-5 sm:px-6 py-2.5 bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider relative select-none">
          <div class="flex items-center gap-2">
            <span class="cursor-pointer" @click="showFilterPopover = !showFilterPopover">ITEM</span>
            <button
              type="button"
              @click="showFilterPopover = !showFilterPopover"
              class="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
              :class="{ 'text-rose-500': itemStockFilter !== 'ALL' }"
              title="Filter by Stock Status"
            >
              <Filter :size="13" class="text-rose-500 fill-rose-500" />
            </button>
          </div>

          <div class="flex items-center gap-2">
            <span>QUANTITY</span>
          </div>

          <!-- Stock Filter Popover -->
          <div
            v-if="showFilterPopover"
            class="filter-popover absolute left-2 top-8 z-50 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl p-3 w-48 space-y-2.5 animate-in fade-in zoom-in-95 duration-100"
          >
            <div class="space-y-1.5 text-xs text-slate-700 dark:text-slate-200 font-semibold">
              <label class="flex items-center gap-2 cursor-pointer p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700/50">
                <input type="radio" name="itemFilter" value="ALL" v-model="itemStockFilter" class="accent-teal-600" />
                <span>ALL ITEMS</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700/50">
                <input type="radio" name="itemFilter" value="IN_STOCK" v-model="itemStockFilter" class="accent-teal-600" />
                <span>IN STOCK (> 0)</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700/50">
                <input type="radio" name="itemFilter" value="LOW_STOCK" v-model="itemStockFilter" class="accent-teal-600" />
                <span>LOW STOCK</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700/50">
                <input type="radio" name="itemFilter" value="OUT_OF_STOCK" v-model="itemStockFilter" class="accent-teal-600" />
                <span>OUT OF STOCK (0)</span>
              </label>
            </div>

            <div class="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700">
              <button
                @click="itemStockFilter = 'ALL'; showFilterPopover = false"
                class="text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline"
              >
                CLEAR
              </button>
              <button
                @click="showFilterPopover = false"
                class="px-3 py-1 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded shadow-sm"
              >
                APPLY
              </button>
            </div>
          </div>
        </div>

        <!-- Scrollable Item Directory Rows -->
        <div class="items-list-container flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60 min-h-0">
          <div
            v-for="item in paginatedItemList"
            :key="item.id || item.sku"
            @click="selectItem(item)"
            class="item-row-entry px-5 sm:px-6 py-3 flex items-center justify-between cursor-pointer transition-colors group relative"
            :class="[
              selectedItem?.sku === item.sku || selectedItem?.id === item.id
                ? 'bg-sky-50 dark:bg-sky-950/30 border-l-4 border-sky-600'
                : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 border-l-4 border-transparent'
            ]"
          >
            <!-- Item Image / Icon & Name & Category -->
            <div class="flex items-center gap-2.5 flex-1 min-w-0 pr-2">
              <div v-if="item.image" class="item-list-thumb">
                <img :src="item.image" alt="Item" class="item-thumb-img" />
              </div>
              <div class="flex-1 min-w-0">
                <div class="font-bold text-xs text-slate-800 dark:text-slate-100 truncate uppercase" :title="item.name">
                  {{ item.name }}
                </div>
                <div class="text-[10px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
                  <span v-if="getCustomItemCode(item)" class="text-teal-600 dark:text-teal-400 font-semibold mr-1">{{ getCustomItemCode(item) }} •</span>
                  <span>{{ item.category || 'Equipment' }}</span>
                </div>
              </div>
            </div>

            <!-- Item Quantity & 3-Dots -->
            <div class="flex items-center gap-2 shrink-0 text-right relative">
              <div
                class="font-mono font-bold text-xs"
                :class="item.stockQty > 0 ? 'vyapar-qty-in-stock' : 'vyapar-qty-out-of-stock'"
                :style="{ color: item.stockQty > 0 ? '#16a34a !important' : '#dc2626 !important', fontWeight: '800 !important' }"
              >
                {{ item.stockQty }}
              </div>

              <div class="relative">
                <button
                  type="button"
                  @click.stop="toggleItemActionMenu(item)"
                  class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded opacity-70 group-hover:opacity-100 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
                  title="Item Actions"
                >
                  <MoreVertical :size="14" />
                </button>

                <!-- Action Dropdown Popover -->
                <div
                  v-if="activeActionItemSku === (item.sku || item.id)"
                  class="absolute right-0 top-full mt-1 min-w-[150px] bg-white dark:bg-[#1e293b] rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 py-1.5 z-[9999] text-left text-xs whitespace-nowrap overflow-hidden"
                  style="background-color: #ffffff !important; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.25) !important;"
                  @click.stop
                >
                  <button
                    type="button"
                    @click="openViewModal(item); activeActionItemSku = null"
                    class="w-full px-3.5 py-2 flex items-center gap-2.5 hover:bg-slate-100 dark:hover:bg-slate-700/80 text-slate-800 dark:text-slate-100 font-semibold cursor-pointer transition-colors"
                  >
                    <Eye :size="14" class="text-sky-500 shrink-0" />
                    <span>View Details</span>
                  </button>
                  <button
                    type="button"
                    @click="openEditModal(item); activeActionItemSku = null"
                    class="w-full px-3.5 py-2 flex items-center gap-2.5 hover:bg-slate-100 dark:hover:bg-slate-700/80 text-slate-800 dark:text-slate-100 font-semibold cursor-pointer transition-colors"
                  >
                    <Edit3 :size="14" class="text-amber-500 shrink-0" />
                    <span>Edit Item</span>
                  </button>
                  <button
                    type="button"
                    @click="confirmDeleteItem(item); activeActionItemSku = null"
                    class="w-full px-3.5 py-2 flex items-center gap-2.5 hover:bg-red-50 dark:hover:bg-red-950/50 text-red-600 dark:text-red-400 font-semibold border-t border-slate-100 dark:border-slate-700/60 cursor-pointer transition-colors"
                  >
                    <Trash2 :size="14" class="text-red-500 shrink-0" />
                    <span>Delete Item</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div v-if="filteredItemList.length === 0" class="px-6 py-8 text-center text-xs text-slate-400">
            No items found matching filters.
          </div>
        </div>

        </div>
<!-- ── RIGHT COLUMN: Selected Item Details & Transactions Pane ────────── -->
      <div
        class="items-right-pane flex-1 flex flex-col min-w-0 overflow-hidden bg-white dark:bg-[#111827]"
        :class="{ 'mobile-view-hidden': !showMobileDetail }"
      >
        
        <div v-if="selectedItem" class="flex-1 flex flex-col overflow-hidden">
          
          <!-- Top Item Summary Header Card (Responsive & Clean) -->
          <div class="bg-white dark:bg-[#151d2e] border-b border-slate-200 dark:border-slate-800 p-4 lg:p-5 shrink-0 shadow-sm">
            <div class="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
              <!-- Left: Image & Details -->
              <div class="flex items-start gap-4 flex-1 min-w-0">
                <!-- Product Photo Thumbnail (Strictly 56x56) -->
                <div v-if="selectedItem.image" class="item-header-thumb" style="width: 56px !important; height: 56px !important; min-width: 56px !important; max-width: 56px !important; min-height: 56px !important; max-height: 56px !important; border-radius: 12px !important; overflow: hidden !important; flex-shrink: 0 !important; border: 1px solid rgba(255,255,255,0.15) !important; display: flex !important; align-items: center !important; justify-content: center !important;">
                  <img :src="selectedItem.image" alt="Product Image" style="width: 56px !important; height: 56px !important; max-width: 56px !important; max-height: 56px !important; min-width: 56px !important; min-height: 56px !important; object-fit: cover !important; display: block !important;" />
                </div>
                <div v-else class="item-header-no-photo" style="width: 56px !important; height: 56px !important; min-width: 56px !important; max-width: 56px !important; min-height: 56px !important; max-height: 56px !important; border-radius: 12px !important; flex-shrink: 0 !important;">
                  <Package :size="20" class="text-slate-400" />
                  <span class="text-[8px] font-black tracking-wider mt-0.5 text-slate-500">NO PHOTO</span>
                </div>

                <!-- Left: Item Name & Prices -->
                <div class="space-y-2.5 flex-1 min-w-0">
                  <div class="flex items-center gap-2.5 flex-wrap">
                    <button
                      type="button"
                      @click="showMobileDetail = false"
                      class="mobile-back-btn px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-xs font-bold text-sky-600 dark:text-sky-400 flex items-center gap-1"
                    >
                      <span>← Items</span>
                    </button>
                    <h2 class="text-base sm:text-lg lg:text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight truncate">
                      {{ selectedItem.name }}
                    </h2>
                    <span v-if="getCustomItemCode(selectedItem)" class="px-2.5 py-0.5 bg-sky-950/70 text-sky-300 font-mono text-[11px] font-bold rounded-lg border border-sky-600/40">
                      {{ getCustomItemCode(selectedItem) }}
                    </span>
                    <span v-if="selectedItem.machineCode && !isAutoGeneratedCode(selectedItem.machineCode, selectedItem.name)" class="px-2.5 py-0.5 bg-purple-950/70 text-purple-300 font-mono text-[11px] font-bold rounded-lg border border-purple-600/40">
                      MC: {{ selectedItem.machineCode }}
                    </span>
                    <button type="button" class="text-slate-400 hover:text-sky-400 transition-colors p-1" title="Share Item">
                      <Share2 :size="15" />
                    </button>
                  </div>

                  <!-- Price Badges Responsive Grid (Sleek & Neat) -->
                  <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    <div class="p-2.5 bg-slate-900/90 dark:bg-slate-900/90 rounded-xl border border-slate-800 shadow-xs">
                      <span class="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Sale Price (excl)</span>
                      <strong class="text-emerald-400 font-mono text-sm font-black block mt-1">
                        Rs {{ formatNumber(selectedItem.sellingPrice || selectedItem.salePrice || 0) }}
                      </strong>
                    </div>

                    <div class="p-2.5 bg-slate-900/90 dark:bg-slate-900/90 rounded-xl border border-slate-800 shadow-xs">
                      <span class="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Purchase Price (excl)</span>
                      <strong class="text-sky-400 font-mono text-sm font-black block mt-1">
                        Rs {{ formatNumber(selectedItem.costPrice || 0) }}
                      </strong>
                    </div>

                    <div class="p-2.5 bg-slate-900/90 dark:bg-slate-900/90 rounded-xl border border-slate-800 shadow-xs">
                      <span class="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Machine Code</span>
                      <strong class="text-purple-300 font-mono text-xs sm:text-sm font-black block mt-1 truncate">
                        {{ getItemDisplayCode(selectedItem) }}
                      </strong>
                    </div>

                    <div v-if="selectedItem.hsnCode" class="p-2.5 bg-slate-900/90 dark:bg-slate-900/90 rounded-xl border border-slate-800 shadow-xs">
                      <span class="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">HSN Code</span>
                      <strong class="text-slate-200 font-mono text-xs sm:text-sm font-black block mt-1">
                        {{ selectedItem.hsnCode }}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Right: Stock Metrics & Action Buttons -->
              <div class="flex flex-col sm:flex-row xl:flex-col items-stretch xl:items-end justify-between gap-3 shrink-0 pt-2 xl:pt-0 border-t xl:border-t-0 border-slate-800">
                <!-- Action Buttons -->
                <div class="flex items-center gap-2">
                  <button
                    @click="openEditModal(selectedItem)"
                    class="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-lg shadow-sm flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                    title="Edit item information"
                  >
                    <Edit3 :size="13" />
                    <span>EDIT</span>
                  </button>

                  <button
                    @click="openAdjustModal(selectedItem)"
                    class="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg shadow-sm flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                    title="Adjust item stock quantity"
                  >
                    <SlidersHorizontal :size="13" />
                    <span>ADJUST</span>
                  </button>

                  <button
                    @click="confirmDeleteItem(selectedItem)"
                    class="px-2.5 py-1.5 bg-red-950/40 hover:bg-red-600 text-red-400 hover:text-white font-bold text-xs rounded-lg border border-red-500/40 flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer"
                    title="Delete item from inventory"
                  >
                    <Trash2 :size="14" />
                  </button>
                </div>

                <!-- Stock Quantity & Stock Value Stats -->
                <div class="flex items-center gap-3 text-xs font-bold justify-between xl:justify-end">
                  <div class="px-3 py-1 bg-slate-900 rounded-lg border border-slate-800 flex items-center gap-1.5">
                    <span class="text-slate-400 text-[10px] uppercase">Stock:</span>
                    <span class="font-mono text-sky-400 font-black">{{ selectedItem.stockQty }} units</span>
                  </div>
                  <div class="px-3 py-1 bg-slate-900 rounded-lg border border-slate-800 flex items-center gap-1.5">
                    <span class="text-slate-400 text-[10px] uppercase">Value:</span>
                    <span class="text-emerald-400 font-mono font-black">Rs {{ formatNumber((selectedItem.stockQty || 0) * (selectedItem.costPrice || 0)) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Section Switcher Bar (Transactions vs Serials vs Historical Audits) -->
          <div class="px-5 py-2 bg-slate-50 dark:bg-[#1e2530]/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 overflow-x-auto shrink-0">
            <div class="flex items-center gap-2">
              <button
                @click="activeItemDetailTab = 'transactions'"
                :class="[
                  'px-3 py-1 rounded text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap',
                  activeItemDetailTab === 'transactions'
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                ]"
              >
                <FileText :size="13" />
                <span>TRANSACTIONS ({{ itemTransactions.length }})</span>
              </button>

              <button
                @click="activeItemDetailTab = 'serials'"
                :class="[
                  'px-3 py-1 rounded text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap',
                  activeItemDetailTab === 'serials'
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                ]"
              >
                <QrCode :size="13" />
                <span>Serials & Units ({{ getAvailableSerials(selectedItem).length }})</span>
              </button>

              <button
                @click="activeItemDetailTab = 'audits'"
                :class="[
                  'px-3 py-1 rounded text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap',
                  activeItemDetailTab === 'audits'
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                ]"
              >
                <Calendar :size="13" />
                <span>Historical Date Audits</span>
              </button>
            </div>

            <!-- Transaction Search Input (Matching screenshot top right search) -->
            <div v-if="activeItemDetailTab === 'transactions'" class="relative w-48 sm:w-64">
              <Search class="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" :size="13" />
              <input
                v-model="txSearchQuery"
                type="text"
                placeholder="Search in transactions..."
                class="w-full pl-8 pr-2.5 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <!-- Content Tab Area -->
          <div class="flex-1 overflow-y-auto p-4 space-y-4">
            
            <!-- ── SUB-TAB 1: Vyapar TRANSACTIONS Table ──────────────────────── -->
            <div v-if="activeItemDetailTab === 'transactions'" class="bg-white dark:bg-[#1e2530] border border-slate-200 dark:border-slate-800 rounded-lg shadow-xs overflow-hidden">
              <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr class="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase font-bold text-[11px] select-none">
                      <th class="py-2.5 px-3 w-8"></th>
                      <th class="py-2.5 px-3 relative">
                        <div
                          ref="invTypeFilterBtnRef"
                          class="flex items-center gap-1 cursor-pointer hover:text-sky-600 dark:hover:text-sky-400"
                          @click.stop="toggleInvTypeFilterDropdown($event)"
                        >
                          <span>TYPE</span>
                          <span v-if="invTxTypeFilter !== 'ALL'" class="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
                          <Filter :size="11" :class="invTxTypeFilter !== 'ALL' ? 'text-sky-500 opacity-100' : 'opacity-60'" />
                          <ArrowUp v-if="invTxSortKey === 'type' && invTxSortOrder === 'asc'" :size="11" class="text-sky-500" />
                          <ArrowDown v-if="invTxSortKey === 'type' && invTxSortOrder === 'desc'" :size="11" class="text-sky-500" />
                        </div>

                        <!-- Teleported Dropdown Popover so overflow-x-auto never clips it -->
                        <Teleport to="body">
                          <div
                            v-if="showInvTypeFilterDropdown"
                            class="fixed inset-0"
                            style="z-index: 9998;"
                            @click="showInvTypeFilterDropdown = false"
                          ></div>
                          <div
                            v-if="showInvTypeFilterDropdown"
                            class="fixed bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-700 rounded-xl p-2 min-w-[165px] space-y-1 text-xs shadow-2xl"
                            :style="{ top: invTypeFilterPos.top + 'px', left: invTypeFilterPos.left + 'px', zIndex: 9999 }"
                            @click.stop
                          >
                            <div class="font-bold text-[10px] text-slate-400 uppercase px-2 py-0.5 tracking-wider">Filter Type</div>
                            <button
                              type="button"
                              @click="setInvTxTypeFilter('ALL')"
                              :class="[
                                'w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between cursor-pointer transition-colors',
                                invTxTypeFilter === 'ALL'
                                  ? 'bg-sky-50 dark:bg-sky-950/80 text-sky-700 dark:text-sky-400 font-bold'
                                  : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                              ]"
                            >
                              <span>All Types</span>
                              <Check v-if="invTxTypeFilter === 'ALL'" :size="12" />
                            </button>
                            <button
                              type="button"
                              @click="setInvTxTypeFilter('SALE')"
                              :class="[
                                'w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between cursor-pointer transition-colors',
                                invTxTypeFilter === 'SALE'
                                  ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 font-bold'
                                  : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                              ]"
                            >
                              <span>Sale</span>
                              <Check v-if="invTxTypeFilter === 'SALE'" :size="12" />
                            </button>
                            <button
                              type="button"
                              @click="setInvTxTypeFilter('PURCHASE')"
                              :class="[
                                'w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between cursor-pointer transition-colors',
                                invTxTypeFilter === 'PURCHASE'
                                  ? 'bg-rose-50 dark:bg-rose-950/80 text-rose-700 dark:text-rose-400 font-bold'
                                  : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                              ]"
                            >
                              <span>Purchase</span>
                              <Check v-if="invTxTypeFilter === 'PURCHASE'" :size="12" />
                            </button>
                            <div class="border-t border-slate-200 dark:border-slate-800 pt-1 mt-1">
                              <button
                                type="button"
                                @click="toggleInvTxSort('type'); showInvTypeFilterDropdown = false"
                                class="w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-1 cursor-pointer transition-colors"
                              >
                                <span>Sort A-Z / Z-A</span>
                              </button>
                            </div>
                          </div>
                        </Teleport>
                      </th>
                      <th class="py-2.5 px-3">
                        <div class="flex items-center gap-1 cursor-pointer hover:text-sky-600 dark:hover:text-sky-400" @click="toggleInvTxSort('partyName')">
                          <span>NAME</span>
                          <ArrowUp v-if="invTxSortKey === 'partyName' && invTxSortOrder === 'asc'" :size="11" class="text-sky-500" />
                          <ArrowDown v-if="invTxSortKey === 'partyName' && invTxSortOrder === 'desc'" :size="11" class="text-sky-500" />
                          <Filter :size="11" class="opacity-60" />
                        </div>
                      </th>
                      <th class="py-2.5 px-3">
                        <div class="flex items-center gap-1 cursor-pointer hover:text-sky-600 dark:hover:text-sky-400" @click="toggleInvTxSort('date')">
                          <span>DATE</span>
                          <ArrowUp v-if="invTxSortKey === 'date' && invTxSortOrder === 'asc'" :size="11" class="text-sky-600" />
                          <ArrowDown v-else-if="invTxSortKey === 'date' && invTxSortOrder === 'desc'" :size="11" class="text-sky-600" />
                          <Filter :size="11" class="opacity-60" />
                        </div>
                      </th>
                      <th class="py-2.5 px-3 text-right">
                        <div class="flex items-center justify-end gap-1 cursor-pointer hover:text-sky-600 dark:hover:text-sky-400" @click="toggleInvTxSort('qty')">
                          <span>QUANTITY</span>
                          <ArrowUp v-if="invTxSortKey === 'qty' && invTxSortOrder === 'asc'" :size="11" class="text-sky-500" />
                          <ArrowDown v-if="invTxSortKey === 'qty' && invTxSortOrder === 'desc'" :size="11" class="text-sky-500" />
                          <Filter :size="11" class="opacity-60" />
                        </div>
                      </th>
                      <th class="py-2.5 px-3 text-right">
                        <div class="flex items-center justify-end gap-1 cursor-pointer hover:text-sky-600 dark:hover:text-sky-400" @click="toggleInvTxSort('unitPrice')">
                          <span>PRICE/ UNIT</span>
                          <ArrowUp v-if="invTxSortKey === 'unitPrice' && invTxSortOrder === 'asc'" :size="11" class="text-sky-500" />
                          <ArrowDown v-if="invTxSortKey === 'unitPrice' && invTxSortOrder === 'desc'" :size="11" class="text-sky-500" />
                          <Filter :size="11" class="opacity-60" />
                        </div>
                      </th>
                      <th class="py-2.5 px-3">
                        <div class="flex items-center gap-1 cursor-pointer hover:text-sky-600 dark:hover:text-sky-400" @click="toggleInvTxSort('status')">
                          <span>STATUS</span>
                          <ArrowUp v-if="invTxSortKey === 'status' && invTxSortOrder === 'asc'" :size="11" class="text-sky-500" />
                          <ArrowDown v-if="invTxSortKey === 'status' && invTxSortOrder === 'desc'" :size="11" class="text-sky-500" />
                          <Filter :size="11" class="opacity-60" />
                        </div>
                      </th>
                      <th class="py-2.5 px-3 w-10 text-center"></th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100 dark:divide-slate-800/80 font-medium">
                    <tr
                      v-for="tx in paginatedItemTransactions"
                      :key="tx.id"
                      @dblclick="openItemTransactionModal(tx)"
                      class="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                      title="Double-click row to open Sale / Purchase modal"
                    >
                      <!-- Status Dot (Red for Purchase, Green for Sale) -->
                      <td class="py-3 px-3 text-center">
                        <span
                          class="inline-block w-2.5 h-2.5 rounded-full"
                          :class="[
                            tx.typeCategory === 'PURCHASE'
                              ? 'bg-rose-500'
                              : tx.typeCategory === 'SALE'
                              ? 'bg-emerald-500'
                              : 'bg-cyan-500'
                          ]"
                        ></span>
                      </td>

                      <!-- Type -->
                      <td class="py-3 px-3 font-semibold text-slate-800 dark:text-slate-200">
                        {{ tx.type }}
                      </td>

                      <!-- Party Name -->
                      <td class="py-3 px-3 font-bold text-slate-700 dark:text-slate-300">
                        {{ tx.partyName || '—' }}
                      </td>

                      <!-- Date -->
                      <td class="py-3 px-3 font-mono text-slate-500 dark:text-slate-400">
                        {{ tx.date }}
                      </td>

                      <!-- Quantity -->
                      <td class="py-3 px-3 text-right font-mono font-bold text-slate-800 dark:text-slate-100">
                        {{ tx.qty }}
                      </td>

                      <!-- Price / Unit -->
                      <td class="py-3 px-3 text-right font-mono font-bold text-slate-800 dark:text-slate-100">
                        Rs {{ formatNumber(tx.unitPrice) }}
                      </td>

                      <!-- Status -->
                      <td class="py-3 px-3">
                        <span
                          class="px-2 py-0.5 rounded text-[10px] font-bold"
                          :class="tx.status === 'Paid' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'"
                        >
                          {{ tx.status || 'Unpaid' }}
                        </span>
                      </td>

                      <!-- 3 dots action menu -->
                      <td class="py-3 px-3 text-center">
                        <button
                          type="button"
                          @click.stop="openItemTransactionModal(tx)"
                          class="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="View Details"
                        >
                          <MoreVertical :size="14" />
                        </button>
                      </td>
                    </tr>

                    <tr v-if="filteredItemTransactions.length === 0">
                      <td colspan="8" class="py-12 text-center text-slate-400 italic">
                        No transactions recorded for this item.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              </div>
<!-- ── SUB-TAB 2: Serials & Physical Units ──────────────────────── -->
            <div v-if="activeItemDetailTab === 'serials'" class="space-y-4">
              <div class="bg-white dark:bg-[#1e2530] border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-xs space-y-3">
                <div class="flex items-center justify-between">
                  <h4 class="font-bold text-sm text-slate-800 dark:text-white flex items-center gap-2">
                    <QrCode :size="16" class="text-purple-400" />
                    <span>Individual Tracked Serial Numbers</span>
                  </h4>
                  <span class="badge badge-neutral text-xs font-mono">
                    {{ getAvailableSerials(selectedItem).length }} Available Units
                  </span>
                </div>

                <div class="flex flex-wrap gap-2 pt-2">
                  <div
                    v-for="s in getAvailableSerials(selectedItem)"
                    :key="s.serialCode"
                    class="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 flex items-center gap-3 text-xs"
                  >
                    <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <div>
                      <div class="font-mono font-bold text-sky-600 dark:text-sky-400">{{ (s.serialCode || '').replace(/^SN-/i, '') }}</div>
                      <div class="text-[10px] text-purple-600 dark:text-purple-400 font-bold" v-if="s.machineCode">{{ s.machineCode }}</div>
                      <div class="text-[10px] text-slate-400">📍 {{ s.allocationCity || s.branch || 'Peshawar' }}</div>
                    </div>
                  </div>

                  <div v-if="getAvailableSerials(selectedItem).length === 0" class="p-6 text-center text-slate-400 italic w-full">
                    No physical serial units currently registered in stock.
                  </div>
                </div>
              </div>
            </div>

            <!-- ── SUB-TAB 3: Historical Date Audits ────────────────────────── -->
            <div v-if="activeItemDetailTab === 'audits'" class="space-y-4">
              <div class="bg-white dark:bg-[#1e2530] border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-xs space-y-4">
                <div class="flex items-center justify-between">
                  <div>
                    <h4 class="font-bold text-sm text-slate-800 dark:text-white">Historical Stock Snapshot Audit</h4>
                    <p class="text-xs text-slate-400 mt-0.5">Audit item stock positions across past dates and ledger snapshots.</p>
                  </div>
                  <input v-model="historicalDate" type="date" class="form-input text-xs font-bold p-1.5 border rounded" />
                </div>

                <div class="p-4 bg-slate-50 dark:bg-slate-900/60 border rounded-lg flex items-center justify-between">
                  <div>
                    <span class="text-xs text-slate-500 block">Computed Position on {{ historicalDate }}:</span>
                    <strong class="text-xl font-mono font-black text-emerald-600 dark:text-emerald-400">{{ selectedItem.stockQty }} units</strong>
                  </div>
                  <button @click="exportAuditSnapshot" class="btn btn-sm bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded shadow-sm flex items-center gap-1.5">
                    <Download :size="13" />
                    <span>Export Audit Snapshot</span>
                  </button>
                </div>
              </div>
            </div>

          </div>

        </div>

        <!-- Empty Item State -->
        <div v-else class="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
          <Package :size="48" class="mb-3 opacity-30 text-sky-500" />
          <h3 class="text-base font-bold text-slate-700 dark:text-slate-200">Select an Item to View Stock Ledger</h3>
          <p class="text-xs text-slate-400 mt-1 max-w-sm">
            Choose an item from the left catalog to inspect selling price, purchase price, stock balance, and historical transactions.
          </p>
        </div>

      </div>

    </div>

    <!-- ── 3. SERVICES WORKSPACE ──────────────────────────────────────────── -->
    <div v-else-if="activeSubNav === 'services'" class="flex-1 overflow-y-auto p-6 space-y-6 bg-[#f8fafc] dark:bg-[#0f172a]">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-[#1e2530] p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 class="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Wrench :size="20" class="text-sky-500" />
            <span>Clinical Engineering & Biomedical Services Catalog</span>
          </h2>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage AMC maintenance agreements, clinical repair packages, installation fees, and calibration services.
          </p>
        </div>
        <button
          @click="showAddServiceModal = true"
          class="btn bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-bold text-xs px-4 py-2 rounded-lg shadow-sm flex items-center gap-1.5 shrink-0"
        >
          <Plus :size="14" />
          <span>+ Add New Service</span>
        </button>
      </div>

      <!-- Services Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          v-for="srv in serviceList"
          :key="srv.id"
          class="bg-white dark:bg-[#1e2530] border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm hover:border-sky-500/50 transition-all flex flex-col justify-between space-y-3"
        >
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <span class="badge badge-purple text-[10px] font-mono">{{ srv.code }}</span>
              <span class="badge badge-success text-[10px]">{{ srv.status }}</span>
            </div>
            <h3 class="font-bold text-sm text-slate-900 dark:text-white leading-snug">{{ srv.name }}</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{{ srv.description }}</p>
          </div>

          <div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div>
              <span class="text-[10px] text-slate-400 uppercase tracking-wider block">Service Fee</span>
              <span class="font-mono font-black text-emerald-600 dark:text-emerald-400 text-sm">
                PKR {{ Number(srv.price).toLocaleString() }}
              </span>
            </div>
            <span class="text-xs text-slate-500 font-semibold">⏱ {{ srv.duration }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- ── 4. CATEGORY WORKSPACE ──────────────────────────────────────────── -->
    <div v-else-if="activeSubNav === 'category'" class="flex-1 overflow-y-auto p-6 space-y-6 bg-[#f8fafc] dark:bg-[#0f172a]">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-[#1e2530] p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 class="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Tag :size="20" class="text-amber-500" />
            <span>Product Categories & Inventory Distribution</span>
          </h2>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Overview of medical equipment classifications, total SKUs, active stock counts, and valuation.
          </p>
        </div>
        <button
          @click="showAddCategoryModal = true"
          class="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-md flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
          style="background-color: #f59e0b !important; color: #ffffff !important;"
        >
          <Plus :size="14" />
          <span>Add New Category</span>
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="cat in categorySummaries"
          :key="cat.name"
          class="bg-white dark:bg-[#1e2530] border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm hover:border-amber-500/50 transition-all flex flex-col justify-between space-y-3"
        >
          <div class="flex items-center justify-between">
            <h3 class="font-bold text-sm text-slate-900 dark:text-white uppercase">{{ cat.name }}</h3>
            <span class="badge badge-info text-[10px] font-mono">{{ cat.skuCount }} SKUs</span>
          </div>

          <div class="grid grid-cols-2 gap-2 text-xs py-2 bg-slate-50 dark:bg-slate-900/60 p-3 rounded-lg">
            <div>
              <span class="text-[10px] text-slate-400 block uppercase">Stock Units</span>
              <span class="font-mono font-black text-slate-800 dark:text-slate-100 text-sm">{{ cat.totalStock }} units</span>
            </div>
            <div>
              <span class="text-[10px] text-slate-400 block uppercase">Est. Valuation</span>
              <span class="font-mono font-bold text-emerald-600 dark:text-emerald-400 text-xs">PKR {{ cat.valuation.toLocaleString() }}</span>
            </div>
          </div>

          <div class="flex justify-end pt-1">
            <button
              @click="activeSubNav = 'products'; searchQuery = cat.name"
              class="text-xs text-sky-500 hover:text-sky-400 font-bold flex items-center gap-1"
            >
              <span>View Products in Category</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ── 5. UNITS WORKSPACE ─────────────────────────────────────────────── -->
    <div v-else-if="activeSubNav === 'units'" class="flex-1 overflow-y-auto p-6 space-y-6 bg-[#f8fafc] dark:bg-[#0f172a]">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-[#1e2530] p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 class="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Ruler :size="20" class="text-emerald-500" />
            <span>Units of Measurement (UOM) Registry</span>
          </h2>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Standard measurement units used across sales invoices, purchase manifests, and inventory tracking.
          </p>
        </div>
        <button
          @click="showAddUnitModal = true"
          class="btn bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold text-xs px-4 py-2 rounded-lg shadow-sm flex items-center gap-1.5 shrink-0"
        >
          <Plus :size="14" />
          <span>+ Add Measurement Unit</span>
        </button>
      </div>

      <div class="bg-white dark:bg-[#1e2530] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
        <table class="table-lined text-xs w-full">
          <thead class="bg-slate-50 dark:bg-slate-900/80 text-slate-600 dark:text-slate-300">
            <tr>
              <th class="p-3 text-left">Unit Name</th>
              <th class="p-3 text-left">Short Code / Symbol</th>
              <th class="p-3 text-center">Decimal Precision</th>
              <th class="p-3 text-left">Description</th>
              <th class="p-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr v-for="unit in measurementUnits" :key="unit.id" class="hover:bg-slate-50 dark:hover:bg-slate-800/40">
              <td class="p-3 font-bold text-slate-800 dark:text-white">{{ unit.name }}</td>
              <td class="p-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">{{ unit.symbol }}</td>
              <td class="p-3 text-center font-mono">{{ unit.precision }} Decimals</td>
              <td class="p-3 text-slate-500 dark:text-slate-400">{{ unit.description }}</td>
              <td class="p-3 text-center">
                <span :class="['badge text-[10px] font-mono', unit.isDefault ? 'badge-success' : 'badge-neutral']">
                  {{ unit.isDefault ? 'PRIMARY' : 'ACTIVE' }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ── 6. MY ONLINE STORE WORKSPACE ───────────────────────────────────── -->
    <!-- ── PRINCIPALS TAB (Principal-Wise Stock, Purchase & Sales Report) ── -->
    <div v-else-if="activeSubNav === 'principals'" class="flex-1 overflow-y-auto p-6 space-y-6 bg-[#f8fafc] dark:bg-[#0f172a]">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-lg font-black text-slate-900 dark:text-white">Multiple Principals — Stock, Purchase &amp; Sales</h2>
          <p class="text-xs text-slate-500 dark:text-slate-400">Principal-wise breakdown (e.g. Jerry, HU, and assigned suppliers/principals)</p>
        </div>
        <select
          v-model="selectedPrincipalFilter"
          class="bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-white focus:border-indigo-500 focus:outline-none"
        >
          <option value="All">All Principals</option>
          <option v-for="p in principalSummaryList" :key="p.name" :value="p.name">{{ p.name }}</option>
        </select>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="pr in filteredPrincipalSummaryList"
          :key="pr.name"
          class="bg-white dark:bg-[#1e2530] border border-slate-200 dark:border-slate-700/80 rounded-xl p-4 shadow-sm space-y-3"
        >
          <div class="flex items-center justify-between">
            <span class="text-sm font-black text-indigo-700 dark:text-indigo-300 uppercase tracking-wide">{{ pr.name }}</span>
            <span class="badge badge-info text-[10px] font-mono font-bold">{{ pr.itemCount }} Items</span>
          </div>
          <div class="grid grid-cols-3 gap-2 text-center text-xs">
            <div class="bg-slate-50 dark:bg-slate-900/70 rounded-lg p-2 border border-slate-100 dark:border-slate-800">
              <div class="text-[10px] text-slate-500 uppercase font-bold">Stock Qty</div>
              <div class="font-mono font-black text-emerald-600 dark:text-emerald-400 text-sm">{{ pr.stockQty }}</div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-900/70 rounded-lg p-2 border border-slate-100 dark:border-slate-800">
              <div class="text-[10px] text-slate-500 uppercase font-bold">Purchases</div>
              <div class="font-mono font-black text-sky-600 dark:text-sky-400 text-xs mt-0.5">PKR {{ pr.purchaseTotal.toLocaleString() }}</div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-900/70 rounded-lg p-2 border border-slate-100 dark:border-slate-800">
              <div class="text-[10px] text-slate-500 uppercase font-bold">Sales</div>
              <div class="font-mono font-black text-amber-600 dark:text-amber-400 text-xs mt-0.5">PKR {{ pr.salesTotal.toLocaleString() }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="activeSubNav === 'store'" class="flex-1 overflow-y-auto p-6 space-y-6 bg-[#f8fafc] dark:bg-[#0f172a]">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-[#1e2530] p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div class="flex items-center gap-2">
            <Globe :size="20" class="text-indigo-500" />
            <h2 class="text-lg font-black text-slate-900 dark:text-white">B2B Medical Equipment Digital Storefront</h2>
            <span class="badge badge-success text-[10px] font-mono">LIVE & ONLINE</span>
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Public digital catalog URL: <strong class="text-indigo-600 dark:text-indigo-400 font-mono">https://medimageservices.com/store/catalog</strong>
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button
            @click="copyStoreLink"
            class="btn btn-secondary text-xs font-bold px-3 py-2 flex items-center gap-1.5"
          >
            <Copy :size="13" />
            <span>Copy Store Link</span>
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Store Settings -->
        <div class="bg-white dark:bg-[#1e2530] border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
          <h3 class="font-bold text-sm text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
            Storefront Configuration
          </h3>
          <div class="space-y-3 text-xs">
            <div>
              <label class="font-semibold text-slate-600 dark:text-slate-300 block mb-1">Company Display Name</label>
              <input type="text" value="MedImage Services Limited" class="form-input w-full p-2 border rounded font-bold" />
            </div>
            <div>
              <label class="font-semibold text-slate-600 dark:text-slate-300 block mb-1">Sales Inquiry WhatsApp</label>
              <input type="text" value="+92 300 1234567" class="form-input w-full p-2 border rounded font-mono" />
            </div>
            <div>
              <label class="font-semibold text-slate-600 dark:text-slate-300 block mb-1">Ordering Mode</label>
              <select class="form-select w-full p-2 border rounded font-bold">
                <option>Request Official Quotation (Proforma Inquiry)</option>
                <option>Direct Order Placement</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Catalog Online Visibility List -->
        <div class="lg:col-span-2 bg-white dark:bg-[#1e2530] border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
          <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <h3 class="font-bold text-sm text-slate-900 dark:text-white">
              Published Online Equipment Items ({{ dataStore.products.length }} Available)
            </h3>
            <span class="text-xs text-slate-400">Toggle public visibility</span>
          </div>

          <div class="overflow-y-auto max-h-96 divide-y divide-slate-100 dark:divide-slate-800">
            <div
              v-for="prod in dataStore.products"
              :key="prod.id || prod.sku"
              class="py-3 flex items-center justify-between gap-4"
            >
              <div class="flex items-center gap-3 min-w-0">
                <img :src="prod.image" class="w-10 h-10 object-cover rounded border border-slate-200 dark:border-slate-700 shrink-0" />
                <div class="min-w-0">
                  <div class="font-bold text-xs text-slate-900 dark:text-white truncate">{{ prod.name }}</div>
                  <div class="text-[10px] text-slate-400 font-mono"><template v-if="getCustomItemCode(prod)">{{ getCustomItemCode(prod) }} • </template>{{ prod.category }}</div>
                </div>
              </div>

              <div class="flex items-center gap-4 shrink-0">
                <div class="text-right">
                  <div class="font-mono font-bold text-xs text-emerald-600 dark:text-emerald-400">PKR {{ Number(prod.sellingPrice || 0).toLocaleString() }}</div>
                  <div class="text-[10px] text-slate-400 font-mono">{{ prod.stockQty }} units</div>
                </div>
                <span class="badge badge-success text-[10px] font-mono">PUBLISHED</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ── MODAL: Unified Add New Equipment Item ───────────────────────────── -->
    <AddEquipmentModal :show="showAddModal" @close="showAddModal = false" />

    <!-- ── MODAL: Adjust Stock Item ────────────────────────────────────────── -->
    <div v-if="showAdjustModal" class="modal-backdrop" @click.self="showAdjustModal = false">
      <div class="modal-content max-w-md bg-white dark:bg-[#1e2530] text-slate-800 dark:text-white rounded-xl shadow-2xl p-5 space-y-4 border border-slate-200 dark:border-slate-700">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700">
          <div class="flex items-center gap-2">
            <SlidersHorizontal :size="18" class="text-sky-500" />
            <h3 class="font-bold text-sm text-slate-900 dark:text-white">Adjust Stock: {{ selectedItem?.name }}</h3>
          </div>
          <button @click="showAdjustModal = false" class="text-slate-400">✕</button>
        </div>

        <form @submit.prevent="handleAdjustStock" class="space-y-4 text-xs">
          <div class="p-3 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 rounded-lg text-sky-800 dark:text-sky-200 flex justify-between items-center">
            <span>Current Registered Stock:</span>
            <strong class="font-mono text-base">{{ selectedItem?.stockQty }} units</strong>
          </div>

          <div class="form-group">
            <label class="form-label font-bold mb-1 block">New Physical Stock Quantity *</label>
            <input v-model.number="adjustForm.newQty" type="number" min="0" required class="form-input w-full p-2 border rounded font-mono font-bold text-emerald-600 dark:text-emerald-400" />
          </div>

          <div class="form-group">
            <label class="form-label font-bold mb-1 block">Adjustment Reason *</label>
            <select v-model="adjustForm.reason" class="form-select w-full p-2 border rounded font-bold">
              <option value="Physical Stock Audit Correction">Physical Stock Audit Correction</option>
              <option value="Damaged / Scrapped Unit">Damaged / Scrapped Unit</option>
              <option value="Found Unrecorded Unit">Found Unrecorded Unit</option>
              <option value="Demo / Clinical Trial Deployment">Demo / Clinical Trial Deployment</option>
            </select>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
            <button type="button" @click="showAdjustModal = false" class="btn btn-secondary px-4 py-2">Cancel</button>
            <button type="submit" class="btn bg-sky-600 hover:bg-sky-700 text-white font-bold px-4 py-2 rounded">
              Apply Stock Adjustment
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ── MODAL: Branch Stock Transfer ────────────────────────────────────── -->
    <div v-if="showTransferModal" class="modal-backdrop" @click.self="showTransferModal = false">
      <div class="modal-content max-w-md bg-white dark:bg-[#1e2530] text-slate-800 dark:text-white rounded-xl shadow-2xl p-5 space-y-4 border border-slate-200 dark:border-slate-700">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700">
          <div class="flex items-center gap-2">
            <ArrowRightLeft :size="18" class="text-indigo-400" />
            <h3 class="font-bold text-sm text-slate-900 dark:text-white">Branch Stock Transfer</h3>
          </div>
          <button @click="showTransferModal = false" class="text-slate-400">✕</button>
        </div>

        <form @submit.prevent="handleStockTransfer" class="space-y-4 text-xs">
          <div class="form-group">
            <label class="form-label font-bold mb-1 block">Select Item to Transfer *</label>
            <select v-model="transferForm.sku" class="form-select w-full p-2 border rounded font-bold">
              <option v-for="p in dataStore.products" :key="p.sku" :value="p.sku">
                {{ p.name }} (Stock: {{ p.stockQty }})
              </option>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="form-group">
              <label class="form-label font-bold mb-1 block">From Branch *</label>
              <select v-model="transferForm.fromBranch" class="form-select w-full p-2 border rounded font-bold">
                <option value="Peshawar">Peshawar HO</option>
                <option value="Peshawar Workshop">Peshawar Workshop</option>
                <option value="Lahore">Lahore Branch</option>
                <option value="Multan">Multan Branch</option>
                <option value="Islamabad">Islamabad Branch</option>
                <option value="Karachi">Karachi Branch</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label font-bold mb-1 block">To Branch *</label>
              <select v-model="transferForm.toBranch" class="form-select w-full p-2 border rounded font-bold">
                <option value="Peshawar">Peshawar HO</option>
                <option value="Peshawar Workshop">Peshawar Workshop</option>
                <option value="Lahore">Lahore Branch</option>
                <option value="Multan">Multan Branch</option>
                <option value="Islamabad">Islamabad Branch</option>
                <option value="Karachi">Karachi Branch</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label font-bold mb-1 block">Transfer Quantity *</label>
            <input v-model.number="transferForm.qty" type="number" min="1" required class="form-input w-full p-2 border rounded font-mono font-bold text-indigo-600 dark:text-indigo-400" />
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
            <button type="button" @click="showTransferModal = false" class="btn btn-secondary px-4 py-2">Cancel</button>
            <button type="submit" class="btn bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded">
              Execute Transfer
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ── MODAL: Import Products Excel/CSV ─────────────────────────────────── -->
    <div v-if="showFileImportModal" class="modal-backdrop" @click.self="showFileImportModal = false">
      <div class="modal-content max-w-lg bg-white dark:bg-[#1e2530] text-slate-800 dark:text-white rounded-xl shadow-2xl p-5 space-y-4 border border-slate-200 dark:border-slate-700 max-h-[90vh] flex flex-col">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700 shrink-0">
          <div class="flex items-center gap-2">
            <UploadCloud :size="18" class="text-amber-400" />
            <h3 class="font-bold text-sm text-slate-900 dark:text-white">Import Products & SKUs</h3>
          </div>
          <button @click="showFileImportModal = false" class="text-slate-400 hover:text-white">✕</button>
        </div>

        <input
          ref="productFileInputRef"
          type="file"
          accept=".csv,.txt,.tsv"
          class="hidden"
          @change="handleProductFileUpload"
        />

        <div class="overflow-y-auto space-y-3 flex-1">
          <!-- Drop Area -->
          <div
            @click="triggerProductFilePicker"
            @dragover.prevent
            @drop.prevent="handleProductFileDrop"
            class="p-5 border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-sky-500 rounded-lg text-center cursor-pointer transition-colors bg-slate-50 dark:bg-slate-900/40"
          >
            <FileSpreadsheet :size="32" class="mx-auto text-sky-500 mb-2" />
            <span class="text-xs font-bold text-slate-700 dark:text-slate-200 block">
              {{ uploadedFileName ? `Selected: ${uploadedFileName}` : 'Click or Drop CSV / Excel File Here' }}
            </span>
            <span class="text-[10px] text-slate-400 block mt-1">Columns: Name, SKU, Category, Cost Price, Sale Price, Quantity, Machine Code</span>
          </div>

          <!-- Parsed Items Preview -->
          <div v-if="parsedImportProducts.length > 0" class="space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <Check :size="14" />
                <span>{{ parsedImportProducts.length }} Products Ready to Import</span>
              </span>
              <span class="text-[10px] text-slate-400">Preview (First 3 items)</span>
            </div>

            <div class="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden text-[11px]">
              <div class="bg-slate-100 dark:bg-slate-800 px-3 py-1.5 font-bold text-slate-600 dark:text-slate-300 grid grid-cols-12 gap-1 uppercase">
                <span class="col-span-5">Product Name</span>
                <span class="col-span-3">SKU / MC</span>
                <span class="col-span-2 text-right">Price</span>
                <span class="col-span-2 text-right">Qty</span>
              </div>
              <div class="divide-y divide-slate-100 dark:divide-slate-800 max-h-36 overflow-y-auto bg-white dark:bg-slate-900/50 font-mono">
                <div v-for="(p, i) in parsedImportProducts.slice(0, 4)" :key="i" class="px-3 py-1.5 grid grid-cols-12 gap-1 items-center">
                  <span class="col-span-5 font-sans font-semibold truncate text-slate-800 dark:text-slate-100">{{ p.name }}</span>
                  <span class="col-span-3 text-sky-600 dark:text-sky-400 truncate">{{ p.sku }}</span>
                  <span class="col-span-2 text-right text-emerald-600 dark:text-emerald-400">{{ formatNumber(p.sellingPrice) }}</span>
                  <span class="col-span-2 text-right font-bold text-slate-800 dark:text-slate-100">{{ p.stockQty }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="flex justify-between items-center pt-3 border-t border-slate-200 dark:border-slate-700 shrink-0">
          <div class="flex items-center gap-2">
            <button @click="showFileImportModal = false" class="btn btn-secondary px-3 py-1.5 text-xs">Cancel</button>
            <button
              @click="confirmFileImport"
              class="btn bg-sky-600 hover:bg-sky-700 text-white font-bold px-4 py-1.5 text-xs rounded shadow-sm"
            >
              {{ parsedImportProducts.length > 0 ? `Import ${parsedImportProducts.length} Items` : 'Import Data' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ── MODAL: Add New Category ────────────────────────────────────── -->
    <div v-if="showAddCategoryModal" class="modal-backdrop" style="z-index: 1000;" @click.self="showAddCategoryModal = false">
      <div class="modal-content max-w-sm bg-white dark:bg-[#1e2530] text-slate-800 dark:text-white rounded-xl shadow-2xl p-5 space-y-4 border border-slate-200 dark:border-slate-700">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700">
          <div class="flex items-center gap-2">
            <PackagePlus :size="18" class="text-orange-500" />
            <h3 class="font-bold text-sm text-slate-900 dark:text-white">Add Equipment Category</h3>
          </div>
          <button @click="showAddCategoryModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white">✕</button>
        </div>

        <form @submit.prevent="handleAddCategory" class="space-y-3 text-xs">
          <div class="form-group">
            <label class="form-label font-bold mb-1 block">Category Name *</label>
            <input v-model="newCategoryName" type="text" placeholder="e.g. Endoscopy Equipment" required class="form-input w-full p-2 border rounded font-bold" />
          </div>

          <div class="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
            <button type="button" @click="showAddCategoryModal = false" class="btn btn-secondary px-3 py-1.5 text-xs">Cancel</button>
            <button type="submit" class="btn bg-orange-500 hover:bg-orange-600 text-white font-bold px-3 py-1.5 text-xs rounded">
              Save Category
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ── MODAL: Add New Service ─────────────────────────────────────────── -->
    <div v-if="showAddServiceModal" class="modal-backdrop" @click.self="showAddServiceModal = false">
      <div class="modal-content max-w-md bg-white dark:bg-[#1e2530] text-slate-800 dark:text-white rounded-xl shadow-2xl p-5 space-y-4 border border-slate-200 dark:border-slate-700">
        <div class="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
          <div class="flex items-center gap-2">
            <Wrench :size="18" class="text-sky-500" />
            <h3 class="font-bold text-sm text-slate-900 dark:text-white">Add Biomedical Service / AMC</h3>
          </div>
          <button @click="showAddServiceModal = false" class="text-slate-400">✕</button>
        </div>

        <form @submit.prevent="handleAddService" class="space-y-3 text-xs">
          <div>
            <label class="form-label font-bold mb-1 block">Service Name *</label>
            <input v-model="newServiceForm.name" type="text" placeholder="e.g. MRI Quarterly Coil Inspection" required class="form-input w-full p-2 border rounded font-bold" />
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="form-label font-bold mb-1 block">Service Code</label>
              <input v-model="newServiceForm.code" type="text" placeholder="e.g. AMC-MRI-01" class="form-input w-full p-2 border rounded font-mono font-bold" />
            </div>
            <div>
              <label class="form-label font-bold mb-1 block">Category</label>
              <select v-model="newServiceForm.category" class="form-select w-full p-2 border rounded font-bold">
                <option value="Maintenance">Maintenance / AMC</option>
                <option value="Calibration">Calibration & Testing</option>
                <option value="Repair">Hardware Repair</option>
                <option value="Installation">Installation & Setup</option>
              </select>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="form-label font-bold mb-1 block">Service Fee (PKR) *</label>
              <input v-model.number="newServiceForm.price" type="number" min="0" required class="form-input w-full p-2 border rounded font-mono font-bold text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <label class="form-label font-bold mb-1 block">Turnaround Time</label>
              <input v-model="newServiceForm.duration" type="text" placeholder="e.g. 2 Days" class="form-input w-full p-2 border rounded" />
            </div>
          </div>
          <div>
            <label class="form-label font-bold mb-1 block">Description / Scope of Work</label>
            <textarea v-model="newServiceForm.description" rows="2" placeholder="Describe service deliverables..." class="form-input w-full p-2 border rounded"></textarea>
          </div>

          <div class="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
            <button type="button" @click="showAddServiceModal = false" class="btn btn-secondary px-3 py-1.5">Cancel</button>
            <button type="submit" class="btn bg-sky-600 hover:bg-sky-700 text-white font-bold px-3 py-1.5 rounded">
              Save Service
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ── MODAL: Add New Measurement Unit ────────────────────────────────── -->
    <div v-if="showAddUnitModal" class="modal-backdrop" @click.self="showAddUnitModal = false">
      <div class="modal-content max-w-md bg-white dark:bg-[#1e2530] text-slate-800 dark:text-white rounded-xl shadow-2xl p-5 space-y-4 border border-slate-200 dark:border-slate-700">
        <div class="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
          <div class="flex items-center gap-2">
            <Ruler :size="18" class="text-emerald-500" />
            <h3 class="font-bold text-sm text-slate-900 dark:text-white">Add Measurement Unit (UOM)</h3>
          </div>
          <button @click="showAddUnitModal = false" class="text-slate-400">✕</button>
        </div>

        <form @submit.prevent="handleAddUnit" class="space-y-3 text-xs">
          <div>
            <label class="form-label font-bold mb-1 block">Unit Full Name *</label>
            <input v-model="newUnitForm.name" type="text" placeholder="e.g. Liters, Pairs, Kits" required class="form-input w-full p-2 border rounded font-bold" />
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="form-label font-bold mb-1 block">Symbol / Code *</label>
              <input v-model="newUnitForm.symbol" type="text" placeholder="e.g. LTR, PRS, KIT" required class="form-input w-full p-2 border rounded font-mono font-bold" />
            </div>
            <div>
              <label class="form-label font-bold mb-1 block">Decimal Precision</label>
              <input v-model.number="newUnitForm.precision" type="number" min="0" max="4" class="form-input w-full p-2 border rounded font-mono" />
            </div>
          </div>
          <div>
            <label class="form-label font-bold mb-1 block">Description</label>
            <input v-model="newUnitForm.description" type="text" placeholder="e.g. Volumetric liquid packaging" class="form-input w-full p-2 border rounded" />
          </div>

          <div class="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
            <button type="button" @click="showAddUnitModal = false" class="btn btn-secondary px-3 py-1.5">Cancel</button>
            <button type="submit" class="btn bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded">
              Save Unit
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ── MODAL: Edit Equipment Item ────────────────────────────────────── -->
    <div v-if="showEditModal" class="modal-backdrop" @click.self="showEditModal = false">
      <div class="modal-content max-w-xl bg-white dark:bg-[#1e2530] text-slate-800 dark:text-white rounded-xl shadow-2xl p-6 space-y-4 border border-slate-200 dark:border-slate-700 max-h-[90vh] flex flex-col">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700 shrink-0">
          <div class="flex items-center gap-2">
            <Edit3 :size="18" class="text-amber-500" />
            <h3 class="font-bold text-base text-slate-900 dark:text-white">Edit Equipment: {{ editItemForm.name }}</h3>
          </div>
          <button @click="showEditModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white">✕</button>
        </div>

        <form @submit.prevent="handleSaveEditedItem" class="overflow-y-auto space-y-4 text-xs pr-1 flex-1">
          <!-- Item Photo Upload & Preview -->
          <div class="p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 flex items-center gap-4">
            <div class="modal-img-preview-box">
              <img v-if="editImagePreview" :src="editImagePreview" alt="Preview" class="modal-img-preview-tag" />
              <div v-else class="text-slate-400 text-center flex flex-col items-center">
                <Camera :size="18" />
                <span class="text-[8px] font-bold mt-0.5">PHOTO</span>
              </div>
            </div>
            <div class="flex-1 min-w-0">
              <label class="form-label font-bold mb-1 block">Update Machine Photo</label>
              <input type="file" accept="image/*" @change="handleEditImageUpload" class="text-xs text-slate-500 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:font-bold file:bg-amber-600 file:text-white hover:file:bg-amber-700 cursor-pointer" />
              <input v-model="editItemForm.image" placeholder="Or paste image URL..." class="form-input w-full mt-1.5 p-1.5 text-xs border rounded" />
            </div>
          </div>

          <!-- Product Name & Machine Code -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="form-group">
              <label class="form-label font-bold mb-1 block">Item / Equipment Name *</label>
              <input v-model="editItemForm.name" type="text" required class="form-input w-full p-2 border rounded font-bold" />
            </div>
            <div class="form-group">
              <label class="form-label font-bold mb-1 block">Machine Model Code</label>
              <input v-model="editItemForm.machineCode" type="text" class="form-input w-full p-2 border rounded font-mono font-bold text-teal-600 dark:text-teal-400" />
            </div>
          </div>

          <!-- Category -->
          <div class="form-group">
            <label class="form-label font-bold mb-1 block">Category</label>
            <select v-model="editItemForm.category" class="form-select w-full p-2 border rounded font-bold">
              <option v-for="cat in (dataStore.productCategories || ['Ultrasound Equipment', 'X-Ray Machines', 'Surgical Equipment', 'Radiology', 'Laboratory', 'Biomedical Instruments'])" :key="cat" :value="cat">
                {{ cat }}
              </option>
            </select>
          </div>

          <!-- Prices -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="form-group">
              <label class="form-label font-bold mb-1 block">Purchase Cost (PKR) *</label>
              <input v-model.number="editItemForm.costPrice" type="number" min="0" required class="form-input w-full p-2 border rounded font-mono font-bold text-blue-600 dark:text-blue-400" />
            </div>
            <div class="form-group">
              <label class="form-label font-bold mb-1 block">Sale Price (PKR) *</label>
              <input v-model.number="editItemForm.sellingPrice" type="number" min="0" required class="form-input w-full p-2 border rounded font-mono font-bold text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>

          <!-- Stock & Min Stock -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="form-group">
              <label class="form-label font-bold mb-1 block">Stock Quantity</label>
              <input v-model.number="editItemForm.stockQty" type="number" min="0" class="form-input w-full p-2 border rounded font-mono font-bold" />
            </div>
            <div class="form-group">
              <label class="form-label font-bold mb-1 block">HSN / Custom Code</label>
              <input v-model="editItemForm.hsnCode" type="text" class="form-input w-full p-2 border rounded font-mono" />
            </div>
          </div>

          <div class="modal-footer pt-3 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-2 shrink-0">
            <button type="button" @click="showEditModal = false" class="btn btn-secondary px-4 py-2">Cancel</button>
            <button type="submit" class="btn bg-amber-600 hover:bg-amber-700 text-white font-bold px-4 py-2 rounded shadow-sm flex items-center gap-1.5">
              <Check :size="14" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Separate Other-City Stock Lookup Window (Point 16) -->
    <div v-if="showOtherCityStockModal" class="modal-backdrop z-[99999] flex items-center justify-center p-3" @click.self="showOtherCityStockModal = false">
      <div class="modal-content bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden text-slate-800 dark:text-slate-100">
        <div class="px-5 py-3.5 bg-slate-100 dark:bg-[#090d16] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <div class="flex items-center gap-2">
            <span class="text-sm font-black uppercase tracking-wide text-slate-900 dark:text-white">📍 Other City Stock Lookup</span>
            <span class="badge badge-info text-[10px] font-mono font-bold">READ-ONLY VIEW</span>
          </div>
          <button type="button" @click="showOtherCityStockModal = false" class="text-slate-400 hover:text-slate-700 dark:hover:text-white font-bold p-1 cursor-pointer">✕</button>
        </div>

        <div class="p-4 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3 shrink-0">
          <div class="flex items-center gap-2">
            <label class="text-xs font-bold text-slate-700 dark:text-slate-300">Select City:</label>
            <select
              v-model="otherCityTarget"
              class="bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs font-bold text-sky-700 dark:text-sky-300 focus:border-sky-500 focus:outline-none cursor-pointer"
            >
              <option value="Peshawar">Peshawar</option>
              <option value="Peshawar Workshop">Peshawar Workshop</option>
              <option value="Lahore">Lahore</option>
              <option value="Multan">Multan</option>
              <option value="Islamabad">Islamabad</option>
              <option value="Karachi">Karachi</option>
            </select>
          </div>
          <input
            v-model="otherCitySearch"
            type="text"
            placeholder="Search equipment or code in selected city..."
            class="flex-1 min-w-[200px] bg-white dark:bg-[#1e293b] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
          />
          <span class="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
            {{ otherCityStockItems.length }} items in {{ otherCityTarget }}
          </span>
        </div>

        <div class="flex-1 overflow-y-auto p-4 custom-scrollbar">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 uppercase text-[10px] font-black border-b border-slate-200 dark:border-slate-800">
                <th class="py-2 px-3">Equipment Name</th>
                <th class="py-2 px-3">Code</th>
                <th class="py-2 px-3">Principal</th>
                <th class="py-2 px-3 text-center">Available in {{ otherCityTarget }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-slate-800">
              <tr v-for="item in otherCityStockItems" :key="item.id || item.sku" class="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <td class="py-2 px-3 font-bold text-slate-900 dark:text-white">{{ item.name }}</td>
                <td class="py-2 px-3 font-mono text-slate-500">{{ getItemDisplayCode(item) }}</td>
                <td class="py-2 px-3 text-indigo-600 dark:text-indigo-400 font-semibold">{{ item.principal || '—' }}</td>
                <td class="py-2 px-3 text-center">
                  <span class="badge badge-success font-mono font-bold text-[10px] px-2 py-0.5">{{ item.cityStock }} in Stock</span>
                </td>
              </tr>
              <tr v-if="otherCityStockItems.length === 0">
                <td colspan="4" class="py-8 text-center text-slate-400 italic">No available stock found in {{ otherCityTarget }}.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="px-5 py-3 bg-slate-100 dark:bg-[#090d16] border-t border-slate-200 dark:border-slate-800 flex justify-end shrink-0">
          <button type="button" @click="showOtherCityStockModal = false" class="btn btn-secondary text-xs font-bold px-4 py-1.5 cursor-pointer">Close</button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDataStore } from '@/stores/dataStore'
import { useAuthStore } from '@/stores/authStore'
import { useUiStore } from '@/stores/uiStore'
import { exportXLSX, exportCSV, exportPrint } from '@/utils/reportExporter'
import AddEquipmentModal from '@/components/AddEquipmentModal.vue'
import * as XLSX from 'xlsx'
import {
  Package,
  Search,
  Plus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Download,
  Filter,
  MoreVertical,
  SlidersHorizontal,
  Share2,
  FileText,
  QrCode,
  Calendar,
  ArrowDown,
  ArrowUp,
  Check,
  ArrowRightLeft,
  UploadCloud,
  PackagePlus,
  FileSpreadsheet,
  Wrench,
  Tag,
  Ruler,
  Globe,
  Copy,
  ExternalLink,
  Image as ImageIcon,
  Camera,
  Hash,
  Sparkles,
  Trash2,
  Edit3,
  Eye
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const dataStore = useDataStore()
const authStore = useAuthStore()
const uiStore = useUiStore()

// Item Action Menu & Edit Modal State
const activeActionItemSku = ref(null)

function toggleItemActionMenu(item) {
  const key = item.sku || item.id
  activeActionItemSku.value = activeActionItemSku.value === key ? null : key
}

if (typeof window !== 'undefined') {
  window.addEventListener('click', () => {
    activeActionItemSku.value = null
  })
}

const showEditModal = ref(false)
const editItemForm = ref({
  id: '',
  name: '',
  sku: '',
  machineCode: '',
  category: '',
  unit: 'PCS',
  costPrice: 0,
  sellingPrice: 0,
  stockQty: 0,
  minStock: 1,
  hsnCode: '9018.1200',
  image: ''
})
const editImagePreview = ref('')

function openEditModal(item) {
  if (!item) return
  editItemForm.value = {
    id: item.id || item._id || '',
    name: item.name || '',
    sku: item.sku || '',
    machineCode: isAutoGeneratedCode(item.machineCode, item.name) ? '' : (item.machineCode || ''),
    category: item.category || 'General Equipment',
    unit: item.unit || 'PCS',
    costPrice: Number(item.costPrice || 0),
    sellingPrice: Number(item.sellingPrice || item.salePrice || 0),
    stockQty: Number(item.stockQty || 0),
    minStock: Number(item.minStock || 1),
    hsnCode: item.hsnCode || '9018.1200',
    image: item.image || ''
  }
  editImagePreview.value = item.image || ''
  showEditModal.value = true
}

function handleEditImageUpload(event) {
  const file = event.target.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (e) => {
    editImagePreview.value = e.target.result
    editItemForm.value.image = e.target.result
  }
  reader.readAsDataURL(file)
}

async function handleSaveEditedItem() {
  if (!editItemForm.value.name) {
    uiStore.showModal('Validation Error', 'Item Name is required.', 'warning')
    return
  }

  const updates = {
    name: editItemForm.value.name,
    sku: editItemForm.value.sku,
    machineCode: editItemForm.value.machineCode,
    category: editItemForm.value.category,
    unit: editItemForm.value.unit,
    costPrice: Number(editItemForm.value.costPrice || 0),
    sellingPrice: Number(editItemForm.value.sellingPrice || 0),
    salePrice: Number(editItemForm.value.sellingPrice || 0),
    stockQty: Number(editItemForm.value.stockQty || 0),
    minStock: Number(editItemForm.value.minStock || 1),
    hsnCode: editItemForm.value.hsnCode,
    image: editItemForm.value.image
  }

  const targetId = editItemForm.value.sku || editItemForm.value.id || editItemForm.value._id
  await dataStore.updateProduct(targetId, updates, authStore.user)

  if (selectedItem.value && (selectedItem.value.id === targetId || selectedItem.value.sku === editItemForm.value.sku)) {
    Object.assign(selectedItem.value, updates)
  }

  uiStore.showToast(`Equipment "${editItemForm.value.name}" updated successfully!`, 'success')
  showEditModal.value = false
}

async function confirmDeleteItem(item) {
  if (!item) return
  const confirmed = await uiStore.showConfirm({
    title: 'Delete Equipment SKU',
    message: `Are you sure you want to delete "${item.name}" (${item.sku})? This action will remove the equipment product and its stock history from the database.`,
    type: 'danger',
    confirmText: 'Yes, Delete Item',
    cancelText: 'Cancel'
  })
  if (!confirmed) return

  const targetId = item.sku || item.id || item._id
  await dataStore.deleteProduct(targetId, authStore.user)

  if (selectedItem.value && (selectedItem.value.sku === item.sku || selectedItem.value.id === item.id)) {
    selectedItem.value = filteredItemList.value.find(i => i.sku !== item.sku) || null
  }

  uiStore.showToast(`Item "${item.name}" deleted from catalog.`, 'info')
}

// Navigation & Tab State
const activeSubNav = ref('products') // 'products' | 'services' | 'category' | 'units' | 'store'
const activeItemDetailTab = ref('transactions') // 'transactions' | 'serials' | 'audits'
const selectedItem = ref(null)
const searchQuery = ref('')
const txSearchQuery = ref('')
const itemStockFilter = ref('ALL') // 'ALL' | 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK'
const showFilterPopover = ref(false)
const historicalDate = ref(new Date().toISOString().split('T')[0])

// Services State
const serviceList = ref([])
const showAddServiceModal = ref(false)
const newServiceForm = ref({
  name: '',
  code: '',
  category: 'Maintenance',
  price: 0,
  duration: '1 Day',
  description: ''
})

function handleAddService() {
  if (!newServiceForm.value.name.trim()) return
  serviceList.value.push({
    id: `srv_${Date.now()}`,
    ...newServiceForm.value,
    status: 'Active'
  })
  showAddServiceModal.value = false
  uiStore.showToast(`Service "${newServiceForm.value.name}" added successfully!`, 'success')
  newServiceForm.value = { name: '', code: '', category: 'Maintenance', price: 0, duration: '1 Day', description: '' }
}

// Category Summaries
const categorySummaries = computed(() => {
  const cats = dataStore.productCategories || []
  const prods = dataStore.products || []
  return cats.map(cName => {
    const matching = prods.filter(p => p.category === cName)
    const skuCount = matching.length
    const totalStock = matching.reduce((sum, p) => sum + (p.stockQty || 0), 0)
    const valuation = matching.reduce((sum, p) => sum + ((p.stockQty || 0) * (p.sellingPrice || 0)), 0)
    return {
      name: cName,
      skuCount,
      totalStock,
      valuation
    }
  })
})

// Units of Measurement State
const measurementUnits = ref([
  { id: 'u_01', name: 'Units / Numbers', symbol: 'UNT', precision: 0, isDefault: true, description: 'Standard whole unit item count' },
  { id: 'u_02', name: 'Pieces', symbol: 'PCS', precision: 0, isDefault: false, description: 'Single individual piece' },
  { id: 'u_03', name: 'Sets', symbol: 'SET', precision: 0, isDefault: false, description: 'Complete system assembly set' },
  { id: 'u_04', name: 'Boxes / Cartons', symbol: 'BOX', precision: 0, isDefault: false, description: 'Bulk shipment carton packaging' },
  { id: 'u_05', name: 'Meters', symbol: 'MTR', precision: 2, isDefault: false, description: 'Linear length for cables & tubing' }
])
const showAddUnitModal = ref(false)
const newUnitForm = ref({
  name: '',
  symbol: '',
  precision: 0,
  description: ''
})

function handleAddUnit() {
  if (!newUnitForm.value.name.trim()) return
  measurementUnits.value.push({
    id: `u_${Date.now()}`,
    ...newUnitForm.value,
    isDefault: false
  })
  showAddUnitModal.value = false
  uiStore.showToast(`Unit "${newUnitForm.value.name}" added!`, 'success')
  newUnitForm.value = { name: '', symbol: '', precision: 0, description: '' }
}

function copyStoreLink() {
  if (navigator.clipboard) {
    navigator.clipboard.writeText('https://medimageservices.com/store/catalog')
    uiStore.showToast('Online Store URL copied to clipboard!', 'success')
  }
}

const invTxSortKey = ref('date')
const invTxSortOrder = ref('desc')
const invTxTypeFilter = ref('ALL') // 'ALL' | 'SALE' | 'PURCHASE'
const showInvTypeFilterDropdown = ref(false)
const invTypeFilterBtnRef = ref(null)
const invTypeFilterPos = ref({ top: 0, left: 0 })

function toggleInvTypeFilterDropdown(event) {
  if (showInvTypeFilterDropdown.value) {
    showInvTypeFilterDropdown.value = false
    return
  }
  const el = invTypeFilterBtnRef.value || event?.currentTarget
  if (el && typeof el.getBoundingClientRect === 'function') {
    const rect = el.getBoundingClientRect()
    const dropdownWidth = 175
    const maxLeft = Math.max(8, window.innerWidth - dropdownWidth - 8)
    invTypeFilterPos.value = {
      top: Math.round(rect.bottom + 6),
      left: Math.round(Math.min(rect.left, maxLeft))
    }
  }
  showInvTypeFilterDropdown.value = true
}

function toggleInvTxSort(key) {
  if (invTxSortKey.value === key) {
    invTxSortOrder.value = invTxSortOrder.value === 'desc' ? 'asc' : 'desc'
  } else {
    invTxSortKey.value = key
    invTxSortOrder.value = 'desc'
  }
}

function setInvTxTypeFilter(type) {
  invTxTypeFilter.value = type
  showInvTypeFilterDropdown.value = false
}

// Modals & Navigation
const showMobileDetail = ref(false)
const showAddModal = ref(false)
const showAdjustModal = ref(false)
const showTransferModal = ref(false)
const showFileImportModal = ref(false)
const showAddCategoryModal = ref(false)
const newCategoryName = ref('')

function handleAddCategory() {
  if (!newCategoryName.value.trim()) return
  const createdCat = dataStore.addProductCategory(newCategoryName.value.trim(), authStore.user)
  newItemForm.value.category = createdCat
  showAddCategoryModal.value = false
  newCategoryName.value = ''
  uiStore.showToast(`Category "${createdCat}" created and selected!`, 'success')
}

const newItemForm = ref({
  name: '',
  sku: '',
  machineCode: '',
  serialNumbersInput: '',
  serialNumbers: [],
  image: '',
  category: '',
  costPrice: '',
  sellingPrice: '',
  stockQty: '',
  hsnCode: ''
})

const itemImageInputRef = ref(null)

function triggerItemImagePicker() {
  itemImageInputRef.value?.click()
}

function handleItemImageUpload(e) {
  const file = e.target.files?.[0]
  if (!file) return
  if (file.size > 5 * 1024 * 1024) {
    uiStore.showToast('Image file size must be less than 5MB', 'error')
    return
  }
  const reader = new FileReader()
  reader.onload = (event) => {
    newItemForm.value.image = event.target.result
    uiStore.showToast('Product machine photo uploaded successfully!', 'success')
  }
  reader.readAsDataURL(file)
}

function removeItemImage() {
  newItemForm.value.image = ''
  if (itemImageInputRef.value) itemImageInputRef.value.value = ''
}

function autoGenerateItemSerials() {
  const count = Math.max(1, parseInt(newItemForm.value.stockQty) || 1)
  const baseCode = (newItemForm.value.machineCode || newItemForm.value.sku || 'SN').toUpperCase().replace(/[^A-Z0-9]/g, '')
  const year = new Date().getFullYear()
  const generated = []
  for (let i = 1; i <= count; i++) {
    generated.push(`${baseCode}-${year}-${String(i).padStart(3, '0')}`)
  }
  newItemForm.value.serialNumbersInput = generated.join(', ')
  newItemForm.value.serialNumbers = generated
  uiStore.showToast(`Auto-generated ${count} unit serial numbers!`, 'success')
}

function syncSerialsFromInput() {
  if (!newItemForm.value.serialNumbersInput) {
    newItemForm.value.serialNumbers = []
    return
  }
  const rawList = newItemForm.value.serialNumbersInput
    .split(/[,\n]/)
    .map(s => s.trim())
    .filter(Boolean)
  newItemForm.value.serialNumbers = [...new Set(rawList)]
}

const adjustForm = ref({
  newQty: 0,
  reason: 'Physical Stock Audit Correction'
})

const transferForm = ref({
  sku: '',
  fromBranch: 'Peshawar',
  toBranch: 'Lahore',
  qty: 1
})

function formatNumber(num) {
  return Number(num || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function isAutoGeneratedCode(code, itemName) {
  const raw = String(code || '').trim()
  if (!raw) return true
  const upper = raw.toUpperCase()
  if (/^(SKU|MED|EQP|ITEM|PRD|PART|SP)[-_]?\d+$/i.test(upper)) return true
  const nameClean = String(itemName || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase()
  const baseClean = upper.replace(/-\d+$/, '').replace(/[^A-Za-z0-9]/g, '')
  if (nameClean && baseClean && (baseClean === nameClean || (baseClean.length >= 3 && nameClean.startsWith(baseClean)))) {
    return true
  }
  return false
}

function getCustomItemCode(item) {
  if (!item) return ''
  const mc = String(item.machineCode || '').trim()
  if (mc && !isAutoGeneratedCode(mc, item.name)) return mc
  const sku = String(item.sku || '').trim()
  if (sku && !isAutoGeneratedCode(sku, item.name)) return sku
  return ''
}

function getItemDisplayCode(item) {
  if (!item) return ''
  return getCustomItemCode(item) || item.name || ''
}

function getItemSubtitle(item) {
  if (!item) return ''
  const cat = item.category || 'Equipment'
  const customCode = getCustomItemCode(item)
  return customCode ? `${customCode} • ${cat}` : cat
}

// ── Item Catalog List Computation ───────────────────────────
const allItemsList = computed(() => {
  const map = new Map()
  const activeBranch = dataStore.currentActiveBranch || 'All'

  // 1. Products from dataStore (Branch-scoped stock, deduplicated by normalized name)
  const rawProducts = dataStore.visibleProducts || dataStore.products || []
  const productSource = Array.isArray(rawProducts) ? rawProducts : []
  for (const p of productSource) {
    if (!p) continue
    const code = p.sku || p.id || `ITEM_${Math.random().toString(36).substring(2, 7)}`
    const normName = String(p.name || code).trim().toLowerCase()
    const key = normName || code.toLowerCase()
    const branchStock = dataStore.getProductBranchStock(p, activeBranch)

    if (map.has(key)) {
      const existing = map.get(key)
      existing.stockQty = Number(existing.stockQty || 0) + Number(branchStock || 0)
      if (p.id && !existing.matchedIds.includes(p.id)) existing.matchedIds.push(p.id)
      if (p._id && !existing.matchedIds.includes(p._id)) existing.matchedIds.push(p._id)
      if (p.sku && !existing.matchedSkus.includes(String(p.sku).toUpperCase())) existing.matchedSkus.push(String(p.sku).toUpperCase())
      if (!existing.costPrice && p.costPrice) existing.costPrice = p.costPrice
      if (!existing.sellingPrice && (p.sellingPrice || p.salePrice)) existing.sellingPrice = p.sellingPrice || p.salePrice
    } else {
      map.set(key, {
        ...p,
        sku: code,
        name: p.name || code,
        stockQty: branchStock,
        costPrice: p.costPrice || 0,
        sellingPrice: p.sellingPrice || p.salePrice || 0,
        category: p.category || 'Equipment',
        matchedIds: [p.id, p._id].filter(Boolean),
        matchedSkus: p.sku ? [String(p.sku).toUpperCase()] : []
      })
    }
  }

  // 2. Workshop Spare Parts: branch-scoped when a branch is active
  const spareParts = Array.isArray(dataStore.workshopSpareParts) ? dataStore.workshopSpareParts : []
  for (const sp of spareParts) {
    if (!sp) continue
    if (activeBranch !== 'All' && !dataStore.matchesBranch(sp.branch || sp.allocationCity, activeBranch)) continue
    const code = sp.partCode || sp.id || sp.partName
    if (code && !map.has(code)) {
      map.set(code, {
        id: sp.id || ('sp_' + code),
        sku: code,
        name: sp.partName || sp.name || 'Spare Part',
        brand: sp.brand || '',
        model: sp.model || '',
        stockQty: Number(sp.currentStock ?? sp.stockQty ?? 0),
        costPrice: Number(sp.purchasePrice ?? sp.costPrice ?? sp.unitCost ?? 0),
        sellingPrice: Number(sp.sellingPrice ?? sp.unitCost ?? 0),
        category: 'Spare Parts',
        location: sp.locationRack || 'Rack A',
        image: sp.image || '',
        isSparePart: true
      })
    }
  }

  return Array.from(map.values())
})

const selectedPrincipalFilter = ref('All')
const showOtherCityStockModal = ref(false)
const otherCityTarget = ref('Peshawar')
const otherCitySearch = ref('')

function openOtherCityStockModal() {
  const myCity = authStore.userBranch || 'Lahore'
  otherCityTarget.value = myCity === 'Peshawar' ? 'Lahore' : 'Peshawar'
  otherCitySearch.value = ''
  showOtherCityStockModal.value = true
}

const otherCityStockItems = computed(() => {
  const city = otherCityTarget.value || 'Peshawar'
  const q = String(otherCitySearch.value || '').trim().toLowerCase()
  return (dataStore.products || [])
    .map(p => ({
      ...p,
      cityStock: dataStore.getProductBranchStock(p, city)
    }))
    .filter(p => p.cityStock > 0)
    .filter(p => !q || (p.name && p.name.toLowerCase().includes(q)) || (p.sku && p.sku.toLowerCase().includes(q)))
})

const principalSummaryList = computed(() => {
  const map = new Map()
  const ensure = (name) => {
    const clean = String(name || '').trim()
    if (!clean) return null
    const key = clean.toLowerCase()
    if (!map.has(key)) {
      map.set(key, { name: clean, itemCount: 0, stockQty: 0, purchaseTotal: 0, salesTotal: 0 })
    }
    return map.get(key)
  }
  ensure('Jerry')
  ensure('HU')

  ;(dataStore.products || []).forEach(p => {
    const entry = ensure(p?.principal)
    if (entry) {
      entry.itemCount += 1
      entry.stockQty += Number(dataStore.getProductBranchStock(p, dataStore.currentActiveBranch || 'All') || 0)
    }
  })
  ;(dataStore.containers || []).forEach(c => {
    const entry = ensure(c?.principal)
    if (entry) {
      entry.purchaseTotal += Number(c.totalCostValue || c.purchaseCost || 0)
    }
  })
  ;(dataStore.salesInvoices || []).forEach(inv => {
    ;(inv.items || []).forEach(it => {
      const prod = (dataStore.products || []).find(p => p.id === it.productId || p.sku === it.sku || p.name === it.productName)
      const entry = ensure(it.principal || inv.principal || prod?.principal)
      if (entry) {
        entry.salesTotal += Number(it.total || it.amount || (Number(it.qty || 0) * Number(it.unitPrice || 0)))
      }
    })
  })
  return Array.from(map.values())
})

const filteredPrincipalSummaryList = computed(() => {
  if (selectedPrincipalFilter.value === 'All') return principalSummaryList.value
  return principalSummaryList.value.filter(p => p.name === selectedPrincipalFilter.value)
})

const filteredItemList = computed(() => {
  let list = allItemsList.value || []

  // Stock Filter
  if (itemStockFilter.value === 'IN_STOCK') {
    list = list.filter(i => (i.stockQty || 0) > 0)
  } else if (itemStockFilter.value === 'LOW_STOCK') {
    list = list.filter(i => (i.stockQty || 0) > 0 && (i.stockQty || 0) <= (i.minStock || 5))
  } else if (itemStockFilter.value === 'OUT_OF_STOCK') {
    list = list.filter(i => (i.stockQty || 0) <= 0)
  }

  // Search Filter
  if (searchQuery.value && searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase().trim()
    list = list.filter(i => (i.name && i.name.toLowerCase().includes(q)) || (i.sku && i.sku.toLowerCase().includes(q)))
  }

  return list
})

// ── Items Directory Pagination ──────────────────────────────
const itemCurrentPage = ref(1)
const itemPageSize = ref(100)

const itemTotalPages = computed(() => Math.ceil(filteredItemList.value.length / itemPageSize.value) || 1)

const paginatedItemList = computed(() => {
  return filteredItemList.value
})

watch([itemStockFilter, searchQuery], () => {
  itemCurrentPage.value = 1
})

// ── Selected Item Transactions ──────────────────────────────
const itemTransactions = computed(() => {
  if (!selectedItem.value) return []
  const txList = []
  const itemIds = new Set([...(selectedItem.value.matchedIds || []), selectedItem.value.id, selectedItem.value._id].filter(Boolean).map(String))
  const itemSkus = new Set([...(selectedItem.value.matchedSkus || []), selectedItem.value.sku].filter(Boolean).map(s => String(s).trim().toUpperCase()))
  const prodName = String(selectedItem.value.name || '').trim()
  const prodNameLower = prodName.toLowerCase()

  const matchesSelected = (it) => {
    const itId = it.productId ? String(it.productId) : ''
    const itSku = String(it.sku || it.productCode || '').trim().toUpperCase()
    const itName = String(it.productName || it.name || '').trim().toLowerCase()
    if (itId && itemIds.has(itId)) return true
    if (itSku && itemSkus.has(itSku)) return true
    if (prodNameLower && itName && (itName === prodNameLower || itName.includes(prodNameLower))) return true
    return false
  }

  // 1. Sales invoices containing this product
  const rawSales = dataStore.salesInvoices || dataStore.visibleSalesInvoices
  const salesList = Array.isArray(rawSales) ? rawSales : []
  for (const inv of salesList) {
    if (!inv) continue
    const items = Array.isArray(inv.items) ? inv.items : []
    for (const it of items) {
      if (!it) continue
      const itSku = String(it.sku || it.productCode || '')
      if (matchesSelected(it)) {
        txList.push({
          id: `sale_${inv.invoiceNo || inv.id}_${itSku || 'it'}`,
          type: 'Sale',
          typeCategory: 'SALE',
          partyName: inv.customer || 'Customer',
          date: inv.saleDate || '22/08/2025',
          qty: it.qty || 1,
          unitPrice: it.unitPrice || it.sellingPrice || selectedItem.value.sellingPrice || 0,
          status: inv.paymentStatus === 'Paid' ? 'Paid' : 'Unpaid',
          raw: inv
        })
      }
    }
  }

  // 2. Container consignments / purchase bills
  const seenPurchaseBlKeys = new Set()
  const rawContainers = dataStore.containers || dataStore.visibleContainers
  const containerList = Array.isArray(rawContainers) ? rawContainers : []
  for (const cnt of containerList) {
    if (!cnt) continue
    const blKey = String(cnt.blNumber || cnt.containerNo || '').trim().toUpperCase()
    const items = Array.isArray(cnt.items) ? cnt.items : []
    for (const it of items) {
      if (!it) continue
      const itSku = String(it.sku || it.productCode || '')
      if (matchesSelected(it)) {
        if (blKey) seenPurchaseBlKeys.add(`${blKey}::${String(cnt.supplierName || cnt.companyName || '').trim().toLowerCase()}`)
        txList.push({
          id: `pur_${cnt.containerNo || cnt.id}_${itSku || 'it'}`,
          type: 'Purchase',
          typeCategory: 'PURCHASE',
          partyName: cnt.supplierName || cnt.companyName || 'Supplier',
          date: cnt.arrivalDate || cnt.blDate || new Date().toISOString().substring(0, 10),
          qty: it.quantity || it.qty || 1,
          unitPrice: it.costPrice || it.unitCost || selectedItem.value.costPrice || 0,
          status: 'Cleared',
          raw: cnt
        })
      }
    }
  }

  // 3. Purchase Orders (skip duplicates already shown from matching Container BL)
  const rawPo = dataStore.purchaseOrders
  const poList = Array.isArray(rawPo) ? rawPo : []
  for (const po of poList) {
    if (!po) continue
    const poBlKey = String(po.blNumber || '').trim().toUpperCase()
    const poSuppKey = String(po.supplierName || po.supplier || '').trim().toLowerCase()
    if (poBlKey && seenPurchaseBlKeys.has(`${poBlKey}::${poSuppKey}`)) continue
    const items = Array.isArray(po.items) ? po.items : []
    for (const it of items) {
      if (!it) continue
      const itSku = String(it.sku || it.productCode || '')
      if (matchesSelected(it)) {
        txList.push({
          id: `po_${po.poNumber || po.id}_${itSku || 'it'}`,
          type: 'Purchase',
          typeCategory: 'PURCHASE',
          partyName: po.supplierName || po.supplier || 'Supplier',
          date: po.orderDate || new Date().toISOString().substring(0, 10),
          qty: it.qty || it.quantity || 1,
          unitPrice: it.unitPrice || it.unitCost || selectedItem.value.costPrice || 0,
          status: po.status || 'Received',
          raw: po
        })
      }
    }
  }

  // 4. Workshop Inward / Spare Part Purchases
  const rawInward = dataStore.workshopPartsInward
  const inwardList = Array.isArray(rawInward) ? rawInward : []
  for (const inw of inwardList) {
    if (!inw) continue
    const parts = Array.isArray(inw.parts) ? inw.parts : []
    for (const p of parts) {
      if (!p) continue
      const pCode = String(p.partCode || '').trim()
      const pCodeUpper = pCode.toUpperCase()
      const pName = String(p.partName || '').toLowerCase()
      if ((pCodeUpper && itemSkus.has(pCodeUpper)) || (prodNameLower && pName.includes(prodNameLower))) {
        txList.push({
          id: `inw_${inw.inwardNo || inw.id}_${pCode || 'SP'}`,
          type: 'Purchase',
          typeCategory: 'PURCHASE',
          partyName: inw.supplier || 'China / Vendor',
          date: inw.receivingDate || new Date().toISOString().substring(0, 10),
          qty: p.quantityReceived || p.quantity || 1,
          unitPrice: p.unitCost || selectedItem.value.costPrice || 0,
          status: 'Received in Rack',
          raw: inw
        })
      }
    }
  }

  // 5. Workshop Jobs where part/item was installed (Sale)
  const rawJobs = dataStore.workshopJobCards
  const jobList = Array.isArray(rawJobs) ? rawJobs : []
  for (const job of jobList) {
    if (!job) continue
    const partsUsed = Array.isArray(job.partsUsed) ? job.partsUsed : []
    for (const p of partsUsed) {
      if (!p) continue
      const pCode = String(p.partCode || '').trim()
      const pCodeUpper = pCode.toUpperCase()
      const pName = String(p.partName || '').toLowerCase()
      if ((pCodeUpper && itemSkus.has(pCodeUpper)) || (prodNameLower && pName.includes(prodNameLower))) {
        txList.push({
          id: `job_${job.jobCardNo || job.id}_${pCode || 'SP'}`,
          type: 'Sale',
          typeCategory: 'SALE',
          partyName: job.customerName || 'Customer',
          date: job.receivedDate || new Date().toISOString().substring(0, 10),
          qty: p.quantity || 1,
          unitPrice: p.unitPrice || selectedItem.value.sellingPrice || 0,
          status: p.isWarranty ? 'Warranty (Free)' : 'Billed in Job Card',
          raw: job
        })
      }
    }
  }

  return txList
})

function openItemTransactionModal(tx) {
  if (!tx) return
  const txId = String(tx.id || '')

  if (txId.startsWith('sale_') && tx.raw) {
    uiStore.openSaleModal(tx.raw)
    return
  }

  if (txId.startsWith('pur_') && tx.raw) {
    uiStore.openPurchaseModal(tx.raw)
    return
  }

  if (txId.startsWith('po_') && tx.raw) {
    const po = tx.raw
    const poSupp = (po.supplier || po.supplierName || '').trim().toLowerCase()
    const linkedBl = (dataStore.blList || []).find(b =>
      ((po.blNumber && b.blNumber === po.blNumber) || b.poNumber === po.poNumber) &&
      (!poSupp || (b.supplierName || b.supplier || '').trim().toLowerCase() === poSupp)
    )
    if (linkedBl) {
      uiStore.openPurchaseModal(linkedBl)
    } else {
      uiStore.openPurchaseModal({
        ...po,
        blNumber: po.blNumber || po.poNumber,
        supplierName: po.supplier || po.supplierName || '',
        blDate: po.orderDate || po.date,
        purchaseCost: po.totalAmount || po.totalCost || 0
      })
    }
    return
  }

  if (txId.startsWith('inw_') && tx.raw) {
    const inw = tx.raw
    uiStore.showModal(
      `Workshop Inward • ${inw.inwardNo || inw.id || ''}`,
      `Supplier: ${tx.partyName}\nDate: ${tx.date}\nQuantity: ${tx.qty}\nUnit Cost: Rs ${formatNumber(tx.unitPrice)}\nStatus: ${tx.status}`,
      'info'
    )
    return
  }

  if (txId.startsWith('job_') && tx.raw) {
    const job = tx.raw
    uiStore.showModal(
      `Workshop Job Card • ${job.jobCardNo || job.id || ''}`,
      `Customer: ${tx.partyName}\nDate: ${tx.date}\nQuantity: ${tx.qty}\nUnit Price: Rs ${formatNumber(tx.unitPrice)}\nStatus: ${tx.status}`,
      'info'
    )
    return
  }

  uiStore.showToast(`Transaction details: ${tx.type} • ${tx.partyName}`, 'info')
}

const filteredItemTransactions = computed(() => {
  let list = [...itemTransactions.value]

  // 1. Type filter
  if (invTxTypeFilter.value !== 'ALL') {
    list = list.filter(t => t.typeCategory === invTxTypeFilter.value)
  }

  // 2. Search query
  if (txSearchQuery.value.trim()) {
    const q = txSearchQuery.value.toLowerCase().trim()
    list = list.filter(t => 
      (t.type && t.type.toLowerCase().includes(q)) || 
      (t.partyName && t.partyName.toLowerCase().includes(q)) ||
      (t.date && t.date.toLowerCase().includes(q))
    )
  }

  // 3. Sorting
  list.sort((a, b) => {
    let valA = a[invTxSortKey.value]
    let valB = b[invTxSortKey.value]

    if (invTxSortKey.value === 'qty' || invTxSortKey.value === 'unitPrice') {
      valA = Number(valA || 0)
      valB = Number(valB || 0)
    } else {
      valA = String(valA || '').toLowerCase()
      valB = String(valB || '').toLowerCase()
    }

    if (valA < valB) return invTxSortOrder.value === 'asc' ? -1 : 1
    if (valA > valB) return invTxSortOrder.value === 'asc' ? 1 : -1
    return 0
  })

  return list
})

// ── Item Transactions Pagination ────────────────────────────
const itemTxCurrentPage = ref(1)
const itemTxPageSize = ref(100)

const itemTxTotalPages = computed(() => Math.ceil(filteredItemTransactions.value.length / itemTxPageSize.value) || 1)

const paginatedItemTransactions = computed(() => {
  return filteredItemTransactions.value
})

watch([selectedItem, invTxTypeFilter, txSearchQuery, invTxSortKey, invTxSortOrder], () => {
  itemTxCurrentPage.value = 1
})

function getAvailableSerials(item) {
  if (!item) return []
  const activeBranch = dataStore.currentActiveBranch || 'All'
  const itemIds = new Set([...(item.matchedIds || []), item.id, item._id].filter(Boolean).map(String))
  const itemSkus = new Set([...(item.matchedSkus || []), item.sku].filter(Boolean).map(s => String(s).trim().toUpperCase()))

  const storeSerials = (dataStore.serials || []).filter(s => {
    if (String(s.status || '').toLowerCase() !== 'available') return false
    const matchesProduct =
      (s.productId && itemIds.has(String(s.productId))) ||
      (s.sku && itemSkus.has(String(s.sku).trim().toUpperCase()))
    if (!matchesProduct) return false
    if (activeBranch && activeBranch !== 'All') {
      return dataStore.matchesBranch(s.allocationCity || s.currentBranch || s.branch, activeBranch)
    }
    return true
  })
  if (storeSerials.length > 0) return storeSerials

  if (item.serialNumbers && item.serialNumbers.length > 0) {
    return item.serialNumbers.map((sn, idx) => ({
      id: `sn_${item.sku}_${idx}`,
      serialNumber: sn,
      serialCode: sn,
      sku: item.sku,
      machineCode: item.machineCode || item.sku,
      status: 'Available',
      city: item.allocationCity || 'Peshawar',
      condition: 'Brand New (Sealed)',
      warrantyExpiry: '2027-12-31'
    }))
  }
  return []
}

// ── Methods ─────────────────────────────────────────────────
function selectItem(item) {
  selectedItem.value = item
  showMobileDetail.value = true
}

function openViewModal(item) {
  selectItem(item)
  activeItemDetailTab.value = 'transactions'
}

function openAdjustModal(item) {
  selectedItem.value = item
  adjustForm.value = {
    newQty: item.stockQty,
    reason: 'Physical Stock Audit Correction'
  }
  showAdjustModal.value = true
}

function handleAdjustStock() {
  if (!selectedItem.value) return
  const diff = adjustForm.value.newQty - selectedItem.value.stockQty
  selectedItem.value.stockQty = adjustForm.value.newQty

  // Update in dataStore
  const prod = (dataStore.products || []).find(p => p.sku === selectedItem.value.sku)
  if (prod) {
    prod.stockQty = adjustForm.value.newQty
  }

  uiStore.showToast(`Stock for ${selectedItem.value.name} adjusted to ${adjustForm.value.newQty} units (${diff >= 0 ? '+' : ''}${diff})`, 'success')
  showAdjustModal.value = false
}

async function handleCreateItem() {
  const cleanName = (newItemForm.value.name || '').trim()
  const fallbackSku = (newItemForm.value.machineCode && newItemForm.value.machineCode.trim())
    || (cleanName ? cleanName.toUpperCase().replace(/[^A-Z0-9]/g, '-').slice(0, 15) : 'ITEM') + '-' + Date.now().toString().slice(-4)
  const generatedSku = (newItemForm.value.sku && newItemForm.value.sku.trim()) || fallbackSku

  const qtyVal = Number(newItemForm.value.stockQty) || 0
  const item = {
    id: `prd_${Date.now()}`,
    name: cleanName,
    sku: generatedSku,
    machineCode: newItemForm.value.machineCode ? newItemForm.value.machineCode.trim() : '',
    serialNumbers: [],
    serialNumber: '',
    image: newItemForm.value.image || '',
    category: newItemForm.value.category || 'General Equipment',
    costPrice: Number(newItemForm.value.costPrice) || 0,
    sellingPrice: Number(newItemForm.value.sellingPrice) || 0,
    stockQty: qtyVal,
    hsnCode: newItemForm.value.hsnCode || '',
    minStock: 2,
    allocationCity: authStore.isSuperAdmin
      ? (dataStore.currentActiveBranch && dataStore.currentActiveBranch !== 'All' ? dataStore.currentActiveBranch : (authStore.userBranch || 'Peshawar'))
      : (authStore.userBranch || 'Peshawar'),
    allocationCities: [authStore.isSuperAdmin
      ? (dataStore.currentActiveBranch && dataStore.currentActiveBranch !== 'All' ? dataStore.currentActiveBranch : (authStore.userBranch || 'Peshawar'))
      : (authStore.userBranch || 'Peshawar')]
  }

  await dataStore.addProduct(item, authStore.user)

  selectedItem.value = item
  showAddModal.value = false

  // Reset form
  newItemForm.value = {
    name: '',
    sku: '',
    machineCode: '',
    serialNumbersInput: '',
    serialNumbers: [],
    image: '',
    category: '',
    costPrice: '',
    sellingPrice: '',
    stockQty: '',
    hsnCode: ''
  }

  uiStore.showToast(`Equipment Item "${item.name}" registered and saved to database!`, 'success')
}

function handleStockTransfer() {
  const res = dataStore.transferBranchStock(
    transferForm.value.sku,
    transferForm.value.fromBranch,
    transferForm.value.toBranch,
    transferForm.value.qty,
    authStore.user?.username || 'Superadmin'
  )
  if (res.success) {
    uiStore.showToast(`Transferred ${transferForm.value.qty} units of ${transferForm.value.sku} to ${transferForm.value.toBranch}`, 'success')
    showTransferModal.value = false
  } else {
    uiStore.showModal('Transfer Notice', res.message, 'info')
    showTransferModal.value = false
  }
}

const productFileInputRef = ref(null)
const uploadedFileName = ref('')
const parsedImportProducts = ref([])

function triggerProductFilePicker() {
  if (productFileInputRef.value) {
    productFileInputRef.value.click()
  }
}

function parseCSVRow(row) {
  const result = []
  let insideQuotes = false
  let entry = ''
  for (let i = 0; i < row.length; i++) {
    const char = row[i]
    if (char === '"' || char === "'") {
      insideQuotes = !insideQuotes
    } else if ((char === ',' || char === '\t' || char === ';') && !insideQuotes) {
      result.push(entry.trim().replace(/^["']|["']$/g, ''))
      entry = ''
    } else {
      entry += char
    }
  }
  result.push(entry.trim().replace(/^["']|["']$/g, ''))
  return result
}

function parseCSVContent(text) {
  const rawLines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean)
  if (rawLines.length === 0) return []

  const headerRow = parseCSVRow(rawLines[0]).map(h => h.toLowerCase().replace(/[^a-z0-9]/g, ''))
  
  // Find column indices matching Vyapar items export:
  // "Item name*", "Item code", "Description", "Category", "HSN", "Sale price", "Purchase price", "Current stock quantity", "Minimum stock quantity", "Item Location", "Base Unit (x)"
  let nameIdx = headerRow.findIndex(h => h.includes('itemname') || h === 'name' || h.includes('product') || h.includes('item') || h.includes('title'))
  let skuIdx = headerRow.findIndex(h => h.includes('itemcode') || h === 'code' || h === 'sku' || h.includes('model') || h.includes('itemid'))
  let descIdx = headerRow.findIndex(h => h.includes('description') || h.includes('desc'))
  let catIdx = headerRow.findIndex(h => h.includes('category') || h.includes('cat') || h.includes('group') || h.includes('type'))
  let hsnIdx = headerRow.findIndex(h => h.includes('hsn') || h.includes('sac'))
  let priceIdx = headerRow.findIndex(h => h.includes('saleprice') || h.includes('sellingprice') || (h.includes('price') && !h.includes('purchase') && !h.includes('cost')))
  let costIdx = headerRow.findIndex(h => h.includes('purchaseprice') || h.includes('costprice') || h.includes('cost') || h.includes('purchase') || h.includes('buying'))
  let qtyIdx = headerRow.findIndex(h => h.includes('currentstock') || h.includes('stockquantity') || (h.includes('stock') && !h.includes('min')) || (h.includes('qty') && !h.includes('min')))
  let minQtyIdx = headerRow.findIndex(h => h.includes('minimumstock') || h.includes('minstock') || h.includes('minqty'))
  let locIdx = headerRow.findIndex(h => h.includes('itemlocation') || h.includes('location') || h.includes('rack') || h.includes('shelf'))
  let unitIdx = headerRow.findIndex(h => h.includes('baseunit') || h.includes('unit'))
  let imgIdx = headerRow.findIndex(h => h.includes('image') || h.includes('photo') || h.includes('picture') || h.includes('img'))
  let serialIdx = headerRow.findIndex(h => h.includes('serial') || h.includes('barcode'))

  const hasRecognizedHeader = nameIdx !== -1 || skuIdx !== -1 || priceIdx !== -1 || costIdx !== -1 || qtyIdx !== -1
  const startIndex = hasRecognizedHeader ? 1 : 0

  if (!hasRecognizedHeader) {
    nameIdx = 0
    skuIdx = 1
    descIdx = 2
    catIdx = 3
    hsnIdx = 4
    priceIdx = 5
    costIdx = 6
    qtyIdx = 7
  }

  const items = []
  for (let i = startIndex; i < rawLines.length; i++) {
    const cols = parseCSVRow(rawLines[i])
    if (!cols || cols.length === 0) continue

    const name = (nameIdx >= 0 && cols[nameIdx]) ? cols[nameIdx].trim() : (cols[0] || '').trim()
    if (!name) continue

    // Clean numbers safely (preserving 0 instead of defaulting to fallback)
    const cleanNum = (val, fallback = 0) => {
      if (val === undefined || val === null || String(val).trim() === '') return fallback
      const cleaned = String(val).replace(/[^0-9.-]/g, '')
      const n = Number(cleaned)
      return isNaN(n) ? fallback : n
    }

    const costPrice = cleanNum(costIdx >= 0 ? cols[costIdx] : null, 0)
    const sellingPrice = cleanNum(priceIdx >= 0 ? cols[priceIdx] : null, costPrice > 0 ? Math.round(costPrice * 1.3) : 0)
    const stockQty = cleanNum(qtyIdx >= 0 ? cols[qtyIdx] : null, 0)
    const minStock = cleanNum(minQtyIdx >= 0 ? cols[minQtyIdx] : null, 0)
    const category = (catIdx >= 0 && cols[catIdx] && cols[catIdx].trim()) ? cols[catIdx].trim() : 'General'
    const description = (descIdx >= 0 && cols[descIdx]) ? cols[descIdx].trim() : ''
    const hsnCode = (hsnIdx >= 0 && cols[hsnIdx] && cols[hsnIdx].trim()) ? cols[hsnIdx].trim() : '9018.1200'
    const location = (locIdx >= 0 && cols[locIdx] && cols[locIdx].trim() && cols[locIdx].trim() !== '0') ? cols[locIdx].trim() : (authStore.userBranch || 'Lahore Depot')
    const unit = (unitIdx >= 0 && cols[unitIdx] && cols[unitIdx].trim()) ? cols[unitIdx].trim() : 'PCS'
    const image = (imgIdx >= 0 && cols[imgIdx]) ? cols[imgIdx].trim() : ''

    // Derive or extract Item Code / SKU
    let sku = (skuIdx >= 0 && cols[skuIdx] && cols[skuIdx].trim()) ? cols[skuIdx].trim() : ''
    if (!sku) {
      const matchParen = name.match(/\(([^)]+)\)/)
      if (matchParen && matchParen[1] && matchParen[1].length <= 15) {
        sku = matchParen[1].replace(/[^A-Za-z0-9_-]/g, '').toUpperCase()
      }
      if (!sku) {
        const words = name.replace(/[^a-zA-Z0-9\s]/g, '').split(/\s+/).filter(w => w.length >= 2)
        const acronym = words.slice(0, 3).map(w => w[0].toUpperCase()).join('')
        sku = `${acronym || 'ITM'}-${String(i).padStart(3, '0')}`
      }
    }
    const machineCode = sku

    // Generate serial numbers if stockQty > 0
    let serials = []
    if (serialIdx >= 0 && cols[serialIdx]) {
      serials = cols[serialIdx].split(/[|;]/).map(s => s.trim()).filter(Boolean)
    }
    if (serials.length === 0 && stockQty > 0) {
      const yr = new Date().getFullYear()
      const cleanPrefix = sku.replace(/[^A-Za-z0-9]/g, '').substring(0, 6).toUpperCase() || 'SN'
      for (let s = 1; s <= Math.min(stockQty, 50); s++) {
        serials.push(`${cleanPrefix}-${yr}-${String(s).padStart(3, '0')}`)
      }
    }

    items.push({
      id: `prd_imp_${Date.now()}_${i}`,
      name,
      sku,
      machineCode,
      category,
      description,
      costPrice,
      purchasePrice: costPrice,
      sellingPrice,
      salePrice: sellingPrice,
      stockQty,
      minStock,
      hsnCode,
      unit,
      image,
      serialNumbers: serials,
      serialNumber: serials[0] || '',
      allocationCity: location,
      allocationCities: [location]
    })
  }

  return items
}

function processUploadedProductFile(file) {
  if (!file) return
  uploadedFileName.value = file.name
  const isExcel = file.name.endsWith('.xlsx') || file.name.endsWith('.xls')
  if (isExcel) {
    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target.result)
        const workbook = XLSX.read(data, { type: 'array' })
        const combinedCsv = workbook.SheetNames.map(sheetName => {
          const sheet = workbook.Sheets[sheetName]
          return XLSX.utils.sheet_to_csv(sheet)
        }).join('\n\n')
        parsedImportProducts.value = parseCSVContent(combinedCsv)
        uiStore.showToast(`Parsed ${parsedImportProducts.value.length} items from Excel file ${file.name}! Click 'Import Data' to apply.`, 'info')
      } catch (err) {
        console.error('Failed to parse Excel:', err)
        uiStore.showToast('Failed to parse Excel file: ' + err.message, 'danger')
      }
    }
    reader.readAsArrayBuffer(file)
  } else {
    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target?.result
      if (typeof content === 'string') {
        parsedImportProducts.value = parseCSVContent(content)
        uiStore.showToast(`Parsed ${parsedImportProducts.value.length} items from ${file.name}! Click 'Import Data' to apply.`, 'info')
      }
    }
    reader.readAsText(file)
  }
}

function handleProductFileUpload(e) {
  const file = e.target.files?.[0]
  if (file) processUploadedProductFile(file)
}

function handleProductFileDrop(e) {
  const file = e.dataTransfer?.files?.[0]
  if (file) processUploadedProductFile(file)
}

function confirmFileImport() {
  if (parsedImportProducts.value.length > 0) {
    let importedCount = 0
    if (!dataStore.products) dataStore.products = []
    if (!dataStore.productCategories) dataStore.productCategories = []
    if (!dataStore.serials) dataStore.serials = []

    parsedImportProducts.value.forEach(p => {
      // Add category if new
      if (p.category && !dataStore.productCategories.includes(p.category)) {
        dataStore.productCategories.push(p.category)
      }

      // Add product if not existing, or update
      const existingIdx = dataStore.products.findIndex(x => x.sku === p.sku)
      if (existingIdx === -1) {
        dataStore.products.unshift(p)
        importedCount++
      } else {
        dataStore.products[existingIdx] = { ...dataStore.products[existingIdx], ...p }
      }

      // Sync serials
      if (p.serialNumbers && p.serialNumbers.length > 0) {
        p.serialNumbers.forEach((sn, sIdx) => {
          if (!dataStore.serials.some(s => s.serialNumber === sn && s.sku === p.sku)) {
            dataStore.serials.unshift({
              id: `sn_${p.sku}_${Date.now()}_${sIdx}`,
              serialNumber: sn,
              sku: p.sku,
              machineCode: p.machineCode || p.sku,
              status: 'Available',
              city: p.allocationCity || 'Lahore Depot',
              condition: 'Brand New (Sealed)',
              warrantyExpiry: '2027-12-31'
            })
          }
        })
      }
    })

    selectedItem.value = parsedImportProducts.value[0]
    uiStore.showToast(`Successfully imported ${parsedImportProducts.value.length} products into inventory catalog!`, 'success')
    showFileImportModal.value = false
    uploadedFileName.value = ''
    parsedImportProducts.value = []
  } else {
    uiStore.showToast('Please upload a CSV file first.', 'warning')
  }
}



function exportAuditSnapshot() {
  if (!selectedItem.value) {
    uiStore.showToast('Please select an item first.', 'warning')
    return
  }
  const item = selectedItem.value
  const date = historicalDate.value || new Date().toISOString().split('T')[0]
  
  const txs = itemTransactions.value || []

  const metadata = {
    'Equipment Name': item.name,
    'SKU / Model': item.sku,
    'Machine Code': item.machineCode || item.sku,
    'Category': item.category || 'General Equipment',
    'Audit Date': date,
    'Historical Position': `${item.stockQty} Units`,
    'Unit Cost Price (PKR)': `PKR ${Number(item.costPrice || 0).toLocaleString()}`,
    'Unit Sale Price (PKR)': `PKR ${Number(item.sellingPrice || 0).toLocaleString()}`,
    'Total Stock Valuation (PKR)': `PKR ${(Number(item.costPrice || 0) * (item.stockQty || 0)).toLocaleString()}`,
    'Storage Depot / Branch': item.allocationCity || authStore.userBranch || 'Lahore Depot',
    'Audited By': authStore.user?.username || 'Superadmin'
  }

  const columns = [
    'Transaction Type',
    'Party / Reference',
    'Date / Time',
    'Quantity',
    'Unit Price (PKR)',
    'Total Value (PKR)',
    'Status'
  ]

  const rows = txs.map(tx => [
    tx.type || 'Stock Transaction',
    tx.partyName || 'MedImage Services Central Depot',
    tx.date || date,
    tx.qty || 1,
    Number(tx.unitPrice || 0).toLocaleString(),
    (Number(tx.qty || 1) * Number(tx.unitPrice || 0)).toLocaleString(),
    tx.status || 'Settled'
  ])

  if (rows.length === 0) {
    rows.push([
      'Physical Inventory Count',
      item.allocationCity || 'Lahore Depot',
      date,
      item.stockQty || 0,
      Number(item.costPrice || 0).toLocaleString(),
      (Number(item.stockQty || 0) * Number(item.costPrice || 0)).toLocaleString(),
      'Verified Physical Count'
    ])
  }

  const filename = `Stock_Audit_Snapshot_${item.sku}_${date}.xlsx`
  exportXLSX(`Historical Stock Audit Snapshot - ${item.name}`, metadata, columns, rows, filename)
  
  uiStore.showModal(
    'Audit Snapshot Exported',
    `Historical stock snapshot for "${item.name}" on ${date} (${item.stockQty} units) downloaded as ${filename}.`,
    'success'
  )
}

function triggerExportProducts(format = 'xlsx') {
  const prods = filteredItemList.value || dataStore.products || []
  if (prods.length === 0) {
    uiStore.showToast('No products available to export.', 'warning')
    return
  }

  const metadata = {
    'Report': 'Medical Equipment Inventory & Stock Valuation',
    'Export Date': new Date().toLocaleDateString(),
    'Total Items': `${prods.length} Products`,
    'Total Stock Units': `${prods.reduce((sum, p) => sum + (p.stockQty || 0), 0)} Units`,
    'Total Valuation (PKR)': `PKR ${prods.reduce((sum, p) => sum + ((p.stockQty || 0) * (p.costPrice || 0)), 0).toLocaleString()}`,
    'Branch': authStore.userBranch || 'All Branches',
    'Generated By': authStore.user?.username || 'Superadmin'
  }

  const columns = [
    'SKU',
    'Equipment Name',
    'Machine Code',
    'Category',
    'Stock Qty',
    'Purchase Cost (PKR)',
    'Sale Price (PKR)',
    'Total Valuation (PKR)',
    'Depot / Branch'
  ]

  const rows = prods.map(p => [
    p.sku || '',
    p.name || '',
    p.machineCode || p.sku || '',
    p.category || 'General',
    p.stockQty || 0,
    Number(p.costPrice || 0).toLocaleString(),
    Number(p.sellingPrice || 0).toLocaleString(),
    ((p.stockQty || 0) * (p.costPrice || 0)).toLocaleString(),
    p.allocationCity || 'Lahore Depot'
  ])

  const filename = `MedImage_Inventory_Export_${new Date().toISOString().split('T')[0]}.${format === 'csv' ? 'csv' : 'xlsx'}`
  
  if (format === 'csv') {
    exportCSV(columns, rows, filename)
  } else if (format === 'print' || format === 'pdf') {
    exportPrint('Medical Equipment Inventory Catalog & Stock Valuation', metadata, columns, rows)
  } else {
    exportXLSX('Medical Equipment Inventory Catalog & Stock Valuation', metadata, columns, rows, filename)
  }

  uiStore.showToast(`Inventory catalog exported successfully as ${filename}!`, 'success')
}

// Lifecycle
function onOpenAddItem() {
  showAddModal.value = true
}

onMounted(() => {
  window.addEventListener('open-add-item-modal', onOpenAddItem)
  if (route.query.action === 'new-item' || route.query.action === 'new') {
    showAddModal.value = true
  }
  if (filteredItemList.value.length > 0) {
    selectedItem.value = filteredItemList.value[0]
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('open-add-item-modal', onOpenAddItem)
})

watch(() => route.query.action, (act) => {
  if (act === 'new-item' || act === 'new') {
    showAddModal.value = true
  }
})

watch(filteredItemList, (list) => {
  if (!list || list.length === 0) {
    selectedItem.value = null
    return
  }
  const matched = selectedItem.value
    ? list.find(i => (i.sku && i.sku === selectedItem.value.sku) || (i.id && i.id === selectedItem.value.id))
    : null
  selectedItem.value = matched || list[0]
}, { immediate: true })
</script>

<style scoped>
.vyapar-items-view {
  font-family: inherit;
}

.vyapar-sub-header {
  padding: 0.65rem 1.25rem !important;
}

.item-row-entry {
  padding: 0.85rem 1.15rem !important;
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
}

[data-theme="dark"] .item-row-entry {
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
}

.filter-popover {
  background-color: #ffffff !important;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.25), 0 8px 10px -6px rgba(0, 0, 0, 0.2) !important;
  z-index: 999 !important;
}

[data-theme="dark"] .filter-popover {
  background-color: #1e2530 !important;
  border-color: #334155 !important;
}

/* Equipment Product Thumbnail & Circular Avatar Styles */
.item-list-thumb {
  width: 36px !important;
  height: 36px !important;
  min-width: 36px !important;
  max-width: 36px !important;
  min-height: 36px !important;
  max-height: 36px !important;
  border-radius: 50% !important;
  overflow: hidden !important;
  border: 1.5px solid rgba(14, 165, 233, 0.4) !important;
  background: #f1f5f9 !important;
  flex-shrink: 0 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12) !important;
}

[data-theme="dark"] .item-list-thumb {
  background: #1e293b !important;
  border-color: rgba(14, 165, 233, 0.5) !important;
}

.item-thumb-img {
  width: 36px !important;
  height: 36px !important;
  max-width: 36px !important;
  max-height: 36px !important;
  object-fit: cover !important;
  display: block !important;
  border-radius: 50% !important;
}

.item-header-thumb {
  width: 64px !important;
  height: 64px !important;
  min-width: 64px !important;
  max-width: 64px !important;
  min-height: 64px !important;
  max-height: 64px !important;
  border-radius: 12px !important;
  overflow: hidden !important;
  border: 2px solid rgba(14, 165, 233, 0.3) !important;
  background: #f8fafc !important;
  flex-shrink: 0 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
}

[data-theme="dark"] .item-header-thumb {
  background: #1e293b !important;
  border-color: rgba(255, 255, 255, 0.15) !important;
}

.item-header-img {
  width: 64px !important;
  height: 64px !important;
  max-width: 64px !important;
  max-height: 64px !important;
  object-fit: cover !important;
  display: block !important;
  border-radius: 10px !important;
}

.item-header-no-photo {
  width: 64px !important;
  height: 64px !important;
  min-width: 64px !important;
  max-width: 64px !important;
  min-height: 64px !important;
  max-height: 64px !important;
  border-radius: 12px !important;
  border: 1.5px dashed rgba(148, 163, 184, 0.4) !important;
  background: rgba(148, 163, 184, 0.08) !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  justify-content: center !important;
  color: #94a3b8 !important;
  flex-shrink: 0 !important;
}

.modal-img-preview-box {
  width: 60px !important;
  height: 60px !important;
  min-width: 60px !important;
  max-width: 60px !important;
  min-height: 60px !important;
  max-height: 60px !important;
  border-radius: 8px !important;
  overflow: hidden !important;
  border: 1px solid rgba(0, 0, 0, 0.12) !important;
  flex-shrink: 0 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
}

.modal-img-preview-tag {
  width: 60px !important;
  height: 60px !important;
  max-width: 60px !important;
  max-height: 60px !important;
  object-fit: cover !important;
  display: block !important;
  border-radius: 8px !important;
}

/* Mobile-only responsive behavior - on desktop both left & right panes are always visible */
.vyapar-items-view {
  height: calc(100vh - 65px) !important;
  max-height: calc(100vh - 65px) !important;
  display: flex !important;
  flex-direction: column !important;
  overflow: hidden !important;
}

.items-left-pane {
  min-height: 0 !important;
  height: 100% !important;
  max-height: 100% !important;
  overflow: hidden !important;
}

.items-list-container {
  min-height: 0 !important;
  flex: 1 1 0% !important;
  overflow-y: auto !important;
  -webkit-overflow-scrolling: touch;
}

.items-list-container::-webkit-scrollbar {
  width: 6px;
}

.items-list-container::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.04);
}

[data-theme="dark"] .items-list-container::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.04);
}

.items-list-container::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 9999px;
}

[data-theme="dark"] .items-list-container::-webkit-scrollbar-thumb {
  background: #475569;
}

.items-list-container::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

[data-theme="dark"] .items-list-container::-webkit-scrollbar-thumb:hover {
  background: #64748b;
}

.mobile-back-btn {
  display: none !important;
}

.item-row-entry,
.subnav-item,
.item-header-thumb,
.vyapar-btn-add-item,
button,
th div {
  cursor: pointer !important;
}

@media (max-width: 768px) {
  .items-left-pane,
  .items-right-pane {
    width: 100% !important;
  }
  .items-left-pane.mobile-view-hidden,
  .items-right-pane.mobile-view-hidden {
    display: none !important;
  }
  .mobile-back-btn {
    display: inline-flex !important;
  }
}
</style>
