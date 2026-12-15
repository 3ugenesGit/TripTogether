import express from 'express';
import { 
  addPlace, 
  getPlacesByTrip, 
  updatePlace, 
  deletePlace 
} from '../controllers/placeController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All place routes require authentication
router.use(protect);

// Routes relative to trips
router.post('/trip/:tripId', addPlace);
router.get('/trip/:tripId', getPlacesByTrip);

// Individual place routes
router.patch('/:id', updatePlace);
router.delete('/:id', deletePlace);

export default router;
