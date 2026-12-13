<template>
  <div class="vyapar-parties-view flex flex-col h-[calc(100vh-64px)] overflow-hidden">
    <!-- Sub-header Bar -->
    <div class="vyapar-sub-header flex flex-wrap sm:flex-nowrap items-center justify-between px-3 sm:px-6 lg:px-8 py-2 sm:py-2.5 bg-white dark:bg-[#1e2530] border-b border-slate-200 dark:border-slate-700/80 shrink-0 gap-2 select-none">
      <div class="flex items-center gap-2 sm:gap-3 min-w-0">
        <div class="flex items-center gap-1.5 min-w-0">
          <Users :size="16" class="text-teal-600 dark:text-teal-400 shrink-0" />
          <span class="font-extrabold text-xs text-slate-800 dark:text-slate-100 tracking-wider uppercase truncate">
            <span class="hidden sm:inline">Parties Directory & Ledgers</span>
            <span class="sm:hidden">Parties Directory</span>
          </span>
        </div>
        <span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shrink-0">
          {{ filteredPartiesList.length }}<span class="hidden sm:inline"> Parties</span>
        </span>
      </div>

      <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          @click="showImportModal = true"
          class="btn btn-xs btn-ghost text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded text-xs font-semibold cursor-pointer transition-colors"
          title="Import Parties from CSV / Excel"
        >
          <UploadCloud :size="13" class="text-amber-500 shrink-0" />
          <span class="hidden sm:inline">Import Parties</span>
          <span class="sm:hidden text-[11px]">Import</span>
        </button>
        <button
          @click="openAddPartyModal"
          class="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-md shadow-xs active:scale-95 transition-all whitespace-nowrap cursor-pointer shrink-0"
          style="background-color: #f59e0b !important; color: #ffffff !important;"
          title="Create New Customer / Supplier Party"
        >
          <Plus :size="14" class="shrink-0" />
          <span>Add Party</span>
        </button>
      </div>
    </div>

    <!-- Main 2-Column Split Workspace -->
    <div class="flex-1 flex overflow-hidden bg-[#f1f5f9] dark:bg-[#0f172a]">
      
      <!-- ── LEFT COLUMN: Party Directory & Filters ────────────────── -->
      <div
        class="party-left-pane w-84 xl:w-[410px] flex flex-col bg-white dark:bg-[#1e2530] border-r border-slate-200 dark:border-slate-700/80 shrink-0 h-full min-h-0 overflow-hidden"
        :class="{ 'mobile-view-hidden': showMobilePartyDetail }"
      >
        
        <!-- Search & Add Party Action Row -->
        <div class="px-3 sm:px-6 py-2.5 sm:py-3.5 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800">
          <!-- Search input -->
          <div class="relative flex-1">
            <Search class="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" :size="14" />
            <input
              v-model="partySearchQuery"
              type="text"
              placeholder="Search Party Name..."
              class="w-full pl-8 pr-2.5 py-1.5 bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-md text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-500"
            />
          </div>

          <!-- + Add Party Button -->
          <div class="relative">
            <button
              @click="openAddPartyModal"
              class="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-md shadow-xs active:scale-95 transition-all whitespace-nowrap cursor-pointer"
              style="background-color: #f59e0b !important; color: #ffffff !important;"
              title="Create new Customer or Vendor Party"
            >
              <Plus :size="14" />
              <span>Add Party</span>
            </button>
          </div>
        </div>

        <!-- Party Kind Filter (All vs Sale / Customers vs Purchase / Vendors) -->
        <div class="px-3 sm:px-6 py-2 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1.5 text-xs overflow-x-auto no-scrollbar">
          <button
            type="button"
            @click="partyKindFilter = 'ALL'"
            :class="[
              'px-2.5 py-1 rounded-md font-bold transition-all text-xs cursor-pointer',
              partyKindFilter === 'ALL'
                ? 'bg-teal-600 text-white shadow-xs'
                : 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'
            ]"
          >
            All ({{ allPartiesList.length }})
          </button>
          <button
            type="button"
            @click="partyKindFilter = 'SALE'"
            :class="[
              'px-2.5 py-1 rounded-md font-bold transition-all text-xs cursor-pointer flex items-center gap-1',
              partyKindFilter === 'SALE'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'
            ]"
          >
            <span>Sale / Customers</span>
          </button>
          <button
            type="button"
            @click="partyKindFilter = 'PURCHASE'"
            :class="[
              'px-2.5 py-1 rounded-md font-bold transition-all text-xs cursor-pointer flex items-center gap-1',
              partyKindFilter === 'PURCHASE'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'
            ]"
          >
            <span>Purchase / Vendors</span>
          </button>
        </div>

        <!-- List Header with Red Funnel Filter Popover -->
        <div class="px-5 sm:px-6 py-2.5 bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider relative select-none">
          <div class="flex items-center gap-2">
            <span class="cursor-pointer font-extrabold text-slate-700 dark:text-slate-300" @click="showFilterPopover = !showFilterPopover">PARTY NAME</span>
            <!-- Red Funnel Filter Icon -->
            <button
              type="button"
              @click="showFilterPopover = !showFilterPopover"
              class="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              :class="{ 'text-rose-500': activePartyFilter !== 'ALL' }"
              title="Filter by To Receive / To Pay"
            >
              <Filter :size="12" class="text-rose-500 fill-rose-500" />
            </button>
          </div>
          
          <div class="flex items-center gap-2 font-extrabold text-slate-700 dark:text-slate-300">
            <span>BALANCE (PKR)</span>
          </div>

          <!-- Filter Popover (Vyapar style modal dropdown) -->
          <div
            v-if="showFilterPopover"
            class="filter-popover absolute left-2 top-8 z-50 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl p-3 w-48 space-y-2.5 animate-in fade-in zoom-in-95 duration-100"
          >
            <div class="space-y-1.5 text-xs text-slate-700 dark:text-slate-200 font-semibold">
              <label class="flex items-center gap-2 cursor-pointer p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700/50">
                <input type="radio" name="partyFilter" value="ALL" v-model="activePartyFilter" class="accent-teal-600" />
                <span>ALL</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700/50">
                <input type="radio" name="partyFilter" value="RECEIVE" v-model="activePartyFilter" class="accent-teal-600" />
                <span>TO RECEIVE</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700/50">
                <input type="radio" name="partyFilter" value="PAY" v-model="activePartyFilter" class="accent-teal-600" />
                <span>TO PAY</span>
              </label>
            </div>

            <div class="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700">
              <button
                @click="activePartyFilter = 'ALL'; showFilterPopover = false"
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

        <!-- 4. Party List Scrollable Items -->
        <div class="party-list-container flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60 min-h-0">
          <div
            v-for="party in paginatedPartiesList"
            :key="party.name"
            @click="selectParty(party.name)"
            class="party-row-item px-4 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between cursor-pointer transition-colors group relative"
            :class="[
              selectedCustomerName === party.name
                ? 'bg-teal-50/80 dark:bg-teal-950/30 border-l-4 border-teal-600'
                : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 border-l-4 border-transparent'
            ]"
          >
            <!-- Party Left Info -->
            <div class="flex-1 min-w-0 pr-2">
              <div class="font-bold text-xs text-slate-800 dark:text-slate-100 truncate uppercase" :title="party.name">
                {{ party.name }}
              </div>
              <div class="text-[10px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
                {{ party.phone || party.branch || 'General Party' }}
              </div>
            </div>

            <!-- Party Right Balance & Action -->
            <div class="flex items-center gap-2 shrink-0 text-right relative">
              <div class="flex flex-col items-end">
                <div
                  class="font-mono font-bold text-xs"
                  :class="party.balance > 0 ? 'text-emerald-500 dark:text-emerald-400' : party.balance < 0 ? 'text-rose-600 dark:text-rose-500' : 'text-slate-500 dark:text-slate-400'"
                  :style="{ color: party.balance > 0 ? '#10b981 !important' : party.balance < 0 ? '#ef4444 !important' : '#64748b !important', fontWeight: '800 !important' }"
                >
                  {{ formatVyaparBalance(Math.abs(party.balance)) }}
                </div>
                <span v-if="party.balance < 0" class="text-[9px] font-bold uppercase tracking-wider text-rose-500">Payable</span>
                <span v-else-if="party.balance > 0" class="text-[9px] font-bold uppercase tracking-wider text-emerald-500">Receivable</span>
              </div>

              <!-- 3 Dots Options Menu Button & Popover -->
              <div class="relative">
                <button
                  type="button"
                  @click.stop="togglePartyActionMenu(party)"
                  class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded opacity-80 group-hover:opacity-100 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
                  title="Party Actions"
                >
                  <MoreVertical :size="14" />
                </button>

                <div
                  v-if="activeActionPartyName === party.name"
                  class="party-action-popover absolute right-0 top-full mt-1.5 w-44 bg-white dark:bg-[#1e293b] rounded-lg shadow-2xl border border-slate-200 dark:border-slate-700 py-1.5 z-50 text-left text-xs whitespace-nowrap"
                  @click.stop
                >
                  <button
                    type="button"
                    @click="selectCustomer(party); activeActionPartyName = null"
                    class="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-teal-50 dark:hover:bg-slate-700/80 text-slate-800 dark:text-slate-100 font-semibold cursor-pointer transition-colors"
                  >
                    <Eye :size="14" class="text-teal-500" />
                    <span>View Ledger</span>
                  </button>
                  <button
                    type="button"
                    @click="openEditPartyModal(party); activeActionPartyName = null"
                    class="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-amber-50 dark:hover:bg-slate-700/80 text-slate-800 dark:text-slate-100 font-semibold cursor-pointer transition-colors"
                  >
                    <Edit3 :size="14" class="text-amber-500" />
                    <span>Edit Profile</span>
                  </button>
                  <button
                    type="button"
                    @click="confirmDeleteParty(party); activeActionPartyName = null"
                    class="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-red-50 dark:hover:bg-red-950/50 text-rose-600 dark:text-rose-400 font-semibold border-t border-slate-100 dark:border-slate-700/80 cursor-pointer transition-colors"
                  >
                    <Trash2 :size="14" class="text-rose-500" />
                    <span>Delete Party</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Empty Search State -->
          <div v-if="filteredPartiesList.length === 0" class="px-6 py-8 text-center text-xs text-slate-400">
            No parties found matching "{{ partySearchQuery }}".
          </div>
        </div>

        </div>
<!-- ── RIGHT COLUMN: Selected Party Details & Transactions Pane ──────── -->
      <div
        class="party-right-pane flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-50/50 dark:bg-[#111827]"
        :class="{ 'mobile-view-hidden': !showMobilePartyDetail }"
      >
        
        <div v-if="selectedPartySummary" class="flex-1 flex flex-col overflow-hidden">
          
          <!-- Top Party Header Card (Vyapar Profile Bar) -->
          <div class="bg-white dark:bg-[#1e2530] border-b border-slate-200 dark:border-slate-800 p-4 lg:p-5 shrink-0 shadow-sm space-y-3">
            <!-- Row 1: Title & Action Buttons -->
            <div class="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
              <!-- Left: Name & Category -->
              <div class="flex items-center gap-2.5 flex-wrap min-w-0">
                <button
                  type="button"
                  @click="showMobilePartyDetail = false"
                  class="mobile-back-btn px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-xs font-bold text-teal-600 dark:text-teal-400 flex items-center gap-1 cursor-pointer"
                >
                  <span>← Parties</span>
                </button>
                <h2 class="text-base sm:text-lg lg:text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                  {{ selectedPartySummary.name }}
                </h2>
                <span :class="['badge font-mono font-extrabold text-[10px] py-0.5 px-2 rounded', customerCategoryBadgeClass]">
                  Tier {{ customerCreditStatus.categoryCode }}
                </span>
                <span
                  v-if="customerCreditStatus.isLocked"
                  class="badge badge-danger font-mono font-bold text-[10px] py-0.5 px-2 rounded animate-pulse"
                >
                  CREDIT LOCKED
                </span>
                <span
                  v-if="selectedPartySummary.balance < 0"
                  class="px-2.5 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-700/60 text-rose-700 dark:text-rose-300 font-mono font-extrabold text-xs"
                >
                  Payable: {{ formatBalance(Math.abs(selectedPartySummary.balance)) }}
                </span>
                <span
                  v-else-if="selectedPartySummary.balance > 0"
                  class="px-2.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700/60 text-emerald-700 dark:text-emerald-300 font-mono font-extrabold text-xs"
                >
                  Receivable: {{ formatBalance(selectedPartySummary.balance) }}
                </span>
                <span
                  v-else
                  class="px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-mono font-bold text-xs"
                >
                  Settled: {{ formatBalance(0) }}
                </span>
              </div>

              <!-- Right: Quick Action Buttons Toolbar -->
              <div class="flex items-center gap-1.5 flex-wrap shrink-0">
                <!-- Privacy Balance Toggle (SuperAdmin Only) -->
                <button
                  v-if="authStore.isSuperAdmin"
                  @click="handleBalanceToggle"
                  class="btn btn-sm btn-ghost border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs flex items-center gap-1.5 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
                  :title="authStore.isBalanceVisible ? 'Hide Balances' : 'Show Balances'"
                >
                  <EyeOff v-if="authStore.isBalanceVisible" :size="13" />
                  <Eye v-else :size="13" />
                  <span>{{ authStore.isBalanceVisible ? 'Hide' : 'Show' }}</span>
                </button>

                <!-- Edit Party Profile -->
                <button
                  @click="openEditPartyModal(selectedPartySummary)"
                  class="btn btn-sm bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
                  title="Edit party profile details"
                >
                  <Edit3 :size="13" />
                  <span>Edit Profile</span>
                </button>

                <!-- Delete Party -->
                <button
                  @click="confirmDeleteParty(selectedPartySummary)"
                  class="btn btn-sm bg-red-600/20 hover:bg-red-600 text-red-500 hover:text-white font-bold text-xs flex items-center gap-1 border border-red-500/30 transition-all cursor-pointer"
                  title="Delete party profile"
                >
                  <Trash2 :size="13" />
                </button>

                <!-- Send Reminder -->
                <button
                  @click="openReminderModal"
                  class="btn btn-sm bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
                  title="Send payment reminder notice"
                >
                  <Send :size="13" />
                  <span>Reminder</span>
                </button>

                <!-- Override Limit -->
                <button
                  @click="openOverrideModal"
                  class="btn btn-sm bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
                  title="Executive credit limit override"
                >
                  <ShieldAlert :size="13" />
                  <span>Override</span>
                </button>

                <!-- + Add Payment In -->
                <router-link
                  :to="`/payments?customer=${encodeURIComponent(selectedCustomerName)}`"
                  class="btn btn-sm bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Receipt :size="13" />
                  <span>+ Payment In</span>
                </router-link>

                <!-- Print Statement / Ledger Button -->
                <button
                  @click="printPartyLedger"
                  class="btn btn-sm bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
                  title="Print customer statement and ledger report"
                >
                  <Printer :size="13" />
                  <span>Print Statement</span>
                </button>
              </div>
            </div>

            <!-- Row 2: Contact Details & Credit Limit Metadata Bar -->
            <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div class="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span class="text-slate-400 font-semibold">📞 Phone:</span>
                <span class="font-mono font-bold text-slate-800 dark:text-slate-200">{{ selectedPartySummary.phone || 'N/A' }}</span>
              </div>

              <div class="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span class="text-slate-400 font-semibold">✉️ Email:</span>
                <span class="font-mono text-slate-700 dark:text-slate-300">{{ selectedPartySummary.email || 'N/A' }}</span>
              </div>

              <div class="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span class="text-slate-400 font-semibold">📍 Location:</span>
                <span class="text-slate-700 dark:text-slate-300 font-semibold">{{ selectedPartySummary.branch || 'Karachi' }} — {{ selectedPartySummary.address || 'No address registered' }}</span>
              </div>

              <div class="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span class="text-slate-400 font-semibold">💳 Credit Limit:</span>
                <span class="font-mono font-bold text-emerald-600 dark:text-emerald-400">{{ customerCreditStatus.limit > 0 ? formatBalance(customerCreditStatus.limit) : 'No Limit Set' }}</span>
              </div>
            </div>
          </div>

          <!-- Combined Unified Action Bar: Tabs + Filters + Search + Print in ONE SINGLE LINE -->
          <div class="px-4 py-2 bg-white dark:bg-[#1e2530] border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto custom-scrollbar whitespace-nowrap shrink-0">
            <!-- Left: Tab Switcher (Transactions vs Governance vs Machines) -->
            <div class="flex items-center gap-1.5 shrink-0">
              <button
                @click="activeViewTab = 'transactions'"
                :class="[
                  'px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer',
                  activeViewTab === 'transactions'
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                ]"
              >
                <FileText :size="14" />
                <span>TRANSACTIONS ({{ partyTransactions.length }})</span>
              </button>

              <button
                @click="activeViewTab = 'governance'"
                :class="[
                  'px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer',
                  activeViewTab === 'governance'
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                ]"
              >
                <ShieldCheck :size="14" />
                <span>Credit Governance</span>
              </button>

              <button
                @click="activeViewTab = 'machines'"
                :class="[
                  'px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer',
                  activeViewTab === 'machines'
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                ]"
              >
                <Package :size="14" />
                <span>Machines & Equipment ({{ (ledger?.paidMachines?.length || 0) + (ledger?.pendingMachines?.length || 0) }})</span>
              </button>
            </div>

            <!-- Divider between Tabs and Filters -->
            <div v-if="activeViewTab === 'transactions'" class="h-5 w-[1px] bg-slate-200 dark:bg-slate-700 mx-1 shrink-0"></div>

            <!-- Right: Combined Filter Controls in the SAME line -->
            <div v-if="activeViewTab === 'transactions'" class="flex items-center gap-2 shrink-0 text-xs">
              <!-- Payment Status Pills -->
              <div class="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-0.5 shadow-xs">
                <button
                  type="button"
                  @click="txPaymentStatusFilter = 'ALL'"
                  :class="['px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer', txPaymentStatusFilter === 'ALL' ? 'bg-teal-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:text-teal-600']"
                >
                  All
                </button>
                <button
                  type="button"
                  @click="txPaymentStatusFilter = 'UNPAID'"
                  :class="['px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer', txPaymentStatusFilter === 'UNPAID' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:text-rose-600']"
                >
                  Unpaid Only
                </button>
                <button
                  type="button"
                  @click="txPaymentStatusFilter = 'PARTIAL'"
                  :class="['px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer', txPaymentStatusFilter === 'PARTIAL' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:text-amber-600']"
                >
                  Partially Paid
                </button>
                <button
                  type="button"
                  @click="txPaymentStatusFilter = 'PAID'"
                  :class="['px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer', txPaymentStatusFilter === 'PAID' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:text-emerald-600']"
                >
                  Paid Only
                </button>
              </div>

              <!-- Date Range Preset Dropdown (Inline) -->
              <div class="relative flex items-center shrink-0">
                <Calendar :size="12" class="absolute left-2.5 text-teal-500 pointer-events-none" />
                <select
                  v-model="txDatePreset"
                  @change="applyTxDatePreset"
                  class="pl-7 pr-3 py-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-teal-500 cursor-pointer h-7"
                >
                  <option value="ALL">All Time</option>
                  <option value="TODAY">Today</option>
                  <option value="THIS_MONTH">This Month</option>
                  <option value="LAST_30_DAYS">Last 30 Days</option>
                  <option value="CUSTOM">Custom Range</option>
                </select>
              </div>

              <!-- Custom Date Pickers -->
              <div v-if="txDatePreset === 'CUSTOM' || txDateFrom || txDateTo" class="flex items-center gap-1 bg-slate-50 dark:bg-slate-900 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 shrink-0">
                <input
                  type="date"
                  v-model="txDateFrom"
                  class="px-1.5 py-0.5 bg-transparent border-0 text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
                />
                <span class="text-slate-400 text-[11px]">to</span>
                <input
                  type="date"
                  v-model="txDateTo"
                  class="px-1.5 py-0.5 bg-transparent border-0 text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
                />
                <button
                  v-if="txDateFrom || txDateTo"
                  type="button"
                  @click="clearTxDates"
                  class="text-slate-400 hover:text-rose-500 text-xs px-1 font-bold cursor-pointer"
                  title="Clear Dates"
                >
                  ✕
                </button>
              </div>

              <!-- Search in Transactions -->
              <div class="relative w-36 sm:w-44 shrink-0">
                <Search class="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" :size="12" />
                <input
                  v-model="transactionSearchQuery"
                  type="text"
                  placeholder="Search in transactions..."
                  class="w-full pl-7 pr-2 py-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 h-7"
                />
              </div>

              <!-- Print Ledger Button -->
              <button
                type="button"
                @click="printPartyLedger"
                class="px-2.5 py-1 bg-teal-50 hover:bg-teal-100 dark:bg-teal-950/40 dark:hover:bg-teal-900/50 text-teal-700 dark:text-teal-300 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors border border-teal-200 dark:border-teal-800 cursor-pointer shadow-xs h-7 whitespace-nowrap shrink-0"
                title="Print ledger statement"
              >
                <Printer :size="12" />
                <span>Print Ledger</span>
              </button>
            </div>
          </div>

          <!-- Tab Content Area (Scrollable) -->
          <div class="flex-1 overflow-y-auto p-4 space-y-4">
            
            <!-- ── SUB-TAB 1: Vyapar TRANSACTIONS Table ──────────────────────── -->
            <div v-if="activeViewTab === 'transactions'" class="bg-white dark:bg-[#1e2530] border border-slate-200 dark:border-slate-800 rounded-lg shadow-sm overflow-hidden">
              <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr class="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase font-bold text-[11px] select-none">
                      <th class="py-2.5 px-3 w-8"></th>
                      <th class="py-2.5 px-3 relative">
                        <div
                          ref="partyTypeFilterBtnRef"
                          class="flex items-center gap-1 cursor-pointer hover:text-teal-600 dark:hover:text-teal-400"
                          @click.stop="toggleTypeFilterDropdown($event)"
                        >
                          <span>TYPE</span>
                          <span v-if="txTypeFilter !== 'ALL'" class="w-1.5 h-1.5 rounded-full bg-teal-500"></span>
                          <Filter :size="11" :class="txTypeFilter !== 'ALL' ? 'text-teal-500 opacity-100' : 'opacity-60'" />
                          <ArrowUp v-if="txSortKey === 'type' && txSortOrder === 'asc'" :size="11" class="text-teal-500" />
                          <ArrowDown v-if="txSortKey === 'type' && txSortOrder === 'desc'" :size="11" class="text-teal-500" />
                        </div>

                        <!-- Teleported Dropdown for Type Filter (never clipped by table overflow) -->
                        <Teleport to="body">
                          <div
                            v-if="showTypeFilterDropdown"
                            class="fixed inset-0"
                            style="z-index: 9998;"
                            @click="showTypeFilterDropdown = false"
                          ></div>
                          <div
                            v-if="showTypeFilterDropdown"
                            class="fixed bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-700 rounded-xl p-2 min-w-[175px] space-y-1 text-xs shadow-2xl"
                            :style="{ top: partyTypeFilterPos.top + 'px', left: partyTypeFilterPos.left + 'px', zIndex: 9999 }"
                            @click.stop
                          >
                            <div class="font-bold text-[10px] text-slate-400 uppercase px-2 py-0.5 tracking-wider">Filter by Type</div>
                            <button type="button" @click="setTxTypeFilter('ALL')" :class="['w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between cursor-pointer', txTypeFilter === 'ALL' ? 'bg-teal-50 dark:bg-teal-950/80 text-teal-700 dark:text-teal-400 font-bold' : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200']">
                              <span>All Types</span>
                              <Check v-if="txTypeFilter === 'ALL'" :size="12" />
                            </button>
                            <button type="button" @click="setTxTypeFilter('SALE')" :class="['w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between cursor-pointer', txTypeFilter === 'SALE' ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 font-bold' : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200']">
                              <span>Sale</span>
                              <Check v-if="txTypeFilter === 'SALE'" :size="12" />
                            </button>
                            <button type="button" @click="setTxTypeFilter('PURCHASE')" :class="['w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between cursor-pointer', txTypeFilter === 'PURCHASE' ? 'bg-rose-50 dark:bg-rose-950/80 text-rose-700 dark:text-rose-400 font-bold' : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200']">
                              <span>Purchase</span>
                              <Check v-if="txTypeFilter === 'PURCHASE'" :size="12" />
                            </button>
                            <button type="button" @click="setTxTypeFilter('PAYMENT')" :class="['w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between cursor-pointer', txTypeFilter === 'PAYMENT' ? 'bg-teal-50 dark:bg-teal-950/80 text-teal-700 dark:text-teal-400 font-bold' : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200']">
                              <span>Payment In</span>
                              <Check v-if="txTypeFilter === 'PAYMENT'" :size="12" />
                            </button>
                            <button type="button" @click="setTxTypeFilter('PAYMENT_OUT')" :class="['w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between cursor-pointer', txTypeFilter === 'PAYMENT_OUT' ? 'bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-400 font-bold' : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200']">
                              <span>Payment Out</span>
                              <Check v-if="txTypeFilter === 'PAYMENT_OUT'" :size="12" />
                            </button>
                            <button type="button" @click="setTxTypeFilter('RETURN')" :class="['w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between cursor-pointer', txTypeFilter === 'RETURN' ? 'bg-purple-50 dark:bg-purple-950/80 text-purple-700 dark:text-purple-400 font-bold' : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200']">
                              <span>Sale Returns</span>
                              <Check v-if="txTypeFilter === 'RETURN'" :size="12" />
                            </button>
                            <div class="border-t border-slate-200 dark:border-slate-800 pt-1 mt-1">
                              <button type="button" @click="toggleTxSort('type'); showTypeFilterDropdown = false" class="w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-teal-600 dark:hover:text-teal-400 flex items-center gap-1 cursor-pointer">
                                <span>Sort A-Z / Z-A</span>
                              </button>
                            </div>
                          </div>
                        </Teleport>
                      </th>
                      <th class="py-2.5 px-3">
                        <div class="flex items-center gap-1 cursor-pointer hover:text-teal-600 dark:hover:text-teal-400" @click="toggleTxSort('number')">
                          <span>NUMBER</span>
                          <ArrowUp v-if="txSortKey === 'number' && txSortOrder === 'asc'" :size="11" class="text-teal-500" />
                          <ArrowDown v-if="txSortKey === 'number' && txSortOrder === 'desc'" :size="11" class="text-teal-500" />
                          <Filter :size="11" class="opacity-60" />
                        </div>
                      </th>
                      <th class="py-2.5 px-3">
                        <div class="flex items-center gap-1 cursor-pointer hover:text-teal-600 dark:hover:text-teal-400" @click="toggleTxSort('date')">
                          <span>DATE</span>
                          <ArrowUp v-if="txSortKey === 'date' && txSortOrder === 'asc'" :size="11" class="text-teal-600" />
                          <ArrowDown v-else-if="txSortKey === 'date' && txSortOrder === 'desc'" :size="11" class="text-teal-600" />
                          <Filter :size="11" class="opacity-60" />
                        </div>
                      </th>
                      <th class="py-2.5 px-3 text-right">
                        <div class="flex items-center justify-end gap-1 cursor-pointer hover:text-teal-600 dark:hover:text-teal-400" @click="toggleTxSort('total')">
                          <span>TOTAL</span>
                          <ArrowUp v-if="txSortKey === 'total' && txSortOrder === 'asc'" :size="11" class="text-teal-500" />
                          <ArrowDown v-if="txSortKey === 'total' && txSortOrder === 'desc'" :size="11" class="text-teal-500" />
                          <Filter :size="11" class="opacity-60" />
                        </div>
                      </th>
                      <th class="py-2.5 px-3 text-right">
                        <div class="flex items-center justify-end gap-1 cursor-pointer hover:text-teal-600 dark:hover:text-teal-400" @click="toggleTxSort('balance')">
                          <span>BALANCE</span>
                          <ArrowUp v-if="txSortKey === 'balance' && txSortOrder === 'asc'" :size="11" class="text-teal-500" />
                          <ArrowDown v-if="txSortKey === 'balance' && txSortOrder === 'desc'" :size="11" class="text-teal-500" />
                          <Filter :size="11" class="opacity-60" />
                        </div>
                      </th>
                      <th class="py-2.5 px-3 w-10 text-center"></th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100 dark:divide-slate-800/80 font-medium">
                    <tr
                      v-for="tx in paginatedPartyTransactions"
                      :key="tx.id"
                      @dblclick="openTransactionModal(tx)"
                      class="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                      title="Double-click row to open Sale / Purchase modal"
                    >
                      <!-- Status Dot -->
                      <td class="py-3 px-3 text-center">
                        <span
                          class="inline-block w-2.5 h-2.5 rounded-full"
                          :class="[
                            tx.typeCategory === 'PAYMENT'
                              ? 'bg-amber-500'
                              : tx.typeCategory === 'SALE'
                              ? 'bg-emerald-500'
                              : tx.typeCategory === 'PURCHASE'
                              ? 'bg-rose-500'
                              : 'bg-teal-500'
                          ]"
                        ></span>
                      </td>

                      <!-- Type -->
                      <td class="py-3 px-3 font-semibold text-slate-800 dark:text-slate-200">
                        <div>{{ tx.type }}</div>
                        <div v-if="tx.itemsSummary" class="text-[10px] font-normal text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                          {{ tx.itemsSummary }}
                        </div>
                      </td>

                      <!-- Number -->
                      <td class="py-3 px-3 font-mono font-bold text-sky-600 dark:text-sky-400">
                        {{ tx.number || '—' }}
                      </td>

                      <!-- Date -->
                      <td class="py-3 px-3 font-mono text-slate-500 dark:text-slate-400">
                        {{ tx.date }}
                      </td>

                      <!-- Total -->
                      <td class="py-3 px-3 text-right font-mono font-bold text-slate-800 dark:text-slate-100">
                        <div>{{ formatVyaparBalance(tx.total, 'Rs ') }}</div>
                        <div v-if="tx.discount > 0" class="text-[10px] font-semibold text-rose-500 dark:text-rose-400">
                          Disc: -Rs {{ Number(tx.discount).toLocaleString() }}
                        </div>
                      </td>

                      <!-- Balance -->
                      <td class="py-3 px-3 text-right font-mono font-bold text-slate-700 dark:text-slate-300">
                        {{ tx.balance !== undefined ? formatVyaparBalance(tx.balance, 'Rs ') : '—' }}
                      </td>

                      <!-- Actions 3 dots -->
                      <td class="py-3 px-3 text-center">
                        <button
                          type="button"
                          @click="viewTransactionDetails(tx)"
                          class="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="View Details"
                        >
                          <MoreVertical :size="14" />
                        </button>
                      </td>
                    </tr>

                    <!-- Empty State -->
                    <tr v-if="filteredPartyTransactions.length === 0">
                      <td colspan="7" class="py-12 text-center text-slate-400 italic">
                        No transactions recorded for this party.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              </div>
<!-- ── SUB-TAB 2: Credit Governance & Limit Policy ──────────────── -->
            <div v-if="activeViewTab === 'governance'" class="space-y-4">
              <!-- Credit Governance Card -->
              <div
                class="credit-gov-card relative overflow-hidden rounded-xl border p-5 shadow-lg space-y-4 transition-all"
                :class="[
                  customerCreditStatus.isLocked
                    ? 'bg-gradient-to-br from-red-950/40 via-slate-900/90 to-red-950/20 border-red-500/40'
                    : customerCreditStatus.statusType === 'critical'
                    ? 'bg-gradient-to-br from-amber-950/40 via-slate-900/90 to-amber-950/20 border-amber-500/40'
                    : 'bg-gradient-to-br from-emerald-950/30 via-slate-900/90 to-slate-900/80 border-emerald-500/30'
                ]"
              >
                <div class="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-400">
                      <ShieldCheck :size="20" />
                    </div>
                    <div>
                      <h4 class="font-bold text-white text-base">Credit Policy & Governance</h4>
                      <p class="text-xs text-slate-400">Tier {{ customerCreditStatus.categoryCode }} • Net {{ customerData?.allowedDays || 30 }} Days</p>
                    </div>
                  </div>

                  <div class="flex items-center gap-2">
                    <button
                      @click="toggleLock"
                      :class="[
                        'btn btn-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 text-white shadow-sm',
                        customerCreditStatus.isLocked ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
                      ]"
                    >
                      <Unlock v-if="customerCreditStatus.isLocked" :size="12" />
                      <Lock v-else :size="12" />
                      <span>{{ customerCreditStatus.isLocked ? 'Unlock Credit' : 'Lock Account' }}</span>
                    </button>
                    <button
                      @click="openOverrideModal"
                      class="btn btn-xs bg-purple-600 hover:bg-purple-700 text-white font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-sm"
                    >
                      <ShieldAlert :size="12" />
                      <span>Override Limit</span>
                    </button>
                  </div>
                </div>

                <!-- 4 Metrics -->
                <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div class="bg-slate-900/80 border border-slate-800 rounded-lg p-3">
                    <span class="text-[10px] font-bold uppercase text-slate-400">Total Credit Limit</span>
                    <div class="text-lg font-black font-mono text-white mt-0.5">{{ formatBalance(customerCreditStatus.limit) }}</div>
                  </div>
                  <div class="bg-slate-900/80 border border-slate-800 rounded-lg p-3">
                    <span class="text-[10px] font-bold uppercase text-slate-400">Current Outstanding</span>
                    <div class="text-lg font-black font-mono text-amber-400 mt-0.5">{{ formatBalance(customerCreditStatus.balance) }}</div>
                  </div>
                  <div class="bg-slate-900/80 border border-slate-800 rounded-lg p-3">
                    <span class="text-[10px] font-bold uppercase text-slate-400">Available Headroom</span>
                    <div class="text-lg font-black font-mono text-emerald-400 mt-0.5">{{ formatBalance(customerCreditStatus.remainingCredit) }}</div>
                  </div>
                  <div class="bg-slate-900/80 border border-slate-800 rounded-lg p-3">
                    <span class="text-[10px] font-bold uppercase text-slate-400">Aging Policy</span>
                    <div class="text-lg font-black font-mono text-slate-200 mt-0.5">
                      {{ customerCreditStatus.overdueDays > 0 ? `${customerCreditStatus.overdueDays}d Overdue` : 'Current' }}
                    </div>
                  </div>
                </div>

                <!-- Progress Gauge -->
                <div class="space-y-1.5">
                  <div class="flex justify-between text-xs text-slate-300 font-mono">
                    <span>Credit Exposure</span>
                    <strong>{{ customerCreditStatus.percentage }}% Utilized</strong>
                  </div>
                  <div class="w-full bg-slate-950 rounded-full h-3 p-0.5 border border-slate-800 overflow-hidden">
                    <div
                      class="h-full rounded-full transition-all duration-500"
                      :class="[
                        customerCreditStatus.percentage >= 90 ? 'bg-red-500' : customerCreditStatus.percentage >= 75 ? 'bg-amber-500' : 'bg-emerald-500'
                      ]"
                      :style="{ width: `${Math.min(100, Math.max(3, customerCreditStatus.percentage))}%` }"
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            <!-- ── SUB-TAB 3: Machines & Equipment Breakdown ────────────────── -->
            <div v-if="activeViewTab === 'machines'" class="space-y-4">
              <!-- Top Equipment Summary & Dossier Print Bar -->
              <div class="bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/40 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
                <div class="flex items-center gap-3">
                  <div class="w-9 h-9 rounded-lg bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 flex items-center justify-center font-bold">
                    <Layers :size="18" />
                  </div>
                  <div>
                    <h4 class="text-xs font-black text-purple-950 dark:text-purple-100 uppercase tracking-wider">
                      Equipment Registry & Lifecycle Status
                    </h4>
                    <p class="text-[11px] text-slate-600 dark:text-slate-300">
                      {{ (ledger?.paidMachines?.length || 0) + (ledger?.pendingMachines?.length || 0) }} Total Equipment Units Allocated to <strong class="text-purple-700 dark:text-purple-300">{{ selectedCustomerName }}</strong>
                    </p>
                  </div>
                </div>

                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    @click="printAllEquipmentStatement"
                    class="btn btn-primary bg-purple-600 hover:bg-purple-500 text-white text-xs px-3 py-1.5 flex items-center gap-1.5 font-bold shadow-sm cursor-pointer"
                    title="Print Full Equipment Dossier (Both Paid & Unpaid)"
                  >
                    <Printer :size="13" />
                    <span>Print All Equipment Dossier</span>
                  </button>
                </div>
              </div>

              <!-- Paid Machines -->
              <div class="bg-white dark:bg-[#1e2530] border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-sm space-y-3">
                <div class="flex items-center justify-between">
                  <h4 class="font-bold text-emerald-600 dark:text-emerald-400 text-sm flex items-center gap-2">
                    <CheckCircle2 :size="16" />
                    <span>Paid & Cleared Equipment ({{ ledger?.paidMachines?.length || 0 }})</span>
                  </h4>
                  <button
                    type="button"
                    @click="printPaidEquipment"
                    class="btn btn-secondary text-xs px-2.5 py-1 flex items-center gap-1.5 text-emerald-500 font-bold border border-emerald-500/30 hover:bg-emerald-500/10 cursor-pointer shadow-sm"
                    title="Print Official Paid Equipment Statement"
                  >
                    <Printer :size="13" />
                    <span>Print Paid Equipment</span>
                  </button>
                </div>
                <div class="overflow-x-auto">
                  <table class="w-full text-left text-xs">
                    <thead>
                      <tr class="bg-slate-50 dark:bg-slate-900/50 text-slate-500 border-b border-slate-200 dark:border-slate-800">
                        <th class="p-2">Machine Code</th>
                        <th class="p-2">Serial Number</th>
                        <th class="p-2">Equipment Name</th>
                        <th class="p-2 text-right">Paid Amount</th>
                        <th class="p-2">Receipt Ref</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                      <tr v-for="m in (ledger?.paidMachines || [])" :key="m.serialCode">
                        <td class="p-2 font-mono font-bold text-purple-600 dark:text-purple-400">{{ m.machineCode }}</td>
                        <td class="p-2 font-mono text-teal-600 dark:text-teal-400 font-bold">{{ (m.serialCode || '').replace(/^SN-/i, '') }}</td>
                        <td class="p-2 font-semibold text-slate-800 dark:text-slate-100">{{ m.productName || m.sku }}</td>
                        <td class="p-2 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">{{ formatBalance(m.paymentAmount || m.salePrice) }}</td>
                        <td class="p-2 font-mono text-slate-500">{{ m.paymentReceiptNo || 'PAID' }}</td>
                      </tr>
                      <tr v-if="!ledger?.paidMachines?.length">
                        <td colspan="5" class="p-4 text-center text-slate-400 italic">No cleared machines recorded.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <!-- Unpaid Machines -->
              <div class="bg-white dark:bg-[#1e2530] border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-sm space-y-3">
                <div class="flex items-center justify-between">
                  <h4 class="font-bold text-rose-600 dark:text-rose-400 text-sm flex items-center gap-2">
                    <Clock :size="16" />
                    <span>Unpaid Due Equipment ({{ ledger?.pendingMachines?.length || 0 }})</span>
                  </h4>
                  <button
                    type="button"
                    @click="printUnpaidEquipment"
                    class="btn btn-secondary text-xs px-2.5 py-1 flex items-center gap-1.5 text-rose-500 font-bold border border-rose-500/30 hover:bg-rose-500/10 cursor-pointer shadow-sm"
                    title="Print Official Unpaid Due Equipment Statement"
                  >
                    <Printer :size="13" />
                    <span>Print Unpaid Equipment</span>
                  </button>
                </div>
                <div class="overflow-x-auto">
                  <table class="w-full text-left text-xs">
                    <thead>
                      <tr class="bg-slate-50 dark:bg-slate-900/50 text-slate-500 border-b border-slate-200 dark:border-slate-800">
                        <th class="p-2">Machine Code</th>
                        <th class="p-2">Serial Number</th>
                        <th class="p-2">Equipment Name</th>
                        <th class="p-2 text-right">Due Amount</th>
                        <th class="p-2">Invoice #</th>
                        <th class="p-2">Action</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                      <tr v-for="m in (ledger?.pendingMachines || [])" :key="m.serialCode">
                        <td class="p-2 font-mono font-bold text-purple-600 dark:text-purple-400">{{ m.machineCode }}</td>
                        <td class="p-2 font-mono text-teal-600 dark:text-teal-400 font-bold">{{ (m.serialCode || '').replace(/^SN-/i, '') }}</td>
                        <td class="p-2 font-semibold text-slate-800 dark:text-slate-100">{{ m.productName || m.sku }}</td>
                        <td class="p-2 text-right font-mono font-bold text-rose-600 dark:text-rose-400">{{ formatBalance(m.salePrice) }}</td>
                        <td class="p-2 font-mono text-sky-600 dark:text-sky-400 font-bold">{{ m.invoiceNo }}</td>
                        <td class="p-2">
                          <router-link
                            :to="`/payments?customer=${encodeURIComponent(selectedCustomerName)}`"
                            class="px-2 py-1 bg-teal-600 hover:bg-teal-700 text-white rounded text-[11px] font-bold inline-flex items-center gap-1"
                          >
                            <span>Pay Due</span>
                          </router-link>
                        </td>
                      </tr>
                      <tr v-if="!ledger?.pendingMachines?.length">
                        <td colspan="6" class="p-4 text-center text-emerald-600 font-bold italic">All machines are fully cleared!</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

          </div>

        </div>

        <!-- Empty Right Pane State -->
        <div v-else class="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400 bg-white dark:bg-[#111827]">
          <div class="w-16 h-16 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800/40 flex items-center justify-center text-teal-600 dark:text-teal-400 mb-4 shadow-sm">
            <Users :size="32" />
          </div>
          <h3 class="text-base font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight">Select a Party to View Ledger</h3>
          <p class="text-xs text-slate-400 mt-1 max-w-sm leading-relaxed">
            Choose a customer or vendor account from the directory on the left to inspect statement history, ledger receipts, invoices, and credit balance.
          </p>
          <button
            type="button"
            @click="openAddPartyModal"
            class="mt-5 flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-lg shadow-sm active:scale-95 transition-all cursor-pointer"
            style="background-color: #f59e0b !important; color: #ffffff !important;"
          >
            <Plus :size="14" />
            <span>Create New Party</span>
          </button>
        </div>

      </div>

    </div>

    <!-- ── MODAL: Add New Party ────────────────────────────────────────────── -->
    <div v-if="showAddPartyModal" class="modal-backdrop" @click.self="showAddPartyModal = false">
      <div class="modal-content max-w-lg bg-white dark:bg-[#1e2530] text-slate-800 dark:text-white rounded-xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-700">
        <div class="modal-header p-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <UserPlus :size="18" class="text-orange-500" />
            <h3 class="font-bold text-sm text-slate-900 dark:text-white">Add New Party</h3>
          </div>
          <button @click="showAddPartyModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white">✕</button>
        </div>

        <form @submit.prevent="handleCreateParty" class="p-5 space-y-4 text-xs">
          <div class="form-group">
            <label class="form-label font-bold mb-1 block">Party Name *</label>
            <input
              v-model="newPartyForm.name"
              type="text"
              required
              placeholder="e.g. HOSPITEX RAWALPINDI"
              class="form-input w-full p-2 border rounded font-semibold"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="form-group">
              <label class="form-label font-bold mb-1 block">Party Type</label>
              <select v-model="newPartyForm.type" class="form-select w-full p-2 border rounded">
                <optgroup label="Sales Parties (Customers)">
                  <option value="Customer">Customer (Debtor)</option>
                  <option value="Hospital / Clinic">Hospital / Clinic</option>
                  <option value="Diagnostic Center / Lab">Diagnostic Center / Lab</option>
                </optgroup>
                <optgroup label="Purchase Parties (Vendors / Suppliers)">
                  <option value="Supplier">Supplier / Exporter (Creditor)</option>
                  <option value="OEM Manufacturer">OEM Manufacturer</option>
                  <option value="Local Vendor">Local Vendor</option>
                  <option value="Distributor">Distributor</option>
                  <option value="Clearing Agent / Freight Forwarder">Clearing Agent / Freight Forwarder</option>
                </optgroup>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label font-bold mb-1 block flex items-center justify-between">
                <span>Branch / City</span>
                <span v-if="!authStore.isSuperAdmin" class="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                  🔒 Locked
                </span>
              </label>

              <div
                v-if="!authStore.isSuperAdmin"
                class="w-full px-3 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-slate-800 dark:text-white font-bold text-xs flex items-center justify-between select-none cursor-not-allowed"
                title="Branch locked to your assigned territory"
              >
                <span class="flex items-center gap-1.5">
                  <span>📍</span>
                  <span>{{ authStore.userBranch || 'Lahore' }}</span>
                </span>
                <span class="badge badge-success text-[10px] py-0 px-1.5 font-mono">Assigned</span>
              </div>

              <select v-else v-model="newPartyForm.branch" class="form-select w-full p-2 border rounded">
                <option value="Lahore">Lahore</option>
                <option value="Peshawar">Peshawar</option>
                <option value="Peshawar Workshop">Peshawar Workshop</option>
                <option value="Multan">Multan</option>
                <option value="Islamabad">Islamabad</option>
                <option value="Karachi">Karachi</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="form-group">
              <label class="form-label font-bold mb-1 block">Phone Number</label>
              <input v-model="newPartyForm.phone" type="text" placeholder="+92 300 1234567" class="form-input w-full p-2 border rounded font-mono" />
            </div>
            <div class="form-group">
              <label class="form-label font-bold mb-1 block">Email</label>
              <input v-model="newPartyForm.email" type="email" placeholder="accounts@clinic.com" class="form-input w-full p-2 border rounded" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="form-group">
              <label class="form-label font-bold mb-1 block">Credit Limit (PKR)</label>
              <input v-model.number="newPartyForm.baseCreditLimit" type="number" step="100000" class="form-input w-full p-2 border rounded font-mono" />
            </div>
            <div class="form-group">
              <label class="form-label font-bold mb-1 block">Opening Balance (PKR)</label>
              <input v-model.number="newPartyForm.openingBalance" type="number" placeholder="0" class="form-input w-full p-2 border rounded font-mono" />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label font-bold mb-1 block">Address / Notes</label>
            <textarea v-model="newPartyForm.address" rows="2" placeholder="Full clinic address..." class="form-textarea w-full p-2 border rounded"></textarea>
          </div>

          <div class="modal-footer pt-3 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-2">
            <button type="button" @click="showAddPartyModal = false" class="btn btn-secondary px-4 py-2">Cancel</button>
            <button type="submit" class="btn bg-orange-500 hover:bg-orange-600 text-white font-bold px-4 py-2 rounded">
              Save Party
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ── MODAL: Import Parties ─────────────────────────────────────────── -->
    <div v-if="showImportModal" class="modal-backdrop" @click.self="showImportModal = false">
      <div class="modal-content max-w-lg bg-white dark:bg-[#1e2530] text-slate-800 dark:text-white rounded-xl shadow-2xl p-5 space-y-4 border border-slate-200 dark:border-slate-700">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700">
          <div class="flex items-center gap-2">
            <Smartphone :size="20" class="text-rose-500" />
            <h3 class="font-bold text-sm text-slate-900 dark:text-white">Import Contacts & Parties</h3>
          </div>
          <button @click="showImportModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white">✕</button>
        </div>

        <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Import customer hospital and clinic lists directly from an Excel/CSV file or populate standard directory parties.
        </p>

        <!-- Hidden File Input -->
        <input
          type="file"
          ref="partyFileInputRef"
          accept=".csv, .xlsx, .xls, .txt"
          class="hidden"
          @change="handlePartyFileUpload"
        />

        <!-- Interactive Drag & Drop Box -->
        <div
          @click="triggerPartyFilePicker"
          @dragover.prevent
          @drop.prevent="handlePartyFileDrop"
          class="p-6 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg text-center cursor-pointer hover:border-teal-500 dark:hover:border-teal-400 bg-slate-50/50 dark:bg-slate-900/40 transition-colors"
        >
          <div v-if="!uploadedPartyFileName">
            <UploadCloud :size="34" class="mx-auto text-teal-600 dark:text-teal-400 mb-2 animate-pulse" />
            <span class="text-xs font-bold text-slate-800 dark:text-slate-200 block">Click to Browse or Drag & Drop CSV / Excel File</span>
            <span class="text-[10px] text-slate-400 block mt-1">Columns: Name, Phone, Email, Address, Branch, CreditLimit, Category, Balance</span>
          </div>

          <div v-else class="space-y-2">
            <div class="flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs">
              <CheckCircle2 :size="16" />
              <span>{{ uploadedPartyFileName }}</span>
            </div>
            <span class="badge badge-success text-[10px] font-mono">
              {{ parsedImportParties.length }} Parties Detected Ready for Import
            </span>
          </div>
        </div>

        <!-- Parsed Preview Table if File Loaded -->
        <div v-if="parsedImportParties.length > 0" class="max-h-36 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-lg">
          <table class="w-full text-[11px] text-left">
            <thead class="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold sticky top-0">
              <tr>
                <th class="p-2">Name</th>
                <th class="p-2">Phone</th>
                <th class="p-2">Branch</th>
                <th class="p-2 text-right">Credit Limit</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300 font-medium">
              <tr v-for="(p, idx) in parsedImportParties.slice(0, 5)" :key="idx" class="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <td class="p-2 font-bold">{{ p.name }}</td>
                <td class="p-2 font-mono text-[10px] text-slate-400">{{ p.phone || 'N/A' }}</td>
                <td class="p-2">{{ p.branch || 'Karachi' }}</td>
                <td class="p-2 text-right font-mono text-emerald-600 dark:text-emerald-400">PKR {{ Number(p.baseCreditLimit || 0).toLocaleString() }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Template Download Link -->
        <div class="flex items-center justify-between pt-1 text-xs">
          <button
            type="button"
            @click="downloadSamplePartyTemplate"
            class="text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1 font-semibold text-[11px]"
          >
            <Download :size="13" />
            <span>Download Sample CSV Template</span>
          </button>
          <span v-if="parsedImportParties.length > 5" class="text-[10px] text-slate-400">
            + {{ parsedImportParties.length - 5 }} more parties
          </span>
        </div>

        <div class="flex justify-between items-center gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
          <button @click="showImportModal = false" class="btn btn-secondary px-3 py-1.5 text-xs">Close</button>
          <div class="flex items-center gap-2">
            <button
              v-if="parsedImportParties.length > 0"
              @click="confirmPartyImport"
              class="btn bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 text-xs rounded shadow-sm flex items-center gap-1.5"
            >
              <Check :size="14" />
              <span>Import {{ parsedImportParties.length }} Parties</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ── MODAL: Credit Limit Override ─────────────────────────────────── -->
    <div v-if="showOverrideModal" class="modal-backdrop" @click.self="showOverrideModal = false">
      <div class="modal-content max-w-lg bg-white dark:bg-[#1e2530] text-slate-800 dark:text-white rounded-xl shadow-2xl p-5 space-y-4 border border-slate-200 dark:border-slate-700">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700">
          <div class="flex items-center gap-2">
            <ShieldAlert :size="20" class="text-purple-400" />
            <h3 class="font-bold text-sm text-slate-900 dark:text-white">Management Credit Override</h3>
          </div>
          <button @click="showOverrideModal = false" class="text-slate-400">✕</button>
        </div>

        <form @submit.prevent="handleSaveOverride" class="space-y-4 text-xs">
          <div class="p-3 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 rounded-lg text-purple-700 dark:text-purple-200">
            Authorizing executive credit limit override for <strong>{{ selectedCustomerName }}</strong>.
          </div>

          <div class="form-group">
            <label class="form-label font-bold mb-1 block">Additional Credit Headroom (PKR) *</label>
            <input
              v-model.number="overrideForm.additionalLimit"
              type="number"
              step="50000"
              min="10000"
              required
              class="form-input w-full p-2 border rounded font-mono font-bold text-emerald-600 dark:text-emerald-400"
            />
          </div>

          <div class="form-group">
            <label class="form-label font-bold mb-1 block">Authorization Reason *</label>
            <select v-model="overrideForm.reason" class="form-select w-full p-2 border rounded font-bold">
              <option value="Executive Director Discretion">Executive Director Discretion</option>
              <option value="Urgent Government Hospital Order">Urgent Government Hospital Order</option>
              <option value="Verified Promissory Note Received">Verified Promissory Note Received</option>
              <option value="High-Volume Repeat Client">High-Volume Repeat Client</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label font-bold mb-1 block">Executive Remarks</label>
            <textarea
              v-model="overrideForm.remarks"
              rows="2"
              placeholder="Enter management justification and terms..."
              class="form-textarea w-full p-2 border rounded"
            ></textarea>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
            <button type="button" @click="showOverrideModal = false" class="btn btn-secondary px-4 py-2">Cancel</button>
            <button type="submit" class="btn bg-purple-600 hover:bg-purple-700 text-white font-bold px-4 py-2 rounded">
              Confirm & Unlock Headroom
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ── MODAL: Payment Reminder Notice ───────────────────────────────── -->
    <div v-if="showReminderModal" class="modal-backdrop" @click.self="showReminderModal = false">
      <div class="modal-content max-w-lg bg-white dark:bg-[#1e2530] text-slate-800 dark:text-white rounded-xl shadow-2xl p-5 space-y-4 border border-slate-200 dark:border-slate-700">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700">
          <div class="flex items-center gap-2">
            <Send :size="18" class="text-amber-500" />
            <h3 class="font-bold text-sm text-slate-900 dark:text-white">Send Payment Notice / Reminder</h3>
          </div>
          <button @click="showReminderModal = false" class="text-slate-400">✕</button>
        </div>

        <form @submit.prevent="handleSendReminder" class="space-y-4 text-xs">
          <div class="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg text-amber-800 dark:text-amber-200">
            Dispatching payment reminder to <strong>{{ selectedCustomerName }}</strong> for balance of <strong>{{ formatBalance(customerCreditStatus.balance) }}</strong>.
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="form-group">
              <label class="form-label font-bold mb-1 block">Notification Channel</label>
              <select v-model="reminderForm.channel" class="form-select w-full p-2 border rounded font-bold">
                <option value="WhatsApp">WhatsApp Business API</option>
                <option value="SMS">Direct GSM SMS</option>
                <option value="Email">Official Corporate Email</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label font-bold mb-1 block">Recipient Contact</label>
              <input v-model="reminderForm.recipient" type="text" class="form-input w-full p-2 border rounded font-mono" />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label font-bold mb-1 block">Notice Message Text</label>
            <textarea
              v-model="reminderForm.message"
              rows="4"
              class="form-textarea w-full p-2 border rounded font-mono text-[11px]"
            ></textarea>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
            <button type="button" @click="showReminderModal = false" class="btn btn-secondary px-4 py-2">Cancel</button>
            <button type="submit" class="btn bg-amber-500 hover:bg-amber-600 text-white font-bold px-4 py-2 rounded flex items-center gap-1.5">
              <Send :size="13" />
              <span>Dispatch Reminder</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ── MODAL: Edit Customer Party Profile ────────────────────────── -->
    <div v-if="showEditPartyModal" class="modal-backdrop z-50 flex items-center justify-center p-3 sm:p-4" @click.self="showEditPartyModal = false">
      <div class="modal-content max-w-xl w-full bg-white dark:bg-[#1e2530] text-slate-800 dark:text-white rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700/80 max-h-[92vh] flex flex-col overflow-hidden p-0">
        <!-- Header -->
        <div class="px-6 py-4 bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-700/80 flex items-center justify-between gap-3 shrink-0">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
              <Edit3 :size="18" class="text-amber-500" />
            </div>
            <div class="min-w-0">
              <h3 class="font-bold text-sm sm:text-base text-slate-900 dark:text-white truncate">Edit Customer Profile</h3>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 font-semibold truncate">{{ editPartyForm.name || 'Party Account' }}</p>
            </div>
          </div>
          <button
            type="button"
            @click="showEditPartyModal = false"
            class="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            title="Close"
          >
            ✕
          </button>
        </div>

        <!-- Body -->
        <form @submit.prevent="handleSaveParty" class="flex flex-col flex-1 overflow-hidden m-0">
          <div class="p-6 overflow-y-auto space-y-4 text-xs flex-1">
            <div>
              <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Party / Hospital Name <span class="text-rose-500">*</span>
              </label>
              <input
                v-model="editPartyForm.name"
                type="text"
                required
                placeholder="Enter party or hospital name..."
                class="w-full min-h-[40px] px-3.5 py-2 bg-white dark:bg-[#0f172a] border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-bold text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none transition-all"
              />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div>
                <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Category Tier <span class="text-rose-500">*</span>
                </label>
                <select
                  v-model="editPartyForm.category"
                  class="w-full min-h-[40px] px-3 py-2 bg-white dark:bg-[#0f172a] border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-bold text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none transition-all cursor-pointer"
                >
                  <option value="DIAMOND">DIAMOND (Tier A - PKR 10M)</option>
                  <option value="GOLD">GOLD (Tier B - PKR 5M)</option>
                  <option value="SILVER">SILVER (Tier C - PKR 3M)</option>
                  <option value="REGULAR">REGULAR (Tier D - PKR 2M)</option>
                  <option value="SUPPLIER">SUPPLIER / VENDOR (Creditor)</option>
                  <option value="GOVERNMENT">GOVERNMENT (Tier G - Custom)</option>
                </select>
              </div>

              <div>
                <div class="flex items-center justify-between gap-2 mb-1.5">
                  <label class="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    Branch / City
                  </label>
                  <span v-if="!authStore.isSuperAdmin" class="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1 whitespace-nowrap">
                    🔒 Locked
                  </span>
                </div>

                <div
                  v-if="!authStore.isSuperAdmin"
                  class="w-full min-h-[40px] px-3.5 py-2 bg-slate-100 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-white font-bold text-xs flex items-center justify-between select-none cursor-not-allowed"
                  title="Branch locked to your assigned territory"
                >
                  <span class="flex items-center gap-1.5 truncate">
                    <span>📍</span>
                    <span>{{ editPartyForm.branch || authStore.userBranch || 'Lahore' }}</span>
                  </span>
                  <span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 shrink-0">
                    ASSIGNED
                  </span>
                </div>

                <select
                  v-else
                  v-model="editPartyForm.branch"
                  class="w-full min-h-[40px] px-3 py-2 bg-white dark:bg-[#0f172a] border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-bold text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none transition-all cursor-pointer"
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

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Credit Limit (PKR) <span class="text-rose-500">*</span>
                </label>
                <input
                  v-model.number="editPartyForm.baseCreditLimit"
                  type="number"
                  min="0"
                  required
                  class="w-full min-h-[40px] px-3.5 py-2 bg-white dark:bg-[#0f172a] border border-slate-300 dark:border-slate-700 rounded-lg font-mono font-bold text-xs text-emerald-600 dark:text-emerald-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none transition-all"
                />
              </div>
              <div>
                <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Payment Terms (Days)
                </label>
                <input
                  v-model.number="editPartyForm.paymentDays"
                  type="number"
                  min="1"
                  class="w-full min-h-[40px] px-3.5 py-2 bg-white dark:bg-[#0f172a] border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono font-bold text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none transition-all"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Phone / Mobile
                </label>
                <input
                  v-model="editPartyForm.phone"
                  type="text"
                  placeholder="e.g. +92 300 1234567"
                  class="w-full min-h-[40px] px-3.5 py-2 bg-white dark:bg-[#0f172a] border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none transition-all"
                />
              </div>
              <div>
                <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Official Email
                </label>
                <input
                  v-model="editPartyForm.email"
                  type="email"
                  placeholder="e.g. accounts@hospital.pk"
                  class="w-full min-h-[40px] px-3.5 py-2 bg-white dark:bg-[#0f172a] border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Hospital / Delivery Address
              </label>
              <textarea
                v-model="editPartyForm.address"
                rows="2"
                placeholder="Enter full hospital or delivery address..."
                class="w-full px-3.5 py-2.5 bg-white dark:bg-[#0f172a] border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none transition-all resize-none"
              ></textarea>
            </div>
          </div>

          <!-- Footer -->
          <div class="px-6 py-4 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-700/80 flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="button"
              @click="showEditPartyModal = false"
              class="px-4 py-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 font-bold text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Check :size="14" />
              <span>Save Party Details</span>
            </button>
          </div>
        </form>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDataStore } from '@/stores/dataStore'
import { useAuthStore } from '@/stores/authStore'
import { useUiStore } from '@/stores/uiStore'
import { exportXLSX, exportCSV, exportPrint } from '@/utils/reportExporter'
import * as XLSX from 'xlsx'
import {
  Users,
  Search,
  Plus,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  ChevronsLeft,
  ChevronsRight,
  Filter,
  Smartphone,
  MoreVertical,
  Eye,
  EyeOff,
  Send,
  ShieldAlert,
  ShieldCheck,
  Receipt,
  FileText,
  Package,
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  Clock,
  Unlock,
  Lock,
  UserPlus,
  FileSpreadsheet,
  Edit3,
  Trash2,
  UploadCloud,
  Download,
  RefreshCw,
  Printer,
  Calendar,
  CreditCard
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const dataStore = useDataStore()
const authStore = useAuthStore()
const uiStore = useUiStore()

// State
const activeActionPartyName = ref(null)

function togglePartyActionMenu(party) {
  activeActionPartyName.value = activeActionPartyName.value === party.name ? null : party.name
}

if (typeof window !== 'undefined') {
  window.addEventListener('click', () => {
    activeActionPartyName.value = null
  })
}

const showEditPartyModal = ref(false)
const editPartyForm = ref({
  id: '',
  name: '',
  category: 'REGULAR',
  branch: 'Karachi',
  baseCreditLimit: 2000000,
  paymentDays: 30,
  phone: '',
  email: '',
  address: ''
})

function openEditPartyModal(party) {
  if (!party) return
  const fullParty = (dataStore.customers || []).find(c => c.name === party.name) || party
  const validCategories = ['DIAMOND', 'GOLD', 'SILVER', 'REGULAR', 'SUPPLIER', 'GOVERNMENT']
  const rawCat = String(fullParty.category || 'REGULAR').trim().toUpperCase()
  const normalizedCategory = validCategories.includes(rawCat) ? rawCat : 'REGULAR'
  editPartyForm.value = {
    id: fullParty.id || fullParty._id || fullParty.name,
    name: fullParty.name || '',
    category: normalizedCategory,
    branch: fullParty.branch || 'Karachi',
    baseCreditLimit: Number(fullParty.baseCreditLimit || 2000000),
    paymentDays: Number(fullParty.paymentDays || 30),
    phone: fullParty.phone || '',
    email: fullParty.email || '',
    address: fullParty.address || ''
  }
  showEditPartyModal.value = true
}

async function handleSaveParty() {
  if (!editPartyForm.value.name.trim()) {
    uiStore.showModal('Validation Error', 'Party name is required.', 'warning')
    return
  }

  const updates = {
    name: editPartyForm.value.name.trim(),
    category: editPartyForm.value.category,
    branch: editPartyForm.value.branch,
    baseCreditLimit: Number(editPartyForm.value.baseCreditLimit || 0),
    paymentDays: Number(editPartyForm.value.paymentDays || 30),
    phone: editPartyForm.value.phone,
    email: editPartyForm.value.email,
    address: editPartyForm.value.address
  }

  const oldName = selectedCustomerName.value
  const targetId = editPartyForm.value.id || editPartyForm.value.name
  await dataStore.updateCustomer(targetId, updates, authStore.user)

  if (selectedCustomerName.value === oldName) {
    selectedCustomerName.value = updates.name
  }

  uiStore.showToast(`Party profile "${updates.name}" updated successfully!`, 'success')
  showEditPartyModal.value = false
  loadLedger()
}

function confirmDeleteParty(party) {
  if (!party) return
  uiStore.showConfirm({
    title: 'Delete Party Account',
    message: `Are you sure you want to delete "${party.name}"? This action will remove the party and all their transaction records from the database.`,
    type: 'danger',
    confirmText: 'Yes, Delete Party',
    cancelText: 'Cancel',
    onConfirm: async () => {
      const partyTarget = (party.name || party.id || '').trim()
      const targetQuery = partyTarget.toLowerCase()

      // Immediately clear the right panel so it does not continue showing the deleted party
      if (selectedCustomerName.value && selectedCustomerName.value.trim().toLowerCase() === targetQuery) {
        selectedCustomerName.value = ''
      }

      const success = await dataStore.deleteCustomer(partyTarget, authStore.user)
      if (success) {
        uiStore.showToast(`Party "${partyTarget}" deleted successfully.`, 'info')
        await nextTick()
        // Determine remaining parties in current view
        const remaining = filteredPartiesList.value.filter(p => (p.name || '').trim().toLowerCase() !== targetQuery)
        if (remaining.length > 0) {
          selectedCustomerName.value = remaining[0].name
          loadLedger()
        } else {
          selectedCustomerName.value = ''
        }
      } else {
        uiStore.showToast(`Failed to delete "${partyTarget}". Please try again.`, 'error')
      }
    }
  })
}

const selectedCustomerName = ref('')
const showMobilePartyDetail = ref(false)
const activePartyFilter = ref('ALL') // 'ALL' | 'RECEIVE' | 'PAY'
const showFilterPopover = ref(false)
const partySearchQuery = ref('')
const transactionSearchQuery = ref('')
const activeViewTab = ref('transactions') // 'transactions' | 'governance' | 'machines'
const ledger = computed(() => {
  if (!selectedCustomerName.value) return null
  const rawLedger = dataStore.getCustomerLedger(selectedCustomerName.value)
  if (!rawLedger) return null
  if (dataStore.currentActiveBranch !== 'All') {
    return {
      ...rawLedger,
      invoices: (rawLedger.invoices || []).filter(i => dataStore.matchesBranch(i.branch)),
      receipts: (rawLedger.receipts || []).filter(r => dataStore.matchesBranch(r.branch)),
      pendingMachines: (rawLedger.pendingMachines || []).filter(m => dataStore.matchesBranch(m.allocationCity || m.branch))
    }
  }
  return rawLedger
})

const txSortKey = ref('date')
const txSortOrder = ref('desc')
const txTypeFilter = ref('ALL') // 'ALL' | 'SALE' | 'PURCHASE' | 'PAYMENT' | 'PAYMENT_OUT' | 'RETURN'
const showTypeFilterDropdown = ref(false)
const partyTypeFilterBtnRef = ref(null)
const partyTypeFilterPos = ref({ top: 0, left: 0 })

function toggleTypeFilterDropdown(event) {
  if (showTypeFilterDropdown.value) {
    showTypeFilterDropdown.value = false
    return
  }
  const el = partyTypeFilterBtnRef.value || event?.currentTarget
  if (el && typeof el.getBoundingClientRect === 'function') {
    const rect = el.getBoundingClientRect()
    const dropdownWidth = 185
    const maxLeft = Math.max(8, window.innerWidth - dropdownWidth - 8)
    partyTypeFilterPos.value = {
      top: Math.round(rect.bottom + 6),
      left: Math.round(Math.min(rect.left, maxLeft))
    }
  }
  showTypeFilterDropdown.value = true
}

// Transaction Paid/Unpaid & Date Range Filter States
const txPaymentStatusFilter = ref('ALL') // 'ALL' | 'UNPAID' | 'PAID'
const txDatePreset = ref('ALL') // 'ALL' | 'TODAY' | 'THIS_MONTH' | 'LAST_30_DAYS' | 'CUSTOM'
const txDateFrom = ref('')
const txDateTo = ref('')
const showPrintLedgerModal = ref(false)

function applyTxDatePreset() {
  const now = new Date()
  const todayStr = now.toISOString().slice(0, 10)

  if (txDatePreset.value === 'ALL') {
    txDateFrom.value = ''
    txDateTo.value = ''
  } else if (txDatePreset.value === 'TODAY') {
    txDateFrom.value = todayStr
    txDateTo.value = todayStr
  } else if (txDatePreset.value === 'THIS_MONTH') {
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10)
    txDateFrom.value = firstDay
    txDateTo.value = todayStr
  } else if (txDatePreset.value === 'LAST_30_DAYS') {
    const past = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    txDateFrom.value = past
    txDateTo.value = todayStr
  }
}

function clearTxDates() {
  txDatePreset.value = 'ALL'
  txDateFrom.value = ''
  txDateTo.value = ''
}

function triggerPrintLedger() {
  printPartyLedger()
}

function printPartyLedger() {
  const partyName = selectedCustomerName.value || 'Customer Account'
  const party = selectedPartySummary.value || {}
  const nowStr = new Date().toLocaleString()

  const metadata = {
    'Customer / Party Account': partyName,
    'Contact Phone': party.phone || 'N/A',
    'Official Email': party.email || 'N/A',
    'Branch / City Location': party.branch || 'Karachi Depot',
    'Registered Address': party.address || 'No address registered',
    'Credit Limit': customerCreditStatus.value.limit > 0 ? `PKR ${customerCreditStatus.value.limit.toLocaleString()}` : 'No Limit Assigned',
    'Statement Period': txDateFrom.value || txDateTo.value ? `${txDateFrom.value || 'Start'} to ${txDateTo.value || 'Current'}` : 'All Time',
    'Payment Status Filter': txPaymentStatusFilter.value === 'ALL' ? 'All (Paid & Unpaid)' : txPaymentStatusFilter.value === 'UNPAID' ? 'Unpaid Transactions Only' : 'Settled / Paid Only',
    'Total Invoiced / Charges': `PKR ${filteredTxStats.value.totalBilled.toLocaleString()}`,
    'Total Collected / Paid': `PKR ${filteredTxStats.value.totalPaid.toLocaleString()}`,
    'Net Outstanding Balance': `PKR ${(ledger.value?.outstandingBalance ?? filteredTxStats.value.totalPending).toLocaleString()}`,
    'Statement Generated At': nowStr
  }

  const columns = [
    'Date',
    'Type',
    'Voucher / Invoice #',
    'Debit (Amount PKR)',
    'Credit (Paid PKR)',
    'Remaining Balance (PKR)'
  ]

  const rows = filteredPartyTransactions.value.map(t => {
    const isPayment = t.typeCategory === 'PAYMENT'
    const total = Number(t.total || 0)
    const balance = Number(t.balance || 0)
    const credit = isPayment ? total : Math.max(0, total - balance)
    const debit = isPayment ? 0 : total

    return [
      t.date || 'N/A',
      t.type || 'Transaction',
      t.number || '—',
      debit > 0 ? debit.toLocaleString() : '—',
      credit > 0 ? credit.toLocaleString() : '—',
      balance.toLocaleString()
    ]
  })

  exportPrint(`Customer Account Ledger Statement — ${partyName}`, metadata, columns, rows)
}

function printPaidEquipment() {
  const partyName = selectedCustomerName.value || 'Customer Account'
  const party = selectedPartySummary.value || {}
  const nowStr = new Date().toLocaleString()
  const paidList = ledger.value?.paidMachines || []
  const totalPaid = paidList.reduce((sum, m) => sum + Number(m.paymentAmount || m.salePrice || 0), 0)

  const metadata = {
    'Customer / Hospital Account': partyName,
    'City / Branch': party.branch || 'Peshawar Depot',
    'Contact Number': party.phone || 'N/A',
    'Report Category': 'Paid & Cleared Equipment Units',
    'Total Cleared Units': `${paidList.length} Units`,
    'Total Amount Cleared': `PKR ${totalPaid.toLocaleString()}`,
    'Report Date': nowStr
  }

  const columns = [
    '#',
    'Machine Code',
    'Serial Number',
    'Equipment Name & SKU',
    'Paid Amount (PKR)',
    'Settlement Status / Receipt'
  ]

  const rows = paidList.map((m, idx) => [
    idx + 1,
    m.machineCode || 'MC-N/A',
    (m.serialCode || '').replace(/^SN-/i, ''),
    m.productName || m.sku || 'Medical Equipment',
    Number(m.paymentAmount || m.salePrice || 0).toLocaleString(),
    m.paymentReceiptNo || 'FULLY PAID'
  ])

  exportPrint(`Paid & Cleared Equipment Report — ${partyName}`, metadata, columns, rows)
}

function printUnpaidEquipment() {
  const partyName = selectedCustomerName.value || 'Customer Account'
  const party = selectedPartySummary.value || {}
  const nowStr = new Date().toLocaleString()
  const pendingList = ledger.value?.pendingMachines || []
  const totalDue = pendingList.reduce((sum, m) => sum + Number(m.salePrice || 0), 0)

  const metadata = {
    'Customer / Hospital Account': partyName,
    'City / Branch': party.branch || 'Peshawar Depot',
    'Contact Number': party.phone || 'N/A',
    'Report Category': 'Unpaid Due Equipment Recovery',
    'Total Outstanding Units': `${pendingList.length} Units`,
    'Total Balance Outstanding': `PKR ${totalDue.toLocaleString()}`,
    'Report Date': nowStr
  }

  const columns = [
    '#',
    'Machine Code',
    'Serial Number',
    'Equipment Name & SKU',
    'Due Amount (PKR)',
    'Invoice Number',
    'Aging / Recovery Status'
  ]

  const rows = pendingList.map((m, idx) => [
    idx + 1,
    m.machineCode || 'MC-N/A',
    (m.serialCode || '').replace(/^SN-/i, ''),
    m.productName || m.sku || 'Medical Equipment',
    Number(m.salePrice || 0).toLocaleString(),
    m.invoiceNo || 'PENDING',
    'UNPAID DUE'
  ])

  exportPrint(`Unpaid Due Equipment Statement — ${partyName}`, metadata, columns, rows)
}

function printAllEquipmentStatement() {
  const partyName = selectedCustomerName.value || 'Customer Account'
  const party = selectedPartySummary.value || {}
  const nowStr = new Date().toLocaleString()
  const paidList = ledger.value?.paidMachines || []
  const pendingList = ledger.value?.pendingMachines || []
  const totalPaid = paidList.reduce((sum, m) => sum + Number(m.paymentAmount || m.salePrice || 0), 0)
  const totalDue = pendingList.reduce((sum, m) => sum + Number(m.salePrice || 0), 0)

  const metadata = {
    'Customer / Hospital Account': partyName,
    'City / Branch': party.branch || 'Peshawar Depot',
    'Contact Number': party.phone || 'N/A',
    'Total Machines Delivered': `${paidList.length + pendingList.length} Units`,
    'Paid Machines Count': `${paidList.length} Units (PKR ${totalPaid.toLocaleString()})`,
    'Unpaid Machines Count': `${pendingList.length} Units (PKR ${totalDue.toLocaleString()})`,
    'Net Equipment Balance Due': `PKR ${totalDue.toLocaleString()}`,
    'Report Date': nowStr
  }

  const columns = [
    '#',
    'Machine Code',
    'Serial Number',
    'Equipment Name',
    'Invoice / Receipt Ref',
    'Amount (PKR)',
    'Recovery Status'
  ]

  const paidRows = paidList.map((m, idx) => [
    idx + 1,
    m.machineCode || 'MC-N/A',
    (m.serialCode || '').replace(/^SN-/i, ''),
    m.productName || m.sku || 'Equipment',
    m.paymentReceiptNo || 'PAID',
    Number(m.paymentAmount || m.salePrice || 0).toLocaleString(),
    'FULLY CLEARED'
  ])

  const pendingRows = pendingList.map((m, idx) => [
    paidList.length + idx + 1,
    m.machineCode || 'MC-N/A',
    (m.serialCode || '').replace(/^SN-/i, ''),
    m.productName || m.sku || 'Equipment',
    m.invoiceNo || 'INV-DUE',
    Number(m.salePrice || 0).toLocaleString(),
    'UNPAID DUE'
  ])

  exportPrint(`Comprehensive Equipment Dossier (Paid & Unpaid) — ${partyName}`, metadata, columns, [...paidRows, ...pendingRows])
}

function toggleTxSort(key) {
  if (txSortKey.value === key) {
    txSortOrder.value = txSortOrder.value === 'desc' ? 'asc' : 'desc'
  } else {
    txSortKey.value = key
    txSortOrder.value = 'desc'
  }
}

function setTxTypeFilter(type) {
  txTypeFilter.value = type
  showTypeFilterDropdown.value = false
}

const showAddPartyModal = ref(false)
const showImportModal = ref(false)
const showOverrideModal = ref(false)
const showReminderModal = ref(false)

const newPartyForm = ref({
  name: '',
  type: 'Customer',
  branch: 'Lahore',
  phone: '',
  email: '',
  address: '',
  baseCreditLimit: 1000000,
  openingBalance: 0
})

const overrideForm = ref({
  additionalLimit: 250000,
  reason: 'Executive Director Discretion',
  remarks: 'Approved for urgent clinic installation.'
})

const reminderForm = ref({
  channel: 'WhatsApp',
  recipient: '+92 300 1234567',
  message: ''
})

// Privacy balance formatting
function formatBalance(amount, prefix = 'PKR ') {
  if (authStore.isBalanceVisible) {
    return `${prefix}${Math.abs(Number(amount || 0)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }
  return `${prefix}••••••`
}

function formatVyaparBalance(amount, prefix = '') {
  if (authStore.isBalanceVisible) {
    const val = Number(amount || 0)
    return `${prefix}${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }
  return `${prefix}••••••`
}

function handleBalanceToggle() {
  authStore.toggleBalance()
}

const partyKindFilter = ref('ALL')

// ── Parties Directory Computation ───────────────────────────
const allPartiesList = computed(() => {
  const map = new Map()
  const deletedSet = new Set((dataStore.deletedPartyNames || []).map(d => String(d).trim().toLowerCase()))

  const computePartyNetBalance = (partyName, fallbackBal = 0, isSupplierHint = false) => {
    const ledgerData = dataStore.getCustomerLedger(partyName)
    const netRec = ledgerData?.netReceivable !== undefined
      ? Number(ledgerData.netReceivable)
      : Number(ledgerData?.outstandingBalance || 0)
    const payableSummary = dataStore.getSupplierPayableSummary(partyName)
    const netPay = payableSummary?.netPayable !== undefined
      ? Number(payableSummary.netPayable)
      : Number(payableSummary?.payableBalance || 0)
    const hasActivity = (ledgerData?.invoices?.length || 0) > 0 ||
      (ledgerData?.receipts?.length || 0) > 0 ||
      (ledgerData?.returns?.length || 0) > 0 ||
      Number(payableSummary?.totalPurchases || 0) > 0 ||
      Number(payableSummary?.totalPaidOut || 0) > 0 ||
      Number(payableSummary?.totalReturned || 0) > 0
    if (hasActivity || netRec !== 0 || netPay !== 0) {
      return netRec - netPay
    }
    const rawFallback = Number(fallbackBal || 0)
    if (isSupplierHint && rawFallback > 0) return -rawFallback
    return rawFallback
  }

  // 1. Registered parties from MongoDB database
  ;(dataStore.customers || []).forEach(c => {
    if (!c.name) return
    const key = c.name.trim()
    const lower = key.toLowerCase()
    if (deletedSet.has(lower)) return
    const isSupp = c.category === 'SUPPLIER' || String(c.type || '').toLowerCase().includes('supplier') || String(c.partyType || '').toLowerCase().includes('supplier')
    const balance = computePartyNetBalance(key, c.balance ?? c.openingBalance ?? 0, isSupp)
    map.set(lower, {
      id: c.id || c._id || `cust_${key}`,
      _id: c._id || c.id,
      name: key,
      phone: c.phone || '',
      email: c.email || '',
      address: c.address || '',
      branch: c.branch || 'Lahore',
      type: c.type || (isSupp ? 'Supplier' : 'Customer'),
      category: c.category || 'REGULAR',
      balance: balance
    })
  })

  // 2. All customers from Sales Invoices (ensures Ahmad Ali, Abu bakar, etc. show, unless deleted)
  ;(dataStore.salesInvoices || []).forEach(inv => {
    const key = (inv.customer || '').trim()
    if (!key) return
    const lower = key.toLowerCase()
    if (deletedSet.has(lower)) return
    const balance = computePartyNetBalance(key, 0, false)
    if (!map.has(lower)) {
      map.set(lower, {
        id: `cust_${lower.replace(/[^a-z0-9]/g, '_')}`,
        name: key,
        phone: inv.customerPhone || 'N/A',
        email: inv.customerEmail || '',
        address: inv.customerAddress || `${inv.branch || 'Peshawar'}, Pakistan`,
        branch: inv.branch || 'Peshawar',
        type: 'Customer',
        category: 'REGULAR',
        balance: balance
      })
    } else {
      const existing = map.get(lower)
      if (balance !== 0) existing.balance = balance
    }
  })

  // 3. All suppliers / vendors from Purchase Orders, BL list, and Suppliers collection
  ;(dataStore.purchaseOrders || []).forEach(po => {
    const key = (po.supplier || po.supplierName || '').trim()
    if (!key) return
    const lower = key.toLowerCase()
    if (deletedSet.has(lower)) return
    const balance = computePartyNetBalance(key, po.balance ?? po.totalAmount ?? po.totalCost ?? 0, true)
    if (!map.has(lower)) {
      map.set(lower, {
        id: `supp_${lower.replace(/[^a-z0-9]/g, '_')}`,
        name: key,
        phone: po.supplierPhone || 'N/A',
        email: '',
        address: `${po.branch || 'Peshawar'}, Pakistan`,
        branch: po.branch || 'Peshawar',
        type: 'Supplier',
        category: 'SUPPLIER',
        balance: balance
      })
    } else if (balance !== 0) {
      map.get(lower).balance = balance
    }
  })

  ;(dataStore.blList || []).forEach(bl => {
    const key = (bl.supplierName || bl.supplier || '').trim()
    if (key) {
      const lower = key.toLowerCase()
      if (!deletedSet.has(lower)) {
        const balance = computePartyNetBalance(key, bl.totalCostValue ?? bl.purchaseCost ?? 0, true)
        if (!map.has(lower)) {
          map.set(lower, {
            id: `supp_${lower.replace(/[^a-z0-9]/g, '_')}`,
            name: key,
            phone: 'N/A',
            email: '',
            address: `${bl.branch || 'Peshawar'}, Pakistan`,
            branch: bl.branch || 'Peshawar',
            type: 'Supplier',
            category: 'SUPPLIER',
            balance: balance
          })
        } else if (balance !== 0) {
          map.get(lower).balance = balance
        }
      }
    }

    // Also include all allocated customer/parties from multi-party BLs (header customers + per-item customers)
    const blPartyNames = new Set()
    if (Array.isArray(bl.customers)) {
      bl.customers.forEach(c => { if (String(c || '').trim()) blPartyNames.add(String(c).trim()) })
    }
    if (bl.customer || bl.customerName) {
      String(bl.customer || bl.customerName).split(',').forEach(c => { if (c.trim()) blPartyNames.add(c.trim()) })
    }
    ;(bl.items || []).forEach(it => {
      const c = String(it.customer || it.customerName || '').trim()
      if (c) blPartyNames.add(c)
    })

    blPartyNames.forEach(pName => {
      const pLower = pName.toLowerCase()
      if (deletedSet.has(pLower)) return
      const balance = computePartyNetBalance(pName, 0, true)
      if (!map.has(pLower)) {
        map.set(pLower, {
          id: `supp_${pLower.replace(/[^a-z0-9]/g, '_')}`,
          name: pName,
          phone: 'N/A',
          email: '',
          address: `${bl.branch || 'Peshawar'}, Pakistan`,
          branch: bl.branch || 'Peshawar',
          type: 'Supplier',
          category: 'SUPPLIER',
          balance: balance
        })
      } else if (balance !== 0) {
        map.get(pLower).balance = balance
      }
    })
  })

  ;(dataStore.suppliers || []).forEach(s => {
    const key = typeof s === 'string' ? s.trim() : (s.name || s.companyName || '').trim()
    if (!key) return
    const lower = key.toLowerCase()
    if (deletedSet.has(lower)) return
    const rawBal = typeof s === 'object' ? Number(s.balance || 0) : 0
    const balance = computePartyNetBalance(key, rawBal, true)
    if (!map.has(lower)) {
      map.set(lower, {
        id: `supp_${lower.replace(/[^a-z0-9]/g, '_')}`,
        name: key,
        phone: typeof s === 'object' ? (s.phone || 'N/A') : 'N/A',
        email: typeof s === 'object' ? (s.email || '') : '',
        address: typeof s === 'object' ? (s.address || 'Pakistan') : 'Pakistan',
        branch: typeof s === 'object' ? (s.branch || 'Peshawar') : 'Peshawar',
        type: 'Supplier',
        category: 'SUPPLIER',
        balance: balance
      })
    } else if (balance !== 0 && map.get(lower).balance === 0) {
      map.get(lower).balance = balance
    }
  })

  return Array.from(map.values())
})

const filteredPartiesList = computed(() => {
  let list = allPartiesList.value

  // Branch Isolation: filter according to global active branch filter or assigned branch
  if (dataStore.currentActiveBranch !== 'All') {
    list = list.filter(p => dataStore.matchesBranch(p.branch))
  }

  // Filter by Party Kind: ALL vs SALE (Customers) vs PURCHASE (Vendors)
  if (partyKindFilter.value === 'SALE') {
    list = list.filter(p => p.type === 'Customer' || p.category !== 'SUPPLIER')
  } else if (partyKindFilter.value === 'PURCHASE') {
    list = list.filter(p => p.type === 'Supplier' || p.category === 'SUPPLIER')
  }

  // Apply Filter: ALL vs TO RECEIVE vs TO PAY
  if (activePartyFilter.value === 'RECEIVE') {
    list = list.filter(p => p.balance > 0)
  } else if (activePartyFilter.value === 'PAY') {
    list = list.filter(p => p.balance < 0)
  }

  // Apply Search Query
  if (partySearchQuery.value.trim()) {
    const q = partySearchQuery.value.toLowerCase().trim()
    list = list.filter(p => (p?.name || '').toLowerCase().includes(q) || (p?.phone && String(p.phone).includes(q)) || (p?.branch && String(p.branch).toLowerCase().includes(q)))
  }

  return list
})

// ── Party Directory Pagination ──
const partyCurrentPage = ref(1)
const partyPageSize = ref(100)

const partyTotalPages = computed(() => Math.ceil(filteredPartiesList.value.length / partyPageSize.value) || 1)

const paginatedPartiesList = computed(() => {
  return filteredPartiesList.value
})

watch([partySearchQuery, partyKindFilter, activePartyFilter], () => {
  partyCurrentPage.value = 1
})

const selectedPartySummary = computed(() => {
  if (!selectedCustomerName.value) return null
  return filteredPartiesList.value.find(p => (p.name || '').trim().toLowerCase() === selectedCustomerName.value.trim().toLowerCase()) || null
})

const customerData = computed(() => {
  if (!selectedCustomerName.value) return null
  const clean = selectedCustomerName.value.toLowerCase().trim()
  const found = (dataStore.customers || []).find(c => (c.name || '').toLowerCase().trim() === clean)
  if (found) return found

  const summary = selectedPartySummary.value
  return {
    id: `cust_${clean.replace(/[^a-z0-9]/g, '_')}`,
    name: selectedCustomerName.value,
    phone: summary?.phone || '+92 300 0000000',
    email: summary?.email || `${clean.replace(/[^a-z0-9]/g, '')}@medhospital.pk`,
    address: summary?.address || `${summary?.branch || 'Peshawar'}, Pakistan`,
    category: summary?.category || 'REGULAR',
    branch: summary?.branch || 'Peshawar',
    baseCreditLimit: 10000000,
    paymentDays: 30,
    creditLock: false,
    balance: summary?.balance || 0
  }
})

// ── Credit Governance Status ────────────────────────────────
const customerCreditStatus = computed(() => {
  if (!selectedCustomerName.value) {
    return {
      isLocked: false,
      status: 'Normal',
      statusType: 'safe',
      percentage: 0,
      balance: 0,
      limit: 1000000,
      baseLimit: 1000000,
      overridesTotal: 0,
      remainingCredit: 1000000,
      overdueDays: 0,
      categoryCode: 'C',
      lockReason: ''
    }
  }

  const st = dataStore.getCustomerCreditStatus(selectedCustomerName.value, 0)
  const isLocked = st.status === 'locked' || st.isOverdue || (st.creditLimit > 0 && st.exposure > st.creditLimit)
  const pct = Number(st.utilizationPercent ?? ((st.outstanding && st.creditLimit) ? (st.outstanding / st.creditLimit) * 100 : 0))
  const formattedPct = isNaN(pct) ? 0 : Number(pct.toFixed(1))

  let statusLabel = 'Normal'
  let statusType = 'safe'

  if (isLocked) {
    statusLabel = 'Locked'
    statusType = 'locked'
  } else if (formattedPct >= 90 || st.status === 'critical_90') {
    statusLabel = 'Critical'
    statusType = 'critical'
  } else if (formattedPct >= 75 || st.status === 'warning_75') {
    statusLabel = 'Warning'
    statusType = 'warning'
  }

  return {
    isLocked,
    status: statusLabel,
    statusType,
    percentage: formattedPct,
    balance: Number(selectedPartySummary.value?.balance || st.outstanding || 0),
    limit: Number(st.creditLimit ?? 1000000),
    baseLimit: Number(st.baseLimit ?? 1000000),
    overridesTotal: Number(st.overridesTotal ?? 0),
    remainingCredit: Number(st.remainingCredit ?? Math.max(0, (st.creditLimit || 1000000) - (st.outstanding || 0))),
    overdueDays: Number(st.maxOverdueDays ?? 0),
    categoryCode: st.categoryCode || customerData.value?.categoryCode || 'A',
    lockReason: st.lockReason || ''
  }
})

const customerCategoryBadgeClass = computed(() => {
  const code = customerCreditStatus.value.categoryCode || 'A'
  const map = {
    'A': 'bg-purple-100 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border border-purple-300 dark:border-purple-800',
    'B': 'bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-800',
    'C': 'bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-800',
    'D': 'bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
  }
  return map[code] || 'bg-slate-100 text-slate-700'
})

// ── Selected Party Transactions ─────────────────────────────
const partyTransactions = computed(() => {
  if (!selectedCustomerName.value) return []
  const txList = []

  // 1. Sales Invoices
  ;(ledger.value?.invoices || []).forEach(inv => {
    const discount = Number(inv.discount || 0)
    const total = Number(inv.grandTotal || Math.max(0, (Number(inv.subtotal || 0) + Number(inv.tax || 0)) - discount))
    const paid = Number(inv.paidAmount || 0)
    const bal = inv.paymentStatus === 'Paid' ? 0 : Math.max(0, total - paid)
    txList.push({
      id: `inv_${inv.invoiceNo}`,
      type: 'Sale',
      typeCategory: 'SALE',
      number: inv.invoiceNo,
      date: inv.saleDate || '2026-08-12',
      total: total,
      discount,
      balance: bal,
      raw: inv
    })
  })

  // 2. Payment Receipts
  ;(ledger.value?.receipts || []).forEach(rcp => {
    txList.push({
      id: `rcp_${rcp.receiptNo}`,
      type: 'Payment In',
      typeCategory: 'PAYMENT',
      number: rcp.receiptNo,
      date: rcp.paymentDate || '2026-08-12',
      total: rcp.amount || rcp.amountReceived || 0,
      balance: 0,
      raw: rcp
    })
  })

  // 3. Sales Returns
  ;(ledger.value?.returns || []).forEach(ret => {
    txList.push({
      id: `ret_${ret.returnNo}`,
      type: 'Sale Return',
      typeCategory: 'RETURN',
      number: ret.returnNo,
      date: ret.returnDate || '2026-08-15',
      total: ret.totalRefundAmount || 0,
      balance: 0,
      raw: ret
    })
  })

  // 4. Payments Out (Refunds / Disbursements)
  ;(ledger.value?.paymentsOut || []).forEach(vou => {
    txList.push({
      id: `vou_${vou.voucherNo}`,
      type: 'Payment Out',
      typeCategory: 'PAYMENT_OUT',
      number: vou.voucherNo,
      date: vou.paymentDate || '2026-08-20',
      total: vou.amount || 0,
      balance: 0,
      raw: vou
    })
  })

  // 5. Purchase Consignments & Orphan Purchase Orders (deduplicated so same BL/ID never appears twice)
  const partyLower = (selectedCustomerName.value || '').trim().toLowerCase()
  const partyPayOutVouchers = (dataStore.paymentOutVouchers || []).filter(v =>
    (v.payee || v.supplier || '').trim().toLowerCase() === partyLower
  )
  const seenPartyBlKeys = new Set()

  ;(dataStore.blList || []).filter(bl => (bl.supplierName || bl.supplier || bl.companyName || '').trim().toLowerCase() === partyLower).forEach(bl => {
    const blRef = String(bl.blNumber || bl.containerNo || bl.id || '').trim().toLowerCase()
    if (blRef && seenPartyBlKeys.has(blRef)) return
    if (blRef) seenPartyBlKeys.add(blRef)

    const blTotal = Number(bl.totalCostValue || bl.totalAmount || bl.purchaseCost || 0)
    const voucherPaid = partyPayOutVouchers
      .filter(v => String(v.refInvoiceNo || '').trim().toLowerCase() === blRef)
      .reduce((s, v) => s + Number(v.amount || 0), 0)
    const blPaid = Math.max(Number(bl.paidAmount || 0), voucherPaid)
    const blBal = Math.max(0, blTotal - blPaid)
    const itemsSummary = (bl.items || [])
      .map(it => {
        const qty = Number(it.quantity || it.qty || 1)
        const name = it.name || it.productName || it.sku || 'Item'
        const custTag = (it.customer || it.customerName || '').trim()
        return custTag ? `${qty}x ${name} (${custTag})` : `${qty}x ${name}`
      })
      .join(' • ')

    txList.push({
      id: `bl_${bl.id || bl.blNumber}`,
      type: 'Purchase',
      itemsSummary,
      typeCategory: 'PURCHASE',
      number: bl.blNumber,
      date: bl.blDate || '2026-08-05',
      total: blTotal,
      discount: Number(bl.discount || 0),
      balance: blBal,
      raw: bl
    })
  })

  ;(dataStore.purchaseOrders || []).filter(po => (po.supplier || po.supplierName || po.companyName || '').trim().toLowerCase() === partyLower).forEach(po => {
    const rawPo = String(po.poNumber || '').trim().toLowerCase()
    const strippedPo = rawPo.replace(/^po-/, '')
    const blRef = String(po.blNumber || strippedPo || po.id || '').trim().toLowerCase()
    // Skip if already represented by an authoritative Purchase BL record
    if ((blRef && seenPartyBlKeys.has(blRef)) || (strippedPo && seenPartyBlKeys.has(strippedPo))) return
    if (blRef) seenPartyBlKeys.add(blRef)

    const poTotal = Number(po.totalAmount || po.totalCostValue || po.totalCost || 0)
    const voucherPaid = partyPayOutVouchers
      .filter(v => {
        const r = String(v.refInvoiceNo || '').trim().toLowerCase()
        return r && (r === blRef || r === rawPo)
      })
      .reduce((s, v) => s + Number(v.amount || 0), 0)
    const poPaid = Math.max(Number(po.paidAmount || 0), voucherPaid)
    const poBal = Math.max(0, poTotal - poPaid)

    txList.push({
      id: `po_${po.poNumber || po.id || Date.now()}`,
      type: 'Purchase',
      typeCategory: 'PURCHASE',
      number: po.poNumber || po.blNumber || 'PO-2026',
      date: po.orderDate || po.date || '2026-08-10',
      total: poTotal,
      discount: Number(po.discount || 0),
      balance: poBal,
      raw: po
    })
  })

  // 5b. Multi-Party / Shared BL Consignments (where one BL contains multiple parties & items)
  ;(dataStore.blList || []).forEach(bl => {
    const suppLower = (bl.supplierName || bl.supplier || bl.companyName || '').trim().toLowerCase()
    if (suppLower === partyLower) return

    const matchedItems = (bl.items || []).filter(it =>
      String(it.customer || it.customerName || '').trim().toLowerCase() === partyLower
    )
    const inHeaderCustomers = (Array.isArray(bl.customers) && bl.customers.some(c => String(c || '').trim().toLowerCase() === partyLower)) ||
      String(bl.customer || bl.customerName || '').split(',').some(c => c.trim().toLowerCase() === partyLower)

    if (matchedItems.length === 0 && !inHeaderCustomers) return

    const targetItems = matchedItems.length > 0 ? matchedItems : (bl.items || [])
    const partyShareTotal = targetItems.reduce((sum, it) => {
      const lineAmt = Number(it.totalCost ?? it.total ?? ((Number(it.quantity || it.qty || 1)) * Number(it.costPrice || it.unitCost || 0)))
      return sum + lineAmt
    }, 0)
    const blRef = String(bl.blNumber || bl.containerNo || '').trim().toLowerCase()
    const voucherPaid = partyPayOutVouchers
      .filter(v => String(v.refInvoiceNo || '').trim().toLowerCase() === blRef)
      .reduce((s, v) => s + Number(v.amount || 0), 0)
    const partyShareBal = Math.max(0, partyShareTotal - voucherPaid)
    const itemsText = targetItems
      .map(it => `${Number(it.quantity || it.qty || 1)}x ${it.name || it.productName || it.sku || 'Item'}`)
      .join(' • ')
    const suppLabel = (bl.supplierName || bl.supplier || bl.companyName || '').trim()
    const itemsSummary = suppLabel ? `${itemsText} — Supplier: ${suppLabel}` : itemsText

    txList.push({
      id: `bl_party_${bl.id || bl.blNumber}_${partyLower}`,
      type: 'Purchase',
      itemsSummary,
      typeCategory: 'PURCHASE',
      number: bl.blNumber,
      date: bl.blDate || '2026-08-05',
      total: partyShareTotal,
      balance: partyShareBal,
      raw: bl
    })
  })

  // 6. Purchase Returns (Debit Notes for Supplier parties)
  ;(dataStore.purchaseReturns || []).filter(pr => (pr.supplier || pr.supplierName || '').trim().toLowerCase() === partyLower).forEach(pr => {
    txList.push({
      id: `pr_${pr.returnNo || pr.debitNoteNo || pr.id}`,
      type: 'Purchase Return',
      typeCategory: 'RETURN',
      number: pr.debitNoteNo || pr.returnNo,
      date: pr.returnDate || '2026-08-15',
      total: Number(pr.totalReturnAmount || 0),
      balance: 0,
      raw: pr
    })
  })

  return txList
})

const filteredPartyTransactions = computed(() => {
  let list = [...partyTransactions.value]

  // 1. Type filter
  if (txTypeFilter.value !== 'ALL') {
    list = list.filter(t => t.typeCategory === txTypeFilter.value)
  }

  // 2. Paid / Unpaid / Partially Status filter
  if (txPaymentStatusFilter.value === 'UNPAID') {
    // Invoices / bills with remaining balance > 0
    list = list.filter(t => Number(t.balance || 0) > 0 && (Number(t.balance || 0) === Number(t.total || 0) || !t.raw?.amountPaid))
  } else if (txPaymentStatusFilter.value === 'PARTIAL') {
    // Invoices with partial payment: balance > 0 and balance < total, or status includes partial
    list = list.filter(t => {
      const bal = Number(t.balance || 0)
      const tot = Number(t.total || 0)
      const st = String(t.raw?.paymentStatus || '').toLowerCase()
      return st.includes('partial') || (bal > 0 && tot > 0 && bal < tot) || (t.raw?.amountPaid && Number(t.raw.amountPaid) > 0 && bal > 0)
    })
  } else if (txPaymentStatusFilter.value === 'PAID') {
    // Invoices with 0 balance or receipts/payments
    list = list.filter(t => Number(t.balance || 0) === 0 || t.typeCategory === 'PAYMENT')
  }

  // 3. Date Range filter
  if (txDateFrom.value || txDateTo.value) {
    list = list.filter(t => {
      const d = String(t.date || '').slice(0, 10)
      if (!d) return true
      if (txDateFrom.value && d < txDateFrom.value) return false
      if (txDateTo.value && d > txDateTo.value) return false
      return true
    })
  }

  // 4. Search filter
  if (transactionSearchQuery.value.trim()) {
    const q = transactionSearchQuery.value.toLowerCase().trim()
    list = list.filter(t => 
      (t.type && t.type.toLowerCase().includes(q)) || 
      (t.itemsSummary && t.itemsSummary.toLowerCase().includes(q)) ||
      (t.number && t.number.toLowerCase().includes(q)) ||
      (t.date && t.date.toLowerCase().includes(q))
    )
  }

  // 5. Sorting
  list.sort((a, b) => {
    let valA = a[txSortKey.value]
    let valB = b[txSortKey.value]

    if (txSortKey.value === 'total' || txSortKey.value === 'balance') {
      valA = Number(valA || 0)
      valB = Number(valB || 0)
    } else {
      valA = String(valA || '').toLowerCase()
      valB = String(valB || '').toLowerCase()
    }

    if (valA < valB) return txSortOrder.value === 'asc' ? -1 : 1
    if (valA > valB) return txSortOrder.value === 'asc' ? 1 : -1
    return 0
  })

  return list
})

// ── Party Transactions Pagination ──
const txCurrentPage = ref(1)
const txPageSize = ref(100)

const txTotalPages = computed(() => Math.ceil(filteredPartyTransactions.value.length / txPageSize.value) || 1)

const paginatedPartyTransactions = computed(() => {
  return filteredPartyTransactions.value
})

watch([selectedCustomerName, txTypeFilter, txPaymentStatusFilter, transactionSearchQuery, txDateFrom, txDateTo], () => {
  txCurrentPage.value = 1
})

const filteredTxStats = computed(() => {
  let totalBilled = 0
  let totalPaid = 0
  let totalPending = 0

  for (const t of filteredPartyTransactions.value) {
    const amount = Number(t.total || 0)
    const bal = Number(t.balance || 0)
    if (t.typeCategory === 'SALE' || t.typeCategory === 'PURCHASE') {
      totalBilled += amount
      totalPending += bal
      totalPaid += Math.max(0, amount - bal)
    } else if (t.typeCategory === 'PAYMENT') {
      totalPaid += amount
    }
  }

  return { totalBilled, totalPaid, totalPending, count: filteredPartyTransactions.value.length }
})

// ── Methods ─────────────────────────────────────────────────
function selectParty(name) {
  selectedCustomerName.value = name
  showMobilePartyDetail.value = true
  loadLedger()
}

function loadLedger() {
  // Ledger is now reactively computed from dataStore so every add/edit/delete updates live
}

function openAddPartyModal() {
  newPartyForm.value = {
    name: '',
    type: 'Customer',
    branch: dataStore.currentActiveBranch !== 'All' ? dataStore.currentActiveBranch : (authStore.userBranch || 'Lahore'),
    phone: '',
    email: '',
    address: '',
    baseCreditLimit: 1000000,
    openingBalance: 0
  }
  showAddPartyModal.value = true
}

async function handleCreateParty() {
  if (!newPartyForm.value.name.trim()) return
  const isSupplier = ['Supplier', 'Supplier / Exporter (Creditor)', 'OEM Manufacturer', 'Local Vendor', 'Distributor', 'Clearing Agent / Freight Forwarder'].includes(newPartyForm.value.type)
  const partyObj = {
    id: `cust_${Date.now()}`,
    name: newPartyForm.value.name.trim(),
    category: isSupplier ? 'SUPPLIER' : 'REGULAR',
    partyType: newPartyForm.value.type,
    branch: newPartyForm.value.branch || authStore.userBranch || 'Karachi',
    phone: newPartyForm.value.phone || '',
    email: newPartyForm.value.email || '',
    address: newPartyForm.value.address || '',
    baseCreditLimit: Number(newPartyForm.value.baseCreditLimit || 1000000),
    creditLimit: Number(newPartyForm.value.baseCreditLimit || 1000000),
    balance: Number(newPartyForm.value.openingBalance || 0),
    openingBalance: Number(newPartyForm.value.openingBalance || 0),
    paymentDays: 30,
    status: 'active',
    overrides: []
  }

  await dataStore.addCustomer(partyObj, authStore.user)
  if (isSupplier) {
    if (!dataStore.suppliers) dataStore.suppliers = []
    if (!(dataStore.suppliers || []).some(s => (typeof s === 'string' ? s : s?.name || '').toLowerCase() === (partyObj.name || '').toLowerCase())) {
      dataStore.suppliers.push({
        id: `supp_${Date.now()}`,
        name: partyObj.name,
        branch: partyObj.branch,
        category: 'SUPPLIER'
      })
    }
  }
  selectedCustomerName.value = partyObj.name
  showAddPartyModal.value = false
  uiStore.showToast(`Party "${partyObj.name}" created and saved to database!`, 'success')
  loadLedger()
}

const partyFileInputRef = ref(null)
const uploadedPartyFileName = ref('')
const parsedImportParties = ref([])

function triggerPartyFilePicker() {
  if (partyFileInputRef.value) {
    partyFileInputRef.value.click()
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

function parsePartyCSVContent(text) {
  const rawLines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean)
  if (rawLines.length === 0) return []

  // Check if this is a Vyapar Party Statement export
  const isStatement = rawLines.slice(0, 6).some(l => l.toLowerCase().startsWith('party name') || l.toLowerCase().includes('party name,'))

  if (isStatement) {
    let partyName = ''
    let partyAddress = ''
    let branch = authStore.userBranch || 'Multan'
    const transactions = []
    let inTransactionsTable = false
    let inItemsTable = false
    let finalReceivableBalance = 0

    for (let i = 0; i < rawLines.length; i++) {
      const line = rawLines[i]
      const cols = parseCSVRow(line)
      if (!cols || cols.length === 0) continue

      const firstCol = (cols[0] || '').toLowerCase().trim()

      if (firstCol === 'party name' && cols[1]) {
        partyName = cols[1].trim()
      } else if (firstCol === 'party address' && cols[1]) {
        partyAddress = cols[1].trim()
        if (partyAddress.toLowerCase().includes('mul')) branch = 'Multan'
        else if (partyAddress.toLowerCase().includes('lhr')) branch = 'Lahore'
        else if (partyAddress.toLowerCase().includes('pesh')) branch = 'Peshawar'
        else if (partyAddress.toLowerCase().includes('khi')) branch = 'Karachi'
      } else if (firstCol === 'date' && line.toLowerCase().includes('txn type')) {
        inTransactionsTable = true
        inItemsTable = false
      } else if (firstCol === 'date' && line.toLowerCase().includes('invoice no./txn no.')) {
        inTransactionsTable = false
        inItemsTable = true
      } else if (firstCol === 'total' || cols[1]?.toLowerCase() === 'total' || cols[2]?.toLowerCase() === 'total') {
        const balCandidate = cols.find(c => Number(String(c).replace(/[^0-9.]/g, '')) > 0)
        if (balCandidate) finalReceivableBalance = Number(String(balCandidate).replace(/[^0-9.]/g, ''))
      } else if (inTransactionsTable && !inItemsTable) {
        const date = cols[0]
        const txnType = cols[1]
        const invNo = cols[2]
        const totalAmount = Number(String(cols[3] || '0').replace(/[^0-9.]/g, '')) || 0
        const received = Number(String(cols[4] || '0').replace(/[^0-9.]/g, '')) || 0
        const paid = Number(String(cols[5] || '0').replace(/[^0-9.]/g, '')) || 0
        const txnBalance = Number(String(cols[6] || '0').replace(/[^0-9.]/g, '')) || 0
        const recBalance = Number(String(cols[7] || '0').replace(/[^0-9.]/g, '')) || 0
        const paymentType = cols[9] || 'Cash'
        const paymentRef = cols[10] || ''
        const description = cols[12] || ''

        if (date && txnType) {
          if (recBalance > 0) finalReceivableBalance = recBalance
          transactions.push({
            date,
            type: txnType,
            invoiceNo: invNo,
            totalAmount,
            received,
            paid,
            txnBalance,
            recBalance,
            paymentType,
            paymentRef,
            description
          })
        }
      }
    }

    if (partyName) {
      return [{
        id: `cust_stm_${Date.now()}`,
        name: partyName,
        phone: '',
        email: '',
        address: partyAddress || branch,
        branch,
        category: 'DEALER',
        baseCreditLimit: 10000000,
        openingBalance: finalReceivableBalance,
        paymentDays: 45,
        status: 'active',
        overrides: [],
        statementTransactions: transactions
      }]
    }
  }

  // Fallback to tabular party list parsing
  const headerRow = parseCSVRow(rawLines[0]).map(h => h.toLowerCase().replace(/[^a-z0-9]/g, ''))
  
  let nameIdx = headerRow.findIndex(h => h.includes('partyname') || h.includes('customername') || h === 'name' || h.includes('party') || h.includes('customer') || h.includes('hospital') || h.includes('client'))
  let phoneIdx = headerRow.findIndex(h => h.includes('phone') || h.includes('mobile') || h.includes('contact') || h.includes('tel') || h.includes('cell'))
  let emailIdx = headerRow.findIndex(h => h.includes('email') || h.includes('mail'))
  let addrIdx = headerRow.findIndex(h => h.includes('addr') || h.includes('billingaddress') || h.includes('location') || h.includes('city') || h.includes('state'))
  let branchIdx = headerRow.findIndex(h => h.includes('branch') || h.includes('depot'))
  let limitIdx = headerRow.findIndex(h => h.includes('limit') || h.includes('credit'))
  let catIdx = headerRow.findIndex(h => h.includes('cat') || h.includes('tier') || h.includes('type'))
  let balIdx = headerRow.findIndex(h => h.includes('bal') || h.includes('open') || h.includes('due') || h.includes('outstand'))

  const hasRecognizedHeader = nameIdx !== -1 || phoneIdx !== -1 || emailIdx !== -1 || addrIdx !== -1
  const startIndex = hasRecognizedHeader ? 1 : 0

  if (!hasRecognizedHeader) {
    nameIdx = 0
    phoneIdx = 1
    emailIdx = 2
    addrIdx = 3
    balIdx = 4
  }

  const parties = []
  for (let i = startIndex; i < rawLines.length; i++) {
    const cols = parseCSVRow(rawLines[i])
    if (!cols || cols.length === 0) continue

    const name = (nameIdx >= 0 && cols[nameIdx]) ? cols[nameIdx].trim() : (cols[0] || '').trim()
    if (!name || name.toLowerCase() === 'party name' || name.toLowerCase() === 'total') continue

    const phone = (phoneIdx >= 0 && cols[phoneIdx]) ? cols[phoneIdx].trim() : ''
    const email = (emailIdx >= 0 && cols[emailIdx]) ? cols[emailIdx].trim() : ''
    const address = (addrIdx >= 0 && cols[addrIdx]) ? cols[addrIdx].trim() : ''
    const branch = (branchIdx >= 0 && cols[branchIdx]) ? cols[branchIdx].trim() : (dataStore.activeBranchFilter?.value || authStore.userBranch || 'Peshawar')
    
    const cleanNum = (val, fallback = 0) => {
      if (!val) return fallback
      const cleaned = String(val).replace(/[^0-9.-]/g, '')
      const n = Number(cleaned)
      return isNaN(n) ? fallback : n
    }

    const baseCreditLimit = cleanNum(limitIdx >= 0 ? cols[limitIdx] : null, 5000000)
    const category = (catIdx >= 0 && cols[catIdx]) ? cols[catIdx].toUpperCase() : 'DEALER'
    const openingBalance = cleanNum(balIdx >= 0 ? cols[balIdx] : null, 0)

    parties.push({
      id: `cust_imp_${Date.now()}_${i}`,
      name,
      phone,
      email,
      address,
      branch,
      category,
      baseCreditLimit,
      openingBalance,
      paymentDays: 30,
      status: 'active',
      overrides: []
    })
  }

  return parties
}

function processUploadedPartyFile(file) {
  if (!file) return
  uploadedPartyFileName.value = file.name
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
        parsedImportParties.value = parsePartyCSVContent(combinedCsv)
        uiStore.showToast(`Parsed ${parsedImportParties.value.length} parties from Excel file ${file.name}!`, 'info')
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
        parsedImportParties.value = parsePartyCSVContent(content)
        uiStore.showToast(`Parsed ${parsedImportParties.value.length} parties from ${file.name}!`, 'info')
      }
    }
    reader.readAsText(file)
  }
}

function handlePartyFileUpload(e) {
  const file = e.target.files?.[0]
  if (file) processUploadedPartyFile(file)
}

function handlePartyFileDrop(e) {
  const file = e.dataTransfer?.files?.[0]
  if (file) processUploadedPartyFile(file)
}

async function confirmPartyImport() {
  if (parsedImportParties.value.length === 0) {
    uiStore.showToast('Please upload a CSV file first.', 'warning')
    return
  }

  if (!dataStore.customers) dataStore.customers = []
  if (!dataStore.salesInvoices) dataStore.salesInvoices = []
  if (!dataStore.paymentReceipts) dataStore.paymentReceipts = []
  if (!dataStore.salesReturns) dataStore.salesReturns = []
  let addedCount = 0

  for (const p of parsedImportParties.value) {
    const existingIdx = dataStore.customers.findIndex(c => (c?.name || '').trim().toLowerCase() === (p?.name || '').trim().toLowerCase())
    if (existingIdx === -1) {
      dataStore.customers.unshift(p)
      addedCount++
      try {
        await fetch('/api/customers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(p)
        })
      } catch (e) {}
    } else {
      dataStore.customers[existingIdx] = { ...dataStore.customers[existingIdx], ...p }
      try {
        await fetch(`/api/customers/${encodeURIComponent(p.name)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(p)
        })
      } catch (e) {}
    }

    // If imported from statement, populate & persist invoices, payments, credit notes directly in MongoDB
    if (Array.isArray(p.statementTransactions) && p.statementTransactions.length > 0) {
      for (const tx of p.statementTransactions) {
        if (tx.type === 'Sale') {
          if (!dataStore.salesInvoices.some(inv => inv.invoiceNo === tx.invoiceNo && (inv.customerName === p.name || inv.customer === p.name))) {
            const saleDoc = {
              id: `inv_imp_${Date.now()}_${tx.invoiceNo}`,
              invoiceNo: String(tx.invoiceNo || 'INV'),
              date: tx.date || new Date().toISOString().split('T')[0],
              saleDate: tx.date || new Date().toISOString().split('T')[0],
              customer: p.name,
              customerName: p.name,
              branch: p.branch || authStore.userBranch || 'Peshawar',
              grandTotal: Number(tx.totalAmount || 0),
              totalAmount: Number(tx.totalAmount || 0),
              paidAmount: Number(tx.received || 0),
              paymentStatus: Number(tx.received || 0) >= Number(tx.totalAmount || 0) ? 'Paid' : 'Unpaid',
              status: Number(tx.received || 0) >= Number(tx.totalAmount || 0) ? 'Paid' : 'Unpaid',
              description: tx.description || 'Imported from Vyapar Statement',
              items: tx.items || []
            }
            dataStore.salesInvoices.unshift(saleDoc)
            try {
              await fetch('/api/sales', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(saleDoc)
              })
            } catch (e) {}
          }
        } else if (tx.type === 'Payment In' || tx.type === 'Payment-In') {
          if (!dataStore.paymentReceipts.some(r => r.receiptNo === tx.invoiceNo && (r.customerName === p.name || r.customer === p.name))) {
            const rcpDoc = {
              id: `rcpt_imp_${Date.now()}_${tx.invoiceNo}`,
              receiptNo: String(tx.invoiceNo || 'REC'),
              date: tx.date || new Date().toISOString().split('T')[0],
              paymentDate: tx.date || new Date().toISOString().split('T')[0],
              customer: p.name,
              customerName: p.name,
              branch: p.branch || authStore.userBranch || 'Peshawar',
              amount: Number(tx.received || tx.totalAmount || 0),
              paymentMethod: tx.paymentType || 'Cash',
              paymentType: tx.paymentType || 'Cash',
              paymentRef: tx.paymentRef || tx.description || '',
              description: tx.description || 'Imported Payment Receipt'
            }
            dataStore.paymentReceipts.unshift(rcpDoc)
            try {
              await fetch('/api/payments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(rcpDoc)
              })
            } catch (e) {}
          }
        } else if (tx.type === 'Credit Note') {
          if (!dataStore.salesReturns.some(cr => cr.returnNo === tx.invoiceNo && (cr.customerName === p.name || cr.customer === p.name))) {
            const retDoc = {
              id: `ret_imp_${Date.now()}_${tx.invoiceNo}`,
              returnNo: String(tx.invoiceNo || 'CN'),
              date: tx.date || new Date().toISOString().split('T')[0],
              returnDate: tx.date || new Date().toISOString().split('T')[0],
              customer: p.name,
              customerName: p.name,
              branch: p.branch || authStore.userBranch || 'Peshawar',
              totalRefundAmount: Number(tx.totalAmount || tx.txnBalance || 0),
              totalAmount: Number(tx.totalAmount || tx.txnBalance || 0),
              description: tx.description || 'Credit Note Return'
            }
            dataStore.salesReturns.unshift(retDoc)
            try {
              await fetch('/api/returns', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(retDoc)
              })
            } catch (e) {}
          }
        }
      }
    }
  }

  dataStore.saveState()
  selectedCustomerName.value = parsedImportParties.value[0]?.name || selectedCustomerName.value
  uiStore.showModal(
    'Party & Ledger Statement Imported',
    `Successfully imported "${parsedImportParties.value[0]?.name || 'Party'}" and saved ${parsedImportParties.value[0]?.statementTransactions?.length || 0} historical ledger transactions to database!`,
    'success'
  )
  showImportModal.value = false
  uploadedPartyFileName.value = ''
  parsedImportParties.value = []
}

function downloadSamplePartyTemplate() {
  const columns = ['Name', 'Phone', 'Email', 'Address', 'Branch', 'CreditLimit', 'Category', 'OpeningBalance']
  const sampleRows = [
    ['Shifa International Hospital', '+92 51 8463000', 'procurement@shifa.com.pk', 'Sector H-8/4, Islamabad', 'Islamabad', '10000000', 'DIAMOND', '0'],
    ['Lady Reading Hospital (LRH)', '+92 91 9211430', 'biomedical@lrh.edu.pk', 'Soekarno Road, Peshawar', 'Peshawar', '5000000', 'GOVERNMENT', '0'],
    ['Aga Khan University Hospital', '+92 21 34930051', 'imports@aku.edu', 'Stadium Road, Karachi', 'Karachi', '10000000', 'DIAMOND', '0'],
    ['Doctors Hospital & Medical Center', '+92 42 35302701', 'info@doctorshospital.com.pk', 'Canal Bank, Johar Town, Lahore', 'Lahore', '5000000', 'GOLD', '0'],
    ['Nishtar Hospital & Medical Univ', '+92 61 9200238', 'admin@nishtar.edu.pk', 'Nishtar Road, Multan', 'Multan', '3000000', 'GOVERNMENT', '0']
  ]
  exportCSV(columns, sampleRows, 'MedImage_Parties_Import_Template.csv')
  uiStore.showToast('Sample CSV template downloaded!', 'success')
}


function openPartyOptionsMenu(party) {
  selectParty(party.name)
}

function openTransactionModal(tx) {
  if (!tx) return
  if (tx.typeCategory === 'SALE' && tx.raw) {
    uiStore.openSaleModal(tx.raw)
    return
  }
  if (tx.typeCategory === 'PURCHASE') {
    if (String(tx.id || '').startsWith('bl_') && tx.raw) {
      uiStore.openPurchaseModal(tx.raw)
      return
    }
    if (String(tx.id || '').startsWith('po_') && tx.raw) {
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
    if (String(tx.id || '').startsWith('vou_')) {
      uiStore.openPaymentOutModal()
      return
    }
  }
  if (tx.typeCategory === 'RETURN') {
    if (String(tx.id || '').startsWith('pr_')) {
      uiStore.openPurchaseReturnModal(tx.raw)
    } else {
      uiStore.openSaleReturnModal(tx.raw)
    }
    return
  }
  if (tx.typeCategory === 'PAYMENT_OUT') {
    uiStore.openPaymentOutModal()
    return
  }
  if (tx.typeCategory === 'PAYMENT') {
    router.push(`/payments?customer=${encodeURIComponent(selectedCustomerName.value || '')}`)
    return
  }
  uiStore.showToast(`Viewing ${tx.type} #${tx.number || 'Tx'}`, 'info')
}

function viewTransactionDetails(tx) {
  openTransactionModal(tx)
}

async function toggleLock() {
  if (customerCreditStatus.value.isLocked) {
    await dataStore.unlockCustomer(selectedCustomerName.value, 'Admin unlocked from Parties Ledger', authStore.user)
    uiStore.showModal('Customer Unlocked', `${selectedCustomerName.value} has been unblocked for new credit sales and saved to database.`, 'success')
  } else {
    await dataStore.lockCustomer(selectedCustomerName.value, 'Manual credit lock triggered from Parties Ledger', authStore.user)
    uiStore.showModal('Customer Locked', `${selectedCustomerName.value} has been restricted from credit sales and saved to database.`, 'warning')
  }
}

function openOverrideModal() {
  overrideForm.value = {
    additionalLimit: 250000,
    reason: 'Executive Director Discretion',
    remarks: 'Approved for urgent clinic installation.'
  }
  showOverrideModal.value = true
}

async function handleSaveOverride() {
  const res = await dataStore.overrideCustomerCredit(
    selectedCustomerName.value,
    overrideForm.value.additionalLimit,
    overrideForm.value.reason,
    overrideForm.value.remarks,
    authStore.user
  )
  if (res && res.success) {
    uiStore.showModal('Credit Limit Overridden', res.message, 'success')
    showOverrideModal.value = false
  } else {
    uiStore.showModal('Override Failed', res?.message || 'Failed to save credit override.', 'danger')
  }
}

function openReminderModal() {
  reminderForm.value = {
    channel: 'WhatsApp',
    recipient: selectedPartySummary.value?.phone || '+92 300 1234567',
    message: `Respected ${selectedCustomerName.value}, your account has an outstanding balance of PKR ${Number(customerCreditStatus.value.balance).toLocaleString()} under MedImage ERP credit terms. Please expedite clearance.`
  }
  showReminderModal.value = true
}

async function handleSendReminder() {
  const invNo = ledger.value?.invoices?.[0]?.invoiceNo || 'LEDGER-REM'
  await dataStore.sendPaymentReminder(
    invNo,
    reminderForm.value.channel,
    reminderForm.value.message,
    authStore.user,
    selectedCustomerName.value
  )
  uiStore.showModal(
    'Reminder Dispatched',
    `Payment notice sent via ${reminderForm.value.channel} to ${selectedCustomerName.value}.`,
    'success'
  )
  showReminderModal.value = false
}

// Lifecycle
onMounted(() => {
  window.addEventListener('open-add-party-modal', openAddPartyModal)
  if (route.query.action === 'new-party' || route.query.action === 'new') {
    openAddPartyModal()
  }
  if (route.query.customer) {
    selectedCustomerName.value = route.query.customer
  } else if (filteredPartiesList.value.length > 0) {
    selectedCustomerName.value = filteredPartiesList.value[0].name
  }
  loadLedger()
})

onBeforeUnmount(() => {
  window.removeEventListener('open-add-party-modal', openAddPartyModal)
})

watch(() => route.query.action, (act) => {
  if (act === 'new-party' || act === 'new') {
    openAddPartyModal()
  }
})

watch(filteredPartiesList, (list) => {
  if (list.length === 0) {
    // No parties — clear the right panel completely
    selectedCustomerName.value = ''
  } else if (!selectedCustomerName.value || !list.some(p => (p?.name || '').trim().toLowerCase() === (selectedCustomerName.value || '').trim().toLowerCase())) {
    // Selected party no longer exists in list — pick the first available
    selectedCustomerName.value = list[0]?.name || ''
  }
})
</script>

<style scoped>
.vyapar-parties-view {
  font-family: inherit;
  height: calc(100vh - 65px) !important;
  max-height: calc(100vh - 65px) !important;
  display: flex !important;
  flex-direction: column !important;
  overflow: hidden !important;
}

.party-left-pane {
  min-height: 0 !important;
  height: 100% !important;
  max-height: 100% !important;
  overflow: hidden !important;
}

.party-list-container {
  min-height: 0 !important;
  flex: 1 1 0% !important;
  overflow-y: auto !important;
  -webkit-overflow-scrolling: touch;
}

.party-list-container::-webkit-scrollbar {
  width: 6px;
}

.party-list-container::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.04);
}

[data-theme="dark"] .party-list-container::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.04);
}

.party-list-container::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 9999px;
}

[data-theme="dark"] .party-list-container::-webkit-scrollbar-thumb {
  background: #475569;
}

.party-list-container::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

[data-theme="dark"] .party-list-container::-webkit-scrollbar-thumb:hover {
  background: #64748b;
}

.import-parties-card {
  background: #fff1f2 !important;
  border: 1px solid #fecdd3 !important;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.import-parties-card:hover {
  background: #ffe4e6 !important;
  border-color: #fda4af !important;
  box-shadow: 0 2px 8px rgba(244, 63, 94, 0.15) !important;
}

[data-theme="dark"] .import-parties-card {
  background: rgba(159, 18, 57, 0.2) !important;
  border-color: rgba(225, 29, 72, 0.35) !important;
}

.filter-popover {
  position: absolute;
  top: calc(100% + 4px);
  left: 0.5rem;
  z-index: 999 !important;
  background: #ffffff !important;
  border: 1px solid #cbd5e1 !important;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.2), 0 8px 10px -6px rgba(0, 0, 0, 0.1) !important;
}

[data-theme="dark"] .filter-popover {
  background: #1e2530 !important;
  border-color: rgba(255, 255, 255, 0.15) !important;
}

.vyapar-sub-header {
  padding: 0.65rem 1.25rem !important;
}

.party-row-item {
  padding: 0.85rem 1.15rem !important;
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
}

[data-theme="dark"] .party-row-item {
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
}

.import-parties-card {
  padding: 0.75rem 0.85rem !important;
}

.credit-gov-card {
  transition: all 0.3s ease;
}

[data-theme="light"] .credit-gov-card {
  background: #ffffff !important;
  border-color: #e2e8f0 !important;
  box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.08) !important;
}

[data-theme="light"] .credit-gov-card .text-white {
  color: #0f172a !important;
}

[data-theme="light"] .credit-gov-card .bg-slate-900\/80 {
  background-color: #f8fafc !important;
  border-color: #e2e8f0 !important;
}

.party-action-popover {
  position: absolute !important;
  background-color: #ffffff !important;
  border: 1px solid #cbd5e1 !important;
  box-shadow: 0 10px 30px -5px rgba(0, 0, 0, 0.35), 0 8px 12px -6px rgba(0, 0, 0, 0.2) !important;
  z-index: 9999 !important;
  min-width: 150px !important;
  border-radius: 8px !important;
}

[data-theme="dark"] .party-action-popover,
.dark .party-action-popover {
  background-color: #1e2530 !important;
  border-color: #334155 !important;
  box-shadow: 0 10px 30px -5px rgba(0, 0, 0, 0.7) !important;
}

/* Global Interactive Mouse Cursor Pointer */
button,
a,
select,
input[type="checkbox"],
input[type="radio"],
.cursor-pointer,
.party-row-item,
.import-parties-card,
.vyapar-btn-add-party {
  cursor: pointer !important;
}

/* Mobile-only responsive behavior - on desktop both left & right panes are always visible */
.mobile-back-btn {
  display: none !important;
}

.party-left-pane {
  width: 380px !important;
  min-width: 320px !important;
  max-width: 420px !important;
}

.party-right-pane {
  flex: 1 !important;
  min-width: 0 !important;
}

@media (max-width: 768px) {
  .party-left-pane,
  .party-right-pane {
    width: 100% !important;
    min-width: 100% !important;
    max-width: 100% !important;
  }
  .party-left-pane.mobile-view-hidden,
  .party-right-pane.mobile-view-hidden {
    display: none !important;
  }
  .mobile-back-btn {
    display: inline-flex !important;
  }
}
</style>
