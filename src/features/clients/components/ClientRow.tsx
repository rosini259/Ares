import type { ReactElement } from 'react'
import { IntentLink } from '@/components/shared/IntentLink'
import { Archive, RotateCcw, Tag } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { TableCell, TableRow } from '@/components/ui/table'
import type { Client } from '@/data/types'
import { formatDate } from '@/lib/utils'

interface ClientRowProps {
  client: Client
  onArchive: (client: Client) => void
  onReactivate: (client: Client) => void
  onEditTags?: (client: Client) => void
}

export function ClientRow({
  client,
  onArchive,
  onReactivate,
  onEditTags,
}: ClientRowProps): ReactElement {
  return (
    <TableRow>
      <TableCell>
        <IntentLink
          to="/clients/$clientId"
          params={{ clientId: client.id }}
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
              {tag}
            </Badge>
          ))}
        </div>
      </TableCell>
      <TableCell>
        {client.isActive ? (
          <Badge className="bg-success/10 text-success">Active</Badge>
        ) : (
          <Badge variant="secondary" className="text-muted-foreground">
            Archived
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
              aria-label={`Edit tags for ${client.name}`}
              title={`Edit tags for ${client.name}`}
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
              aria-label={`Archive ${client.name}`}
              title={`Archive ${client.name}`}
            >
              <Archive className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onReactivate(client)}
              aria-label={`Reactivate ${client.name}`}
              title={`Reactivate ${client.name}`}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" strokeWidth={1.5} />
            </Button>
          )}
        </div>
      </TableCell>
    </TableRow>
  )
}
