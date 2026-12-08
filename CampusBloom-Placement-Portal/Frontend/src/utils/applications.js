// Hiring stages - keep in sync with Backend/models/application.js
export const APPLICATION_STATUSES = ['Applied', 'In review', 'Interview', 'Selected', 'Not selected']

// stages where the student is still in the running
export const ACTIVE_STATUSES = ['Applied', 'In review', 'Interview']

export const driveIdOf = (application) => application?.drive?._id || application?.drive
