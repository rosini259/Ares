import type { ReactElement } from 'react'
import { Archive, CheckCircle2, Search } from 'lucide-react'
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
}: OfferClientPickerProps): ReactElement {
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
      <Label htmlFor="assign-offer-search">Client</Label>
      <div className="relative">
        <Search
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
          aria-hidden="true"
          strokeWidth={1.5}
        />
        <Input
          id="assign-offer-search"
          placeholder="Search clients"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          className="pl-9"
          aria-label="Search clients"
        />
      </div>
      <div className="flex items-center gap-2">
        <Switch
          id="assign-offer-include-archived"
          checked={includeArchived}
          onCheckedChange={onIncludeArchivedChange}
        />
        <Label htmlFor="assign-offer-include-archived" className="text-xs font-normal">
          Show archived clients
        </Label>
      </div>
      <div
        role="listbox"
        aria-label="Clients"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? 'assign-offer-client-error' : undefined}
        className="border-input max-h-56 overflow-y-auto rounded-md border"
      >
        {filteredClients.length === 0 ? (
          <p className="text-muted-foreground p-3 text-sm">No clients found.</p>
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
                className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition-colors ${selected ? 'bg-accent text-accent-foreground hover:bg-accent' : 'hover:bg-muted'}`}
              >
                <span className="truncate">{client.name}</span>
                {client.isActive ? (
                  <CheckCircle2
                    className="text-success h-4 w-4 shrink-0"
                    aria-label="Active"
                    strokeWidth={1.5}
                  />
                ) : (
                  <Archive
                    className="text-muted-foreground h-4 w-4 shrink-0"
                    aria-label="Archived"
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
