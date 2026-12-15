import {
  createData
} from "../../firebase/firebaseDatabase";
export async function writeAuditLog({
  actorId,
  action,
  entityType,
  entityId,
  before = null,
  after = null,
  metadata = {}
}) {
  return createData("AuditLogs", {
    actorId: actorId || null,
    action,
    entityType,
    entityId: entityId || null,
    before,
    after,
    metadata,
    createdAt: Date.now()
  });
}
