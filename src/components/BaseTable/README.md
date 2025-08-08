# BaseTable Component

A comprehensive, feature-rich table component for Vue 3 with TypeScript support. The BaseTable component provides dynamic columns, slot-based cell rendering, API integration, expandable rows, sorting, pagination, and comprehensive error handling.

## Features

- ✅ **Dynamic Columns**: Configure columns with sorting, alignment, and custom rendering
- ✅ **Slot-based Rendering**: Customize cell content using Vue slots
- ✅ **API Integration**: Built-in support for API data sources with loading states
- ✅ **Expandable Rows**: Support for hierarchical data with expand/collapse functionality
- ✅ **Sorting**: Column-based sorting with visual indicators
- ✅ **Pagination**: Built-in pagination with configurable page sizes
- ✅ **Loading States**: Skeleton loading and overlay loading options
- ✅ **Error Handling**: Comprehensive error states with retry functionality
- ✅ **Responsive Design**: Mobile-friendly responsive layout
- ✅ **TypeScript Support**: Full TypeScript support with generic types
- ✅ **Accessibility**: ARIA attributes and keyboard navigation support

## Installation

The component is already included in the project. Import it in your Vue component:

```typescript
import BaseTable from '@/components/BaseTable.vue'
```

## Basic Usage

```vue
<template>
  <BaseTable
    :columns="columns"
    :data="tableData"
    :sortable="true"
    :pagination="true"
    @sort="handleSort"
    @row-click="handleRowClick"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import BaseTable from '@/components/BaseTable.vue'
import type { TableColumn } from '@/types/table'

const columns: TableColumn[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'role', label: 'Role', sortable: false },
  { key: 'salary', label: 'Salary', sortable: true, align: 'right' },
]

const tableData = ref([
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Developer', salary: 75000 },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'Designer', salary: 65000 },
])

const handleSort = (sort: { key: string; direction: 'asc' | 'desc' }) => {
  console.log('Sort changed:', sort)
}

const handleRowClick = (row: TableRow) => {
  console.log('Row clicked:', row)
}
</script>
```

## Props

| Prop                 | Type                                       | Default                                  | Description                              |
| -------------------- | ------------------------------------------ | ---------------------------------------- | ---------------------------------------- |
| `columns`            | `TableColumn<T>[]`                         | `[]`                                     | Array of column definitions              |
| `data`               | `T[]`                                      | `[]`                                     | Array of data objects                    |
| `apiUrl`             | `string`                                   | `undefined`                              | API endpoint URL for data fetching       |
| `loading`            | `boolean`                                  | `false`                                  | Loading state                            |
| `error`              | `string \| null`                           | `null`                                   | Error message                            |
| `sortable`           | `boolean`                                  | `true`                                   | Enable column sorting                    |
| `pagination`         | `boolean`                                  | `true`                                   | Enable pagination                        |
| `expandable`         | `boolean`                                  | `false`                                  | Enable expandable rows                   |
| `rowKey`             | `string \| ((row: T) => string \| number)` | `'id'`                                   | Key for row identification               |
| `pageSize`           | `number`                                   | `10`                                     | Number of items per page                 |
| `pageSizeOptions`    | `number[]`                                 | `[5, 10, 20, 50]`                        | Available page size options              |
| `showLoadingOverlay` | `boolean`                                  | `false`                                  | Show loading overlay instead of skeleton |
| `emptyMessage`       | `string`                                   | `'No data available'`                    | Custom empty state message               |
| `errorMessage`       | `string`                                   | `'An error occurred while loading data'` | Custom error message                     |

## Events

| Event              | Payload                                       | Description                         |
| ------------------ | --------------------------------------------- | ----------------------------------- |
| `sort`             | `{ key: string, direction: 'asc' \| 'desc' }` | Emitted when column sorting changes |
| `page-change`      | `number`                                      | Emitted when page changes           |
| `page-size-change` | `number`                                      | Emitted when page size changes      |
| `row-expand`       | `TableRow<T>`                                 | Emitted when row is expanded        |
| `row-collapse`     | `TableRow<T>`                                 | Emitted when row is collapsed       |
| `row-click`        | `TableRow<T>`                                 | Emitted when row is clicked         |
| `error`            | `string`                                      | Emitted when error state changes    |

## Column Configuration

```typescript
interface TableColumn<T = TableData> {
  key: string // Property key in data object
  label: string // Display label
  sortable?: boolean // Enable sorting for this column
  width?: string | number // Column width
  align?: 'left' | 'center' | 'right' // Text alignment
  render?: (value: CellValue, row: T, index: number) => RenderResult // Custom render function
}
```

### Column Examples

```typescript
const columns: TableColumn[] = [
  // Basic column
  { key: 'name', label: 'Name', sortable: true },

  // Column with custom width and alignment
  { key: 'salary', label: 'Salary', sortable: true, align: 'right', width: '120px' },

  // Column with custom render function
  {
    key: 'status',
    label: 'Status',
    sortable: true,
    render: (value) => (value === 'active' ? '✅ Active' : '❌ Inactive'),
  },
]
```

## Custom Cell Rendering

### Using Slots

```vue
<BaseTable :columns="columns" :data="data">
  <!-- Custom cell for 'status' column -->
  <template #cell-status="{ value, row }">
    <span :class="['status-badge', value]">
      {{ value }}
    </span>
  </template>
  
  <!-- Custom cell for 'salary' column -->
  <template #cell-salary="{ value }">
    <span class="salary">${{ value.toLocaleString() }}</span>
  </template>
</BaseTable>
```

### Using Render Functions

```typescript
const columns: TableColumn[] = [
  {
    key: 'rating',
    label: 'Rating',
    render: (value) => {
      const stars = '★'.repeat(Math.floor(value)) + '☆'.repeat(5 - Math.floor(value))
      return `${stars} (${value})`
    },
  },
]
```

## Expandable Rows

```vue
<template>
  <BaseTable
    :columns="columns"
    :data="hierarchicalData"
    :expandable="true"
    @row-expand="handleRowExpand"
    @row-collapse="handleRowCollapse"
  />
</template>

<script setup lang="ts">
const hierarchicalData = [
  {
    id: 1,
    name: 'Engineering Department',
    manager: 'John Doe',
    children: [
      { id: 11, name: 'Frontend Team', manager: 'Alice Johnson' },
      { id: 12, name: 'Backend Team', manager: 'Bob Smith' },
    ],
  },
]

const handleRowExpand = (row: TableRow) => {
  console.log('Row expanded:', row)
}

const handleRowCollapse = (row: TableRow) => {
  console.log('Row collapsed:', row)
}
</script>
```

## API Integration

### Using API URL

```vue
<template>
  <BaseTable
    :columns="columns"
    api-url="/api/users"
    :loading="loading"
    :error="error"
    @sort="handleSort"
    @page-change="handlePageChange"
  />
</template>
```

### Using Custom Fetch Function

```vue
<template>
  <BaseTable
    :columns="columns"
    :data="data"
    :loading="loading"
    :error="error"
    @sort="handleSort"
    @page-change="handlePageChange"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useTableData } from '@/composables/useTableData'
import { mockApi } from '@/services/mockApi'

const { data, loading, error, changeSort, changePage } = useTableData({
  fetchFunction: mockApi.fetchUsers,
  autoLoad: true,
})

const handleSort = async (sort: TableSort) => {
  await changeSort(sort)
}

const handlePageChange = async (page: number) => {
  await changePage(page)
}
</script>
```

## Loading States

### Skeleton Loading (Default)

```vue
<BaseTable :columns="columns" :data="data" :loading="true" />
```

### Loading Overlay

```vue
<BaseTable :columns="columns" :data="data" :loading="true" :show-loading-overlay="true" />
```

## Error Handling

```vue
<template>
  <BaseTable
    :columns="columns"
    :data="data"
    :error="errorMessage"
    :error-message="customErrorMessage"
    @error="handleError"
  />
</template>

<script setup lang="ts">
const errorMessage = ref<string | null>(null)
const customErrorMessage = 'Custom error message'

const handleError = (error: string) => {
  console.log('Error occurred:', error)
  // Handle error (e.g., show notification, retry logic)
}
</script>
```

## Styling

The component includes comprehensive CSS styling with:

- Modern, clean design
- Hover effects and transitions
- Responsive layout
- Loading animations
- Status indicators
- Customizable themes via CSS variables

### Custom Styling

```vue
<style scoped>
/* Override default styles */
.base-table {
  --table-border-color: #e2e8f0;
  --table-header-bg: #f8fafc;
  --table-hover-bg: #f1f5f9;
}

/* Custom cell styles */
.status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge.active {
  background: #d4edda;
  color: #155724;
}

.status-badge.inactive {
  background: #f8d7da;
  color: #721c24;
}
</style>
```

## TypeScript Support

The component is fully typed with TypeScript generics:

```typescript
interface User {
  id: number
  name: string
  email: string
  role: string
  salary: number
}

// Typed table with User data
const columns: TableColumn<User>[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'salary', label: 'Salary', sortable: true, align: 'right' },
]

const users: User[] = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Developer', salary: 75000 },
]
```

## Accessibility

The component includes:

- Proper ARIA attributes
- Keyboard navigation support
- Screen reader compatibility
- Focus management
- Semantic HTML structure

## Browser Support

- Chrome 88+
- Firefox 85+
- Safari 14+
- Edge 88+

## Performance

- Virtual scrolling support for large datasets
- Efficient re-rendering with Vue 3 reactivity
- Optimized sorting and filtering
- Lazy loading for expandable rows

## Contributing

When extending the BaseTable component:

1. Follow the existing TypeScript patterns
2. Add comprehensive tests for new features
3. Update documentation
4. Ensure accessibility compliance
5. Test with different data types and sizes

## Examples

See the demo page at `/table-demo` for comprehensive examples of all features including:

- Static data tables
- API integration
- Expandable rows
- Custom cell rendering
- Error handling
- Loading states
- Event handling
