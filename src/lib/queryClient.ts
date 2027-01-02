import i18next from 'i18next'
import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { useActionToastStore } from '@/stores/actionToastStore'

export const GLOBAL_ERROR_MESSAGE = 'Something went wrong. Please try again.'

function pushGlobalErrorToast(): void {
  const message = i18next.t('common:globalError')
  const { toasts, push } = useActionToastStore.getState()
  const alreadyShown = toasts.some(
    (toast) => toast.variant === 'error' && toast.message === message,
  )
  if (alreadyShown) {
    return
  }
  push(message, 'error')
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (_error, query) => {
        // A failed background refresh still shows the cached data, so only a
        // failure that leaves the screen empty is worth surfacing.
        if (query.state.data === undefined) {
          pushGlobalErrorToast()
        }
      },
    }),
    mutationCache: new MutationCache({
      onError: () => pushGlobalErrorToast(),
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
      },
    },
  })
}

export const queryClient = createQueryClient()
