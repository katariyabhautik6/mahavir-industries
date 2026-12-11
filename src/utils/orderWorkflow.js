export const ALLOWED_TRANSITIONS = {
  Pending: ['Accepted', 'Rejected', 'Cancelled'],
  Accepted: [],
  Rejected: [],
  Cancelled: [],
};

export function canTransitionOrderStatus(currentStatus, nextStatus) {
  const allowed = ALLOWED_TRANSITIONS[currentStatus] || [];
  return allowed.includes(nextStatus);
}

export function isTerminalStatus(status) {
  return ['Accepted', 'Rejected', 'Cancelled'].includes(status);
}
