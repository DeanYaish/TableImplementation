import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import BaseTable from '../BaseTable.vue'
import type { TableColumn, TableSort, CellValue } from '@/types/table'

// Mock data
const mockData = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Developer', salary: 75000 },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'Designer', salary: 65000 },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'Manager', salary: 85000 },
]

const mockColumns: TableColumn[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'role', label: 'Role', sortable: false },
  { key: 'salary', label: 'Salary', sortable: true, align: 'right' },
]

describe('BaseTable', () => {
  let wrapper: VueWrapper<InstanceType<typeof BaseTable>>

  beforeEach(() => {
    wrapper = mount(BaseTable, {
      props: {
        columns: mockColumns,
        data: mockData,
        sortable: true,
        pagination: true,
        expandable: false,
      },
    })
  })

  describe('Rendering', () => {
    it('renders table headers correctly', () => {
      const headers = wrapper.findAll('th')
      expect(headers).toHaveLength(4) // 4 columns

      expect(headers[0].text()).toContain('Name')
      expect(headers[1].text()).toContain('Email')
      expect(headers[2].text()).toContain('Role')
      expect(headers[3].text()).toContain('Salary')
    })

    it('renders table data correctly', () => {
      const rows = wrapper.findAll('tbody tr')
      expect(rows).toHaveLength(3) // 3 data rows

      const firstRow = rows[0]
      const cells = firstRow.findAll('td')
      expect(cells[0].text()).toContain('John Doe')
      expect(cells[1].text()).toContain('john@example.com')
      expect(cells[2].text()).toContain('Developer')
      expect(cells[3].text()).toContain('75,000')
    })

    it('applies column alignment correctly', () => {
      const cells = wrapper.findAll('td')
      const salaryCells = cells.filter(
        (cell) =>
          cell.text().includes('75,000') ||
          cell.text().includes('65,000') ||
          cell.text().includes('85,000'),
      )

      salaryCells.forEach((cell) => {
        expect(cell.classes()).toContain('align-right')
      })
    })
  })

  describe('Sorting', () => {
    it('emits sort event when sortable column header is clicked', async () => {
      const nameHeader = wrapper.find('th')
      await nameHeader.trigger('click')

      expect(wrapper.emitted('sort')).toBeTruthy()
      expect(wrapper.emitted('sort')[0]).toEqual([{ key: 'name', direction: 'asc' }])
    })

    it('changes sort direction on second click', async () => {
      const nameHeader = wrapper.find('th')

      // First click - ascending
      await nameHeader.trigger('click')
      expect(wrapper.emitted('sort')[0]).toEqual([{ key: 'name', direction: 'asc' }])

      // Second click - descending
      await nameHeader.trigger('click')
      expect(wrapper.emitted('sort')[1]).toEqual([{ key: 'name', direction: 'desc' }])
    })

    it('does not emit sort for non-sortable columns', async () => {
      const roleHeader = wrapper.findAll('th')[2] // Role column is not sortable
      await roleHeader.trigger('click')

      expect(wrapper.emitted('sort')).toBeFalsy()
    })

    it('shows sort indicators correctly', async () => {
      const nameHeader = wrapper.find('th')

      // Before sorting
      expect(nameHeader.find('.sort-icon').text()).toBe('↕')

      // After sorting
      await nameHeader.trigger('click')
      expect(nameHeader.find('.sort-icon').text()).toBe('↑')

      // After second click
      await nameHeader.trigger('click')
      expect(nameHeader.find('.sort-icon').text()).toBe('↓')
    })
  })

  describe('Pagination', () => {
    it('renders pagination controls when enabled', () => {
      expect(wrapper.find('.pagination-wrapper').exists()).toBe(true)
    })

    it('does not render pagination when disabled', async () => {
      await wrapper.setProps({ pagination: false })
      expect(wrapper.find('.pagination-wrapper').exists()).toBe(false)
    })

    it('emits page change event', async () => {
      const nextButton = wrapper.find('.pagination-button:last-child')
      await nextButton.trigger('click')

      expect(wrapper.emitted('page-change')).toBeTruthy()
      expect(wrapper.emitted('page-change')[0]).toEqual([2])
    })

    it('emits page size change event', async () => {
      const pageSizeSelect = wrapper.find('.page-size-select')
      await pageSizeSelect.setValue('20')

      expect(wrapper.emitted('page-size-change')).toBeTruthy()
      expect(wrapper.emitted('page-size-change')[0]).toEqual([20])
    })

    it('disables pagination buttons appropriately', () => {
      const prevButton = wrapper.find('.pagination-button:first-child')
      const nextButton = wrapper.find('.pagination-button:last-child')

      // On first page, previous should be disabled
      expect(prevButton.attributes('disabled')).toBeDefined()

      // Next button should be enabled if there are more pages
      expect(nextButton.attributes('disabled')).toBeUndefined()
    })
  })

  describe('Expandable Rows', () => {
    beforeEach(async () => {
      await wrapper.setProps({
        expandable: true,
        data: [
          {
            id: 1,
            name: 'Parent 1',
            children: [
              { id: 11, name: 'Child 1.1' },
              { id: 12, name: 'Child 1.2' },
            ],
          },
          {
            id: 2,
            name: 'Parent 2',
            children: [],
          },
        ],
      })
    })

    it('renders expand column when expandable is true', () => {
      const expandColumn = wrapper.find('.expand-column')
      expect(expandColumn.exists()).toBe(true)
    })

    it('shows expand button for rows with children', () => {
      const expandButtons = wrapper.findAll('.expand-button')
      expect(expandButtons).toHaveLength(1) // Only Parent 1 has children
    })

    it('emits row expand event when expand button is clicked', async () => {
      const expandButton = wrapper.find('.expand-button')
      await expandButton.trigger('click')

      expect(wrapper.emitted('row-expand')).toBeTruthy()
    })

    it('emits row collapse event when expanded row is collapsed', async () => {
      const expandButton = wrapper.find('.expand-button')

      // Expand first
      await expandButton.trigger('click')
      // Collapse
      await expandButton.trigger('click')

      expect(wrapper.emitted('row-collapse')).toBeTruthy()
    })
  })

  describe('Loading States', () => {
    it('shows loading skeleton when loading is true', async () => {
      await wrapper.setProps({ loading: true })

      const skeletonRows = wrapper.findAll('.skeleton-cell')
      expect(skeletonRows.length).toBeGreaterThan(0)
    })

    it('shows loading overlay when showLoadingOverlay is true', async () => {
      await wrapper.setProps({
        loading: true,
        showLoadingOverlay: true,
      })

      expect(wrapper.find('.loading-overlay').exists()).toBe(true)
    })

    it('applies loading class to table', async () => {
      await wrapper.setProps({ loading: true })

      expect(wrapper.find('.base-table').classes()).toContain('loading')
    })
  })

  describe('Error Handling', () => {
    it('shows error state when error is provided', async () => {
      await wrapper.setProps({
        error: 'Failed to load data',
        data: [],
      })

      expect(wrapper.find('.error-state').exists()).toBe(true)
      expect(wrapper.text()).toContain('Failed to load data')
    })

    it('emits error event when retry button is clicked', async () => {
      await wrapper.setProps({
        error: 'Failed to load data',
        data: [],
      })

      const retryButton = wrapper.find('.retry-button')
      await retryButton.trigger('click')

      expect(wrapper.emitted('error')).toBeTruthy()
    })
  })

  describe('Empty State', () => {
    it('shows empty state when no data is provided', async () => {
      await wrapper.setProps({ data: [] })

      expect(wrapper.find('.empty-state').exists()).toBe(true)
      expect(wrapper.text()).toContain('No data available')
    })

    it('shows custom empty message when provided', async () => {
      await wrapper.setProps({
        data: [],
        emptyMessage: 'No records found',
      })

      expect(wrapper.text()).toContain('No records found')
    })
  })

  describe('Row Click Events', () => {
    it('emits row click event when row is clicked', async () => {
      const firstRow = wrapper.find('tbody tr')
      await firstRow.trigger('click')

      expect(wrapper.emitted('row-click')).toBeTruthy()
      expect(wrapper.emitted('row-click')[0][0].data).toEqual(mockData[0])
    })
  })

  describe('Custom Cell Rendering', () => {
    it('renders custom cell content via slots', async () => {
      const wrapperWithSlots = mount(BaseTable, {
        props: {
          columns: mockColumns,
          data: mockData,
        },
        slots: {
          'cell-name': '<span class="custom-name">{{ value }}</span>',
        },
      })

      const customName = wrapperWithSlots.find('.custom-name')
      expect(customName.exists()).toBe(true)
    })

    it('uses column render function when provided', async () => {
      const columnsWithRender = mockColumns.map((col) => ({
        ...col,
        render: (value: CellValue) => `Custom: ${value}`,
      }))

      await wrapper.setProps({ columns: columnsWithRender })

      const cells = wrapper.findAll('td')
      expect(cells[0].text()).toContain('Custom: John Doe')
    })
  })

  describe('Responsive Design', () => {
    it('applies responsive styles correctly', () => {
      const tableWrapper = wrapper.find('.table-wrapper')
      expect(tableWrapper.exists()).toBe(true)
    })
  })

  describe('Accessibility', () => {
    it('has proper table structure', () => {
      expect(wrapper.find('table').exists()).toBe(true)
      expect(wrapper.find('thead').exists()).toBe(true)
      expect(wrapper.find('tbody').exists()).toBe(true)
    })

    it('has proper ARIA attributes for sortable columns', () => {
      const sortableHeader = wrapper.find('th')
      expect(sortableHeader.attributes('role')).toBe('columnheader')
    })
  })
})
