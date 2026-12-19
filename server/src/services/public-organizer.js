function publicOrganizer(user) {
  if (!user || typeof user !== "object" || !user.name) return null;
  const id = user._id || user.id;
  if (!id) return null;
  return {
    id: String(id),
    displayName: user.name,
    photo: user.profilePhotoUrl || "",
  };
}

function withPublicOrganizer(event) {
  const organizer = publicOrganizer(event.organizerId);
  const organizerId = event.organizerId?._id || event.organizerId || null;
  return {
    ...event,
    organizerId: organizerId ? String(organizerId) : null,
    organizer,
  };
}

module.exports = { publicOrganizer, withPublicOrganizer };
