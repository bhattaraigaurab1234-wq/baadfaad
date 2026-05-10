export default function Avatar({ src, name, gender, size = 'md', className = '' }) {
  const sizes = { xs:'w-6 h-6 text-[9px]', sm:'w-8 h-8 text-xs', md:'w-10 h-10 text-sm', lg:'w-14 h-14 text-base', xl:'w-20 h-20 text-xl' }
  const initials = name?.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase() || '?'
  const seed = encodeURIComponent(name || 'user')

  // Custom uploaded photo
  if (src && !src.includes('dicebear') && !src.includes('api.')) {
    return <img src={src} alt={name} className={`${sizes[size]} rounded-full object-cover ring-2 ring-border ${className}`} />
  }

  const avatarUrl = gender === 'female'
    ? `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}&top=longHair&topColor=brown&backgroundColor=ffdfbf&mouth=smile`
    : `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}&top=shortHairShortFlat&backgroundColor=b6e3f4&mouth=smile`

  return (
    <div className={`${sizes[size]} rounded-full overflow-hidden bg-primary-light border border-border flex items-center justify-center relative ${className}`}>
      <img src={avatarUrl} alt={name} className="w-full h-full object-cover"
        onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='flex' }} />
      <span className="hidden absolute inset-0 items-center justify-center text-primary font-bold text-xs">{initials}</span>
    </div>
  )
}
