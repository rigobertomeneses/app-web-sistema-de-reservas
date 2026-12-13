import { Text } from 'react-native'
import { screen } from '@testing-library/react-native'
import { permissionsByRole, PermissionsProvider, usePermissions } from '../auth/PermissionsContext'
import { menu } from '../navigation/menu'
import { signedIn } from '../store/authSlice'
import { makeStore } from '../store'
import { business, customer, renderWithStore } from '../test/utils'

function VisibleTabs() {
  const { can } = usePermissions()
  return <Text>{menu.filter((item) => can(item.permission)).map((item) => item.name).join(',')}</Text>
}

describe('permissions and menu by profile', () => {
  it('a customer gets every tab', async () => {
    const store = makeStore()
    store.dispatch(signedIn({ tenant: 'lumen', user: customer, business }))
    await renderWithStore(<PermissionsProvider><VisibleTabs /></PermissionsProvider>, store)
    expect(screen.getByText('index,bookings,new,notifications,profile')).toBeTruthy()
  })

  it('without a session nothing is allowed', async () => {
    await renderWithStore(<PermissionsProvider><VisibleTabs /></PermissionsProvider>)
    expect(screen.queryByText(/index/)).toBeNull()
  })

  it('every menu item points to a permission some profile has', () => {
    const granted = new Set(Object.values(permissionsByRole).flat())
    for (const item of menu) expect(granted.has(item.permission)).toBe(true)
  })
})

describe('tab bar layout', () => {
  it('has five tabs with the raised Book action in the middle', () => {
    expect(menu).toHaveLength(5)
    expect(menu[2]).toMatchObject({ name: 'new', variant: 'action', permission: 'bookings.create' })
    expect(menu.filter((item) => item.variant === 'action')).toHaveLength(1)
  })
})
