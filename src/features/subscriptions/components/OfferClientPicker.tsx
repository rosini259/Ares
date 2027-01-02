import { Archive, CheckCircle2, Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import type { Client } from '@/data/types'

interface OfferClientPickerProps {
  clients: Client[]
  selectedClientId: string
  onSelect: (clientId: string) => void
  search: string
  onSearchChange: (value: string) => void
  includeArchived: boolean
  onIncludeArchivedChange: (value: boolean) => void
  error: string | null
}

export function OfferClientPicker({
  clients,
  selectedClientId,
  onSelect,
  search,
  onSearchChange,
  includeArchived,
  onIncludeArchivedChange,
  error,
}: OfferClientPickerProps) {
  const { t } = useTranslation()
  const visibleClients = includeArchived ? clients : clients.filter((client) => client.isActive)
  const normalizedSearch = search.trim().toLowerCase()
  const filteredClients = normalizedSearch
    ? visibleClients.filter(
        (client) =>
          client.name.toLowerCase().includes(normalizedSearch) ||
          client.email.toLowerCase().includes(normalizedSearch) ||
          client.phone.toLowerCase().includes(normalizedSearch),
      )
    : visibleClients

  return (
    <div className="grid gap-1.5">
      <Label htmlFor="assign-offer-search">{t('subscriptions:assign.client')}</Label>
      <div className="relative">
        <Search
          className="text-muted-foreground pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2"
          aria-hidden="true"
          strokeWidth={1.5}
        />
        <Input
          id="assign-offer-search"
          placeholder={t('subscriptions:assign.search')}
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          className="ps-9"
          aria-label={t('subscriptions:assign.search')}
        />
      </div>
      <div className="flex items-center gap-2">
        <Switch
          id="assign-offer-include-archived"
          checked={includeArchived}
          onCheckedChange={onIncludeArchivedChange}
        />
        <Label htmlFor="assign-offer-include-archived" className="text-xs font-normal">
          {t('subscriptions:assign.showArchived')}
        </Label>
      </div>
      <div
        role="listbox"
        aria-label={t('subscriptions:assign.listLabel')}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? 'assign-offer-client-error' : undefined}
        className="border-input max-h-56 overflow-y-auto rounded-md border"
      >
        {filteredClients.length === 0 ? (
          <p className="text-muted-foreground p-3 text-sm">{t('subscriptions:assign.noClients')}</p>
        ) : (
          filteredClients.map((client) => {
            const selected = selectedClientId === client.id
            return (
              <button
                key={client.id}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => onSelect(client.id)}
                className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-start text-sm transition-colors ${selected ? 'bg-accent text-accent-foreground hover:bg-accent' : 'hover:bg-muted'}`}
              >
                <span className="truncate">{client.name}</span>
                {client.isActive ? (
                  <CheckCircle2
                    className="text-success h-4 w-4 shrink-0"
                    aria-label={t('clients:row.active')}
                    strokeWidth={1.5}
                  />
                ) : (
                  <Archive
                    className="text-muted-foreground h-4 w-4 shrink-0"
                    aria-label={t('clients:row.archived')}
                    strokeWidth={1.5}
                  />
                )}
              </button>
            )
          })
        )}
      </div>
      {error ? (
        <p id="assign-offer-client-error" role="alert" className="text-destructive-text text-xs">
          {error}
        </p>
      ) : null}
    </div>
  )
}
