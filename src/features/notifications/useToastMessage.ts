import { useTranslation } from 'react-i18next'
import type { Toast } from '@/data/types'
import { useClient } from '@/features/clients/hooks/useClient'

function nameFromStoredMessage(message: string): string | null {
  const marker = message.indexOf("'s ")
  if (marker <= 0) return null
  return message.slice(0, marker)
}

export function useToastMessage(toast: Toast): string {
  const { t } = useTranslation()
  const { data: client } = useClient(toast.clientId)
  const name = client?.name ?? nameFromStoredMessage(toast.message)

  if (toast.type === 'package_expired') {
    return name ? t('notifications:toast.packageExpired', { name }) : toast.message
  }

  if (!name || !toast.planType) {
    return toast.message
  }

  return t('notifications:toast.planOverdue', {
    name,
    planType: t(`notifications:planTypes.${toast.planType}`),
  })
}
