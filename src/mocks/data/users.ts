import { faker } from '@faker-js/faker'
import { type User } from '@/features/users/data/schema'

faker.seed(67890)

export let mockUsers: User[] = Array.from({ length: 500 }, () => {
  const firstName = faker.person.firstName()
  const lastName = faker.person.lastName()
  return {
    id: faker.string.uuid(),
    firstName,
    lastName,
    username: faker.internet.username({ firstName, lastName }).toLocaleLowerCase(),
    email: faker.internet.email({ firstName }).toLocaleLowerCase(),
    phoneNumber: faker.phone.number({ style: 'international' }),
    status: faker.helpers.arrayElement([
      'active',
      'inactive',
      'invited',
      'suspended',
    ]),
    role: faker.helpers.arrayElement([
      'superadmin',
      'admin',
      'cashier',
      'manager',
    ]),
    createdAt: faker.date.past(),
    updatedAt: faker.date.recent(),
  }
})

export const userDb = {
  getAll: () => mockUsers,
  getById: (id: string) => mockUsers.find((u) => u.id === id),
  create: (data: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newUser: User = {
      ...data,
      id: faker.string.uuid(),
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    mockUsers = [newUser, ...mockUsers]
    return newUser
  },
  update: (id: string, updates: Partial<User>) => {
    let updatedUser: User | undefined
    mockUsers = mockUsers.map((u) => {
      if (u.id === id) {
        updatedUser = { ...u, ...updates, updatedAt: new Date() }
        return updatedUser
      }
      return u
    })
    return updatedUser
  },
  delete: (id: string) => {
    mockUsers = mockUsers.filter((u) => u.id !== id)
  },
  deleteMany: (ids: string[]) => {
    mockUsers = mockUsers.filter((u) => !ids.includes(u.id))
  },
}
