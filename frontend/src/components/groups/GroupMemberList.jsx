import Avatar from '../ui/Avatar'

export default function GroupMemberList({ members }) {
  return (
    <div className="flex gap-2 flex-wrap">
      {members?.map(m => (
        <div key={m.id || m.userId} className="flex items-center gap-1.5 bg-gray-50 rounded-full px-2.5 py-1">
          <Avatar src={m.user?.avatarUrl} name={m.user?.name} size="sm" />
          <span className="text-xs text-gray-700">{m.user?.name}</span>
        </div>
      ))}
    </div>
  )
}
