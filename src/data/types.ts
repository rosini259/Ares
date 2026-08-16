export interface Coach {
  id: string
  name: string
  email: string
  photoUrl?: string
  bio?: string
  subscriptionTier: 'starter' | 'pro' | 'elite'
  createdAt: string
}

export interface Client {
  id: string
  coachId: string
  name: string
  phone: string
  email: string
  intakeNotes?: string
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
  name: string
  items: string[]
  calories: number
  macros: { protein: number; carbs: number; fat: number }
}

export interface NutritionPlanContent {
  targetCalories: number
  targetMacros: { protein: number; carbs: number; fat: number }
  targetWater: number
  meals: NutritionMeal[]
  notes?: string
}

export interface CardioPlanContent {
  exercises: {
    name: string
    reps?: number
    durationSeconds?: number
    sets: number
    targetCalories?: number
    notes?: string
  }[]
}

export interface CheckIn {
  id: string
  clientId: string
  planId: string
  date: string
  workoutLog?: WorkoutLogEntry[]
  nutritionLog?: NutritionLogEntry
  cardioLog?: CardioLogEntry[]
  coachNotes?: string
}

export interface WorkoutLogEntry {
  exerciseName: string
  weight?: number
  reps: number
  sets: number
  notes?: string
}

export interface NutritionLogEntry {
  calories: number
  macros: { protein: number; carbs: number; fat: number }
  water: number
  bodyWeight?: number
  notes?: string
}

export interface CardioLogEntry {
  exerciseName: string
  reps?: number
  durationSeconds?: number
  sets: number
  caloriesBurned?: number
  notes?: string
}

export interface ProgressPhoto {
  id: string
  clientId: string
  imageUrl: string
  date: string
  notes?: string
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
}

export interface ClientPackage {
  id: string
  clientId: string
  startDate: string
  expiryDate: string
  isActive: boolean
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
