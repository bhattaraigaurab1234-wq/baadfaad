import { useNavigate } from 'react-router-dom'
import Card from '../ui/Card'

export default function GroupCard({ group }) {
  const navigate = useNavigate()
  const net = parseFloat(group.netBalance || 0)
  return (
    <Card onClick={() => navigate(`/groups/${group.id}`)}>
      <div className="flex items-center justify-between">
        <div>
          <p className="font-semibold text-gray-900">{group.name}</p>
          <p className="text-xs text-gray-400 mt-0.5">{group.members?.length || 0} members</p>
        </div>
        <div className="text-right">
          {net === 0
            ? <span className="text-sm text-gray-400">Settled up</span>
            : net > 0
              ? <><p className="text-xs text-gray-400">you are owed</p><p className="font-semibold text-green-600">Rs. {net.toLocaleString()}</p></>
              : <><p className="text-xs text-gray-400">you owe</p><p className="font-semibold text-red-500">Rs. {Math.abs(net).toLocaleString()}</p></>
          }
        </div>
      </div>
    </Card>
  )
}
