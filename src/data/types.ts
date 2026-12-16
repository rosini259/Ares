export interface Coach {
  id: string
  name: string
  email: string
  photoUrl?: string
  bio?: string
  subscriptionTier: 'starter' | 'pro' | 'elite'
  toastPopupsEnabled: boolean
  createdAt: string
}

export interface Client {
  id: string
  coachId: string
  name: string
  phone: string
  email: string
  intakeNotes?: string
  coachNotes?: string
  isActive: boolean
  tags: string[]
  createdAt: string
}

export type PlanType = 'workout' | 'nutrition' | 'cardio'

export type CheckInFrequency = 'daily' | 'weekly' | 'monthly'

export interface Plan {
  id: string
  coachId: string
  clientId: string | null
  type: PlanType
  title: string
  subType: string | null
  subSubType: string | null
  tags: string[]
  checkpointDate: string | null
  checkInFrequency: CheckInFrequency | null
  isActive: boolean
  content: WorkoutPlanContent | NutritionPlanContent | CardioPlanContent
  createdAt: string
}

export type PlanContent = WorkoutPlanContent | NutritionPlanContent | CardioPlanContent

export interface WorkoutExercise {
  id: string
  name: string
  targetSets: number
  targetReps: number
  restSeconds?: number
  intensity?: { rpe?: number; rir?: number; percentage1rm?: number }
  tempo?: string
  notes?: string
}

export interface WorkoutPlanContent {
  exercises: WorkoutExercise[]
}

export interface NutritionMeal {
  id: string
  name: string
  items: string[]
  targetCalories: number
  targetMacros: { protein: number; carbs: number; fat: number }
  time?: string
}

export interface NutritionPlanContent {
  targetCalories: number
  targetMacros: { protein: number; carbs: number; fat: number }
  targetWater: number
  meals: NutritionMeal[]
  notes?: string
}

export interface CardioExercise {
  id: string
  name: string
  reps?: number
  durationSeconds?: number
  sets: number
  targetCalories?: number
  notes?: string
}

export interface CardioPlanContent {
  exercises: CardioExercise[]
}

export type CheckInSource = 'client_submitted' | 'coach_manual'

export type CheckInItemStatus = 'as_planned' | 'changed'

export interface ExerciseLogEntry {
  planExerciseId?: string
  name?: string
  status: CheckInItemStatus
  actualSets?: number
  actualReps?: number
  actualWeight?: number
  timestamp: string
  notes?: string
  coachNote?: string
}

export interface WorkoutLogEntry {
  exercises: ExerciseLogEntry[]
}

export interface CardioExerciseLogEntry {
  planExerciseId?: string
  name?: string
  status: CheckInItemStatus
  actualReps?: number
  actualDurationSeconds?: number
  actualSets?: number
  actualCaloriesBurned?: number
  timestamp: string
  notes?: string
  coachNote?: string
}

export interface CardioLogEntry {
  exercises: CardioExerciseLogEntry[]
}

export interface MealLogEntry {
  planMealId?: string
  name?: string
  status: CheckInItemStatus
  actualCalories?: number
  actualMacros?: { protein: number; carbs: number; fat: number }
  timestamp: string
  notes?: string
  coachNote?: string
}

export interface NutritionLogEntry {
  meals: MealLogEntry[]
  water: number
  bodyWeight?: number
  notes?: string
}

export interface CheckIn {
  id: string
  clientId: string
  planId: string
  date: string
  source: CheckInSource
  reviewed: boolean
  reviewedAt?: string
  workoutLog?: WorkoutLogEntry
  nutritionLog?: NutritionLogEntry
  cardioLog?: CardioLogEntry
  coachNotes?: string
}

export interface ProgressPhoto {
  id: string
  clientId: string
  imageUrl: string
  date: string
  notes?: string
  noteVisibleToClient?: boolean
}

export interface BodyMeasurement {
  id: string
  clientId: string
  date: string
  waist?: number
  chest?: number
  hips?: number
  arms?: number
  thighs?: number
  notes?: string
  noteVisibleToClient?: boolean
}

export interface ClientPackage {
  id: string
  clientId: string
  startDate: string
  expiryDate: string
  isActive: boolean
  subscriptionOfferId?: string | null
  subscriptionOfferTitle?: string | null
}

export interface SubscriptionOffer {
  id: string
  coachId: string
  title: string
  durationDays: number
  price: number
  description?: string
  createdAt: string
}

export interface ActivityLogEntry {
  id: string
  clientId: string
  description: string
  timestamp: string
}

export type ToastType = 'plan_overdue' | 'package_expired'

export interface Toast {
  id: string
  coachId: string
  type: ToastType
  clientId: string
  planType?: PlanType
  message: string
  triggerDate: string
  dismissed: boolean
  createdAt: string
}

export type Result<T, E extends string = string> =
  { success: true; data: T } | { success: false; reason: E }

export type ActionResult<E extends string = string> =
  { success: true } | { success: false; reason: E }
