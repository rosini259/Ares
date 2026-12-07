import type { BodyMeasurement, ProgressPhoto } from '../types'
import { daysAgo } from './dates'
import { ids } from './ids'

export const progressPhotos: ProgressPhoto[] = [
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

export const bodyMeasurements: BodyMeasurement[] = [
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
