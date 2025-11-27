/**
 * Validates participants array
 * @param {Array} participants - Array of participant objects
 * @returns {Object} - { valid: boolean, error?: string }
 */
export function validateParticipants(participants) {
  // Check if participants is an array
  if (!participants || !Array.isArray(participants)) {
    return { valid: false, error: 'Participants must be an array' };
  }

  // Check minimum participants
  if (participants.length < 2) {
    return { valid: false, error: 'Need at least 2 participants for Secret Santa' };
  }

  // Validate each participant has name and email
  for (const participant of participants) {
    if (!participant.name || !participant.email) {
      return { valid: false, error: 'Each participant must have a name and email' };
    }
  }

  // Check for duplicate emails
  const emails = participants.map(p => p.email.toLowerCase());
  const uniqueEmails = new Set(emails);
  if (uniqueEmails.size !== emails.length) {
    return { valid: false, error: 'Duplicate email addresses are not allowed' };
  }

  return { valid: true };
}

