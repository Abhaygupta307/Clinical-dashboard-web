export const formatTimeAgo = (date: Date): string => {
  const now = new Date()
  const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / 60000)
  const days = Math.floor(diffInMinutes / 1440)
  const hours = Math.floor((diffInMinutes % 1440) / 60)
  const minutes = diffInMinutes % 60
  if (diffInMinutes < 1) {
    return 'less than a minute ago'
  } else if (days > 0) {
    return `${days} day${days !== 1 ? 's' : ''} ago`
  } else if (hours > 0) {
    if (minutes > 0) {
      return `${hours} hour${hours !== 1 ? 's' : ''} ${minutes} minute${
        minutes !== 1 ? 's' : ''
      } ago`
    } else {
      return `${hours} hour${hours !== 1 ? 's' : ''} ago`
    }
  } else {
    return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`
  }
}
