<template>
  <div class="table-demo">
    <h1>BaseTable Component Demo</h1>

    <!-- Color Palette Selector -->
    <PaletteSelector />

    <!-- Demo Controls -->
    <div class="demo-controls">
      <div class="control-group">
        <label>Data Source:</label>
        <select v-model="currentDemo" @change="switchDemo">
          <option value="static">Static Data</option>
          <option value="api">API Data (Users)</option>
          <option value="products">API Data (Products)</option>
          <option value="error">Error Demo</option>
          <option value="expandable">Expandable Rows</option>
        </select>
      </div>

      <div class="control-group">
        <label>
          <input type="checkbox" v-model="showLoadingOverlay" />
          Show Loading Overlay
        </label>
      </div>

      <div class="control-group">
        <label>
          <input type="checkbox" v-model="enablePagination" />
          Enable Pagination
        </label>
      </div>

      <div class="control-group">
        <label>
          <input type="checkbox" v-model="enableSorting" />
          Enable Sorting
        </label>
      </div>
    </div>

    <!-- Static Data Demo -->
    <div v-if="currentDemo === 'static'" class="demo-section">
      <h2>Static Data Table</h2>
      <BaseTable
        :columns="staticColumns"
        :data="paginatedStaticData"
        :sortable="enableSorting"
        :pagination="enablePagination"
        :page-size="staticPagination.pageSize"
        :page-size-options="[3, 5, 10]"
        :loading="false"
        :error="null"
        :pagination-info="{
          page: staticPagination.page,
          pageSize: staticPagination.pageSize,
          total: staticPagination.total,
        }"
        @sort="handleSort"
        @page-change="handleStaticPageChange"
        @page-size-change="handleStaticPageSizeChange"
        @row-click="handleRowClick"
      >
        <!-- Custom cell rendering for status -->
        <template #cell-status="{ value }">
          <span :class="['status-badge', value]">
            {{ value }}
          </span>
        </template>
        <!-- Custom cell rendering for salary -->
        <template #cell-salary="{ value }">
          <span class="salary">${{ isNumber(value) ? value.toLocaleString() : 'N/A' }}</span>
        </template>
      </BaseTable>
    </div>

    <!-- API Data Demo -->
    <div v-if="currentDemo === 'api'" class="demo-section">
      <h2>API Data Table (Users)</h2>
      <BaseTable
        :columns="userColumns"
        :data="userData"
        :loading="userLoading"
        :error="userError"
        :sortable="enableSorting"
        :pagination="enablePagination"
        :page-size="userPagination.pageSize"
        :page-size-options="[3, 5, 10]"
        :pagination-info="{
          page: userPagination.page,
          pageSize: userPagination.pageSize,
          total: userPagination.total,
        }"
        :show-loading-overlay="showLoadingOverlay"
        @sort="handleUserSort"
        @page-change="handleUserPageChange"
        @page-size-change="handleUserPageSizeChange"
        @row-click="handleRowClick"
      >
        <!-- Custom cell rendering for status -->
        <template #cell-status="{ value }">
          <span :class="['status-badge', value]">
            {{ value }}
          </span>
        </template>
        <!-- Custom cell rendering for salary -->
        <template #cell-salary="{ value }">
          <span class="salary">${{ isNumber(value) ? value.toLocaleString() : 'N/A' }}</span>
        </template>
        <!-- Custom cell rendering for join date -->
        <template #cell-joinDate="{ value }">
          <span class="date">{{ isString(value) ? formatDate(value) : 'N/A' }}</span>
        </template>
      </BaseTable>
    </div>

    <!-- Products Demo -->
    <div v-if="currentDemo === 'products'" class="demo-section">
      <h2>API Data Table (Products)</h2>
      <BaseTable
        :columns="productColumns"
        :data="productData"
        :loading="productLoading"
        :error="productError"
        :sortable="enableSorting"
        :pagination="enablePagination"
        :page-size="productPagination.pageSize"
        :page-size-options="[3, 5, 10]"
        :pagination-info="{
          page: productPagination.page,
          pageSize: productPagination.pageSize,
          total: productPagination.total,
        }"
        :show-loading-overlay="showLoadingOverlay"
        @sort="handleProductSort"
        @page-change="handleProductPageChange"
        @page-size-change="handleProductPageSizeChange"
        @row-click="handleRowClick"
      >
        <!-- Custom cell rendering for price -->
        <template #cell-price="{ value }">
          <span class="price">${{ isNumber(value) ? value.toFixed(2) : 'N/A' }}</span>
        </template>
        <!-- Custom cell rendering for rating -->
        <template #cell-rating="{ value }">
          <div class="rating">
            <span class="stars">
              {{
                isNumber(value)
                  ? '★'.repeat(Math.floor(value)) + '☆'.repeat(5 - Math.floor(value))
                  : '☆☆☆☆☆'
              }}
            </span>
            <span class="rating-value">({{ isNumber(value) ? value : 'N/A' }})</span>
          </div>
        </template>
        <!-- Custom cell rendering for stock -->
        <template #cell-stock="{ value }">
          <span :class="['stock', { 'low-stock': isNumber(value) && value < 50 }]">
            {{ isNumber(value) ? value : 'N/A' }} units
          </span>
        </template>
      </BaseTable>
    </div>

    <!-- Error Demo -->
    <div v-if="currentDemo === 'error'" class="demo-section">
      <h2>Error State Demo</h2>
      <BaseTable
        :columns="userColumns"
        :data="[]"
        :loading="errorLoading"
        :error="errorMessage"
        :sortable="enableSorting"
        :pagination="enablePagination"
        :show-loading-overlay="showLoadingOverlay"
        @error="handleError"
      />
    </div>

    <!-- Expandable Rows Demo -->
    <div v-if="currentDemo === 'expandable'" class="demo-section">
      <h2>Expandable Rows Demo</h2>
      <BaseTable
        :columns="expandableColumns"
        :data="paginatedExpandableData"
        :sortable="enableSorting"
        :pagination="enablePagination"
        :expandable="true"
        :page-size="expandablePagination.pageSize"
        :page-size-options="[2, 3, 5]"
        :pagination-info="{
          page: expandablePagination.page,
          pageSize: expandablePagination.pageSize,
          total: expandablePagination.total,
        }"
        @sort="handleExpandableSort"
        @page-change="handleExpandablePageChange"
        @page-size-change="handleExpandablePageSizeChange"
        @row-expand="handleRowExpand"
        @row-collapse="handleRowCollapse"
        @row-click="handleRowClick"
      >
        <!-- Custom cell rendering for department -->
        <template #cell-department="{ value }">
          <span class="department-badge">{{ value }}</span>
        </template>
      </BaseTable>
    </div>

    <!-- Event Log -->
    <div class="event-log">
      <h3>Event Log</h3>
      <div class="log-entries">
        <div v-for="(entry, index) in eventLog" :key="index" class="log-entry">
          <span class="log-time">{{ entry.time }}</span>
          <span class="log-event">{{ entry.event }}</span>
          <span class="log-data">{{ entry.data }}</span>
        </div>
      </div>
      <button @click="clearLog" class="clear-log-btn">Clear Log</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed, watch } from 'vue'
import BaseTable from '@/components/BaseTable.vue'
import PaletteSelector from '@/components/PaletteSelector.vue'
import { mockApi, type User, type Product } from '@/services/mockApi'
import type { TableColumn, TableSort, TableRow } from '@/types/table'
import { isNumber, isString } from '@/types/table'

// Demo state
const currentDemo = ref('static')
const showLoadingOverlay = ref(false)
const enablePagination = ref(true)
const enableSorting = ref(true)

// Event log
const eventLog = ref<Array<{ time: string; event: string; data: string }>>([])

// Static data
const staticData = ref([
  {
    id: 1,
    name: 'Alice Johnson',
    email: 'alice@example.com',
    role: 'Developer',
    department: 'Engineering',
    status: 'active',
    salary: 75000,
  },
  {
    id: 2,
    name: 'Bob Smith',
    email: 'bob@example.com',
    role: 'Designer',
    department: 'Design',
    status: 'inactive',
    salary: 65000,
  },
  {
    id: 3,
    name: 'Carol Davis',
    email: 'carol@example.com',
    role: 'Manager',
    department: 'Sales',
    status: 'active',
    salary: 85000,
  },
  {
    id: 4,
    name: 'David Wilson',
    email: 'david@example.com',
    role: 'Analyst',
    department: 'Marketing',
    status: 'active',
    salary: 60000,
  },
  {
    id: 5,
    name: 'Eva Brown',
    email: 'eva@example.com',
    role: 'Developer',
    department: 'Engineering',
    status: 'inactive',
    salary: 70000,
  },
])

// Static table state
const staticPagination = reactive({ page: 1, pageSize: 5, total: staticData.value.length })
const staticSort = ref<TableSort | null>(null)

function getStaticValue(row: (typeof staticData.value)[number], key: keyof typeof row) {
  return row[key]
}

const paginatedStaticData = computed(() => {
  const data = [...staticData.value]
  if (staticSort.value) {
    const { key, direction } = staticSort.value
    data.sort((a, b) => {
      const aValue = getStaticValue(a, key as keyof typeof a)
      const bValue = getStaticValue(b, key as keyof typeof b)
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return direction === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue)
      }
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return direction === 'asc' ? aValue - bValue : bValue - aValue
      }
      return 0
    })
  }
  const start = (staticPagination.page - 1) * staticPagination.pageSize
  const end = start + staticPagination.pageSize
  return data.slice(start, end)
})

watch(
  () => [staticData.value.length, staticSort.value, staticPagination.pageSize],
  () => {
    staticPagination.total = staticData.value.length
  },
  { immediate: true },
)

function handleSort(sort: TableSort) {
  staticSort.value = sort
  staticPagination.page = 1
  addLogEntry('Sort changed', sort)
}

function handleStaticPageChange(page: number) {
  staticPagination.page = page
  addLogEntry('Static page changed', page)
}

function handleStaticPageSizeChange(pageSize: number) {
  staticPagination.pageSize = pageSize
  staticPagination.page = 1
  addLogEntry('Static page size changed', pageSize)
}

// API data state
const userData = ref<User[]>([])
const userLoading = ref(false)
const userError = ref<string | null>(null)
const userPagination = reactive({ page: 1, pageSize: 5, total: 0 })

const productData = ref<Product[]>([])
const productLoading = ref(false)
const productError = ref<string | null>(null)
const productPagination = reactive({ page: 1, pageSize: 5, total: 0 })

// Error demo state
const errorLoading = ref(false)
const errorMessage = ref<string | null>(null)

// Expandable data
const expandableData = ref([
  {
    id: 1,
    name: 'Engineering Department',
    manager: 'John Doe',
    employeeCount: 15,
    department: 'Engineering',
    children: [
      {
        id: 11,
        name: 'Frontend Team',
        manager: 'Alice Johnson',
        employeeCount: 5,
        department: 'Engineering',
      },
      {
        id: 12,
        name: 'Backend Team',
        manager: 'Bob Smith',
        employeeCount: 7,
        department: 'Engineering',
      },
      {
        id: 13,
        name: 'DevOps Team',
        manager: 'Carol Davis',
        employeeCount: 3,
        department: 'Engineering',
      },
    ],
  },
  {
    id: 2,
    name: 'Design Department',
    manager: 'Jane Wilson',
    employeeCount: 8,
    department: 'Design',
    children: [
      {
        id: 21,
        name: 'UI/UX Team',
        manager: 'David Brown',
        employeeCount: 4,
        department: 'Design',
      },
      {
        id: 22,
        name: 'Graphic Design Team',
        manager: 'Eva Garcia',
        employeeCount: 4,
        department: 'Design',
      },
    ],
  },
  {
    id: 3,
    name: 'Sales Department',
    manager: 'Mike Johnson',
    employeeCount: 12,
    department: 'Sales',
    children: [
      {
        id: 31,
        name: 'Enterprise Sales',
        manager: 'Frank Miller',
        employeeCount: 6,
        department: 'Sales',
      },
      { id: 32, name: 'SMB Sales', manager: 'Grace Lee', employeeCount: 6, department: 'Sales' },
    ],
  },
  {
    id: 4,
    name: 'Marketing Department',
    manager: 'Sarah Wilson',
    employeeCount: 10,
    department: 'Marketing',
    children: [
      {
        id: 41,
        name: 'Digital Marketing',
        manager: 'Tom Anderson',
        employeeCount: 6,
        department: 'Marketing',
      },
      {
        id: 42,
        name: 'Content Marketing',
        manager: 'Lisa Chen',
        employeeCount: 4,
        department: 'Marketing',
      },
    ],
  },
  {
    id: 5,
    name: 'HR Department',
    manager: 'Michael Brown',
    employeeCount: 6,
    department: 'HR',
    children: [
      {
        id: 51,
        name: 'Recruitment',
        manager: 'Jennifer Davis',
        employeeCount: 3,
        department: 'HR',
      },
      {
        id: 52,
        name: 'Employee Relations',
        manager: 'Robert Wilson',
        employeeCount: 3,
        department: 'HR',
      },
    ],
  },
])

// Expandable table state
const expandablePagination = reactive({ page: 1, pageSize: 3, total: expandableData.value.length })
const expandableSort = ref<TableSort | null>(null)

// Track expanded rows for pagination calculation
const expandedRows = ref<Set<string | number>>(new Set())

// Computed paginated expandable data
const paginatedExpandableData = computed(() => {
  const data = [...expandableData.value]

  // Apply sorting if provided
  if (expandableSort.value) {
    const { key, direction } = expandableSort.value
    data.sort((a, b) => {
      const aValue = a[key as keyof typeof a]
      const bValue = b[key as keyof typeof b]
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return direction === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue)
      }
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return direction === 'asc' ? aValue - bValue : bValue - aValue
      }
      return 0
    })
  }

  // Apply pagination to parent rows only
  const start = (expandablePagination.page - 1) * expandablePagination.pageSize
  const end = start + expandablePagination.pageSize
  return data.slice(start, end)
})

// Update total count to reflect only parent rows (for pagination)
watch(
  expandedRows,
  () => {
    expandablePagination.total = expandableData.value.length
  },
  { immediate: true },
)

// Column definitions
const staticColumns: TableColumn[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'department', label: 'Department', sortable: true },
  { key: 'status', label: 'Status', sortable: true, align: 'center' },
  { key: 'salary', label: 'Salary', sortable: true, align: 'right' },
]

const userColumns: TableColumn<User>[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'department', label: 'Department', sortable: true },
  { key: 'status', label: 'Status', sortable: true, align: 'center' },
  { key: 'joinDate', label: 'Join Date', sortable: true },
  { key: 'salary', label: 'Salary', sortable: true, align: 'right' },
]

const productColumns: TableColumn<Product>[] = [
  { key: 'name', label: 'Product Name', sortable: true },
  { key: 'category', label: 'Category', sortable: true },
  { key: 'price', label: 'Price', sortable: true, align: 'right' },
  { key: 'stock', label: 'Stock', sortable: true, align: 'center' },
  { key: 'supplier', label: 'Supplier', sortable: true },
  { key: 'rating', label: 'Rating', sortable: true, align: 'center' },
]

const expandableColumns: TableColumn[] = [
  { key: 'name', label: 'Team Name', sortable: true },
  { key: 'manager', label: 'Manager', sortable: true },
  { key: 'employeeCount', label: 'Employees', sortable: true, align: 'center' },
  { key: 'department', label: 'Department', sortable: true },
]

// Methods
const addLogEntry = (event: string, data: unknown) => {
  const time = new Date().toLocaleTimeString()
  eventLog.value.unshift({
    time,
    event,
    data: typeof data === 'object' ? JSON.stringify(data) : String(data),
  })

  // Keep only last 20 entries
  if (eventLog.value.length > 20) {
    eventLog.value = eventLog.value.slice(0, 20)
  }
}

const clearLog = () => {
  eventLog.value = []
}

const switchDemo = () => {
  clearLog()

  switch (currentDemo.value) {
    case 'api':
      loadUserData()
      break
    case 'products':
      loadProductData()
      break
    case 'error':
      simulateError()
      break
  }
}

// API sort state
const userSort = ref<TableSort | null>(null)
const productSort = ref<TableSort | null>(null)

async function handleUserSort(sort: TableSort) {
  userSort.value = sort
  userPagination.page = 1
  await loadUserData()
  addLogEntry('User sort changed', sort)
}

async function handleProductSort(sort: TableSort) {
  productSort.value = sort
  productPagination.page = 1
  await loadProductData()
  addLogEntry('Product sort changed', sort)
}

async function loadUserData() {
  userLoading.value = true
  userError.value = null
  try {
    const response = await mockApi.fetchUsers(
      userPagination.page,
      userPagination.pageSize,
      userSort.value || undefined,
    )
    userData.value = response.data
    userPagination.total = response.total
    addLogEntry('User data loaded', { count: response.data.length, total: response.total })
  } catch (err) {
    userError.value = err instanceof Error ? err.message : 'Failed to load users'
    addLogEntry('User data error', userError.value)
  } finally {
    userLoading.value = false
  }
}

async function loadProductData() {
  productLoading.value = true
  productError.value = null
  try {
    const response = await mockApi.fetchProducts(
      productPagination.page,
      productPagination.pageSize,
      productSort.value || undefined,
    )
    productData.value = response.data
    productPagination.total = response.total
    addLogEntry('Product data loaded', { count: response.data.length, total: response.total })
  } catch (err) {
    productError.value = err instanceof Error ? err.message : 'Failed to load products'
    addLogEntry('Product data error', productError.value)
  } finally {
    productLoading.value = false
  }
}

function handleUserPageChange(page: number) {
  userPagination.page = page
  loadUserData()
  addLogEntry('User page changed', page)
}

function handleProductPageChange(page: number) {
  productPagination.page = page
  loadProductData()
  addLogEntry('Product page changed', page)
}

function handleUserPageSizeChange(pageSize: number) {
  userPagination.pageSize = pageSize
  userPagination.page = 1
  loadUserData()
  addLogEntry('User page size changed', pageSize)
}

function handleProductPageSizeChange(pageSize: number) {
  productPagination.pageSize = pageSize
  productPagination.page = 1
  loadProductData()
  addLogEntry('Product page size changed', pageSize)
}

const simulateError = async () => {
  errorLoading.value = true
  errorMessage.value = null

  try {
    await mockApi.fetchWithError()
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Simulated error'
    addLogEntry('Error simulation', errorMessage.value)
  } finally {
    errorLoading.value = false
  }
}

const handleRowClick = (row: TableRow) => {
  addLogEntry('Row clicked', { id: row.id, name: (row.data as Record<string, unknown>).name })
}

const handleRowExpand = (row: TableRow) => {
  expandedRows.value.add(row.id)
  addLogEntry('Row expanded', { id: row.id, name: (row.data as Record<string, unknown>).name })
}

const handleRowCollapse = (row: TableRow) => {
  expandedRows.value.delete(row.id)
  addLogEntry('Row collapsed', { id: row.id, name: (row.data as Record<string, unknown>).name })
}

// Expandable table event handlers
const handleExpandableSort = (sort: TableSort) => {
  expandableSort.value = sort
  expandablePagination.page = 1
  addLogEntry('Expandable sort changed', sort)
}

const handleExpandablePageChange = (page: number) => {
  expandablePagination.page = page
  addLogEntry('Expandable page changed', page)
}

const handleExpandablePageSizeChange = (pageSize: number) => {
  expandablePagination.pageSize = pageSize
  expandablePagination.page = 1
  addLogEntry('Expandable page size changed', pageSize)
}

const handleError = (error: string) => {
  addLogEntry('Error event', error)
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString()
}

// Lifecycle
onMounted(() => {
  addLogEntry('Demo initialized', 'Table demo loaded successfully')
})
</script>

<style scoped>
.table-demo {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  background-color: var(--primary-bg, white);
  color: var(--text-primary, #2c3e50);
  min-height: 100vh;
}

h1 {
  color: var(--text-primary, #2c3e50);
  margin-bottom: 30px;
  text-align: center;
}

.demo-controls {
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
  padding: 20px;
  background: var(--surface-secondary, #f8f9fa);
  border: 1px solid var(--border-primary, #dee2e6);
  border-radius: 8px;
  flex-wrap: wrap;
}

.control-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.control-group label {
  font-weight: 500;
  color: var(--text-primary, #495057);
}

.control-group select {
  padding: 6px 12px;
  border: 1px solid var(--border-primary, #dee2e6);
  border-radius: 4px;
  background: var(--surface-primary, white);
  color: var(--text-primary, #495057);
}

.demo-section {
  margin-bottom: 40px;
}

.demo-section h2 {
  color: var(--text-primary, #495057);
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 2px solid var(--border-primary, #e9ecef);
}

/* Custom cell styles */
.status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
}

.status-badge.active {
  background: var(--success, #d4edda);
  color: var(--text-primary, #155724);
}

.status-badge.inactive {
  background: var(--error, #f8d7da);
  color: var(--text-primary, #721c24);
}

.salary {
  font-weight: 600;
  color: var(--success, #28a745);
}

.price {
  font-weight: 600;
  color: var(--accent-primary, #007bff);
}

.rating {
  display: flex;
  align-items: center;
  gap: 4px;
}

.stars {
  color: var(--warning, #ffc107);
  font-size: 14px;
}

.rating-value {
  color: var(--text-secondary, #6c757d);
  font-size: 12px;
}

.stock {
  font-weight: 500;
}

.stock.low-stock {
  color: var(--error, #dc3545);
}

.date {
  color: var(--text-secondary, #6c757d);
  font-size: 14px;
}

.department-badge {
  background: var(--accent-primary, #e3f2fd);
  color: var(--text-primary, #1976d2);
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

/* Event log styles */
.event-log {
  margin-top: 40px;
  padding: 20px;
  background: var(--surface-secondary, #f8f9fa);
  border: 1px solid var(--border-primary, #dee2e6);
  border-radius: 8px;
}

.event-log h3 {
  color: var(--text-primary, #495057);
  margin-bottom: 15px;
}

.log-entries {
  max-height: 300px;
  overflow-y: auto;
  background: var(--surface-primary, white);
  border: 1px solid var(--border-primary, #dee2e6);
  border-radius: 4px;
  padding: 10px;
}

.log-entry {
  display: flex;
  gap: 15px;
  padding: 8px 0;
  border-bottom: 1px solid var(--border-secondary, #f1f3f4);
  font-family: 'Courier New', monospace;
  font-size: 12px;
}

.log-entry:last-child {
  border-bottom: none;
}

.log-time {
  color: var(--text-secondary, #6c757d);
  min-width: 80px;
}

.log-event {
  color: var(--accent-primary, #007bff);
  font-weight: 500;
  min-width: 120px;
}

.log-data {
  color: var(--text-primary, #495057);
  flex: 1;
  word-break: break-all;
}

.clear-log-btn {
  margin-top: 10px;
  background: var(--accent-primary, #6c757d);
  color: var(--text-primary, white);
  border: none;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: background-color 0.2s;
}

.clear-log-btn:hover {
  background: var(--accent-secondary, #5a6268);
}

/* Responsive design */
@media (max-width: 768px) {
  .demo-controls {
    flex-direction: column;
    gap: 15px;
  }

  .control-group {
    justify-content: space-between;
  }

  .log-entry {
    flex-direction: column;
    gap: 5px;
  }

  .log-time,
  .log-event {
    min-width: auto;
  }
}
</style>
