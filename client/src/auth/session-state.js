export function createSessionState(onChange) {
  let revision = 0;
  let user = null;

  function beginRequest() {
    revision += 1;
    return revision;
  }

  function startRefresh() {
    const requestRevision = beginRequest();
    onChange(user, "loading");
    return requestRevision;
  }

  function resolveRequest(requestRevision, nextUser) {
    if (requestRevision !== revision) return user;
    user = nextUser;
    onChange(user, "ready");
    return user;
  }

  function rejectRequest(requestRevision) {
    if (requestRevision !== revision) return user;
    user = null;
    onChange(user, "ready");
    return null;
  }

  function update(nextUser) {
    revision += 1;
    user = nextUser;
    onChange(user, "ready");
    return user;
  }

  function clear() {
    revision += 1;
    user = null;
    onChange(user, "ready");
    return revision;
  }

  return {
    beginRequest,
    startRefresh,
    resolveRequest,
    rejectRequest,
    update,
    clear,
    getUser: () => user,
  };
}
