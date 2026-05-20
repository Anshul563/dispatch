import { createAccessControl } from "better-auth/plugins/access";

export const ac = createAccessControl({
  organization: ["update", "delete"],
  member: ["create", "update", "delete"],
  invitation: ["create", "cancel"],
  team: ["create", "update", "delete"],
  ac: ["create", "update", "delete"],
});

export const admin = ac.newRole({
  organization: ["update", "delete"],
  member: ["create", "update", "delete"],
  invitation: ["create", "cancel"],
  team: ["create", "update", "delete"],
  ac: ["create", "update", "delete"],
});

export const member = ac.newRole({
  organization: [],
  member: [],
  invitation: ["create"],
  team: ["create", "update"],
  ac: [],
});

export const client = ac.newRole({
  organization: [],
  member: [],
  invitation: [],
  team: [],
  ac: [],
});
