function isAdult(dateOfBirth, now = new Date()) {
  if (!dateOfBirth) return false;
  const birth = new Date(dateOfBirth);
  if (Number.isNaN(birth.getTime()) || birth > now) return false;
  let age = now.getUTCFullYear() - birth.getUTCFullYear();
  const monthDelta = now.getUTCMonth() - birth.getUTCMonth();
  if (
    monthDelta < 0 ||
    (monthDelta === 0 && now.getUTCDate() < birth.getUTCDate())
  )
    age -= 1;
  return age >= 18;
}

function getProfileCompletion(user) {
  const required = [
    [
      "name",
      typeof user.name === "string" &&
        user.name.trim().length >= 2 &&
        user.name.trim().toLowerCase() !== "new member",
    ],
    [
      "mobile",
      typeof user.mobile === "string" && /^[6-9]\d{9}$/.test(user.mobile),
    ],
    ["city", typeof user.city === "string" && user.city.trim().length > 0],
    ["termsAcceptedAt", Boolean(user.termsAcceptedAt)],
    ["privacyAcceptedAt", Boolean(user.privacyAcceptedAt)],
  ];
  if (user.role === "volunteer") {
    required.push([
      "gender",
      ["woman", "man", "nonBinary", "preferNotToSay"].includes(user.gender),
    ]);
    required.push(["dateOfBirth", isAdult(user.dateOfBirth)]);
  }
  const missingFields = required
    .filter(([, complete]) => !complete)
    .map(([field]) => field);
  return {
    profileCompletion: Math.round(
      ((required.length - missingFields.length) / required.length) * 100,
    ),
    missingFields,
  };
}

module.exports = { getProfileCompletion, isAdult };
