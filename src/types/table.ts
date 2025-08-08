// Generic type for table data
export type TableData = Record<string, unknown>

// Type for cell values that can be rendered
export type CellValue = string | number | boolean | Date | null | undefined

// Type for render function return value
export type RenderResult = string | number | boolean | null | undefined

// Type for row key function
export type RowKeyFunction<T> = (row: T) => string | number

// Type for row key (can be string or function)
export type RowKey<T> = string | RowKeyFunction<T>

// Type guard to check if a value is a number
export const isNumber = (value: CellValue): value is number => {
  return typeof value === 'number' && !isNaN(value)
}

// Type guard to check if a value is a string
export const isString = (value: CellValue): value is string => {
  return typeof value === 'string'
}

// Type guard to check if a value is a boolean
export const isBoolean = (value: CellValue): value is boolean => {
  return typeof value === 'boolean'
}

// Type guard to check if a value is a Date
export const isDate = (value: CellValue): value is Date => {
  return value instanceof Date
}

// Type guard to check if a value is null or undefined
export const isNullOrUndefined = (value: CellValue): value is null | undefined => {
  return value === null || value === undefined
}

export interface TableColumn<T = TableData> {
  key: string
  label: string
  sortable?: boolean
  width?: string | number
  align?: 'left' | 'center' | 'right'
  render?: (value: CellValue, row: T, index: number) => RenderResult
}

export interface TableRow<T = TableData> {
  id: string | number
  data: T
  expanded?: boolean
  children?: TableRow<T>[]
  level?: number
}

export interface TableSort {
  key: string
  direction: 'asc' | 'desc'
}

export interface TablePagination {
  page: number
  pageSize: number
  total: number
}

export interface TableState<T = TableData> {
  data: TableRow<T>[]
  loading: boolean
  error: string | null
  sort: TableSort | null
  pagination: TablePagination
  expandedRows: Set<string | number>
}

export interface ApiResponse<T = TableData> {
  data: T[]
  total: number
  page: number
  pageSize: number
}

export interface TableProps<T = TableData> {
  columns: TableColumn<T>[]
  data?: T[]
  apiUrl?: string
  loading?: boolean
  error?: string | null
  sortable?: boolean
  pagination?: boolean
  expandable?: boolean
  rowKey?: RowKey<T>
  pageSize?: number
  pageSizeOptions?: number[]
  showLoadingOverlay?: boolean
  emptyMessage?: string
  errorMessage?: string
}

export interface TableEmits<T = TableData> {
  (e: 'sort', sort: TableSort): void
  (e: 'page-change', page: number): void
  (e: 'page-size-change', pageSize: number): void
  (e: 'row-expand', row: TableRow<T>): void
  (e: 'row-collapse', row: TableRow<T>): void
  (e: 'row-click', row: TableRow<T>): void
  (e: 'error', error: string): void
}
