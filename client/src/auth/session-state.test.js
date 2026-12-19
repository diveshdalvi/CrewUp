import test from "node:test";
import assert from "node:assert/strict";
import { createSessionState } from "./session-state.js";

test("a completed login response wins over an older /auth/me request", () => {
  const changes = [];
  const session = createSessionState((user, status) =>
    changes.push({ user, status }),
  );
  const refreshRevision = session.startRefresh();
  const loginRevision = session.beginRequest();
  const volunteer = { _id: "volunteer-1", role: "volunteer" };

  assert.equal(session.resolveRequest(loginRevision, volunteer), volunteer);
  assert.equal(session.resolveRequest(refreshRevision, null), volunteer);
  assert.equal(session.getUser(), volunteer);
  assert.deepEqual(changes.at(-1), { user: volunteer, status: "ready" });
});

test("logout clears context immediately and stale refresh cannot restore the user", () => {
  const changes = [];
  const session = createSessionState((user, status) =>
    changes.push({ user, status }),
  );
  const refreshRevision = session.startRefresh();
  session.clear();

  assert.equal(session.getUser(), null);
  assert.deepEqual(changes.at(-1), { user: null, status: "ready" });
  assert.equal(
    session.resolveRequest(refreshRevision, { _id: "organizer-1" }),
    null,
  );
  assert.equal(session.getUser(), null);
});

test("registration and Google sign-in use the same response-first session update", () => {
  const changes = [];
  const session = createSessionState((user, status) =>
    changes.push({ user, status }),
  );
  const organizer = { _id: "organizer-1", role: "organizer" };
  const registrationRevision = session.beginRequest();

  assert.equal(
    session.resolveRequest(registrationRevision, organizer),
    organizer,
  );
  const googleRevision = session.beginRequest();
  const googleUser = { _id: "google-volunteer-1", role: "volunteer" };
  assert.equal(session.resolveRequest(googleRevision, googleUser), googleUser);
  assert.deepEqual(
    changes.map(({ status }) => status),
    ["ready", "ready"],
  );
});
