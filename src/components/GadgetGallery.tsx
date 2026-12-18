import { Phone } from 'lucide-react'
import { contacts, solidarity } from '@/content'
import type { SolidarityProduct } from '@/content'

export interface GadgetGalleryProps {
  gadgets?: readonly SolidarityProduct[]
  selectedId: string
  onSelect: (id: string) => void
}

/** Editorial product selector panel paired side-by-side with GadgetStageCanvas. */
export function GadgetGallery({ gadgets = solidarity, selectedId, onSelect }: GadgetGalleryProps) {
  const items = gadgets.length > 0 ? gadgets : solidarity
  const active = items.find((item) => item.id === selectedId) ?? items[0]

  return (
    <div className="merch-panel">
      <p className="merch-omaggi-note">Spilla, penna e bracciale sono omaggi gratuiti della Fondazione.</p>

      <div
        className="merch-pills"
        role="group"
        aria-label="Scegli un gadget"
      >
        {items.map((product) => {
          const isSelected = product.id === active.id
          return (
            <button
              key={product.id}
              type="button"
              className={`gadget-chip${isSelected ? ' is-selected' : ''}`}
              aria-pressed={isSelected}
              onClick={() => onSelect(product.id)}
            >
              <span>{product.label}</span>
            </button>
          )
        })}
      </div>

      <div className="merch-detail-card">
        <div className="merch-hud-meta">
          <h3>{active.label}</h3>
          <span className={`modal-card-price${active.kind === 'gratuito' ? ' modal-card-price--free' : ''}`}>
            {active.kind === 'gratuito' ? 'Omaggio' : active.price}
          </span>
        </div>

        <p className="merch-hud-desc">{active.description}</p>

        <div className="merch-hud-actions">
          <a className="button button-ink merch-hud-cta" href={`tel:${contacts.telephone}`}>
            <Phone size={17} />
            <span>Chiama Rossella · {contacts.phone}</span>
          </a>
        </div>
      </div>
    </div>
  )
}

export default GadgetGallery
