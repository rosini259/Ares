import type {
  ActivityLogEntry,
  BodyMeasurement,
  CheckIn,
  Client,
  ClientPackage,
  Coach,
  Plan,
  PlanContent,
  PlanType,
  PlanVersion,
  ProgressPhoto,
  Toast,
} from '../types'

const DAY_MS = 86_400_000

const now = new Date()
const nowMs = now.getTime()

function daysAgo(days: number): string {
  return new Date(nowMs - days * DAY_MS).toISOString()
}

function daysFromNow(days: number): string {
  return new Date(nowMs + days * DAY_MS).toISOString()
}

export interface Database {
  coaches: Coach[]
  clients: Client[]
  plans: Plan[]
  planVersions: PlanVersion[]
  checkIns: CheckIn[]
  progressPhotos: ProgressPhoto[]
  bodyMeasurements: BodyMeasurement[]
  clientPackages: ClientPackage[]
  activityLogs: ActivityLogEntry[]
  toasts: Toast[]
}

export function createId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`
}

const coach: Coach = {
  id: 'coach-1',
  name: 'Coach Maya',
  email: 'maya@ares.test',
  photoUrl: undefined,
  bio: 'Strength and conditioning specialist with 8 years of experience.',
  subscriptionTier: 'pro',
  createdAt: daysAgo(400),
}

const clients: Client[] = [
  {
    id: 'client-1',
    coachId: coach.id,
    name: 'Aya Mansour',
    contactInfo: '+201000000001 | aya@example.test',
    intakeNotes: 'Weight loss goal, 12 weeks. Previous experience with gym training.',
    isActive: true,
    tags: ['Weight Loss', 'New Client'],
    createdAt: daysAgo(300),
  },
  {
    id: 'client-2',
    coachId: coach.id,
    name: 'Omar Haddad',
    contactInfo: '+201000000002 | omar@example.test',
    intakeNotes: 'Hypertrophy focus, trains 5x/week.',
    isActive: true,
    tags: ['Strength', 'VIP'],
    createdAt: daysAgo(280),
  },
  {
    id: 'client-3',
    coachId: coach.id,
    name: 'Lina Saleh',
    contactInfo: '+201000000003 | lina@example.test',
    intakeNotes: 'Nutrition-only coaching, meal prep twice a week.',
    isActive: true,
    tags: ['Nutrition-only'],
    createdAt: daysAgo(250),
  },
  {
    id: 'client-4',
    coachId: coach.id,
    name: 'Karim Nour',
    contactInfo: '+201000000004 | karim@example.test',
    intakeNotes: 'Cardio endurance, preparing for a 10k run.',
    isActive: true,
    tags: ['Cardio'],
    createdAt: daysAgo(220),
  },
  {
    id: 'client-5',
    coachId: coach.id,
    name: 'Sarah Younes',
    contactInfo: '+201000000005 | sarah@example.test',
    intakeNotes: 'Was on a 6-month plan, paused mid-cycle.',
    isActive: false,
    tags: ['Weight Loss'],
    createdAt: daysAgo(200),
  },
  {
    id: 'client-6',
    coachId: coach.id,
    name: 'Tarek Zaki',
    contactInfo: '+201000000006 | tarek@example.test',
    intakeNotes: 'General fitness, 3x/week full body.',
    isActive: true,
    tags: ['New Client'],
    createdAt: daysAgo(90),
  },
  {
    id: 'client-7',
    coachId: coach.id,
    name: 'Dina Adel',
    contactInfo: '+201000000007 | dina@example.test',
    intakeNotes: 'Previously archived, kept on record.',
    isActive: false,
    tags: ['VIP'],
    createdAt: daysAgo(180),
  },
  {
    id: 'client-8',
    coachId: coach.id,
    name: 'Hany Farouk',
    contactInfo: '+201000000008 | hany@example.test',
    intakeNotes: 'New client, strength + new program.',
    isActive: true,
    tags: ['Strength', 'Athlete'],
    createdAt: daysAgo(90),
  },
]

const templateWorkoutContent: PlanContent = {
  exercises: [
    { name: 'Barbell Squat', targetSets: 4, targetReps: 8 },
    { name: 'Bench Press', targetSets: 4, targetReps: 10 },
    { name: 'Bent Over Row', targetSets: 3, targetReps: 10 },
  ],
}

const templateNutritionContent: PlanContent = {
  targetCalories: 2400,
  targetMacros: { protein: 160, carbs: 260, fat: 70 },
  targetWater: 3,
  notes: 'Maintenance calories, high protein.',
}

const templateCardioContent: PlanContent = {
  exercises: [
    { name: 'Zone 2 Treadmill', durationSeconds: 1800, sets: 1, targetCalories: 250 },
    { name: 'Interval Sprints', durationSeconds: 900, sets: 3 },
  ],
}

const plans: Plan[] = [
  {
    id: 'template-workout',
    coachId: coach.id,
    clientId: null,
    type: 'workout',
    title: 'Full Body Foundation',
    checkpointDate: null,
    checkInFrequency: null,
    isActive: false,
    createdAt: daysAgo(310),
  },
  {
    id: 'template-nutrition',
    coachId: coach.id,
    clientId: null,
    type: 'nutrition',
    title: 'Balanced Nutrition Base',
    checkpointDate: null,
    checkInFrequency: null,
    isActive: false,
    createdAt: daysAgo(310),
  },
  {
    id: 'template-cardio',
    coachId: coach.id,
    clientId: null,
    type: 'cardio',
    title: 'Cardio Base',
    checkpointDate: null,
    checkInFrequency: null,
    isActive: false,
    createdAt: daysAgo(310),
  },
  {
    id: 'plan-1',
    coachId: coach.id,
    clientId: 'client-1',
    type: 'workout',
    title: 'Full Body Foundation',
    checkpointDate: daysFromNow(20),
    checkInFrequency: 'weekly',
    isActive: true,
    createdAt: daysAgo(300),
  },
  {
    id: 'plan-2',
    coachId: coach.id,
    clientId: 'client-1',
    type: 'nutrition',
    title: 'Cutting Nutrition',
    checkpointDate: daysFromNow(30),
    checkInFrequency: 'weekly',
    isActive: true,
    createdAt: daysAgo(60),
  },
  {
    id: 'plan-3',
    coachId: coach.id,
    clientId: 'client-2',
    type: 'workout',
    title: 'Hypertrophy Split',
    checkpointDate: daysFromNow(10),
    checkInFrequency: 'weekly',
    isActive: true,
    createdAt: daysAgo(280),
  },
  {
    id: 'plan-4',
    coachId: coach.id,
    clientId: 'client-2',
    type: 'nutrition',
    title: 'Maintenance Nutrition',
    checkpointDate: daysFromNow(15),
    checkInFrequency: 'monthly',
    isActive: true,
    createdAt: daysAgo(120),
  },
  {
    id: 'plan-5',
    coachId: coach.id,
    clientId: 'client-3',
    type: 'cardio',
    title: 'Endurance Cardio',
    checkpointDate: daysFromNow(5),
    checkInFrequency: 'daily',
    isActive: true,
    createdAt: daysAgo(250),
  },
  {
    id: 'plan-6',
    coachId: coach.id,
    clientId: 'client-4',
    type: 'workout',
    title: 'Strength Block',
    checkpointDate: daysAgo(2),
    checkInFrequency: 'weekly',
    isActive: true,
    createdAt: daysAgo(220),
  },
  {
    id: 'plan-7',
    coachId: coach.id,
    clientId: 'client-4',
    type: 'nutrition',
    title: 'Lean Nutrition',
    checkpointDate: daysAgo(2),
    checkInFrequency: 'weekly',
    isActive: true,
    createdAt: daysAgo(100),
  },
  {
    id: 'plan-8',
    coachId: coach.id,
    clientId: 'client-6',
    type: 'cardio',
    title: 'Recovery Cardio',
    checkpointDate: daysFromNow(14),
    checkInFrequency: 'weekly',
    isActive: true,
    createdAt: daysAgo(60),
  },
  {
    id: 'plan-9',
    coachId: coach.id,
    clientId: 'client-8',
    type: 'workout',
    title: 'Home Program',
    checkpointDate: daysFromNow(30),
    checkInFrequency: 'weekly',
    isActive: true,
    createdAt: daysAgo(80),
  },
  {
    id: 'plan-10',
    coachId: coach.id,
    clientId: 'client-1',
    type: 'workout',
    title: 'Old Strength Plan',
    checkpointDate: daysAgo(100),
    checkInFrequency: 'weekly',
    isActive: false,
    createdAt: daysAgo(320),
  },
]

const planVersions: PlanVersion[] = [
  {
    id: 'version-template-workout-1',
    planId: 'template-workout',
    versionNumber: 1,
    content: templateWorkoutContent,
    createdAt: daysAgo(310),
  },
  {
    id: 'version-template-nutrition-1',
    planId: 'template-nutrition',
    versionNumber: 1,
    content: templateNutritionContent,
    createdAt: daysAgo(310),
  },
  {
    id: 'version-template-cardio-1',
    planId: 'template-cardio',
    versionNumber: 1,
    content: templateCardioContent,
    createdAt: daysAgo(310),
  },
  {
    id: 'version-plan-1-1',
    planId: 'plan-1',
    versionNumber: 1,
    content: templateWorkoutContent,
    createdAt: daysAgo(300),
  },
  {
    id: 'version-plan-2-1',
    planId: 'plan-2',
    versionNumber: 1,
    content: {
      targetCalories: 2000,
      targetMacros: { protein: 170, carbs: 190, fat: 60 },
      targetWater: 3.5,
      notes: 'Cutting phase.',
    },
    createdAt: daysAgo(60),
  },
  {
    id: 'version-plan-3-1',
    planId: 'plan-3',
    versionNumber: 1,
    content: {
      exercises: [
        { name: 'Squat', targetSets: 4, targetReps: 8 },
        { name: 'OHP', targetSets: 4, targetReps: 8 },
      ],
    },
    createdAt: daysAgo(280),
  },
  {
    id: 'version-plan-3-2',
    planId: 'plan-3',
    versionNumber: 2,
    content: {
      exercises: [
        { name: 'Squat', targetSets: 4, targetReps: 8 },
        { name: 'OHP', targetSets: 4, targetReps: 8 },
        { name: 'Deadlift', targetSets: 3, targetReps: 5 },
      ],
    },
    createdAt: daysAgo(180),
  },
  {
    id: 'version-plan-3-3',
    planId: 'plan-3',
    versionNumber: 3,
    content: {
      exercises: [
        { name: 'Squat', targetSets: 4, targetReps: 6 },
        { name: 'OHP', targetSets: 4, targetReps: 8 },
        { name: 'Deadlift', targetSets: 3, targetReps: 5 },
        { name: 'Pull Ups', targetSets: 3, targetReps: 8 },
      ],
    },
    createdAt: daysAgo(80),
  },
  {
    id: 'version-plan-4-1',
    planId: 'plan-4',
    versionNumber: 1,
    content: {
      targetCalories: 2600,
      targetMacros: { protein: 150, carbs: 300, fat: 80 },
      targetWater: 3,
    },
    createdAt: daysAgo(120),
  },
  {
    id: 'version-plan-5-1',
    planId: 'plan-5',
    versionNumber: 1,
    content: {
      exercises: [{ name: 'Zone 2 Bike', durationSeconds: 2400, sets: 1, targetCalories: 300 }],
    },
    createdAt: daysAgo(250),
  },
  {
    id: 'version-plan-6-1',
    planId: 'plan-6',
    versionNumber: 1,
    content: templateWorkoutContent,
    createdAt: daysAgo(220),
  },
  {
    id: 'version-plan-6-2',
    planId: 'plan-6',
    versionNumber: 2,
    content: {
      exercises: [
        { name: 'Barbell Squat', targetSets: 5, targetReps: 5 },
        { name: 'Bench Press', targetSets: 5, targetReps: 5 },
        { name: 'Deadlift', targetSets: 3, targetReps: 3 },
      ],
    },
    createdAt: daysAgo(90),
  },
  {
    id: 'version-plan-7-1',
    planId: 'plan-7',
    versionNumber: 1,
    content: {
      targetCalories: 2100,
      targetMacros: { protein: 160, carbs: 200, fat: 65 },
      targetWater: 3,
    },
    createdAt: daysAgo(100),
  },
  {
    id: 'version-plan-8-1',
    planId: 'plan-8',
    versionNumber: 1,
    content: {
      exercises: [{ name: 'Recovery Walk', durationSeconds: 1800, sets: 1 }],
    },
    createdAt: daysAgo(60),
  },
  {
    id: 'version-plan-9-1',
    planId: 'plan-9',
    versionNumber: 1,
    content: {
      exercises: [
        { name: 'Push Ups', targetSets: 4, targetReps: 15 },
        { name: 'Bodyweight Squat', targetSets: 4, targetReps: 20 },
        { name: 'Plank', targetSets: 3, targetReps: 60 },
      ],
    },
    createdAt: daysAgo(80),
  },
  {
    id: 'version-plan-10-1',
    planId: 'plan-10',
    versionNumber: 1,
    content: templateWorkoutContent,
    createdAt: daysAgo(320),
  },
]

const checkIns: CheckIn[] = [
  {
    id: 'checkin-1',
    clientId: 'client-1',
    planId: 'plan-1',
    date: daysAgo(21),
    workoutLog: [
      { exerciseName: 'Barbell Squat', weight: 60, reps: 8, sets: 4 },
      { exerciseName: 'Bench Press', weight: 40, reps: 10, sets: 4 },
    ],
    coachNotes: 'Strong session, form good on squats.',
  },
  {
    id: 'checkin-2',
    clientId: 'client-1',
    planId: 'plan-1',
    date: daysAgo(14),
    workoutLog: [
      { exerciseName: 'Barbell Squat', weight: 62.5, reps: 8, sets: 4 },
      { exerciseName: 'Bench Press', weight: 42.5, reps: 10, sets: 4 },
    ],
  },
  {
    id: 'checkin-3',
    clientId: 'client-1',
    planId: 'plan-1',
    date: daysAgo(7),
    workoutLog: [
      { exerciseName: 'Barbell Squat', weight: 65, reps: 8, sets: 4 },
      { exerciseName: 'Bent Over Row', weight: 40, reps: 10, sets: 3 },
    ],
  },
  {
    id: 'checkin-4',
    clientId: 'client-1',
    planId: 'plan-2',
    date: daysAgo(3),
    nutritionLog: {
      calories: 2050,
      macros: { protein: 168, carbs: 195, fat: 62 },
      water: 3.2,
      bodyWeight: 68.5,
    },
  },
  {
    id: 'checkin-5',
    clientId: 'client-2',
    planId: 'plan-3',
    date: daysAgo(14),
    workoutLog: [
      { exerciseName: 'Squat', weight: 100, reps: 8, sets: 4 },
      { exerciseName: 'OHP', weight: 50, reps: 8, sets: 4 },
    ],
  },
  {
    id: 'checkin-6',
    clientId: 'client-2',
    planId: 'plan-3',
    date: daysAgo(7),
    workoutLog: [
      { exerciseName: 'Squat', weight: 105, reps: 8, sets: 4 },
      { exerciseName: 'OHP', weight: 52.5, reps: 8, sets: 4 },
      { exerciseName: 'Deadlift', weight: 140, reps: 5, sets: 3 },
    ],
  },
  {
    id: 'checkin-7',
    clientId: 'client-2',
    planId: 'plan-4',
    date: daysAgo(5),
    nutritionLog: {
      calories: 2650,
      macros: { protein: 152, carbs: 305, fat: 78 },
      water: 3.1,
    },
  },
  {
    id: 'checkin-8',
    clientId: 'client-3',
    planId: 'plan-5',
    date: daysAgo(3),
    cardioLog: [
      { exerciseName: 'Zone 2 Bike', durationSeconds: 2400, sets: 1, caloriesBurned: 310 },
    ],
  },
  {
    id: 'checkin-9',
    clientId: 'client-4',
    planId: 'plan-6',
    date: daysAgo(10),
    workoutLog: [{ exerciseName: 'Barbell Squat', weight: 80, reps: 5, sets: 5 }],
  },
  {
    id: 'checkin-10',
    clientId: 'client-4',
    planId: 'plan-6',
    date: daysAgo(3),
    workoutLog: [
      { exerciseName: 'Barbell Squat', weight: 85, reps: 5, sets: 5 },
      { exerciseName: 'Bench Press', weight: 70, reps: 5, sets: 5 },
    ],
  },
  {
    id: 'checkin-11',
    clientId: 'client-8',
    planId: 'plan-9',
    date: daysAgo(4),
    workoutLog: [{ exerciseName: 'Push Ups', reps: 15, sets: 4 }],
  },
]

const progressPhotos: ProgressPhoto[] = [
  {
    id: 'photo-1',
    clientId: 'client-1',
    imageUrl: '/fixtures/photos/aya-1.jpg',
    date: daysAgo(60),
    notes: 'Front',
  },
  {
    id: 'photo-2',
    clientId: 'client-1',
    imageUrl: '/fixtures/photos/aya-2.jpg',
    date: daysAgo(30),
    notes: 'Front',
  },
  {
    id: 'photo-3',
    clientId: 'client-1',
    imageUrl: '/fixtures/photos/aya-3.jpg',
    date: daysAgo(2),
    notes: 'Side',
  },
  {
    id: 'photo-4',
    clientId: 'client-2',
    imageUrl: '/fixtures/photos/omar-1.jpg',
    date: daysAgo(40),
  },
  {
    id: 'photo-5',
    clientId: 'client-2',
    imageUrl: '/fixtures/photos/omar-2.jpg',
    date: daysAgo(5),
  },
  {
    id: 'photo-6',
    clientId: 'client-4',
    imageUrl: '/fixtures/photos/karim-1.jpg',
    date: daysAgo(20),
  },
]

const bodyMeasurements: BodyMeasurement[] = [
  {
    id: 'measure-1',
    clientId: 'client-1',
    date: daysAgo(60),
    waist: 82,
    chest: 92,
    hips: 98,
    arms: 30,
    thighs: 56,
  },
  {
    id: 'measure-2',
    clientId: 'client-1',
    date: daysAgo(30),
    waist: 79,
    chest: 93,
    hips: 96,
    arms: 30.5,
    thighs: 55.5,
  },
  {
    id: 'measure-3',
    clientId: 'client-1',
    date: daysAgo(2),
    waist: 76,
    chest: 94,
    hips: 94,
    arms: 31,
    thighs: 55,
  },
  {
    id: 'measure-4',
    clientId: 'client-3',
    date: daysAgo(30),
    waist: 70,
    chest: 88,
    hips: 92,
  },
  {
    id: 'measure-5',
    clientId: 'client-3',
    date: daysAgo(5),
    waist: 68,
    chest: 88.5,
    hips: 90,
  },
]

const clientPackages: ClientPackage[] = [
  {
    id: 'package-1',
    clientId: 'client-1',
    startDate: daysAgo(300),
    expiryDate: daysFromNow(65),
    isActive: true,
  },
  {
    id: 'package-2',
    clientId: 'client-2',
    startDate: daysAgo(280),
    expiryDate: daysFromNow(85),
    isActive: true,
  },
  {
    id: 'package-3',
    clientId: 'client-3',
    startDate: daysAgo(250),
    expiryDate: daysFromNow(115),
    isActive: true,
  },
  {
    id: 'package-4',
    clientId: 'client-4',
    startDate: daysAgo(220),
    expiryDate: daysAgo(2),
    isActive: true,
  },
  {
    id: 'package-5',
    clientId: 'client-5',
    startDate: daysAgo(200),
    expiryDate: daysAgo(10),
    isActive: false,
  },
  {
    id: 'package-6',
    clientId: 'client-6',
    startDate: daysAgo(90),
    expiryDate: daysFromNow(95),
    isActive: true,
  },
  {
    id: 'package-7',
    clientId: 'client-7',
    startDate: daysAgo(180),
    expiryDate: daysAgo(30),
    isActive: false,
  },
  {
    id: 'package-8',
    clientId: 'client-8',
    startDate: daysAgo(90),
    expiryDate: daysFromNow(95),
    isActive: true,
  },
]

const activityLogs: ActivityLogEntry[] = [
  { id: 'log-1', clientId: 'client-1', description: 'Client created', timestamp: daysAgo(300) },
  {
    id: 'log-2',
    clientId: 'client-1',
    description: 'Full Body Foundation assigned',
    timestamp: daysAgo(300),
  },
  { id: 'log-3', clientId: 'client-1', description: 'Check-in logged', timestamp: daysAgo(7) },
  { id: 'log-4', clientId: 'client-2', description: 'Client created', timestamp: daysAgo(280) },
  {
    id: 'log-5',
    clientId: 'client-2',
    description: 'Workout plan edited v2 → v3',
    timestamp: daysAgo(80),
  },
  { id: 'log-6', clientId: 'client-4', description: 'Check-in logged', timestamp: daysAgo(3) },
  {
    id: 'log-7',
    clientId: 'client-4',
    description: 'Progress photo added',
    timestamp: daysAgo(20),
  },
  { id: 'log-8', clientId: 'client-6', description: 'Client created', timestamp: daysAgo(90) },
]

const toasts: Toast[] = [
  {
    id: 'toast-1',
    coachId: coach.id,
    type: 'package_expired',
    clientId: 'client-4',
    message: "Karim Nour's package expired",
    triggerDate: daysAgo(2),
    dismissed: false,
    createdAt: daysAgo(2),
  },
  {
    id: 'toast-2',
    coachId: coach.id,
    type: 'plan_overdue',
    clientId: 'client-4',
    planType: 'workout',
    message: "Karim Nour's workout plan checkpoint is overdue",
    triggerDate: daysAgo(2),
    dismissed: false,
    createdAt: daysAgo(2),
  },
  {
    id: 'toast-3',
    coachId: coach.id,
    type: 'plan_overdue',
    clientId: 'client-4',
    planType: 'nutrition',
    message: "Karim Nour's nutrition plan checkpoint is overdue",
    triggerDate: daysAgo(2),
    dismissed: false,
    createdAt: daysAgo(2),
  },
  {
    id: 'toast-4',
    coachId: coach.id,
    type: 'version_cap_reached',
    clientId: 'client-2',
    planType: 'workout',
    message: "Omar Haddad's workout plan reached the 3-version limit",
    triggerDate: daysAgo(5),
    dismissed: false,
    createdAt: daysAgo(5),
  },
  {
    id: 'toast-5',
    coachId: coach.id,
    type: 'plan_overdue',
    clientId: 'client-5',
    planType: 'workout',
    message: "Sarah Younes's workout plan checkpoint is overdue",
    triggerDate: daysAgo(15),
    dismissed: true,
    createdAt: daysAgo(15),
  },
  {
    id: 'toast-6',
    coachId: coach.id,
    type: 'package_expired',
    clientId: 'client-5',
    message: "Sarah Younes's package expired",
    triggerDate: daysAgo(10),
    dismissed: false,
    createdAt: daysAgo(10),
  },
]

export function seedDatabase(): Database {
  return structuredClone({
    coaches: [coach],
    clients: [...clients],
    plans: [...plans],
    planVersions: [...planVersions],
    checkIns: [...checkIns],
    progressPhotos: [...progressPhotos],
    bodyMeasurements: [...bodyMeasurements],
    clientPackages: [...clientPackages],
    activityLogs: [...activityLogs],
    toasts: [...toasts],
  })
}

export type { PlanType }
