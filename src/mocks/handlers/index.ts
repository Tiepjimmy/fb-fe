import { authHandlers } from './auth'
import { userHandlers } from './users'
import { taskHandlers } from './tasks'
import { dashboardHandlers } from './dashboard'
import { settingHandlers } from "@/mocks/handlers/setting.ts";

export const handlers = [
  ...authHandlers,
  ...settingHandlers,
  ...userHandlers,
  ...taskHandlers,
  ...dashboardHandlers,
]
