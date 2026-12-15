import express from 'express';
import { 
  createTrip, 
  getAllTrips, 
  getTripById, 
  updateTrip, 
  deleteTrip 
} from '../controllers/tripController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All trip routes require authentication
router.use(protect);

router.route('/')
  .get(getAllTrips)
  .post(createTrip);

router.route('/:id')
  .get(getTripById)
  .patch(updateTrip)
  .delete(deleteTrip);

export default router;
