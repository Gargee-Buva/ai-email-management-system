import { Router } from 'express';
import { summarizeEmail, getAutocomplete, askQuestionAboutEmails } from '../controllers/aiController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
const router = Router();
// This entire route is protected. A user must be logged in to use AI features.
router.use(authMiddleware);
// POST /api/ai/summarize
router.post('/summarize', summarizeEmail);
router.post('/autocomplete', getAutocomplete);
router.post('/ask', askQuestionAboutEmails); // <-- ADD THIS
export default router;
//# sourceMappingURL=aiRoutes.js.map