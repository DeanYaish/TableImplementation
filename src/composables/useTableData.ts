import { ref, computed, watch, readonly } from 'vue'
import type { TableSort, TablePagination, TableRow, ApiResponse, TableData } from '@/types/table'

// Type for items that have an ID property
export interface IdentifiableItem {
  id: string | number
  [key: string]: unknown
}

export interface UseTableDataOptions<T = TableData> {
  apiUrl?: string
  initialPage?: number
  initialPageSize?: number
  initialSort?: TableSort | null
  autoLoad?: boolean
  fetchFunction?: (
    page: number,
    pageSize: number,
    sort?: TableSort | null,
  ) => Promise<ApiResponse<T>>
}

export function useTableData<T = TableData>(options: UseTableDataOptions<T> = {}) {
  const {
    apiUrl,
    initialPage = 1,
    initialPageSize = 10,
    initialSort = null,
    autoLoad = true,
    fetchFunction,
  } = options

  // State
  const data = ref<T[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const sort = ref<TableSort | null>(initialSort)
  const pagination = ref<TablePagination>({
    page: initialPage,
    pageSize: initialPageSize,
    total: 0,
  })

  // Computed
  const tableRows = computed<TableRow<T>[]>(() => {
    return data.value.map((item, index) => ({
      id: (item as IdentifiableItem).id || index,
      data: item,
      expanded: false,
      children: [],
      level: 0,
    }))
  })

  const totalPages = computed(() => Math.ceil(pagination.value.total / pagination.value.pageSize))

  const hasData = computed(() => data.value.length > 0)
  const isEmpty = computed(() => !loading.value && !hasData.value)

  // Methods
  const fetchData = async (
    page: number = pagination.value.page,
    pageSize: number = pagination.value.pageSize,
    sortData: TableSort | null = sort.value,
  ) => {
    if (!fetchFunction && !apiUrl) {
      console.warn('No fetch function or API URL provided')
      return
    }

    loading.value = true
    error.value = null

    try {
      let response: ApiResponse<T>

      if (fetchFunction) {
        response = await fetchFunction(page, pageSize, sortData)
      } else if (apiUrl) {
        // Build query parameters
        const params = new URLSearchParams({
          page: page.toString(),
          pageSize: pageSize.toString(),
        })

        if (sortData) {
          params.append('sort', sortData.key)
          params.append('direction', sortData.direction)
        }

        const url = `${apiUrl}?${params.toString()}`
        const result = await fetch(url)

        if (!result.ok) {
          throw new Error(`HTTP error! status: ${result.status}`)
        }

        response = await result.json()
      } else {
        throw new Error('No data source configured')
      }

      data.value = response.data
      pagination.value = {
        page: response.page,
        pageSize: response.pageSize,
        total: response.total,
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'An error occurred while fetching data'
      console.error('Error fetching table data:', err)
    } finally {
      loading.value = false
    }
  }

  const refresh = () => {
    return fetchData()
  }

  const changePage = async (page: number) => {
    if (page < 1 || page > totalPages.value) return

    pagination.value.page = page
    await fetchData(page, pagination.value.pageSize, sort.value)
  }

  const changePageSize = async (pageSize: number) => {
    pagination.value.pageSize = pageSize
    pagination.value.page = 1 // Reset to first page
    await fetchData(1, pageSize, sort.value)
  }

  const changeSort = async (newSort: TableSort | null) => {
    sort.value = newSort
    pagination.value.page = 1 // Reset to first page
    await fetchData(1, pagination.value.pageSize, newSort)
  }

  const setData = (newData: T[]) => {
    data.value = newData
    pagination.value.total = newData.length
    loading.value = false
    error.value = null
  }

  const clearData = () => {
    data.value = []
    pagination.value.total = 0
    error.value = null
  }

  const setError = (errorMessage: string) => {
    error.value = errorMessage
    loading.value = false
  }

  const clearError = () => {
    error.value = null
  }

  // Auto-load data on mount if enabled
  if (autoLoad) {
    fetchData()
  }

  return {
    // State
    data: readonly(data),
    loading: readonly(loading),
    error: readonly(error),
    sort: readonly(sort),
    pagination: readonly(pagination),

    // Computed
    tableRows,
    totalPages,
    hasData,
    isEmpty,

    // Methods
    fetchData,
    refresh,
    changePage,
    changePageSize,
    changeSort,
    setData,
    clearData,
    setError,
    clearError,
  }
}
