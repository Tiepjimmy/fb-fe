import { faker } from '@faker-js/faker'
import { type Task } from '@/features/tasks/data/schema'

// Fixed seed
faker.seed(12345)

const statuses = ['todo', 'in progress', 'done', 'canceled', 'backlog']
const labels = ['bug', 'feature', 'documentation']
const priorities = ['low', 'medium', 'high', 'critical']

let mockTasks: Task[] = Array.from({ length: 100 }, () => {
  return {
    id: `TASK-${faker.number.int({ min: 1000, max: 9999 })}`,
    title: faker.lorem.sentence({ min: 5, max: 15 }),
    status: faker.helpers.arrayElement(statuses),
    label: faker.helpers.arrayElement(labels),
    priority: faker.helpers.arrayElement(priorities),
  }
})

export const taskDb = {
  getAll: () => mockTasks,
  getById: (id: string) => mockTasks.find((t) => t.id === id),
  create: (data: Omit<Task, 'id'>) => {
    const newTask: Task = {
      ...data,
      id: `TASK-${faker.number.int({ min: 1000, max: 9999 })}`,
    }
    mockTasks = [newTask, ...mockTasks]
    return newTask
  },
  update: (id: string, updates: Partial<Task>) => {
    let updatedTask: Task | undefined
    mockTasks = mockTasks.map((t) => {
      if (t.id === id) {
        updatedTask = { ...t, ...updates }
        return updatedTask
      }
      return t
    })
    return updatedTask
  },
  delete: (id: string) => {
    mockTasks = mockTasks.filter((t) => t.id !== id)
  },
  deleteMany: (ids: string[]) => {
    mockTasks = mockTasks.filter((t) => !ids.includes(t.id))
  },
}
