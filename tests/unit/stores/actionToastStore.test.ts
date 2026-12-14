import { beforeEach, describe, expect, it } from 'vitest'
import { useActionToastStore } from '@/stores/actionToastStore'

describe('useActionToastStore', () => {
  beforeEach(() => {
    useActionToastStore.getState().clear()
  })

  it('pushes a success toast by default', () => {
    useActionToastStore.getState().push('Client created')
    const { toasts } = useActionToastStore.getState()
    expect(toasts).toHaveLength(1)
    expect(toasts[0]?.message).toBe('Client created')
    expect(toasts[0]?.variant).toBe('success')
  })

  it('pushes an error toast when asked', () => {
    useActionToastStore.getState().push('Something went wrong.', 'error')
    expect(useActionToastStore.getState().toasts[0]?.variant).toBe('error')
  })

  it('dismisses a toast by id', () => {
    useActionToastStore.getState().push('Client created')
    const id = useActionToastStore.getState().toasts[0]?.id
    expect(id).toBeDefined()
    useActionToastStore.getState().dismiss(id as string)
    expect(useActionToastStore.getState().toasts).toHaveLength(0)
  })

  it('keeps multiple toasts in push order', () => {
    useActionToastStore.getState().push('first')
    useActionToastStore.getState().push('second')
    expect(useActionToastStore.getState().toasts.map((toast) => toast.message)).toEqual([
      'first',
      'second',
    ])
  })

  it('clear removes all toasts', () => {
    useActionToastStore.getState().push('first')
    useActionToastStore.getState().clear()
    expect(useActionToastStore.getState().toasts).toHaveLength(0)
  })
})
