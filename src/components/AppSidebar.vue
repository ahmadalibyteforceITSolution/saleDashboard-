<template>
  <!-- Mobile Backdrop Overlay -->
  <div
    v-if="uiStore.isMobileSidebarOpen"
    class="sidebar-mobile-backdrop"
    @click="uiStore.closeMobileSidebar"
  ></div>

  <aside :class="['sidebar', { 'collapsed': isCollapsed, 'mobile-open': uiStore.isMobileSidebarOpen }]">
    <!-- Brand Logo Header -->
    <div class="sidebar-header">
      <div class="logo-box">
        <div class="logo-icon">
          <Layers class="icon-brand" />
        </div>
        <div v-if="!isCollapsed" class="logo-text">
          <span class="brand-title">Medical Equipment ERP</span>
          <span class="brand-subtitle">ENTERPRISE SYSTEM</span>
        </div>
      </div>
      <div class="header-actions">
        <button class="btn-collapse" @click="toggleCollapse" title="Toggle Sidebar">
          <ChevronLeft v-if="!isCollapsed" :size="18" />
          <ChevronRight v-else :size="18" />
        </button>
        <button class="btn-mobile-close" @click="uiStore.closeMobileSidebar" title="Close Menu" aria-label="Close Sidebar">
          <X :size="18" />
        </button>
      </div>
    </div>

    <!-- Navigation Links -->
    <nav class="sidebar-nav">
      <!-- 1. Home / Executive Dashboard -->
      <router-link
        to="/dashboard"
        class="nav-item"
        active-class="active"
        @click="uiStore.closeMobileSidebar"
      >
        <LayoutDashboard :size="18" class="nav-icon" />
        <span v-if="!isCollapsed" class="nav-label">Home</span>
      </router-link>

      <!-- 2. Parties / Customer & Vendor Ledger -->
      <router-link
        to="/customer-ledger"
        class="nav-item flex items-center justify-between"
        active-class="active"
        @click="uiStore.closeMobileSidebar"
      >
        <div class="flex items-center gap-3">
          <Users :size="18" class="nav-icon" />
          <span v-if="!isCollapsed" class="nav-label">Parties</span>
        </div>
        <div v-if="!isCollapsed" class="flex items-center gap-1.5">
          <span v-if="badgeCustomersCount > 0" class="badge badge-purple font-mono text-[9px] py-0 px-1">
            {{ badgeCustomersCount }}
          </span>
          <Plus
            :size="14"
            class="opacity-60 hover:opacity-100 cursor-pointer"
            @click.stop.prevent="uiStore.openAddPartyModal()"
            title="Add Customer / Party"
          />
        </div>
      </router-link>

      <!-- 3. Items / Inventory & Storage -->
      <router-link
        to="/inventory"
        class="nav-item flex items-center justify-between"
        active-class="active"
        @click="uiStore.closeMobileSidebar"
      >
        <div class="flex items-center gap-3">
          <Package :size="18" class="nav-icon" />
          <span v-if="!isCollapsed" class="nav-label">Items</span>
        </div>
        <div v-if="!isCollapsed" class="flex items-center gap-1.5">
          <span v-if="badgeLowStockCount > 0" class="badge badge-warning font-mono text-[9px] py-0 px-1">
            {{ badgeLowStockCount }}
          </span>
          <Plus
            :size="14"
            class="opacity-60 hover:opacity-100 cursor-pointer"
            @click.stop.prevent="uiStore.openAddEquipmentModal()"
            title="Add Equipment Item"
          />
        </div>
      </router-link>

      <!-- 4. Sale Section with Submenu Dropdown -->
      <div class="nav-group">
        <div
          class="nav-item flex items-center justify-between cursor-pointer"
          :class="{ 'active': route.path === '/sales' }"
          @click="toggleSaleMenu"
        >
          <div class="flex items-center gap-3">
            <Receipt :size="18" class="nav-icon" />
            <span v-if="!isCollapsed" class="nav-label">Sale</span>
          </div>
          <div v-if="!isCollapsed" class="flex items-center gap-1">
            <Plus :size="14" class="opacity-60 hover:opacity-100 cursor-pointer" @click.stop.prevent="uiStore.openSaleModal()" title="New Sales POS Invoice" />
            <ChevronDown :size="13" class="opacity-60 transition-transform duration-200" :class="{ 'rotate-180': isSaleMenuOpen }" />
          </div>
        </div>

        <div v-if="!isCollapsed && isSaleMenuOpen" class="sidebar-submenu">
          <button
            type="button"
            class="nav-subitem flex items-center justify-between w-full gap-1 flex-nowrap whitespace-nowrap overflow-hidden"
            :class="{ 'subitem-active': route.path === '/sales' && (!route.query.type || route.query.type === 'invoice') }"
            @click="router.push('/sales?type=invoice'); uiStore.closeMobileSidebar()"
          >
            <span class="truncate min-w-0 flex-1 text-left">Sales Invoices</span>
            <Plus :size="13" class="opacity-70 hover:opacity-100 cursor-pointer text-emerald-400 p-0.5 rounded hover:bg-emerald-950/60 shrink-0 ml-1" @click.stop.prevent="uiStore.openSaleModal()" title="New Sales POS Invoice" />
          </button>
          <button
            type="button"
            class="nav-subitem flex items-center justify-between w-full gap-1 flex-nowrap whitespace-nowrap overflow-hidden"
            :class="{ 'subitem-active': route.path === '/sales' && (route.query.type === 'estimate' || route.query.type === 'quotation') }"
            @click="router.push('/sales?type=estimate'); uiStore.closeMobileSidebar()"
          >
            <span class="truncate min-w-0 flex-1 text-left">Estimates / Quotations</span>
            <Plus :size="13" class="opacity-70 hover:opacity-100 cursor-pointer text-blue-400 p-0.5 rounded hover:bg-blue-950/60 shrink-0 ml-1" @click.stop.prevent="uiStore.openSaleModal({ orderType: 'Quotation' })" title="New Estimate / Quote" />
          </button>
          <button
            type="button"
            class="nav-subitem flex items-center justify-between w-full gap-1 flex-nowrap whitespace-nowrap overflow-hidden"
            :class="{ 'subitem-active': route.path === '/sales' && route.query.type === 'order' }"
            @click="router.push('/sales?type=order'); uiStore.closeMobileSidebar()"
          >
            <span class="truncate min-w-0 flex-1 text-left">Sale Orders</span>
            <Plus :size="13" class="opacity-70 hover:opacity-100 cursor-pointer text-purple-400 p-0.5 rounded hover:bg-purple-950/60 shrink-0 ml-1" @click.stop.prevent="uiStore.openSaleModal({ orderType: 'SalesOrder' })" title="New Sale Order" />
          </button>
          <button
            type="button"
            class="nav-subitem flex items-center justify-between w-full gap-1 flex-nowrap whitespace-nowrap overflow-hidden"
            :class="{ 'subitem-active': route.path === '/sales' && route.query.type === 'return' }"
            @click="router.push('/sales?type=return'); uiStore.closeMobileSidebar()"
          >
            <span class="flex items-center gap-1 min-w-0 flex-1 truncate whitespace-nowrap text-left">
              <span class="truncate">Sale Returns & Cr.</span>
            </span>
            <Plus :size="13" class="opacity-70 hover:opacity-100 cursor-pointer text-amber-400 p-0.5 rounded hover:bg-amber-950/60 shrink-0 ml-1" @click.stop.prevent="uiStore.openSaleReturnModal()" title="Process Sale Return" />
          </button>
          <button
            type="button"
            class="nav-subitem flex items-center justify-between w-full gap-1 flex-nowrap whitespace-nowrap overflow-hidden"
            :class="{ 'subitem-active': route.path === '/sales' && (route.query.type === 'paid_machines' || route.query.type === 'paid') }"
            @click="router.push('/sales?type=paid_machines'); uiStore.closeMobileSidebar()"
          >
            <span class="truncate min-w-0 flex-1 text-left">Paid Machines</span>
            <span v-if="badgePaidMachinesCount > 0" class="badge badge-success text-[9px] py-0 px-1 font-mono shrink-0">
              {{ badgePaidMachinesCount }}
            </span>
          </button>
          <button
            type="button"
            class="nav-subitem flex items-center justify-between w-full gap-1 flex-nowrap whitespace-nowrap overflow-hidden"
            :class="{ 'subitem-active': route.path === '/sales' && (route.query.type === 'unpaid_machines' || route.query.type === 'unpaid' || route.query.type === 'product_wise') }"
            @click="router.push('/sales?type=unpaid_machines'); uiStore.closeMobileSidebar()"
          >
            <span class="truncate min-w-0 flex-1 text-left">Unpaid Machines</span>
            <span v-if="badgeUnpaidMachinesCount > 0" class="badge badge-warning text-[9px] py-0 px-1 font-mono shrink-0">
              {{ badgeUnpaidMachinesCount }}
            </span>
          </button>
          <button
            type="button"
            class="nav-subitem flex items-center justify-between w-full gap-1 flex-nowrap whitespace-nowrap overflow-hidden"
            :class="{ 'subitem-active': route.path === '/sales' && (route.query.type === 'payment' || route.query.type === 'in') }"
            @click="router.push('/sales?type=payment'); uiStore.closeMobileSidebar()"
          >
            <span class="flex items-center gap-1 min-w-0 flex-1 truncate whitespace-nowrap text-left">
              <span class="truncate">Payment In & Out</span>
              <span class="badge badge-success text-[7.5px] py-0 px-1 font-mono shrink-0">Receipt</span>
            </span>
            <Plus :size="13" class="opacity-70 hover:opacity-100 cursor-pointer text-emerald-400 p-0.5 rounded hover:bg-emerald-950/60 shrink-0 ml-1" @click.stop.prevent="uiStore.openPaymentInModal()" title="Record Payment In" />
          </button>
          <button
            type="button"
            class="nav-subitem flex items-center justify-between w-full gap-1 flex-nowrap whitespace-nowrap overflow-hidden"
            :class="{ 'subitem-active': route.path === '/sales' && route.query.type === 'reminders' }"
            @click="router.push('/sales?type=reminders'); uiStore.closeMobileSidebar()"
          >
            <span class="truncate min-w-0 flex-1 text-left">30-Day Reminders</span>
            <span v-if="badgeOverdueInvoicesCount > 0" class="badge badge-warning text-[9px] py-0 px-1 font-mono shrink-0">
              {{ badgeOverdueInvoicesCount }}
            </span>
          </button>
          <button
            type="button"
            class="nav-subitem flex items-center justify-between w-full gap-1 flex-nowrap whitespace-nowrap overflow-hidden"
            :class="{ 'subitem-active': route.path === '/sales' && route.query.type === 'credit' }"
            @click="router.push('/sales?type=credit'); uiStore.closeMobileSidebar()"
          >
            <span class="truncate min-w-0 flex-1 text-left">Credit Control & Locks</span>
            <span v-if="badgeLockedCustomersCount > 0" class="badge badge-danger text-[9px] py-0 px-1 font-mono shrink-0">
              {{ badgeLockedCustomersCount }}
            </span>
          </button>
          <button
            type="button"
            class="nav-subitem flex items-center justify-between w-full gap-1 flex-nowrap whitespace-nowrap overflow-hidden"
            :class="{ 'subitem-active': route.path === '/sales' && route.query.type === 'bl_closing' }"
            @click="router.push('/sales?type=bl_closing'); uiStore.closeMobileSidebar()"
          >
            <span class="truncate min-w-0 flex-1 text-left">BL Closing (17-Col)</span>
          </button>
          <button
            type="button"
            class="nav-subitem flex items-center justify-between w-full gap-1 flex-nowrap whitespace-nowrap overflow-hidden"
            @click="uiStore.openDeliveryChallanModal(); uiStore.closeMobileSidebar()"
          >
            <span class="flex items-center gap-1 min-w-0 flex-1 truncate whitespace-nowrap text-left">
              <span class="truncate">Delivery Challan</span>
              <span class="badge badge-info text-[7.5px] py-0 px-1 font-mono shrink-0">Dispatch</span>
            </span>
            <Plus :size="13" class="opacity-70 hover:opacity-100 cursor-pointer text-teal-400 p-0.5 rounded hover:bg-teal-950/60 shrink-0 ml-1" @click.stop.prevent="uiStore.openDeliveryChallanModal()" title="Create Delivery Challan" />
          </button>
        </div>
      </div>

      <!-- 5. Purchase Section with Submenu Dropdown -->
      <div class="nav-group">
        <div
          class="nav-item flex items-center justify-between cursor-pointer"
          :class="{ 'active': route.path === '/purchasing' }"
          @click="togglePurchaseMenu"
        >
          <div class="flex items-center gap-3">
            <ShoppingCart :size="18" class="nav-icon" />
            <span v-if="!isCollapsed" class="nav-label">Purchase</span>
          </div>
          <div v-if="!isCollapsed" class="flex items-center gap-1">
            <Plus :size="14" class="opacity-60 hover:opacity-100" @click.stop="uiStore.openPurchaseModal(); uiStore.closeMobileSidebar()" />
            <ChevronDown :size="13" class="opacity-60 transition-transform duration-200" :class="{ 'rotate-180': isPurchaseMenuOpen }" />
          </div>
        </div>

        <div v-if="!isCollapsed && isPurchaseMenuOpen" class="sidebar-submenu">
          <button
            type="button"
            class="nav-subitem flex items-center justify-between w-full gap-1 flex-nowrap whitespace-nowrap overflow-hidden"
            :class="{ 'subitem-active': route.path === '/purchasing' && (!route.query.type || route.query.type === 'bills') }"
            @click="router.push('/purchasing'); uiStore.closeMobileSidebar()"
          >
            <span class="flex items-center gap-1 min-w-0 flex-1 truncate whitespace-nowrap text-left">
              <span class="truncate">Purchase List</span>
              <span class="badge badge-info text-[7.5px] py-0 px-1 font-mono shrink-0">BL</span>
            </span>
            <Plus :size="13" class="opacity-70 hover:opacity-100 cursor-pointer text-teal-400 p-0.5 rounded hover:bg-teal-950/60 shrink-0 ml-1" @click.stop.prevent="uiStore.openPurchaseModal()" title="Record Purchase Bill" />
          </button>
          <button
            type="button"
            class="nav-subitem flex items-center justify-between w-full gap-1 flex-nowrap whitespace-nowrap overflow-hidden"
            @click="router.push('/purchasing'); uiStore.closeMobileSidebar()"
          >
            <span class="truncate min-w-0 flex-1 text-left">BL Closing & 17-Col</span>
          </button>
          <button
            type="button"
            class="nav-subitem flex items-center justify-between w-full gap-1 flex-nowrap whitespace-nowrap overflow-hidden"
            :class="{ 'subitem-active': route.path === '/payments' && route.query.type === 'out' }"
            @click="uiStore.openPaymentOutModal(); uiStore.closeMobileSidebar()"
          >
            <span class="flex items-center gap-1 min-w-0 flex-1 truncate whitespace-nowrap text-left">
              <span class="truncate">Payment Out</span>
              <span class="badge badge-danger text-[7.5px] py-0 px-1 font-mono shrink-0">Disburse</span>
            </span>
            <Plus :size="13" class="opacity-70 hover:opacity-100 cursor-pointer text-rose-400 p-0.5 rounded hover:bg-rose-950/60 shrink-0 ml-1" @click.stop.prevent="uiStore.openPaymentOutModal()" title="Record Payment Out" />
          </button>
          <button
            type="button"
            class="nav-subitem flex items-center justify-between w-full gap-1 flex-nowrap whitespace-nowrap overflow-hidden"
            :class="{ 'subitem-active': (route.path === '/purchasing' || route.path === '/purchases') && (route.query.type === 'return' || route.query.tab === 'returns') }"
            @click="router.push('/purchasing?type=return'); uiStore.closeMobileSidebar()"
          >
            <span class="flex items-center gap-1 min-w-0 flex-1 truncate whitespace-nowrap text-left">
              <span class="truncate">Purchase Return / Dr. Note</span>
            </span>
            <Plus :size="13" class="opacity-70 hover:opacity-100 cursor-pointer text-cyan-400 p-0.5 rounded hover:bg-cyan-950/60 shrink-0 ml-1" @click.stop.prevent="router.push('/purchasing?type=return&action=new'); uiStore.closeMobileSidebar()" title="Process Purchase Return" />
          </button>
        </div>
      </div>

      <!-- 6. Workshop, Warranty & Services -->
      <div class="nav-group">
        <div
          class="nav-item flex items-center justify-between cursor-pointer"
          :class="{ 'active': route.path === '/workshop' }"
          @click="toggleWorkshopMenu"
        >
          <div class="flex items-center gap-3">
            <Wrench :size="18" class="nav-icon" />
            <span v-if="!isCollapsed" class="nav-label">Workshop & Warranty</span>
          </div>
          <div v-if="!isCollapsed" class="flex items-center gap-1.5">
            <span v-if="badgeWorkshopJobsCount > 0" class="badge badge-info font-mono text-[9px] py-0 px-1">
              {{ badgeWorkshopJobsCount }}
            </span>
            <Plus :size="14" class="opacity-60 hover:opacity-100 cursor-pointer" title="Create New Job Card" @click.stop="router.push('/workshop?tab=jobs&action=new'); uiStore.closeMobileSidebar()" />
            <ChevronDown :size="13" class="opacity-60 transition-transform duration-200" :class="{ 'rotate-180': isWorkshopMenuOpen }" />
          </div>
        </div>

        <div v-if="!isCollapsed && isWorkshopMenuOpen" class="sidebar-submenu">
          <button
            type="button"
            class="nav-subitem"
            :class="{ 'subitem-active': route.path === '/workshop' && (!route.query.tab || route.query.tab === 'dashboard') }"
            @click="router.push('/workshop?tab=dashboard'); uiStore.closeMobileSidebar()"
          >
            <span>Workshop Dashboard</span>
          </button>
          <button
            type="button"
            class="nav-subitem"
            :class="{ 'subitem-active': route.path === '/workshop' && (route.query.tab === 'jobs' || route.query.tab === 'claims') }"
            @click="router.push('/workshop?tab=jobs'); uiStore.closeMobileSidebar()"
          >
            <span class="flex items-center justify-between w-full">
              <span>Customer Job Cards</span>
              <span v-if="badgeWorkshopJobsCount > 0" class="badge badge-info text-[9px] py-0 px-1 font-mono">
                {{ badgeWorkshopJobsCount }}
              </span>
            </span>
          </button>
          <button
            type="button"
            class="nav-subitem"
            :class="{ 'subitem-active': route.path === '/workshop' && (route.query.tab === 'inventory' || route.query.tab === 'parts') }"
            @click="router.push('/workshop?tab=inventory'); uiStore.closeMobileSidebar()"
          >
            <span class="flex items-center justify-between w-full">
              <span>Workshop Spare Parts</span>
              <span v-if="badgeWorkshopSparePartsCount > 0" class="badge badge-neutral text-[9px] py-0 px-1 font-mono">
                {{ badgeWorkshopSparePartsCount }}
              </span>
            </span>
          </button>
          <button
            type="button"
            class="nav-subitem"
            :class="{ 'subitem-active': route.path === '/workshop' && route.query.tab === 'inward' }"
            @click="router.push('/workshop?tab=inward'); uiStore.closeMobileSidebar()"
          >
            <span class="flex items-center justify-between w-full">
              <span>China Parts Inward</span>
              <span v-if="badgeWorkshopInwardCount > 0" class="badge badge-warning text-[9px] py-0 px-1 font-mono">
                {{ badgeWorkshopInwardCount }}
              </span>
            </span>
          </button>

          <button
            type="button"
            class="nav-subitem"
            :class="{ 'subitem-active': route.path === '/workshop' && route.query.tab === 'payments' }"
            @click="router.push('/workshop?tab=payments'); uiStore.closeMobileSidebar()"
          >
            <span class="flex items-center justify-between w-full">
              <span>Workshop Payments & Ledger</span>
              <span class="badge badge-success text-[9px] py-0 px-1 font-mono">Ledger</span>
            </span>
          </button>
          <button
            type="button"
            class="nav-subitem"
            :class="{ 'subitem-active': route.path === '/workshop' && (route.query.tab === 'history' || route.query.tab === 'replacement') }"
            @click="router.push('/workshop?tab=history'); uiStore.closeMobileSidebar()"
          >
            <span>360° Machine History</span>
          </button>
          <button
            type="button"
            class="nav-subitem"
            :class="{ 'subitem-active': route.path === '/workshop' && route.query.tab === 'reports' }"
            @click="router.push('/workshop?tab=reports'); uiStore.closeMobileSidebar()"
          >
            <span>Reports & Technicians</span>
          </button>
          <button
            type="button"
            class="nav-subitem"
            :class="{ 'subitem-active': route.path === '/workshop' && (route.query.tab === 'warranties' || route.query.tab === 'warranty') }"
            @click="router.push('/workshop?tab=warranties'); uiStore.closeMobileSidebar()"
          >
            <span class="flex items-center justify-between w-full">
              <span>Warranty Registry</span>
              <span v-if="badgeWarrantyClaimsCount > 0" class="badge badge-warning text-[9px] py-0 px-1 font-mono">
                {{ badgeWarrantyClaimsCount }}
              </span>
            </span>
          </button>
        </div>
      </div>

      <!-- 7. Complete Expense Management Module (Collapsible Submenu) -->
      <div>
        <div
          class="nav-item group cursor-pointer justify-between"
          :class="{ 'active': route.path === '/expenses' || (route.path === '/payments' && route.query.type === 'expenses') }"
          @click="toggleExpenseMenu"
        >
          <div class="flex items-center gap-3">
            <CreditCard :size="18" class="nav-icon" />
            <span v-if="!isCollapsed" class="nav-label">Expense Module</span>
          </div>
          <div v-if="!isCollapsed" class="flex items-center gap-1.5">
            <span
              v-if="badgeExpensesCount > 0"
              class="badge badge-info font-mono text-[9px] py-0 px-1"
            >
              {{ badgeExpensesCount }}
            </span>
            <span
              v-else-if="(dataStore.pendingApprovalExpenses?.length || 0) + (dataStore.pendingReimbursements?.length || 0) > 0"
              class="badge badge-warning text-[9px] py-0 px-1 font-mono"
              title="Pending approvals & reimbursements"
            >
              {{ (dataStore.pendingApprovalExpenses?.length || 0) + (dataStore.pendingReimbursements?.length || 0) }}
            </span>
            <Plus
              :size="14"
              class="opacity-60 hover:opacity-100 cursor-pointer"
              title="Record New Expense"
              @click.stop="router.push('/expenses?tab=expenses&action=new'); uiStore.closeMobileSidebar()"
            />
            <ChevronDown
              :size="13"
              class="opacity-60 transition-transform duration-200"
              :class="{ 'rotate-180': isExpenseMenuOpen }"
            />
          </div>
        </div>

        <div v-if="!isCollapsed && isExpenseMenuOpen" class="sidebar-submenu">
          <button
            type="button"
            class="nav-subitem"
            :class="{ 'subitem-active': route.path === '/expenses' && (!route.query.tab || route.query.tab === 'expenses') }"
            @click="router.push('/expenses?tab=expenses'); uiStore.closeMobileSidebar()"
          >
            <span class="flex items-center justify-between w-full">
              <span>Expenses Register</span>
              <span v-if="badgeExpensesCount > 0" class="badge badge-neutral text-[9px] py-0 px-1 font-mono">
                {{ badgeExpensesCount }}
              </span>
            </span>
          </button>

          <button
            type="button"
            class="nav-subitem"
            :class="{ 'subitem-active': route.path === '/expenses' && route.query.tab === 'tours' }"
            @click="router.push('/expenses?tab=tours'); uiStore.closeMobileSidebar()"
          >
            <span class="flex items-center justify-between w-full">
              <span>Tours & Visits Hub</span>
              <span v-if="badgeExpenseToursCount > 0" class="badge badge-info text-[9px] py-0 px-1 font-mono">
                {{ badgeExpenseToursCount }}
              </span>
            </span>
          </button>

          <button
            type="button"
            class="nav-subitem"
            :class="{ 'subitem-active': route.path === '/expenses' && route.query.tab === 'reimbursements' }"
            @click="router.push('/expenses?tab=reimbursements'); uiStore.closeMobileSidebar()"
          >
            <span class="flex items-center justify-between w-full">
              <span>Employee Reimbursements</span>
              <span v-if="(dataStore.pendingReimbursements?.length || 0) > 0" class="badge badge-warning text-[9px] py-0 px-1 font-mono">
                {{ dataStore.pendingReimbursements.length }}
              </span>
            </span>
          </button>

          <button
            type="button"
            class="nav-subitem"
            :class="{ 'subitem-active': route.path === '/expenses' && route.query.tab === 'categories' }"
            @click="router.push('/expenses?tab=categories'); uiStore.closeMobileSidebar()"
          >
            <span class="flex items-center justify-between w-full">
              <span>Categories & Predefined</span>
              <span v-if="(dataStore.expenseCategories?.length || 0) > 0" class="badge badge-neutral text-[9px] py-0 px-1 font-mono">
                {{ dataStore.expenseCategories.length }}
              </span>
            </span>
          </button>

          <button
            type="button"
            class="nav-subitem"
            :class="{ 'subitem-active': route.path === '/expenses' && route.query.tab === 'reports' }"
            @click="router.push('/expenses?tab=reports'); uiStore.closeMobileSidebar()"
          >
            <span class="flex items-center justify-between w-full">
              <span>Reports & Analytics</span>
              <span class="badge badge-success text-[9px] py-0 px-1 font-mono">Analytics</span>
            </span>
          </button>
        </div>
      </div>

      <!-- 8. Cash & Bank / Liquidity Accounts -->
      <router-link
        to="/cash-bank"
        class="nav-item"
        active-class="active"
        @click="uiStore.closeMobileSidebar"
      >
        <Landmark :size="18" class="nav-icon" />
        <span v-if="!isCollapsed" class="nav-label">Cash & Bank</span>
      </router-link>

      <!-- 9. Serial Number Registry -->
      <router-link
        to="/serials"
        class="nav-item"
        active-class="active"
        @click="uiStore.closeMobileSidebar"
      >
        <QrCode :size="18" class="nav-icon" />
        <span v-if="!isCollapsed" class="nav-label">Serial Registry</span>
      </router-link>

      <!-- 10. 360° Universal Machine Search -->
      <router-link
        to="/universal-search"
        class="nav-item"
        active-class="active"
        @click="uiStore.closeMobileSidebar"
      >
        <Search :size="18" class="nav-icon text-cyan-400" />
        <span v-if="!isCollapsed" class="nav-label font-bold text-cyan-300">Universal Search</span>
      </router-link>

      <!-- 11. Reports & Analytics Section with Submenu Dropdown -->
      <div class="nav-group">
        <div
          class="nav-item flex items-center justify-between cursor-pointer"
          :class="{ 'active': isReportsActive }"
          @click="toggleReportsMenu"
        >
          <div class="flex items-center gap-3">
            <TrendingUp :size="18" class="nav-icon" />
            <span v-if="!isCollapsed" class="nav-label">Reports</span>
          </div>
          <div v-if="!isCollapsed" class="flex items-center gap-1">
            <ChevronDown :size="13" class="opacity-60 transition-transform duration-200" :class="{ 'rotate-180': isReportsMenuOpen }" />
          </div>
        </div>

        <div v-if="!isCollapsed && isReportsMenuOpen" class="sidebar-submenu">
          <button
            type="button"
            class="nav-subitem"
            :class="{ 'subitem-active': route.path === '/analytics' && (!route.query.report || route.query.report === 'overview') }"
            @click="router.push('/analytics'); uiStore.closeMobileSidebar()"
          >
            <span>Overview & Charts</span>
          </button>
          <button
            type="button"
            class="nav-subitem"
            :class="{ 'subitem-active': route.path === '/analytics' && route.query.report === 'sales' }"
            @click="router.push('/analytics?report=sales'); uiStore.closeMobileSidebar()"
          >
            <span class="flex items-center justify-between w-full">
              <span>Sales & Invoices Report</span>
              <span class="badge badge-primary text-[9px] py-0 px-1 font-mono">{{ badgeSalesInvoicesCount }}</span>
            </span>
          </button>
          <button
            type="button"
            class="nav-subitem"
            :class="{ 'subitem-active': route.path === '/analytics' && route.query.report === 'payment_in' }"
            @click="router.push('/analytics?report=payment_in'); uiStore.closeMobileSidebar()"
          >
            <span class="flex items-center justify-between w-full">
              <span>Payment In Collections</span>
              <span class="badge badge-success text-[9px] py-0 px-1 font-mono">{{ badgePaymentReceiptsCount }}</span>
            </span>
          </button>
          <button
            type="button"
            class="nav-subitem"
            :class="{ 'subitem-active': route.path === '/analytics' && route.query.report === 'payment_out' }"
            @click="router.push('/analytics?report=payment_out'); uiStore.closeMobileSidebar()"
          >
            <span class="flex items-center justify-between w-full">
              <span>Payment Out / Expenses</span>
              <span class="badge badge-warning text-[9px] py-0 px-1 font-mono">{{ badgePaymentOutCount }}</span>
            </span>
          </button>
          <button
            type="button"
            class="nav-subitem"
            :class="{ 'subitem-active': route.path === '/analytics' && route.query.report === 'inventory' }"
            @click="router.push('/analytics?report=inventory'); uiStore.closeMobileSidebar()"
          >
            <span class="flex items-center justify-between w-full">
              <span>Stock & Inventory Valuation</span>
              <span class="badge badge-info text-[9px] py-0 px-1 font-mono">{{ badgeProductsCount }}</span>
            </span>
          </button>
          <button
            type="button"
            class="nav-subitem"
            :class="{ 'subitem-active': route.path === '/analytics' && route.query.report === 'credit' }"
            @click="router.push('/analytics?report=credit'); uiStore.closeMobileSidebar()"
          >
            <span class="flex items-center justify-between w-full">
              <span>Customer Credit & Aging</span>
              <span class="badge badge-purple text-[9px] py-0 px-1 font-mono">{{ badgeCustomersCount }}</span>
            </span>
          </button>
          <button
            type="button"
            class="nav-subitem"
            :class="{ 'subitem-active': route.path === '/analytics' && route.query.report === 'containers' }"
            @click="router.push('/analytics?report=containers'); uiStore.closeMobileSidebar()"
          >
            <span class="flex items-center justify-between w-full">
              <span>Containers & Import BLs</span>
              <span class="badge badge-neutral text-[9px] py-0 px-1 font-mono">{{ badgeContainersCount }}</span>
            </span>
          </button>
          <button
            type="button"
            class="nav-subitem"
            :class="{ 'subitem-active': route.path === '/analytics' && route.query.report === 'serials' }"
            @click="router.push('/analytics?report=serials'); uiStore.closeMobileSidebar()"
          >
            <span class="flex items-center justify-between w-full">
              <span>Machine Serial Registry</span>
              <span class="badge badge-danger text-[9px] py-0 px-1 font-mono">{{ badgeSerialsCount }}</span>
            </span>
          </button>
          <button
            type="button"
            class="nav-subitem"
            :class="{ 'subitem-active': route.path === '/analytics' && route.query.report === 'profit' }"
            @click="router.push('/analytics?report=profit'); uiStore.closeMobileSidebar()"
          >
            <span>Executive P&L / Profit</span>
          </button>
        </div>
      </div>

      <!-- 12. SuperAdmin Center (Level 4 ONLY) -->
      <router-link
        v-if="authStore.canSeeSuperAdmin"
        to="/superadmin"
        class="nav-item nav-superadmin"
        active-class="active"
        @click="uiStore.closeMobileSidebar"
      >
        <Crown :size="18" class="nav-icon crown-icon" />
        <span v-if="!isCollapsed" class="nav-label">SuperAdmin HQ</span>
        <span v-if="!isCollapsed" class="badge badge-purple font-mono text-[9px]">L4</span>
      </router-link>

      <!-- 13. Backup & Recycle Bin Module (As requested) -->
      <router-link
        to="/backup-recycle-bin"
        class="nav-item nav-backup"
        active-class="active"
        @click="uiStore.closeMobileSidebar"
      >
        <ArchiveRestore :size="18" class="nav-icon text-cyan-500 dark:text-cyan-400" />
        <span v-if="!isCollapsed" class="nav-label">Backup & Recycle Bin</span>
        <span
          v-if="!isCollapsed && ((dataStore.recycleBinItems?.length || 0) + (dataStore.backupSnapshots?.length || 0)) > 0"
          class="badge badge-info font-mono text-[9px] px-1.5 py-0.5"
          title="Active Backups & Trash Records"
        >
          {{ (dataStore.recycleBinItems?.length || 0) + (dataStore.backupSnapshots?.length || 0) }}
        </span>
      </router-link>

      <!-- 14. Shortcuts & Hotkeys Drawer Toggle -->
      <button
        type="button"
        class="nav-item flex items-center justify-between cursor-pointer w-full text-left"
        :class="{ 'active': shortcutStore.isShortcutsSidebarOpen }"
        @click="shortcutStore.toggleShortcutsSidebar(); uiStore.closeMobileSidebar()"
        title="Open Hotkeys & Command Hub (Ctrl + /)"
      >
        <div class="flex items-center gap-3">
          <Zap :size="18" class="nav-icon text-amber-400" />
          <span v-if="!isCollapsed" class="nav-label font-semibold text-amber-300">Shortcuts & Hotkeys</span>
        </div>
        <kbd v-if="!isCollapsed" class="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-mono text-amber-300 font-bold border border-slate-700">
          Ctrl + /
        </kbd>
      </button>
    </nav>

    <!-- Sidebar Footer with Logout & User Info (Mobile Sidebar Only: md:hidden) -->
    <div class="sidebar-footer md:hidden mt-auto border-t border-slate-200 dark:border-slate-800 p-3 bg-slate-50/95 dark:bg-slate-900/95 shrink-0">
      <div class="flex items-center gap-2.5 mb-2.5 px-2 py-1.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 shadow-xs">
        <div class="w-8 h-8 rounded-full bg-emerald-600 border border-white/30 flex items-center justify-center text-white text-xs font-black shrink-0 shadow-xs">
          {{ (authStore.user?.name || 'U').charAt(0).toUpperCase() }}
        </div>
        <div class="min-w-0 flex-1">
          <div class="text-xs font-bold text-slate-800 dark:text-slate-100 truncate leading-snug">{{ authStore.user?.name || 'User' }}</div>
          <div class="text-[10px] text-teal-600 dark:text-teal-400 font-mono font-bold leading-tight">{{ authStore.userBranch || 'Lahore' }}</div>
        </div>
      </div>

      <button
        type="button"
        @click="handleLogout"
        class="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 dark:bg-rose-950/60 dark:hover:bg-rose-900/80 border border-rose-400/40 dark:border-rose-800/60 text-rose-600 dark:text-rose-300 font-bold text-xs transition-colors cursor-pointer shadow-xs"
        title="Log out of system"
      >
        <LogOut :size="14" class="text-rose-500 shrink-0" />
        <span>Logout</span>
      </button>
    </div>

  </aside>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useDataStore } from '@/stores/dataStore'
import { useUiStore } from '@/stores/uiStore'
import { useShortcutStore } from '@/stores/shortcutStore'
import {
  Layers,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  LayoutDashboard,
  Crown,
  Package,
  QrCode,
  ShoppingCart,
  Truck,
  TrendingUp,
  Search,
  FileText,
  DollarSign,
  Sun,
  Moon,
  LogOut,
  User,
  UserCog,
  Calculator,
  ShoppingBag,
  ChevronDown,
  Users,
  Receipt,
  CreditCard,
  Landmark,
  Plus,
  RefreshCw,
  Wrench,
  ArchiveRestore,
  Zap,
  X
} from 'lucide-vue-next'
import { computed } from 'vue'

const authStore = useAuthStore()
const dataStore = useDataStore()
const uiStore = useUiStore()
const shortcutStore = useShortcutStore()
const router = useRouter()
const route = useRoute()

// ── Active Branch Scope for Sidebar Badges ───────────────────
const sidebarActiveBranch = computed(() => {
  if (!authStore.isSuperAdmin) {
    return (authStore.userBranch || 'Lahore').toLowerCase()
  }
  const filter = dataStore.activeBranchFilter?.value || dataStore.activeBranchFilter || ''
  if (!filter || filter === 'All' || filter === 'ALL' || filter.includes('All')) {
    return 'all'
  }
  return String(filter).trim().toLowerCase()
})

function matchesSidebarBranch(itemBranch) {
  const active = sidebarActiveBranch.value
  if (active === 'all') return true
  const b = String(itemBranch || 'Peshawar').trim().toLowerCase()
  return b === active || b.includes(active) || active.includes(b)
}

// ── Branch-isolated badge counts (strictly reactive to selected/user branch) ──
const badgeWorkshopJobsCount = computed(() => {
  return (dataStore.workshopJobCards || []).filter(j => matchesSidebarBranch(j.branch)).length
})

const badgeWorkshopSparePartsCount = computed(() => {
  return (dataStore.workshopSpareParts || []).filter(p => matchesSidebarBranch(p.branch || p.allocationCity)).length
})

const badgeWorkshopInwardCount = computed(() => {
  return (dataStore.workshopPartsInward || []).filter(i => matchesSidebarBranch(i.branch || i.destinationDepot)).length
})

const badgeWarrantyClaimsCount = computed(() => {
  return (dataStore.warrantyClaims || []).filter(c => matchesSidebarBranch(c.branch)).length
})

const badgeExpensesCount = computed(() => {
  return (dataStore.expenses || []).filter(e => matchesSidebarBranch(e.branch)).length
})

const badgeExpenseToursCount = computed(() => {
  return (dataStore.expenseTours || []).filter(t => matchesSidebarBranch(t.branch)).length
})

const badgeSalesInvoicesCount = computed(() => {
  return (dataStore.salesInvoices || []).filter(s => matchesSidebarBranch(s.branch)).length
})

const badgePaidMachinesCount = computed(() => {
  return (dataStore.productWisePayments || []).filter(
    item => matchesSidebarBranch(item.branch) && item.paymentStatus === 'Paid'
  ).length
})

const badgeUnpaidMachinesCount = computed(() => {
  return (dataStore.productWisePayments || []).filter(
    item => matchesSidebarBranch(item.branch) && item.paymentStatus !== 'Paid'
  ).length
})

const badgeOverdueInvoicesCount = computed(() => {
  return (dataStore.overdueInvoices || []).filter(inv => matchesSidebarBranch(inv.branch)).length
})

const badgeLockedCustomersCount = computed(() => {
  return (dataStore.customers || []).filter(c => matchesSidebarBranch(c.branch) && c.creditLock).length
})

const badgePaymentReceiptsCount = computed(() => {
  return (dataStore.paymentReceipts || []).filter(r => matchesSidebarBranch(r.branch)).length
})

const badgePaymentOutCount = computed(() => {
  return (dataStore.paymentOutVouchers || []).filter(v => matchesSidebarBranch(v.branch)).length
})

const badgeCustomersCount = computed(() => {
  return (dataStore.customers || []).filter(c => matchesSidebarBranch(c.branch)).length
})

const badgeContainersCount = computed(() => {
  return (dataStore.containers || []).filter(c => matchesSidebarBranch(c.destinationCity || c.branch)).length
})

const badgeSerialsCount = computed(() => {
  return (dataStore.serials || []).filter(s => matchesSidebarBranch(s.allocationCity || s.branch)).length
})

const badgeProductsCount = computed(() => {
  // Stock shows all branches as per user requirement "make sure stoke show all branch"
  return (dataStore.products || []).length
})

const badgeLowStockCount = computed(() => {
  return (dataStore.lowStockProducts || []).length
})

const isCollapsed = ref(false)
const isReportsMenuOpen = ref(route.path === '/analytics')
const isSaleMenuOpen = ref(route.path.startsWith('/sales'))
const isPurchaseMenuOpen = ref(route.path.startsWith('/purchasing'))
const isWorkshopMenuOpen = ref(route.path.startsWith('/workshop'))
const isExpenseMenuOpen = ref(route.path.startsWith('/expenses'))

function toggleExpenseMenu() {
  if (isCollapsed.value) {
    isCollapsed.value = false
    isExpenseMenuOpen.value = true
  } else {
    isExpenseMenuOpen.value = !isExpenseMenuOpen.value
  }
  if (isExpenseMenuOpen.value) {
    isSaleMenuOpen.value = false
    isPurchaseMenuOpen.value = false
    isWorkshopMenuOpen.value = false
    isReportsMenuOpen.value = false
  }
}

function toggleWorkshopMenu() {
  if (isCollapsed.value) {
    isCollapsed.value = false
    isWorkshopMenuOpen.value = true
  } else {
    isWorkshopMenuOpen.value = !isWorkshopMenuOpen.value
  }
  if (isWorkshopMenuOpen.value) {
    isSaleMenuOpen.value = false
    isPurchaseMenuOpen.value = false
    isExpenseMenuOpen.value = false
    isReportsMenuOpen.value = false
  }
}

function isSubitemActive(path, typeQuery) {
  if (route.path !== path) return false
  if (!typeQuery) {
    return !route.query.type
  }
  return route.query.type === typeQuery
}

const isReportsActive = computed(() => {
  return route.path === '/analytics'
})

function toggleSaleMenu() {
  if (isCollapsed.value) {
    isCollapsed.value = false
    isSaleMenuOpen.value = true
  } else {
    isSaleMenuOpen.value = !isSaleMenuOpen.value
  }
  if (isSaleMenuOpen.value) {
    isPurchaseMenuOpen.value = false
    isWorkshopMenuOpen.value = false
    isExpenseMenuOpen.value = false
    isReportsMenuOpen.value = false
  }
}

function togglePurchaseMenu() {
  if (isCollapsed.value) {
    isCollapsed.value = false
    isPurchaseMenuOpen.value = true
  } else {
    isPurchaseMenuOpen.value = !isPurchaseMenuOpen.value
  }
  if (isPurchaseMenuOpen.value) {
    isSaleMenuOpen.value = false
    isWorkshopMenuOpen.value = false
    isExpenseMenuOpen.value = false
    isReportsMenuOpen.value = false
  }
}

function toggleReportsMenu() {
  if (isCollapsed.value) {
    isCollapsed.value = false
    isReportsMenuOpen.value = true
  } else {
    isReportsMenuOpen.value = !isReportsMenuOpen.value
  }
  if (isReportsMenuOpen.value) {
    isSaleMenuOpen.value = false
    isPurchaseMenuOpen.value = false
    isWorkshopMenuOpen.value = false
    isExpenseMenuOpen.value = false
  }
  if (route.path !== '/analytics') {
    router.push('/analytics')
  }
}

watch(() => route.path, () => {
  uiStore.closeMobileSidebar()
  if (route.path.startsWith('/sales')) {
    isSaleMenuOpen.value = true
  } else if (route.path.startsWith('/purchasing')) {
    isPurchaseMenuOpen.value = true
  } else if (route.path.startsWith('/workshop')) {
    isWorkshopMenuOpen.value = true
  } else if (route.path.startsWith('/expenses')) {
    isExpenseMenuOpen.value = true
  } else if (route.path === '/analytics') {
    isReportsMenuOpen.value = true
  }
})

function handleViewportResize() {
  const mobile = window.innerWidth <= 1024
  if (mobile) {
    isCollapsed.value = false
  } else if (uiStore.isMobileSidebarOpen) {
    uiStore.closeMobileSidebar()
  }
}

function handleEscapeKey(e) {
  if (e.key === 'Escape' && uiStore.isMobileSidebarOpen) {
    uiStore.closeMobileSidebar()
  }
}

watch(() => uiStore.isMobileSidebarOpen, (isOpen) => {
  if (isOpen) {
    isCollapsed.value = false
  }
})

onMounted(() => {
  handleViewportResize()
  window.addEventListener('resize', handleViewportResize)
  window.addEventListener('keydown', handleEscapeKey)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleViewportResize)
  window.removeEventListener('keydown', handleEscapeKey)
})

function toggleCollapse() {
  if (window.innerWidth <= 1024) {
    uiStore.closeMobileSidebar()
    return
  }
  isCollapsed.value = !isCollapsed.value
}

async function handleLogout() {
  uiStore.closeMobileSidebar()
  await authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.sidebar {
  width: 268px;
  background: var(--bg-dark-800);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100dvh;
  flex-shrink: 0;
  position: relative;
  z-index: 100;
  transition: width 0.22s cubic-bezier(0.4, 0, 0.2, 1), transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}

.sidebar.collapsed {
  width: 76px;
}

.sidebar-header {
  padding: 0.85rem 0.9rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  border-bottom: 1px solid var(--border-line);
  flex-shrink: 0;
}

.sidebar.collapsed .sidebar-header {
  flex-direction: column;
  justify-content: center;
  padding: 0.75rem 0.5rem;
  gap: 0.5rem;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  flex-shrink: 0;
}

.logo-box {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  min-width: 0;
  flex: 1;
}

.sidebar.collapsed .logo-box {
  flex: 0 0 auto;
  justify-content: center;
}

.logo-icon {
  width: 38px;
  height: 38px;
  border-radius: var(--radius-md);
  background: linear-gradient(135deg, var(--primary), var(--secondary));
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 4px 14px var(--primary-glow);
  flex-shrink: 0;
}

.logo-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.brand-title {
  font-family: var(--font-heading);
  font-weight: 800;
  font-size: 0.92rem;
  letter-spacing: 0.02em;
  color: var(--text-main);
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.brand-subtitle {
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  color: var(--primary);
  margin-top: 2px;
  white-space: nowrap;
}

.btn-collapse,
.btn-mobile-close {
  background: rgba(15, 23, 42, 0.06);
  border: 1px solid var(--border-color);
  color: var(--text-subtle);
  width: 32px;
  height: 32px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: var(--transition-fast);
  flex-shrink: 0;
}

.btn-mobile-close {
  display: none;
}

[data-theme="dark"] .btn-collapse,
[data-theme="dark"] .btn-mobile-close {
  background: rgba(255, 255, 255, 0.06);
}

.btn-collapse:hover,
.btn-mobile-close:hover {
  color: #ffffff;
  background: var(--primary);
}

.user-role-card {
  margin: 1.25rem 1rem 0.75rem 1rem;
  padding: 0.85rem 1rem;
  background: var(--bg-card-solid);
  border: 1px solid var(--border-color-strong);
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  gap: 0.85rem;
  box-shadow: var(--shadow-sm);
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-full);
  object-fit: cover;
  border: 2px solid var(--primary);
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  overflow: hidden;
}

.user-name {
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--text-main);
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}

.sidebar-nav {
  padding: 0.5rem 0.65rem;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: thin;
}

.sidebar.collapsed .sidebar-nav {
  padding: 0.5rem 0.45rem;
  align-items: center;
}

.sidebar.collapsed .nav-item {
  justify-content: center !important;
  padding: 0.55rem 0 !important;
  gap: 0 !important;
}

.sidebar.collapsed .nav-icon {
  margin: 0 auto;
}

.nav-section-title {
  font-size: 0.7rem;
  font-weight: 800;
  color: var(--text-subtle);
  letter-spacing: 0.1em;
  padding: 0.5rem 0.5rem 0.2rem 0.5rem;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.45rem 0.75rem;
  margin: 0.05rem 0;
  min-height: 36px;
  color: var(--text-subtle);
  text-decoration: none;
  border-radius: var(--radius-md);
  font-size: 0.84rem;
  font-weight: 600;
  position: relative;
  transition: var(--transition-fast);
  background: transparent;
  border: 1px solid transparent;
  width: 100%;
  text-align: left;
  cursor: pointer;
}

.nav-item:hover {
  color: var(--text-main);
  background: rgba(20, 125, 142, 0.12);
  border-color: rgba(20, 125, 142, 0.25);
}

.nav-item.active {
  color: #ffffff;
  background: linear-gradient(135deg, rgba(20, 125, 142, 0.45), rgba(15, 102, 116, 0.3));
  border: 1px solid rgba(20, 125, 142, 0.5);
  box-shadow: 0 2px 8px rgba(20, 125, 142, 0.25);
  font-weight: 700;
}

.nav-superadmin.active {
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.35), rgba(147, 51, 234, 0.2));
  border-color: rgba(168, 85, 247, 0.45);
}

.nav-backup.active {
  background: linear-gradient(135deg, rgba(6, 182, 212, 0.28), rgba(14, 165, 233, 0.18));
  border-color: rgba(6, 182, 212, 0.45);
}

.crown-icon {
  color: #c084fc;
}

.sidebar-footer {
  padding: 0.75rem;
  padding-bottom: max(0.75rem, env(safe-area-inset-bottom));
  border-top: 1px solid var(--border-line);
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  flex-shrink: 0;
}

@media (min-width: 1025px) {
  .sidebar-footer {
    display: none !important;
  }
}

.btn-logout {
  color: var(--danger);
}

.btn-logout:hover {
  background: var(--danger-glow);
  color: #f87171;
}

.sidebar-mobile-backdrop {
  display: none;
}

/* ── Dark Theme (Default) ──────────────────────────────────────────────── */
.sidebar {
  background: #1e2530 !important;
  border-right: 1px solid rgba(255, 255, 255, 0.08) !important;
  color: #94a3b8;
  box-shadow: 2px 0 12px rgba(0, 0, 0, 0.15);
}

.sidebar-header {
  border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;
}

.brand-title {
  color: #ffffff !important;
}

.brand-subtitle {
  color: #94a3b8 !important;
}

.user-role-card {
  background: rgba(15, 23, 42, 0.6) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
}

.user-name {
  color: #ffffff !important;
}

.nav-item {
  color: #94a3b8 !important;
}

.nav-item:hover {
  color: #ffffff !important;
  background: rgba(20, 125, 142, 0.18) !important;
}

.nav-item.active {
  color: #ffffff !important;
  background: #147d8e !important;
  border: 1px solid #147d8e !important;
  box-shadow: 0 2px 8px rgba(20, 125, 142, 0.35) !important;
  font-weight: 700 !important;
}

.nav-item.active * {
  color: #ffffff !important;
}

.sidebar-submenu {
  padding-left: 1.25rem;
  padding-right: 0.5rem;
  padding-top: 0.25rem;
  padding-bottom: 0.25rem;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.nav-subitem {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  flex-wrap: nowrap !important;
  white-space: nowrap !important;
  width: 100%;
  text-align: left;
  padding: 0.35rem 0.5rem;
  font-size: 0.775rem;
  font-weight: 500;
  color: #94a3b8 !important;
  border-radius: 4px;
  text-decoration: none !important;
  transition: all 0.15s ease;
  background: transparent !important;
  border: 1px solid transparent !important;
  cursor: pointer;
  overflow: hidden;
}

.nav-subitem:hover {
  color: #ffffff !important;
  background: rgba(255, 255, 255, 0.08) !important;
}

.nav-subitem.subitem-active {
  color: #38bdf8 !important;
  background: rgba(56, 189, 248, 0.12) !important;
  border-left: 3px solid #38bdf8 !important;
  font-weight: 700 !important;
}

.btn-footer-tool {
  padding: 0.4rem 0.65rem;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  color: #94a3b8;
  font-size: 0.75rem;
  border-radius: 6px;
  transition: all 0.15s ease;
  background: rgba(255, 255, 255, 0.05);
}

.btn-footer-tool:hover {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.1);
}

/* ── Light Theme Overrides ──────────────────────────────────────────────── */
[data-theme="light"] .sidebar {
  background: #ffffff !important;
  border-right: 1px solid #e2e8f0 !important;
  color: #475569 !important;
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.04) !important;
}

[data-theme="light"] .sidebar-header {
  border-bottom: 1px solid #e2e8f0 !important;
  background: #ffffff !important;
}

[data-theme="light"] .brand-title {
  color: #0f172a !important;
}

[data-theme="light"] .brand-subtitle {
  color: #64748b !important;
}

[data-theme="light"] .user-role-card {
  background: #f8fafc !important;
  border: 1px solid #e2e8f0 !important;
}

[data-theme="light"] .user-name {
  color: #0f172a !important;
}

[data-theme="light"] .nav-item {
  color: #475569 !important;
}

[data-theme="light"] .nav-item:hover {
  color: #0f172a !important;
  background: #f1f5f9 !important;
}

[data-theme="light"] .nav-item.active {
  color: #ffffff !important;
  background: #147d8e !important;
  border: 1px solid #147d8e !important;
  box-shadow: 0 2px 8px rgba(20, 125, 142, 0.3) !important;
  font-weight: 700 !important;
}

[data-theme="light"] .nav-item.active * {
  color: #ffffff !important;
}

[data-theme="light"] .nav-subitem {
  color: #64748b !important;
}

[data-theme="light"] .nav-subitem:hover {
  color: #0f172a !important;
  background: #f1f5f9 !important;
}

[data-theme="light"] .nav-subitem.subitem-active {
  color: #0284c7 !important;
  background: #e0f2fe !important;
  border-left: 3px solid #0284c7 !important;
  font-weight: 700 !important;
}

[data-theme="light"] .btn-footer-tool {
  background: #f1f5f9 !important;
  color: #475569 !important;
  border: 1px solid #e2e8f0 !important;
}

[data-theme="light"] .btn-footer-tool:hover {
  background: #e2e8f0 !important;
  color: #0f172a !important;
}

[data-theme="light"] .sidebar-footer {
  border-top: 1px solid #e2e8f0 !important;
  background: #ffffff !important;
}

[data-theme="light"] .nav-item.btn-theme-toggle {
  color: #475569 !important;
}

[data-theme="light"] .nav-item.btn-theme-toggle:hover {
  background: #f1f5f9 !important;
  color: #0f172a !important;
}

[data-theme="light"] .btn-logout {
  color: #dc2626 !important;
}

[data-theme="light"] .btn-logout:hover {
  background: #fef2f2 !important;
  color: #b91c1c !important;
}

@media (min-width: 1025px) and (max-width: 1280px) {
  .sidebar {
    width: 232px;
  }
  .sidebar.collapsed {
    width: 72px;
  }
}

@media (max-width: 1024px) {
  .sidebar-mobile-backdrop {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(3, 7, 18, 0.65);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
    z-index: 998;
  }

  .sidebar {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    height: 100vh;
    height: 100dvh;
    z-index: 999;
    transform: translateX(-100%);
    visibility: hidden;
    pointer-events: none;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
    width: min(285px, 85vw) !important;
    max-width: 85vw;
    transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1), visibility 0.25s ease;
  }

  .sidebar.mobile-open {
    transform: translateX(0);
    visibility: visible;
    pointer-events: auto;
  }

  .btn-collapse {
    display: none !important;
  }

  .btn-mobile-close {
    display: flex !important;
  }
}
</style>
