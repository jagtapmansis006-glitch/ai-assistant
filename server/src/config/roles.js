// Add a new role or permission here; no other change is needed
const STUDENT = ["interview:take", "report:own"];
const ROLES = {
  student: STUDENT,
  mentor: [...STUDENT, "students:review", "feedback:write"],
  admin: [...STUDENT, "students:review", "feedback:write", "users:manage", "activity:view", "settings:manage"],
};
const permissionsFor = (user) =>
  [...new Set([...(ROLES[user.role] || ROLES.student), ...(user.permissions || [])])];
module.exports = { ROLES, permissionsFor };
