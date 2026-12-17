export function roleHome(role) {
  return role === 'organizer' ? '/organizer/events' : '/events'
}
