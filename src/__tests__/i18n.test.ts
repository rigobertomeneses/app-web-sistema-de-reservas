import { en } from '../i18n/en'
import { es } from '../i18n/es'
import { translate } from '../i18n'


describe('i18n', () => {
  it('has every Spanish key translated to English', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(es).sort())
    expect(Object.values(en).every((text) => text.trim().length > 0)).toBe(true)
  })

  it('fills placeholders', () => {
    expect(translate('es', 'home.hello', { name: 'Casey' })).toBe('Hola, Casey')
    expect(translate('en', 'cancel.late', { hours: 24 })).toMatch(/less than 24 h/)
  })
})
