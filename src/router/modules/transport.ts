import { AppRouteRecord } from '@/types/router'

export const transportRoutes: AppRouteRecord = {
  path: '/transport',
  name: 'Transport',
  component: '/index/index',
  meta: {
    title: 'menus.transport.title',
    icon: 'ri:truck-line',
    roles: ['R_SUPER', 'R_ADMIN']
  },
  children: [
    {
      path: 'waybill',
      name: 'WaybillManagement',
      component: '/transport/waybill',
      meta: {
        title: 'menus.transport.waybill',
        icon: 'ri:file-list-3-line',
        keepAlive: true,
        roles: ['R_SUPER', 'R_ADMIN']
      }
    },
    {
      path: 'smart-dispatch',
      name: 'SmartDispatch',
      component: '/transport/smart-dispatch',
      meta: {
        title: 'menus.transport.smartDispatch',
        icon: 'ri:brain-line',
        keepAlive: true,
        roles: ['R_SUPER', 'R_ADMIN']
      }
    }
  ]
}
