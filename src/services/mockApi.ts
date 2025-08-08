import type { ApiResponse, TableData } from '@/types/table'

// Mock data types
export interface User {
  id: number
  name: string
  email: string
  role: string
  department: string
  status: 'active' | 'inactive'
  joinDate: string
  salary: number
}

export interface Product {
  id: number
  name: string
  category: string
  price: number
  stock: number
  supplier: string
  rating: number
}

// Mock data
const mockUsers: User[] = [
  {
    id: 1,
    name: 'John Doe',
    email: 'john.doe@example.com',
    role: 'Developer',
    department: 'Engineering',
    status: 'active',
    joinDate: '2023-01-15',
    salary: 75000,
  },
  {
    id: 2,
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    role: 'Designer',
    department: 'Design',
    status: 'active',
    joinDate: '2023-02-20',
    salary: 65000,
  },
  {
    id: 3,
    name: 'Bob Johnson',
    email: 'bob.johnson@example.com',
    role: 'Manager',
    department: 'Sales',
    status: 'inactive',
    joinDate: '2022-11-10',
    salary: 85000,
  },
  {
    id: 4,
    name: 'Alice Brown',
    email: 'alice.brown@example.com',
    role: 'Analyst',
    department: 'Marketing',
    status: 'active',
    joinDate: '2023-03-05',
    salary: 60000,
  },
  {
    id: 5,
    name: 'Charlie Wilson',
    email: 'charlie.wilson@example.com',
    role: 'Developer',
    department: 'Engineering',
    status: 'active',
    joinDate: '2023-01-30',
    salary: 70000,
  },
]

const mockProducts: Product[] = [
  {
    id: 1,
    name: 'Laptop Pro',
    category: 'Electronics',
    price: 1299.99,
    stock: 50,
    supplier: 'TechCorp',
    rating: 4.5,
  },
  {
    id: 2,
    name: 'Wireless Mouse',
    category: 'Accessories',
    price: 29.99,
    stock: 200,
    supplier: 'AccessoryPlus',
    rating: 4.2,
  },
  {
    id: 3,
    name: 'Gaming Keyboard',
    category: 'Gaming',
    price: 149.99,
    stock: 75,
    supplier: 'GameGear',
    rating: 4.7,
  },
  {
    id: 4,
    name: 'Monitor 27"',
    category: 'Electronics',
    price: 299.99,
    stock: 30,
    supplier: 'DisplayTech',
    rating: 4.3,
  },
  {
    id: 5,
    name: 'USB Cable',
    category: 'Accessories',
    price: 9.99,
    stock: 500,
    supplier: 'CableCo',
    rating: 3.8,
  },
]

// Simulate API delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// Mock API functions
export const mockApi = {
  async fetchUsers(
    page: number = 1,
    pageSize: number = 10,
    sort?: { key: string; direction: 'asc' | 'desc' },
  ): Promise<ApiResponse<User>> {
    await delay(800) // Simulate network delay

    let filteredData = [...mockUsers]

    // Apply sorting if provided
    if (sort) {
      filteredData.sort((a, b) => {
        const aValue = a[sort.key as keyof User]
        const bValue = b[sort.key as keyof User]

        if (typeof aValue === 'string' && typeof bValue === 'string') {
          return sort.direction === 'asc'
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue)
        }

        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return sort.direction === 'asc' ? aValue - bValue : bValue - aValue
        }

        return 0
      })
    }

    // Apply pagination
    const startIndex = (page - 1) * pageSize
    const endIndex = startIndex + pageSize
    const paginatedData = filteredData.slice(startIndex, endIndex)

    return {
      data: paginatedData,
      total: filteredData.length,
      page,
      pageSize,
    }
  },

  async fetchProducts(
    page: number = 1,
    pageSize: number = 10,
    sort?: { key: string; direction: 'asc' | 'desc' },
  ): Promise<ApiResponse<Product>> {
    await delay(600) // Simulate network delay

    let filteredData = [...mockProducts]

    // Apply sorting if provided
    if (sort) {
      filteredData.sort((a, b) => {
        const aValue = a[sort.key as keyof Product]
        const bValue = b[sort.key as keyof Product]

        if (typeof aValue === 'string' && typeof bValue === 'string') {
          return sort.direction === 'asc'
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue)
        }

        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return sort.direction === 'asc' ? aValue - bValue : bValue - aValue
        }

        return 0
      })
    }

    // Apply pagination
    const startIndex = (page - 1) * pageSize
    const endIndex = startIndex + pageSize
    const paginatedData = filteredData.slice(startIndex, endIndex)

    return {
      data: paginatedData,
      total: filteredData.length,
      page,
      pageSize,
    }
  },

  // Simulate error
  async fetchWithError(): Promise<ApiResponse<TableData>> {
    await delay(500)
    throw new Error('Failed to fetch data from server')
  },
}
