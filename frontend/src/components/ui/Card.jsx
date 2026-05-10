export default function Card({ children, className = '', onClick }) {
  return (
    <div
      onClick={onClick}
      className={`t-card rounded-2xl p-4 transition-all duration-150
        ${onClick ? 'cursor-pointer hover:shadow-card-hover active:scale-[0.99]' : ''}
        ${className}`}
    >
      {children}
    </div>
  )
}
