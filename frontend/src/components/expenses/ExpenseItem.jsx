import Avatar from '../ui/Avatar'
import Badge from '../ui/Badge'

const CATEGORY_EMOJI = { food:'🍜', accommodation:'🏨', transport:'🚌', activities:'🎯', rent:'🏠', other:'💰' }

export default function ExpenseItem({ expense, currentUserId }) {
  const myShare = expense.shares?.find(s => s.userId === currentUserId)
  const iAm = expense.paidById === currentUserId
  return (
    <div className="flex items-center gap-3 py-3 border-b border-gray-50 last:border-0">
      <span className="text-2xl">{CATEGORY_EMOJI[expense.category] || '💰'}</span>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-900 truncate">{expense.title}</p>
        <p className="text-xs text-gray-400">{expense.paidBy?.name} paid · {expense.splitType}</p>
      </div>
      <div className="text-right shrink-0">
        <p className="font-semibold text-gray-900">Rs. {parseFloat(expense.totalAmount).toLocaleString()}</p>
        {myShare && !myShare.isSettled && !iAm && (
          <p className="text-xs text-red-500">you owe Rs. {parseFloat(myShare.shareAmount).toLocaleString()}</p>
        )}
        {iAm && <Badge variant="success">you paid</Badge>}
        {myShare?.isSettled && !iAm && <Badge variant="default">settled</Badge>}
      </div>
    </div>
  )
}
