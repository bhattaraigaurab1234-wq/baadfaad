import { NavLink, useLocation } from 'react-router-dom'
import { Home, Users, Bell, Settings, MessageCircle, UserPlus } from 'lucide-react'
import { useNotificationStore } from '../../store/notification.store'

export default function BottomNav() {
  const unreadCount = useNotificationStore(s => s.unreadCount)

  const items = [
    { to:'/',             icon:Home,          label:'Home'     },
    { to:'/friends',      icon:UserPlus,      label:'Friends'  },
    { to:'/chats',        icon:MessageCircle, label:'Chats'    },
    { to:'/notifications',icon:Bell,          label:'Alerts', badge:unreadCount },
    { to:'/settings',     icon:Settings,      label:'Settings' },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 max-w-md mx-auto t-card border-t t-border">
      <div className="flex">
        {items.map(({ to, icon:Icon, label, badge }) => (
          <NavLink key={to} to={to} end={to==='/'}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center py-2.5 gap-0.5 text-[10px] font-medium transition-all
              ${isActive ? 'text-primary' : 'text-muted hover:t-ink'}`}>
            <div className="relative">
              <Icon size={19} strokeWidth={1.8} />
              {badge > 0 && (
                <span className="absolute -top-1 -right-1.5 bg-red-500 text-white text-[8px] min-w-[14px] h-3.5 px-0.5 rounded-full flex items-center justify-center font-bold">
                  {badge > 9 ? '9+' : badge}
                </span>
              )}
            </div>
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
