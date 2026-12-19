function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const status =
    err.code === "LIMIT_FILE_SIZE"
      ? 400
      : Number.isInteger(err.statusCode)
        ? err.statusCode
        : Number.isInteger(err.status)
          ? err.status
          : 500;
  const isCloudinaryFailure =
    err.code === "CLOUDINARY_UPLOAD_FAILED" && status === 502;
  const safeStatus = isCloudinaryFailure
    ? 502
    : status >= 400 && status < 500
      ? status
      : 500;
  const message =
    safeStatus < 500
      ? err.message || "Request failed"
      : isCloudinaryFailure
        ? err.message || "Cloudinary rejected the profile photo upload"
        : "Internal server error";

  if (safeStatus === 500) {
    console.error(err);
  }

  return res.status(safeStatus).json({
    error: {
      message,
      ...(err.code === "ONBOARDING_REQUIRED" ||
      err.code === "PROFILE_INCOMPLETE"
        ? { code: err.code }
        : {}),
      ...(err.code === "PROFILE_INCOMPLETE"
        ? {
            profileCompletion: err.profileCompletion,
            missingFields: err.missingFields,
          }
        : {}),
    },
  });
}

module.exports = errorHandler;
