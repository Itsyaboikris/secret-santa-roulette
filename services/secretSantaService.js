/**
 * Secret Santa randomization algorithm
 * Ensures no one gets themselves as their Secret Santa
 */
export function randomizeSecretSanta(participants) {
  if (participants.length < 2) {
    throw new Error('Need at least 2 participants for Secret Santa');
  }

  // Create a copy of participants array
  const shuffled = [...participants];
  
  // Fisher-Yates shuffle with constraint: no one gets themselves
  let attempts = 0;
  const maxAttempts = 100;
  
  do {
    // Shuffle the array
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    
    // Check if anyone got themselves
    let valid = true;
    for (let i = 0; i < participants.length; i++) {
      if (participants[i].email === shuffled[i].email) {
        valid = false;
        break;
      }
    }
    
    if (valid) {
      break;
    }
    
    attempts++;
  } while (attempts < maxAttempts);
  
  if (attempts >= maxAttempts) {
    throw new Error('Failed to create valid Secret Santa assignments after multiple attempts');
  }
  
  // Create assignments
  const assignments = [];
  for (let i = 0; i < participants.length; i++) {
    assignments.push({
      giver: participants[i],
      receiver: shuffled[i],
    });
  }
  
  return assignments;
}

