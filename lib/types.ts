export type Profile = {
  user_id: string
  nickname: string
  notification_time: string | null
  created_at: string
}

export type Habit = {
  habit_id: string
  user_id: string
  name: string
  order_index: number
  is_active: boolean
  created_at: string
}

export type HabitLog = {
  log_id: string
  habit_id: string
  date: string
  is_done: boolean
  completed_at: string | null
}

export type MessageType = 'none' | 'restart' | 'praise' | 'celebrate'

export type NudgeResponse = {
  show: boolean
  message_type: MessageType
  message: string
}

export type HabitWithLog = Habit & {
  log: HabitLog | null
}
