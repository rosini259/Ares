import { IntentLink } from '@/components/shared/IntentLink'
import { Archive, RotateCcw, Tag } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { TableCell, TableRow } from '@/components/ui/table'
import type { Client } from '@/data/types'
import { clientTagLabel } from '@/lib/presetLabels'
import { formatDate } from '@/lib/utils'

interface ClientRowProps {
  client: Client
  onArchive: (client: Client) => void
  onReactivate: (client: Client) => void
  onEditTags?: (client: Client) => void
}

export function ClientRow({ client, onArchive, onReactivate, onEditTags }: ClientRowProps) {
  const { t } = useTranslation()
  const clientLinkParams = { clientId: client.id }

  return (
    <TableRow>
      <TableCell>
        <IntentLink
          to="/clients/$clientId"
          params={clientLinkParams}
          className="text-accent-text focus-ring rounded-sm font-medium hover:underline"
        >
          {client.name}
        </IntentLink>
      </TableCell>
      <TableCell className="text-muted-foreground">
        <span className="block">{client.phone}</span>
        <span className="block">{client.email}</span>
      </TableCell>
      <TableCell>
        <div className="flex flex-wrap gap-1">
          {client.tags.map((tag) => (
            <Badge key={tag} variant="secondary">
              {clientTagLabel(t, tag)}
            </Badge>
          ))}
        </div>
      </TableCell>
      <TableCell>
        {client.isActive ? (
          <Badge className="bg-success/10 text-success">{t('clients:row.active')}</Badge>
        ) : (
          <Badge variant="secondary" className="text-muted-foreground">
            {t('clients:row.archived')}
          </Badge>
        )}
      </TableCell>
      <TableCell className="text-muted-foreground">{formatDate(client.createdAt)}</TableCell>
      <TableCell>
        <div className="flex items-center justify-end gap-1">
          {onEditTags ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onEditTags(client)}
              aria-label={t('clients:row.editTagsAria', { name: client.name })}
              title={t('clients:row.editTagsAria', { name: client.name })}
            >
              <Tag className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
            </Button>
          ) : null}
          {client.isActive ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onArchive(client)}
              aria-label={t('clients:row.archiveAria', { name: client.name })}
              title={t('clients:row.archiveAria', { name: client.name })}
            >
              <Archive className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onReactivate(client)}
              aria-label={t('clients:row.reactivateAria', { name: client.name })}
              title={t('clients:row.reactivateAria', { name: client.name })}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
            </Button>
          )}
        </div>
      </TableCell>
    </TableRow>
  )
}
