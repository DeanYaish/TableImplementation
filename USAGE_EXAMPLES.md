# BaseTable Component Usage Examples

This document provides practical examples of how to use the BaseTable component in different scenarios.

## Quick Start

### 1. Basic Table with Static Data

```vue
<template>
  <div>
    <h2>Employee List</h2>
    <BaseTable
      :columns="employeeColumns"
      :data="employees"
      :sortable="true"
      :pagination="true"
      @sort="handleSort"
      @row-click="handleRowClick"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import BaseTable from '@/components/BaseTable.vue'
import type { TableColumn } from '@/types/table'

interface Employee {
  id: number
  name: string
  email: string
  department: string
  salary: number
  startDate: string
}

const employeeColumns: TableColumn<Employee>[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'department', label: 'Department', sortable: true },
  { key: 'salary', label: 'Salary', sortable: true, align: 'right' },
  { key: 'startDate', label: 'Start Date', sortable: true },
]

const employees = ref<Employee[]>([
  {
    id: 1,
    name: 'John Doe',
    email: 'john@company.com',
    department: 'Engineering',
    salary: 75000,
    startDate: '2023-01-15',
  },
  {
    id: 2,
    name: 'Jane Smith',
    email: 'jane@company.com',
    department: 'Marketing',
    salary: 65000,
    startDate: '2023-02-20',
  },
  {
    id: 3,
    name: 'Bob Johnson',
    email: 'bob@company.com',
    department: 'Sales',
    salary: 85000,
    startDate: '2022-11-10',
  },
])

const handleSort = (sort: { key: string; direction: 'asc' | 'desc' }) => {
  console.log('Sorting by:', sort.key, 'Direction:', sort.direction)
  // Implement your sorting logic here
}

const handleRowClick = (row: TableRow) => {
  console.log('Clicked employee:', row.data)
  // Navigate to employee detail page or show modal
}
</script>
```

### 2. Table with Custom Cell Rendering

```vue
<template>
  <BaseTable :columns="productColumns" :data="products" :sortable="true" :pagination="true">
    <!-- Custom price cell -->
    <template #cell-price="{ value }">
      <span class="price">${{ value.toFixed(2) }}</span>
    </template>

    <!-- Custom status cell -->
    <template #cell-status="{ value }">
      <span :class="['status-badge', value]">
        {{ value === 'in-stock' ? '✅ In Stock' : '❌ Out of Stock' }}
      </span>
    </template>

    <!-- Custom rating cell -->
    <template #cell-rating="{ value }">
      <div class="rating">
        <span class="stars">
          {{ '★'.repeat(Math.floor(value)) }}{{ '☆'.repeat(5 - Math.floor(value)) }}
        </span>
        <span class="rating-value">({{ value }})</span>
      </div>
    </template>
  </BaseTable>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import BaseTable from '@/components/BaseTable.vue'
import type { TableColumn } from '@/types/table'

interface Product {
  id: number
  name: string
  price: number
  status: 'in-stock' | 'out-of-stock'
  rating: number
}

const productColumns: TableColumn<Product>[] = [
  { key: 'name', label: 'Product Name', sortable: true },
  { key: 'price', label: 'Price', sortable: true, align: 'right' },
  { key: 'status', label: 'Status', sortable: true, align: 'center' },
  { key: 'rating', label: 'Rating', sortable: true, align: 'center' },
]

const products = ref<Product[]>([
  { id: 1, name: 'Laptop Pro', price: 1299.99, status: 'in-stock', rating: 4.5 },
  { id: 2, name: 'Wireless Mouse', price: 29.99, status: 'in-stock', rating: 4.2 },
  { id: 3, name: 'Gaming Keyboard', price: 149.99, status: 'out-of-stock', rating: 4.7 },
])
</script>

<style scoped>
.price {
  font-weight: 600;
  color: #007bff;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge.in-stock {
  background: #d4edda;
  color: #155724;
}

.status-badge.out-of-stock {
  background: #f8d7da;
  color: #721c24;
}

.rating {
  display: flex;
  align-items: center;
  gap: 4px;
}

.stars {
  color: #ffc107;
  font-size: 14px;
}

.rating-value {
  color: #6c757d;
  font-size: 12px;
}
</style>
```

### 3. Expandable Rows for Hierarchical Data

```vue
<template>
  <BaseTable
    :columns="departmentColumns"
    :data="departments"
    :expandable="true"
    :sortable="true"
    @row-expand="handleRowExpand"
    @row-collapse="handleRowCollapse"
  >
    <!-- Custom department cell -->
    <template #cell-department="{ value }">
      <span class="department-badge">{{ value }}</span>
    </template>
  </BaseTable>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import BaseTable from '@/components/BaseTable.vue'
import type { TableColumn } from '@/types/table'

interface Team {
  id: number
  name: string
  manager: string
  employeeCount: number
  department: string
  children?: Team[]
}

const departmentColumns: TableColumn<Team>[] = [
  { key: 'name', label: 'Team Name', sortable: true },
  { key: 'manager', label: 'Manager', sortable: true },
  { key: 'employeeCount', label: 'Employees', sortable: true, align: 'center' },
  { key: 'department', label: 'Department', sortable: true },
]

const departments = ref<Team[]>([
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
])

const handleRowExpand = (row: TableRow) => {
  console.log('Expanded:', row.data.name)
  // Load child data if needed
}

const handleRowCollapse = (row: TableRow) => {
  console.log('Collapsed:', row.data.name)
}
</script>

<style scoped>
.department-badge {
  background: #e3f2fd;
  color: #1976d2;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}
</style>
```

### 4. API Integration with Loading States

```vue
<template>
  <div>
    <div class="table-header">
      <h2>User Management</h2>
      <button @click="refreshData" :disabled="loading">
        {{ loading ? 'Loading...' : 'Refresh' }}
      </button>
    </div>

    <BaseTable
      :columns="userColumns"
      :data="users"
      :loading="loading"
      :error="error"
      :sortable="true"
      :pagination="true"
      :show-loading-overlay="false"
      @sort="handleSort"
      @page-change="handlePageChange"
      @page-size-change="handlePageSizeChange"
      @error="handleError"
    >
      <!-- Custom status cell -->
      <template #cell-status="{ value }">
        <span :class="['status-badge', value]">
          {{ value }}
        </span>
      </template>

      <!-- Custom salary cell -->
      <template #cell-salary="{ value }">
        <span class="salary">${{ value.toLocaleString() }}</span>
      </template>
    </BaseTable>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import BaseTable from '@/components/BaseTable.vue'
import { mockApi } from '@/services/mockApi'
import type { TableColumn, TableSort } from '@/types/table'

interface User {
  id: number
  name: string
  email: string
  role: string
  department: string
  status: 'active' | 'inactive'
  joinDate: string
  salary: number
}

const userColumns: TableColumn<User>[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'department', label: 'Department', sortable: true },
  { key: 'status', label: 'Status', sortable: true, align: 'center' },
  { key: 'joinDate', label: 'Join Date', sortable: true },
  { key: 'salary', label: 'Salary', sortable: true, align: 'right' },
]

const users = ref<User[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
})

const loadUsers = async (page = 1, pageSize = 10, sort?: TableSort) => {
  loading.value = true
  error.value = null

  try {
    const response = await mockApi.fetchUsers(page, pageSize, sort)
    users.value = response.data
    pagination.total = response.total
    pagination.page = response.page
    pagination.pageSize = response.pageSize
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load users'
  } finally {
    loading.value = false
  }
}

const handleSort = async (sort: TableSort) => {
  await loadUsers(1, pagination.pageSize, sort)
}

const handlePageChange = async (page: number) => {
  await loadUsers(page, pagination.pageSize)
}

const handlePageSizeChange = async (pageSize: number) => {
  await loadUsers(1, pageSize)
}

const handleError = (errorMessage: string) => {
  console.error('Table error:', errorMessage)
  // Show notification or handle error
}

const refreshData = () => {
  loadUsers(pagination.page, pagination.pageSize)
}

onMounted(() => {
  loadUsers()
})
</script>

<style scoped>
.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.table-header button {
  background: #007bff;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
}

.table-header button:disabled {
  background: #6c757d;
  cursor: not-allowed;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
}

.status-badge.active {
  background: #d4edda;
  color: #155724;
}

.status-badge.inactive {
  background: #f8d7da;
  color: #721c24;
}

.salary {
  font-weight: 600;
  color: #28a745;
}
</style>
```

### 5. Using the useTableData Composable

```vue
<template>
  <BaseTable
    :columns="columns"
    :data="data"
    :loading="loading"
    :error="error"
    :sortable="true"
    :pagination="true"
    @sort="handleSort"
    @page-change="handlePageChange"
    @page-size-change="handlePageSizeChange"
  />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import BaseTable from '@/components/BaseTable.vue'
import { useTableData } from '@/composables/useTableData'
import { mockApi } from '@/services/mockApi'
import type { TableColumn } from '@/types/table'

interface Product {
  id: number
  name: string
  category: string
  price: number
  stock: number
  supplier: string
  rating: number
}

const columns: TableColumn<Product>[] = [
  { key: 'name', label: 'Product Name', sortable: true },
  { key: 'category', label: 'Category', sortable: true },
  { key: 'price', label: 'Price', sortable: true, align: 'right' },
  { key: 'stock', label: 'Stock', sortable: true, align: 'center' },
  { key: 'supplier', label: 'Supplier', sortable: true },
  { key: 'rating', label: 'Rating', sortable: true, align: 'center' },
]

const { data, loading, error, changeSort, changePage, changePageSize } = useTableData({
  fetchFunction: mockApi.fetchProducts,
  initialPage: 1,
  initialPageSize: 10,
  autoLoad: true,
})

const handleSort = async (sort: TableSort) => {
  await changeSort(sort)
}

const handlePageChange = async (page: number) => {
  await changePage(page)
}

const handlePageSizeChange = async (pageSize: number) => {
  await changePageSize(pageSize)
}
</script>
```

## Advanced Features

### Custom Row Key Function

```typescript
// Instead of using 'id' as the default key
const customRowKey = (row: User) => `${row.email}-${row.department}`

<BaseTable
  :columns="columns"
  :data="users"
  :row-key="customRowKey"
/>
```

### Disabling Features

```vue
<BaseTable
  :columns="columns"
  :data="data"
  :sortable="false"
  :pagination="false"
  :expandable="false"
/>
```

### Custom Messages

```vue
<BaseTable
  :columns="columns"
  :data="data"
  empty-message="No users found"
  error-message="Unable to load user data"
/>
```

## Styling Customization

### Global CSS Variables

```css
:root {
  --table-border-color: #e2e8f0;
  --table-header-bg: #f8fafc;
  --table-hover-bg: #f1f5f9;
  --table-sorted-bg: #e3f2fd;
  --table-sorted-color: #1976d2;
}
```

### Component-specific Styling

```vue
<style scoped>
/* Override table styles */
.base-table {
  --table-border-color: #cbd5e1;
  --table-header-bg: #f1f5f9;
}

/* Custom cell styles */
.custom-cell {
  background: linear-gradient(45deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 8px;
  border-radius: 4px;
}
</style>
```

## Best Practices

1. **Type Safety**: Always define interfaces for your data types
2. **Performance**: Use `v-memo` for large datasets when appropriate
3. **Accessibility**: Ensure proper ARIA labels and keyboard navigation
4. **Error Handling**: Always handle API errors gracefully
5. **Loading States**: Provide clear feedback during data loading
6. **Responsive Design**: Test on different screen sizes
7. **Testing**: Write comprehensive tests for your table implementations

## Troubleshooting

### Common Issues

1. **Data not rendering**: Check that your column keys match your data properties
2. **Sorting not working**: Ensure `sortable: true` is set on columns
3. **Pagination issues**: Verify that your API returns the correct pagination metadata
4. **Expandable rows not working**: Make sure your data has a `children` property
5. **Custom slots not rendering**: Check that slot names match column keys exactly

### Debug Tips

```typescript
// Add event listeners to debug
<BaseTable
  :columns="columns"
  :data="data"
  @sort="(sort) => console.log('Sort:', sort)"
  @row-click="(row) => console.log('Row click:', row)"
  @error="(error) => console.error('Error:', error)"
/>
```
