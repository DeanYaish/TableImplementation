<template>
  <div class="base-table-container">
    <!-- Loading Overlay -->
    <div v-if="showLoadingOverlay && loading" class="loading-overlay">
      <div class="loading-spinner">
        <div class="spinner"></div>
        <p>Loading...</p>
      </div>
    </div>

    <!-- Error State -->
    <div v-if="error" class="error-state">
      <div class="error-icon">⚠️</div>
      <h3>Error Loading Data</h3>
      <p>{{ errorMessage || error }}</p>
      <button @click="retryLoad" class="retry-button">Try Again</button>
    </div>

    <!-- Table Content -->
    <div v-else class="table-wrapper">
      <!-- Table Header -->
      <table class="base-table" :class="{ loading: loading }">
        <thead>
          <tr>
            <!-- Expand/Collapse column for expandable rows -->
            <th v-if="expandable" class="expand-column">
              <slot name="expand-header">
                <span class="expand-icon">📋</span>
              </slot>
            </th>

            <!-- Dynamic columns -->
            <th
              v-for="column in columns"
              :key="column.key"
              :class="[
                'table-header',
                { sortable: column.sortable && sortable },
                { sorted: sort?.key === column.key },
              ]"
              :style="{ width: column.width, textAlign: column.align || 'left' }"
              @click="handleSort(column)"
            >
              <div class="header-content">
                <span class="header-label">{{ column.label }}</span>
                <span v-if="column.sortable && sortable" class="sort-icon">
                  <span v-if="sort?.key === column.key">
                    {{ sort.direction === 'asc' ? '↑' : '↓' }}
                  </span>
                  <span v-else>↕</span>
                </span>
              </div>
            </th>
          </tr>
        </thead>

        <!-- Table Body -->
        <tbody>
          <!-- Loading skeleton -->
          <tr v-if="loading && !showLoadingOverlay" v-for="i in 3" :key="`skeleton-${i}`">
            <td v-if="expandable" class="expand-column">
              <div class="skeleton-cell"></div>
            </td>
            <td v-for="column in columns" :key="column.key" class="skeleton-cell">
              <div class="skeleton-content"></div>
            </td>
          </tr>

          <!-- Empty state -->
          <tr v-else-if="!loading && (!tableData || tableData.length === 0)">
            <td :colspan="expandable ? columns.length + 1 : columns.length" class="empty-state">
              <div class="empty-content">
                <span class="empty-icon">📊</span>
                <p>{{ emptyMessage || 'No data available' }}</p>
              </div>
            </td>
          </tr>

          <!-- Data rows -->
          <template v-else>
            <template v-for="(row, index) in tableData" :key="row.id">
              <!-- Parent Row -->
              <tr
                :class="[
                  'table-row',
                  { expanded: row.expanded },
                  { 'has-children': row.children && row.children.length > 0 },
                ]"
                @click="handleRowClick(row)"
              >
                <!-- Expand/Collapse Cell -->
                <td v-if="expandable" class="expand-column">
                  <button
                    v-if="row.children && row.children.length > 0"
                    @click.stop="toggleRow(row)"
                    class="expand-button"
                    :class="{ expanded: row.expanded }"
                  >
                    {{ row.expanded ? '▼' : '▶' }}
                  </button>
                  <span v-else class="expand-placeholder"></span>
                </td>

                <!-- Data Cells -->
                <td
                  v-for="column in columns"
                  :key="column.key"
                  :class="['table-cell', `align-${column.align || 'left'}`]"
                  :style="{ width: column.width }"
                >
                  <slot
                    :name="`cell-${column.key}`"
                    :value="getCellValue(row.data, column.key)"
                    :row="row.data"
                    :index="index"
                    :column="column"
                  >
                    <span v-if="column.render">
                      {{ column.render(getCellValue(row.data, column.key), row.data, index) }}
                    </span>
                    <span v-else>
                      {{ formatCellValue(getCellValue(row.data, column.key)) }}
                    </span>
                  </slot>
                </td>
              </tr>

              <!-- Child Rows (conditionally rendered) -->
              <tr
                v-for="(childRow, childIndex) in row.children || []"
                v-if="row.expanded"
                :key="childRow.id"
                :class="['table-row', 'child-row', { expanded: childRow.expanded }]"
                @click="handleRowClick(childRow)"
              >
                <td
                  v-if="expandable"
                  class="expand-column"
                  :style="{ paddingLeft: `${(childRow.level || 1) * 20}px` }"
                >
                  <button
                    v-if="childRow.children && childRow.children.length > 0"
                    @click.stop="toggleRow(childRow)"
                    class="expand-button"
                    :class="{ expanded: childRow.expanded }"
                  >
                    {{ childRow.expanded ? '▼' : '▶' }}
                  </button>
                  <span v-else class="expand-placeholder"></span>
                </td>

                <td
                  v-for="column in columns"
                  :key="column.key"
                  :class="['table-cell', `align-${column.align || 'left'}`]"
                  :style="{ width: column.width }"
                >
                  <slot
                    :name="`cell-${column.key}`"
                    :value="getCellValue(childRow.data, column.key)"
                    :row="childRow.data"
                    :index="index"
                    :column="column"
                  >
                    <span v-if="column.render">
                      {{
                        column.render(getCellValue(childRow.data, column.key), childRow.data, index)
                      }}
                    </span>
                    <span v-else>
                      {{ formatCellValue(getCellValue(childRow.data, column.key)) }}
                    </span>
                  </slot>
                </td>
              </tr>
            </template>
          </template>
        </tbody>
      </table>

      <!-- Pagination -->
      <div v-if="pagination && !loading" class="pagination-wrapper">
        <div class="pagination-info">
          <span>
            Showing {{ effectivePaginationInfo.start }} to {{ effectivePaginationInfo.end }} of
            {{ effectivePaginationInfo.total }} entries
          </span>
        </div>

        <div class="pagination-controls">
          <button
            @click="changePage(effectivePagination.page - 1)"
            :disabled="effectivePagination.page <= 1"
            class="pagination-button"
          >
            Previous
          </button>

          <div class="page-numbers">
            <button
              v-for="page in effectiveVisiblePages"
              :key="page"
              @click="changePage(page)"
              :class="['page-button', { active: page === effectivePagination.page }]"
            >
              {{ page }}
            </button>
          </div>

          <button
            @click="changePage(effectivePagination.page + 1)"
            :disabled="effectivePagination.page >= effectiveTotalPages"
            class="pagination-button"
          >
            Next
          </button>
        </div>

        <!-- Page size selector -->
        <div v-if="pageSizeOptions && pageSizeOptions.length > 0" class="page-size-selector">
          <label for="page-size">Show:</label>
          <select
            id="page-size"
            :value="effectivePagination.pageSize"
            @change="onPageSizeChange($event)"
            class="page-size-select"
          >
            <option v-for="size in pageSizeOptions" :key="size" :value="size">
              {{ size }}
            </option>
          </select>
          <span>entries</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts" generic="T">
import { ref, computed, watch, onMounted, toRaw } from 'vue'
import type {
  TableProps,
  TableEmits,
  TableRow,
  TableSort,
  TablePagination,
  TableColumn,
  CellValue,
} from '@/types/table'
import { isNumber, isString, isBoolean, isDate, isNullOrUndefined } from '@/types/table'

// Props
const props = withDefaults(
  defineProps<
    TableProps<T> & { paginationInfo?: { page: number; pageSize: number; total: number } }
  >(),
  {
    loading: false,
    error: null,
    sortable: true,
    pagination: true,
    expandable: false,
    pageSize: 10,
    pageSizeOptions: () => [5, 10, 20, 50],
    showLoadingOverlay: false,
    emptyMessage: 'No data available',
    errorMessage: 'An error occurred while loading data',
  },
)

// Emits
const emit = defineEmits<TableEmits<T>>()

// Reactive state
const tableData = ref<TableRow<T>[]>([])
const loading = ref(props.loading)
const error = ref<string | null>(props.error)
const sort = ref<TableSort | null>(null)
const pagination = ref<TablePagination>({
  page: 1,
  pageSize: props.pageSize,
  total: 0,
})
const expandedRows = ref<Set<string | number>>(new Set())

// Computed properties
// Use computed to get the effective pagination info
const effectivePagination = computed(() => {
  if (props.paginationInfo) {
    return props.paginationInfo
  }
  return pagination.value
})

const effectiveTotalPages = computed(() =>
  Math.ceil(effectivePagination.value.total / effectivePagination.value.pageSize),
)

const effectivePaginationInfo = computed(() => {
  const start =
    effectivePagination.value.total === 0
      ? 0
      : (effectivePagination.value.page - 1) * effectivePagination.value.pageSize + 1
  const end = Math.min(
    effectivePagination.value.page * effectivePagination.value.pageSize,
    effectivePagination.value.total,
  )
  return { start, end, total: effectivePagination.value.total }
})

const effectiveVisiblePages = computed(() => {
  const pages: number[] = []
  const current = effectivePagination.value.page
  const total = effectiveTotalPages.value
  pages.push(1)
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  if (start > 2) pages.push(-1)
  for (let i = start; i <= end; i++) {
    if (i > 1 && i < total) pages.push(i)
  }
  if (end < total - 1) pages.push(-1)
  if (total > 1) pages.push(total)
  return pages
})

// Methods
const getRowKey = (row: T): string | number => {
  if (typeof props.rowKey === 'function') {
    return props.rowKey(row)
  }
  if (typeof props.rowKey === 'string') {
    return (row as Record<string, unknown>)[props.rowKey] as string | number
  }
  return ((row as Record<string, unknown>).id as string | number) || Math.random().toString()
}

const getCellValue = (row: T, key: string): CellValue => {
  return (row as Record<string, unknown>)[key] as CellValue
}

const formatCellValue = (value: CellValue): string => {
  if (isNullOrUndefined(value)) return '-'
  if (isBoolean(value)) return value ? 'Yes' : 'No'
  if (isNumber(value)) return value.toLocaleString()
  if (isString(value)) return value
  if (isDate(value)) return value.toLocaleDateString()
  return String(value)
}

const handleSort = (column: TableColumn<T>) => {
  if (!column.sortable || !props.sortable) return

  const newDirection =
    sort.value?.key === column.key && sort.value.direction === 'asc' ? 'desc' : 'asc'
  sort.value = { key: column.key, direction: newDirection }

  emit('sort', sort.value)

  // Reset to first page when sorting
  if (pagination.value.page !== 1) {
    changePage(1)
  }
}

const handleRowClick = (row: TableRow<T>) => {
  console.log('handleRowClick', row)
  emit('row-click', row)
}

const toggleRow = (row: TableRow<T>) => {
  if (!row.children || row.children.length === 0) return

  row.expanded = !row.expanded

  if (row.expanded) {
    expandedRows.value.add(row.id)
    emit('row-expand', row)
  } else {
    expandedRows.value.delete(row.id)
    emit('row-collapse', row)
  }
}

const changePage = (page: number) => {
  if (page < 1 || page > effectiveTotalPages.value) return

  effectivePagination.value.page = page
  emit('page-change', page)
}

const changePageSize = (pageSize: number) => {
  effectivePagination.value.pageSize = pageSize
  effectivePagination.value.page = 1 // Reset to first page
  emit('page-size-change', pageSize)
}

const retryLoad = () => {
  error.value = null
  emit('error', '')
}

const processData = (data: T[]): TableRow<T>[] => {
  const processItem = (item: T, level: number = 0): TableRow<T> => {
    const rawItem = toRaw(item)
    const itemId = getRowKey(rawItem)

    // Preserve existing expansion state if this row already exists
    const existingRow = tableData.value.find((row) => row.id === itemId)
    const isExpanded = existingRow ? existingRow.expanded : false

    const processedItem: TableRow<T> = {
      id: itemId,
      data: rawItem,
      expanded: isExpanded,
      level,
    }

    // Recursively process children if they exist
    if ((rawItem as any).children && Array.isArray((rawItem as any).children)) {
      processedItem.children = (rawItem as any).children.map((child: any) =>
        processItem(child as T, level + 1),
      )
    }

    return processedItem
  }

  return data.map((item) => processItem(item))
}

// Watchers
watch(
  () => props.data,
  (newData) => {
    if (newData) {
      tableData.value = processData(newData)
    }
  },
  { immediate: true },
)

watch(
  () => props.loading,
  (newLoading) => {
    loading.value = newLoading
  },
)

watch(
  () => props.error,
  (newError) => {
    error.value = newError
  },
)

// Lifecycle
onMounted(() => {
  if (props.data) {
    tableData.value = processData(props.data)
  }
})

function onPageSizeChange(event: Event) {
  const target = event.target as HTMLSelectElement | null
  if (target) {
    changePageSize(Number(target.value))
  }
}
</script>

<style scoped>
.base-table-container {
  position: relative;
  width: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: var(--surface-primary, white);
  color: var(--text-primary, #222);
  border-radius: 8px;
  overflow: hidden;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--shadow-heavy, rgba(0, 0, 0, 0.8));
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

.loading-spinner {
  text-align: center;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid var(--border-secondary, #f3f3f3);
  border-top: 4px solid var(--accent-primary, #3498db);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.error-state {
  text-align: center;
  padding: 40px 20px;
  color: var(--error, #e74c3c);
}

.error-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.retry-button {
  background: var(--accent-primary, #3498db);
  color: var(--text-primary, white);
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  margin-top: 16px;
  transition: background-color 0.2s;
}

.retry-button:hover {
  background: var(--accent-secondary, #2980b9);
}

.table-wrapper {
  overflow-x: auto;
}

.base-table {
  width: 100%;
  border-collapse: collapse;
  background: var(--surface-primary, white);
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 4px 6px var(--shadow-medium, rgba(0, 0, 0, 0.1));
}

.table-row,
.table-cell {
  color: var(--text-primary, #222);
  background: var(--surface-primary, #fff);
}

.table-row.expanded {
  background: var(--selected-bg, #e3f2fd);
  color: var(--text-primary, #222);
}

.child-row {
  background: var(--surface-tertiary, #fafbfc);
  border-left: 3px solid var(--accent-primary, #3498db);
  color: var(--text-primary, #222);
}

.table-header {
  background: var(--surface-secondary, #f8f9fa);
  padding: 12px 16px;
  text-align: left;
  font-weight: 600;
  color: var(--text-primary, #495057);
  border-bottom: 2px solid var(--border-primary, #dee2e6);
  position: relative;
}

.table-header.sortable {
  cursor: pointer;
  user-select: none;
}

.table-header.sortable:hover {
  background: var(--hover-bg, #e9ecef);
}

.table-header.sorted {
  background: var(--selected-bg, #e3f2fd);
  color: var(--accent-primary, #1976d2);
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.sort-icon {
  margin-left: 8px;
  font-size: 12px;
}

.expand-column {
  width: 50px;
  text-align: center;
}

.table-row {
  border-bottom: 1px solid var(--border-secondary, #dee2e6);
  transition: background-color 0.2s;
}

.table-row:hover {
  background: var(--hover-bg, #f8f9fa);
}

.table-row.expanded {
  background: var(--selected-bg, #e3f2fd);
}

.child-row {
  background: var(--surface-tertiary, #fafbfc);
  border-left: 3px solid var(--accent-primary, #3498db);
}

.table-cell {
  padding: 12px 16px;
  vertical-align: middle;
}

.align-left {
  text-align: left;
}

.align-center {
  text-align: center;
}

.align-right {
  text-align: right;
}

.expand-button {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 12px;
  color: var(--text-secondary, #6c757d);
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s;
}

.expand-button:hover {
  background: var(--hover-bg, #e9ecef);
  color: var(--text-primary, #495057);
}

.expand-button.expanded {
  color: var(--accent-primary, #3498db);
}

.expand-placeholder {
  width: 20px;
  display: inline-block;
}

.skeleton-cell {
  padding: 12px 16px;
}

.skeleton-content {
  height: 16px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
  border-radius: 4px;
}

@keyframes loading {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: var(--text-tertiary, #6c757d);
}

.empty-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.empty-icon {
  font-size: 32px;
}

.pagination-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: var(--surface-secondary, #f8f9fa);
  border-top: 1px solid var(--border-primary, #dee2e6);
}

.pagination-info {
  color: var(--text-secondary, #6c757d);
  font-size: 14px;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pagination-button {
  background: var(--surface-primary, white);
  border: 1px solid var(--border-primary, #dee2e6);
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  color: var(--text-primary, #495057);
  transition: all 0.2s;
}

.pagination-button:hover:not(:disabled) {
  background: var(--hover-bg, #e9ecef);
  border-color: var(--border-secondary, #adb5bd);
}

.pagination-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-numbers {
  display: flex;
  gap: 4px;
}

.page-button {
  background: var(--surface-primary, white);
  border: 1px solid var(--border-primary, #dee2e6);
  padding: 6px 10px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  min-width: 32px;
  color: var(--text-primary, #495057);
  transition: all 0.2s;
}

.page-button:hover {
  background: var(--hover-bg, #e9ecef);
  border-color: var(--border-secondary, #adb5bd);
}

.page-button.active {
  background: var(--accent-primary, #3498db);
  color: var(--text-primary, white);
  border-color: var(--accent-primary, #3498db);
}

.page-size-selector {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--text-secondary, #6c757d);
}

.page-size-select {
  padding: 4px 8px;
  border: 1px solid var(--border-primary, #dee2e6);
  border-radius: 4px;
  background: var(--surface-primary, white);
  color: var(--text-primary, #495057);
}

/* Responsive design */
@media (max-width: 768px) {
  .pagination-wrapper {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }

  .pagination-controls {
    justify-content: center;
  }

  .page-numbers {
    flex-wrap: wrap;
    justify-content: center;
  }
}
</style>
