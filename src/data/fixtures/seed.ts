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
  ProgressPhoto,
  Toast,
} from '../types'
import { ids } from './ids'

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
  checkIns: CheckIn[]
  progressPhotos: ProgressPhoto[]
  bodyMeasurements: BodyMeasurement[]
  clientPackages: ClientPackage[]
  activityLogs: ActivityLogEntry[]
  toasts: Toast[]
}

export function createId(): string {
  return crypto.randomUUID()
}

const coach: Coach = {
  id: ids['coach-1'],
  name: 'Coach Maya',
  email: 'maya@ares.test',
  photoUrl: undefined,
  bio: 'Strength and conditioning specialist with 8 years of experience.',
  subscriptionTier: 'pro',
  createdAt: daysAgo(400),
}

const clients: Client[] = [
  {
    id: ids['client-1'],
    coachId: coach.id,
    name: 'Aya Mansour',
    phone: '+201000000001',
    email: 'aya@example.test',
    intakeNotes: 'Weight loss goal, 12 weeks. Previous experience with gym training.',
    isActive: true,
    tags: ['Weight Loss', 'New Client'],
    createdAt: daysAgo(300),
  },
  {
    id: ids['client-2'],
    coachId: coach.id,
    name: 'Omar Haddad',
    phone: '+201000000002',
    email: 'omar@example.test',
    intakeNotes: 'Hypertrophy focus, trains 5x/week.',
    isActive: true,
    tags: ['Strength', 'VIP'],
    createdAt: daysAgo(280),
  },
  {
    id: ids['client-3'],
    coachId: coach.id,
    name: 'Lina Saleh',
    phone: '+201000000003',
    email: 'lina@example.test',
    intakeNotes: 'Nutrition-only coaching, meal prep twice a week.',
    isActive: true,
    tags: ['Nutrition-only'],
    createdAt: daysAgo(250),
  },
  {
    id: ids['client-4'],
    coachId: coach.id,
    name: 'Karim Nour',
    phone: '+201000000004',
    email: 'karim@example.test',
    intakeNotes: 'Cardio endurance, preparing for a 10k run.',
    isActive: true,
    tags: ['Cardio'],
    createdAt: daysAgo(220),
  },
  {
    id: ids['client-5'],
    coachId: coach.id,
    name: 'Sarah Younes',
    phone: '+201000000005',
    email: 'sarah@example.test',
    intakeNotes: 'Was on a 6-month plan, paused mid-cycle.',
    isActive: false,
    tags: ['Weight Loss'],
    createdAt: daysAgo(200),
  },
  {
    id: ids['client-6'],
    coachId: coach.id,
    name: 'Tarek Zaki',
    phone: '+201000000006',
    email: 'tarek@example.test',
    intakeNotes: 'General fitness, 3x/week full body.',
    isActive: true,
    tags: ['New Client'],
    createdAt: daysAgo(90),
  },
  {
    id: ids['client-7'],
    coachId: coach.id,
    name: 'Dina Adel',
    phone: '+201000000007',
    email: 'dina@example.test',
    intakeNotes: 'Previously archived, kept on record.',
    isActive: false,
    tags: ['VIP'],
    createdAt: daysAgo(180),
  },
  {
    id: ids['client-8'],
    coachId: coach.id,
    name: 'Hany Farouk',
    phone: '+201000000008',
    email: 'hany@example.test',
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
  meals: [
    {
      name: 'Breakfast',
      items: ['3 eggs', 'Oats 80g', 'Banana'],
      calories: 700,
      macros: { protein: 40, carbs: 80, fat: 22 },
    },
    {
      name: 'Lunch',
      items: ['Chicken breast 200g', 'Rice 200g', 'Broccoli'],
      calories: 1000,
      macros: { protein: 70, carbs: 110, fat: 24 },
    },
    {
      name: 'Dinner',
      items: ['Salmon 180g', 'Sweet potato 200g', 'Salad'],
      calories: 700,
      macros: { protein: 50, carbs: 70, fat: 24 },
    },
  ],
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
    id: ids['template-workout'],
    coachId: coach.id,
    clientId: null,
    type: 'workout',
    title: 'Full Body Foundation',
    subType: 'full body',
    subSubType: null,
    tags: [],
    checkpointDate: null,
    checkInFrequency: null,
    isActive: false,
    content: templateWorkoutContent,
    createdAt: daysAgo(310),
  },
  {
    id: ids['template-nutrition'],
    coachId: coach.id,
    clientId: null,
    type: 'nutrition',
    title: 'Balanced Nutrition Base',
    subType: 'maintain',
    subSubType: null,
    tags: ['High-Protein'],
    checkpointDate: null,
    checkInFrequency: null,
    isActive: false,
    content: templateNutritionContent,
    createdAt: daysAgo(310),
  },
  {
    id: ids['template-cardio'],
    coachId: coach.id,
    clientId: null,
    type: 'cardio',
    title: 'Cardio Base',
    subType: 'HIIT',
    subSubType: null,
    tags: [],
    checkpointDate: null,
    checkInFrequency: null,
    isActive: false,
    content: templateCardioContent,
    createdAt: daysAgo(310),
  },
  {
    id: ids['plan-1'],
    coachId: coach.id,
    clientId: ids['client-1'],
    type: 'workout',
    title: 'Full Body Foundation',
    subType: 'full body',
    subSubType: null,
    tags: [],
    checkpointDate: daysFromNow(20),
    checkInFrequency: 'weekly',
    isActive: true,
    content: templateWorkoutContent,
    createdAt: daysAgo(300),
  },
  {
    id: ids['plan-2'],
    coachId: coach.id,
    clientId: ids['client-1'],
    type: 'nutrition',
    title: 'Cutting Nutrition',
    subType: 'deficit',
    subSubType: null,
    tags: ['High-Protein', 'Low-Carb'],
    checkpointDate: daysFromNow(30),
    checkInFrequency: 'weekly',
    isActive: true,
    content: {
      targetCalories: 2000,
      targetMacros: { protein: 170, carbs: 190, fat: 60 },
      targetWater: 3.5,
      meals: [
        {
          name: 'Breakfast',
          items: ['3 eggs', 'Oats 60g'],
          calories: 500,
          macros: { protein: 40, carbs: 50, fat: 15 },
        },
        {
          name: 'Lunch',
          items: ['Chicken breast 250g', 'Rice 150g', 'Mixed greens'],
          calories: 800,
          macros: { protein: 80, carbs: 90, fat: 20 },
        },
        {
          name: 'Dinner',
          items: ['Beef 200g', 'Roasted vegetables'],
          calories: 700,
          macros: { protein: 50, carbs: 50, fat: 25 },
        },
      ],
      notes: 'Cutting phase.',
    },
    createdAt: daysAgo(60),
  },
  {
    id: ids['plan-3'],
    coachId: coach.id,
    clientId: ids['client-2'],
    type: 'workout',
    title: 'Hypertrophy Split',
    subType: 'ppl',
    subSubType: 'push',
    tags: [],
    checkpointDate: daysFromNow(10),
    checkInFrequency: 'weekly',
    isActive: true,
    content: {
      exercises: [
        { name: 'Squat', targetSets: 4, targetReps: 6 },
        { name: 'OHP', targetSets: 4, targetReps: 8 },
        { name: 'Deadlift', targetSets: 3, targetReps: 5 },
        { name: 'Pull Ups', targetSets: 3, targetReps: 8 },
      ],
    },
    createdAt: daysAgo(280),
  },
  {
    id: ids['plan-4'],
    coachId: coach.id,
    clientId: ids['client-2'],
    type: 'nutrition',
    title: 'Maintenance Nutrition',
    subType: 'maintain',
    subSubType: null,
    tags: ['Vegetarian'],
    checkpointDate: daysFromNow(15),
    checkInFrequency: 'monthly',
    isActive: true,
    content: {
      targetCalories: 2600,
      targetMacros: { protein: 150, carbs: 300, fat: 80 },
      targetWater: 3,
      meals: [
        {
          name: 'Breakfast',
          items: ['Egg white omelette', 'Toast 2 slices', 'Avocado'],
          calories: 800,
          macros: { protein: 40, carbs: 100, fat: 20 },
        },
        {
          name: 'Lunch',
          items: ['Tofu stir-fry 250g', 'Rice 200g'],
          calories: 1000,
          macros: { protein: 60, carbs: 120, fat: 30 },
        },
        {
          name: 'Dinner',
          items: ['Chickpea salad', 'Pita 2 pieces', 'Olive oil'],
          calories: 800,
          macros: { protein: 50, carbs: 80, fat: 30 },
        },
      ],
    },
    createdAt: daysAgo(120),
  },
  {
    id: ids['plan-5'],
    coachId: coach.id,
    clientId: ids['client-3'],
    type: 'cardio',
    title: 'Endurance Cardio',
    subType: 'LISS',
    subSubType: null,
    tags: [],
    checkpointDate: daysFromNow(5),
    checkInFrequency: 'daily',
    isActive: true,
    content: {
      exercises: [{ name: 'Zone 2 Bike', durationSeconds: 2400, sets: 1, targetCalories: 300 }],
    },
    createdAt: daysAgo(250),
  },
  {
    id: ids['plan-6'],
    coachId: coach.id,
    clientId: ids['client-4'],
    type: 'workout',
    title: 'Strength Block',
    subType: 'pro split',
    subSubType: 'chest',
    tags: [],
    checkpointDate: daysAgo(2),
    checkInFrequency: 'weekly',
    isActive: true,
    content: {
      exercises: [
        { name: 'Barbell Squat', targetSets: 5, targetReps: 5 },
        { name: 'Bench Press', targetSets: 5, targetReps: 5 },
        { name: 'Deadlift', targetSets: 3, targetReps: 3 },
      ],
    },
    createdAt: daysAgo(220),
  },
  {
    id: ids['plan-7'],
    coachId: coach.id,
    clientId: ids['client-4'],
    type: 'nutrition',
    title: 'Lean Nutrition',
    subType: 'deficit',
    subSubType: null,
    tags: ['High-Protein', 'Low-Fat'],
    checkpointDate: daysAgo(2),
    checkInFrequency: 'weekly',
    isActive: true,
    content: {
      targetCalories: 2100,
      targetMacros: { protein: 160, carbs: 200, fat: 65 },
      targetWater: 3,
      meals: [
        {
          name: 'Breakfast',
          items: ['4 eggs', 'Oats 50g'],
          calories: 600,
          macros: { protein: 50, carbs: 50, fat: 20 },
        },
        {
          name: 'Lunch',
          items: ['Chicken thigh 200g', 'Quinoa 150g', 'Salad'],
          calories: 850,
          macros: { protein: 60, carbs: 90, fat: 25 },
        },
        {
          name: 'Dinner',
          items: ['Fish fillet 200g', 'Sweet potato 200g', 'Green beans'],
          calories: 650,
          macros: { protein: 50, carbs: 60, fat: 20 },
        },
      ],
    },
    createdAt: daysAgo(100),
  },
  {
    id: ids['plan-8'],
    coachId: coach.id,
    clientId: ids['client-6'],
    type: 'cardio',
    title: 'Recovery Cardio',
    subType: 'LISS',
    subSubType: null,
    tags: [],
    checkpointDate: daysFromNow(14),
    checkInFrequency: 'weekly',
    isActive: true,
    content: {
      exercises: [{ name: 'Recovery Walk', durationSeconds: 1800, sets: 1 }],
    },
    createdAt: daysAgo(60),
  },
  {
    id: ids['plan-9'],
    coachId: coach.id,
    clientId: ids['client-8'],
    type: 'workout',
    title: 'Home Program',
    subType: 'full body',
    subSubType: null,
    tags: [],
    checkpointDate: daysFromNow(30),
    checkInFrequency: 'weekly',
    isActive: true,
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
    id: ids['plan-10'],
    coachId: coach.id,
    clientId: ids['client-1'],
    type: 'workout',
    title: 'Old Strength Plan',
    subType: 'upper & lower',
    subSubType: 'upper',
    tags: [],
    checkpointDate: daysAgo(100),
    checkInFrequency: 'weekly',
    isActive: false,
    content: templateWorkoutContent,
    createdAt: daysAgo(320),
  },
]

const checkIns: CheckIn[] = [
  {
    id: ids['checkin-1'],
    clientId: ids['client-1'],
    planId: ids['plan-1'],
    date: daysAgo(21),
    workoutLog: [
      { exerciseName: 'Barbell Squat', weight: 60, reps: 8, sets: 4 },
      { exerciseName: 'Bench Press', weight: 40, reps: 10, sets: 4 },
    ],
    coachNotes: 'Strong session, form good on squats.',
  },
  {
    id: ids['checkin-2'],
    clientId: ids['client-1'],
    planId: ids['plan-1'],
    date: daysAgo(14),
    workoutLog: [
      { exerciseName: 'Barbell Squat', weight: 62.5, reps: 8, sets: 4 },
      { exerciseName: 'Bench Press', weight: 42.5, reps: 10, sets: 4 },
    ],
  },
  {
    id: ids['checkin-3'],
    clientId: ids['client-1'],
    planId: ids['plan-1'],
    date: daysAgo(7),
    workoutLog: [
      { exerciseName: 'Barbell Squat', weight: 65, reps: 8, sets: 4 },
      { exerciseName: 'Bent Over Row', weight: 40, reps: 10, sets: 3 },
    ],
  },
  {
    id: ids['checkin-4'],
    clientId: ids['client-1'],
    planId: ids['plan-2'],
    date: daysAgo(3),
    nutritionLog: {
      calories: 2050,
      macros: { protein: 168, carbs: 195, fat: 62 },
      water: 3.2,
      bodyWeight: 68.5,
    },
  },
  {
    id: ids['checkin-5'],
    clientId: ids['client-2'],
    planId: ids['plan-3'],
    date: daysAgo(14),
    workoutLog: [
      { exerciseName: 'Squat', weight: 100, reps: 8, sets: 4 },
      { exerciseName: 'OHP', weight: 50, reps: 8, sets: 4 },
    ],
  },
  {
    id: ids['checkin-6'],
    clientId: ids['client-2'],
    planId: ids['plan-3'],
    date: daysAgo(7),
    workoutLog: [
      { exerciseName: 'Squat', weight: 105, reps: 8, sets: 4 },
      { exerciseName: 'OHP', weight: 52.5, reps: 8, sets: 4 },
      { exerciseName: 'Deadlift', weight: 140, reps: 5, sets: 3 },
    ],
  },
  {
    id: ids['checkin-7'],
    clientId: ids['client-2'],
    planId: ids['plan-4'],
    date: daysAgo(5),
    nutritionLog: {
      calories: 2650,
      macros: { protein: 152, carbs: 305, fat: 78 },
      water: 3.1,
    },
  },
  {
    id: ids['checkin-8'],
    clientId: ids['client-3'],
    planId: ids['plan-5'],
    date: daysAgo(3),
    cardioLog: [
      { exerciseName: 'Zone 2 Bike', durationSeconds: 2400, sets: 1, caloriesBurned: 310 },
    ],
  },
  {
    id: ids['checkin-9'],
    clientId: ids['client-4'],
    planId: ids['plan-6'],
    date: daysAgo(10),
    workoutLog: [{ exerciseName: 'Barbell Squat', weight: 80, reps: 5, sets: 5 }],
  },
  {
    id: ids['checkin-10'],
    clientId: ids['client-4'],
    planId: ids['plan-6'],
    date: daysAgo(3),
    workoutLog: [
      { exerciseName: 'Barbell Squat', weight: 85, reps: 5, sets: 5 },
      { exerciseName: 'Bench Press', weight: 70, reps: 5, sets: 5 },
    ],
  },
  {
    id: ids['checkin-11'],
    clientId: ids['client-8'],
    planId: ids['plan-9'],
    date: daysAgo(4),
    workoutLog: [{ exerciseName: 'Push Ups', reps: 15, sets: 4 }],
  },
]

const progressPhotos: ProgressPhoto[] = [
  {
    id: ids['photo-1'],
    clientId: ids['client-1'],
    imageUrl: '/fixtures/photos/aya-1.jpg',
    date: daysAgo(60),
    notes: 'Front',
  },
  {
    id: ids['photo-2'],
    clientId: ids['client-1'],
    imageUrl: '/fixtures/photos/aya-2.jpg',
    date: daysAgo(30),
    notes: 'Front',
  },
  {
    id: ids['photo-3'],
    clientId: ids['client-1'],
    imageUrl: '/fixtures/photos/aya-3.jpg',
    date: daysAgo(2),
    notes: 'Side',
  },
  {
    id: ids['photo-4'],
    clientId: ids['client-2'],
    imageUrl: '/fixtures/photos/omar-1.jpg',
    date: daysAgo(40),
  },
  {
    id: ids['photo-5'],
    clientId: ids['client-2'],
    imageUrl: '/fixtures/photos/omar-2.jpg',
    date: daysAgo(5),
  },
  {
    id: ids['photo-6'],
    clientId: ids['client-4'],
    imageUrl: '/fixtures/photos/karim-1.jpg',
    date: daysAgo(20),
  },
]

const bodyMeasurements: BodyMeasurement[] = [
  {
    id: ids['measure-1'],
    clientId: ids['client-1'],
    date: daysAgo(60),
    waist: 82,
    chest: 92,
    hips: 98,
    arms: 30,
    thighs: 56,
  },
  {
    id: ids['measure-2'],
    clientId: ids['client-1'],
    date: daysAgo(30),
    waist: 79,
    chest: 93,
    hips: 96,
    arms: 30.5,
    thighs: 55.5,
  },
  {
    id: ids['measure-3'],
    clientId: ids['client-1'],
    date: daysAgo(2),
    waist: 76,
    chest: 94,
    hips: 94,
    arms: 31,
    thighs: 55,
  },
  {
    id: ids['measure-4'],
    clientId: ids['client-3'],
    date: daysAgo(30),
    waist: 70,
    chest: 88,
    hips: 92,
  },
  {
    id: ids['measure-5'],
    clientId: ids['client-3'],
    date: daysAgo(5),
    waist: 68,
    chest: 88.5,
    hips: 90,
  },
]

const clientPackages: ClientPackage[] = [
  {
    id: ids['package-1'],
    clientId: ids['client-1'],
    startDate: daysAgo(300),
    expiryDate: daysFromNow(65),
    isActive: true,
  },
  {
    id: ids['package-2'],
    clientId: ids['client-2'],
    startDate: daysAgo(280),
    expiryDate: daysFromNow(85),
    isActive: true,
  },
  {
    id: ids['package-3'],
    clientId: ids['client-3'],
    startDate: daysAgo(250),
    expiryDate: daysFromNow(115),
    isActive: true,
  },
  {
    id: ids['package-4'],
    clientId: ids['client-4'],
    startDate: daysAgo(220),
    expiryDate: daysAgo(2),
    isActive: true,
  },
  {
    id: ids['package-5'],
    clientId: ids['client-5'],
    startDate: daysAgo(200),
    expiryDate: daysAgo(10),
    isActive: false,
  },
  {
    id: ids['package-6'],
    clientId: ids['client-6'],
    startDate: daysAgo(90),
    expiryDate: daysFromNow(95),
    isActive: true,
  },
  {
    id: ids['package-7'],
    clientId: ids['client-7'],
    startDate: daysAgo(180),
    expiryDate: daysAgo(30),
    isActive: false,
  },
  {
    id: ids['package-8'],
    clientId: ids['client-8'],
    startDate: daysAgo(90),
    expiryDate: daysFromNow(95),
    isActive: true,
  },
]

const activityLogs: ActivityLogEntry[] = [
  {
    id: ids['log-1'],
    clientId: ids['client-1'],
    description: 'Client created',
    timestamp: daysAgo(300),
  },
  {
    id: ids['log-2'],
    clientId: ids['client-1'],
    description: 'Full Body Foundation assigned',
    timestamp: daysAgo(300),
  },
  {
    id: ids['log-3'],
    clientId: ids['client-1'],
    description: 'Check-in logged',
    timestamp: daysAgo(7),
  },
  {
    id: ids['log-4'],
    clientId: ids['client-2'],
    description: 'Client created',
    timestamp: daysAgo(280),
  },
  {
    id: ids['log-5'],
    clientId: ids['client-2'],
    description: 'Workout plan updated',
    timestamp: daysAgo(80),
  },
  {
    id: ids['log-6'],
    clientId: ids['client-4'],
    description: 'Check-in logged',
    timestamp: daysAgo(3),
  },
  {
    id: ids['log-7'],
    clientId: ids['client-4'],
    description: 'Progress photo added',
    timestamp: daysAgo(20),
  },
  {
    id: ids['log-8'],
    clientId: ids['client-6'],
    description: 'Client created',
    timestamp: daysAgo(90),
  },
]

const toasts: Toast[] = [
  {
    id: ids['toast-1'],
    coachId: coach.id,
    type: 'package_expired',
    clientId: ids['client-4'],
    message: "Karim Nour's package expired",
    triggerDate: daysAgo(2),
    dismissed: false,
    createdAt: daysAgo(2),
  },
  {
    id: ids['toast-2'],
    coachId: coach.id,
    type: 'plan_overdue',
    clientId: ids['client-4'],
    planType: 'workout',
    message: "Karim Nour's workout plan checkpoint is overdue",
    triggerDate: daysAgo(2),
    dismissed: false,
    createdAt: daysAgo(2),
  },
  {
    id: ids['toast-3'],
    coachId: coach.id,
    type: 'plan_overdue',
    clientId: ids['client-4'],
    planType: 'nutrition',
    message: "Karim Nour's nutrition plan checkpoint is overdue",
    triggerDate: daysAgo(2),
    dismissed: false,
    createdAt: daysAgo(2),
  },
  {
    id: ids['toast-4'],
    coachId: coach.id,
    type: 'plan_overdue',
    clientId: ids['client-2'],
    planType: 'nutrition',
    message: "Omar Haddad's nutrition plan checkpoint is overdue",
    triggerDate: daysAgo(5),
    dismissed: false,
    createdAt: daysAgo(5),
  },
  {
    id: ids['toast-5'],
    coachId: coach.id,
    type: 'plan_overdue',
    clientId: ids['client-5'],
    planType: 'workout',
    message: "Sarah Younes's workout plan checkpoint is overdue",
    triggerDate: daysAgo(15),
    dismissed: true,
    createdAt: daysAgo(15),
  },
  {
    id: ids['toast-6'],
    coachId: coach.id,
    type: 'package_expired',
    clientId: ids['client-5'],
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
    checkIns: [...checkIns],
    progressPhotos: [...progressPhotos],
    bodyMeasurements: [...bodyMeasurements],
    clientPackages: [...clientPackages],
    activityLogs: [...activityLogs],
    toasts: [...toasts],
  })
}

export type { PlanType }
