import express from 'express';
import { randomizeSecretSanta } from '../services/secretSantaService.js';
import { sendSecretSantaEmail } from '../services/emailService.js';
import { validateParticipants } from '../utils/validation.js';

const router = express.Router();

/**
 * Main API endpoint to process Secret Santa
 * POST /api/secret-santa
 */
router.post('/secret-santa', async (req, res) => {
  try {
    const { participants, assignments: providedAssignments, groupName, exchangeDate, exchangeTime, budget } = req.body;

    // Validate input
    const validation = validateParticipants(participants);
    if (!validation.valid) {
      return res.status(400).json({
        error: validation.error,
      });
    }

    // Use provided assignments if available, otherwise randomize
    let assignments;
    if (providedAssignments && providedAssignments.length > 0) {
      // Convert provided assignments back to the format we need
      assignments = providedAssignments.map(a => ({
        giver: participants.find(p => p.email === a.giverEmail),
        receiver: participants.find(p => p.email === a.receiverEmail),
      }));
      
      // Validate that all participants are included
      if (assignments.length !== participants.length) {
        return res.status(400).json({
          error: 'Invalid assignments provided',
        });
      }
    } else {
      // Randomize Secret Santa assignments
      assignments = randomizeSecretSanta(participants);
    }

    // Send emails to all participants
    const emailResults = [];
    for (const assignment of assignments) {
      const result = await sendSecretSantaEmail(
        assignment.giver, 
        assignment.receiver,
        { groupName, exchangeDate, exchangeTime, budget }
      );
      emailResults.push({
        giver: assignment.giver.email,
        success: result.success,
        error: result.error,
      });
    }

    // Check if all emails were sent successfully
    const allSuccessful = emailResults.every(r => r.success);
    
    res.json({
      success: allSuccessful,
      message: allSuccessful 
        ? 'Secret Santa assignments created and emails sent successfully!' 
        : 'Secret Santa assignments created, but some emails failed to send',
      assignments: assignments.map(a => ({
        giver: a.giver.name,
        receiver: a.receiver.name,
      })),
      emailResults,
    });
  } catch (error) {
    console.error('Error processing Secret Santa:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message,
    });
  }
});

/**
 * Preview Secret Santa assignments without sending emails
 * POST /api/secret-santa/preview
 */
router.post('/secret-santa/preview', (req, res) => {
  try {
    const { participants, groupName, exchangeDate, exchangeTime, budget } = req.body;

    // Validate input
    const validation = validateParticipants(participants);
    if (!validation.valid) {
      return res.status(400).json({
        error: validation.error,
      });
    }

    // Randomize Secret Santa assignments (preview only, no emails)
    const assignments = randomizeSecretSanta(participants);
    
    res.json({
      assignments: assignments.map(a => ({
        giver: a.giver.name,
        giverEmail: a.giver.email,
        receiver: a.receiver.name,
        receiverEmail: a.receiver.email,
        receiverWishlist: a.receiver.wishlist || null,
      })),
      budget: budget || null,
    });
  } catch (error) {
    console.error('Error generating preview:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message,
    });
  }
});

/**
 * Health check endpoint
 * GET /health
 */
router.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Secret Santa API is running' });
});

export default router;

