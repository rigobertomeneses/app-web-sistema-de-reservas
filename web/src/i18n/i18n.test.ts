import { describe, expect, it } from 'vitest'
import { en } from './en'
import { es } from './es'
import { translate } from './index'

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()

describe('translations', () => {
  it('English has exactly the Spanish keys', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(es).sort())
  })

  it('both languages use the same placeholders in every message', () => {
    for (const key of Object.keys(es) as (keyof typeof es)[]) {
      expect(placeholders(en[key]), key).toEqual(placeholders(es[key]))
    }
  })

  it('fills placeholders and leaves unknown ones visible', () => {
    expect(translate('es', 'detail.title', { id: 42 })).toBe('Reserva #42')
    expect(translate('en', 'detail.title')).toBe('Booking #{id}')
  })
})
