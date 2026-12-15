import Trip from '../models/Trip.js';

export const createTrip = async (req, res, next) => {
  try {
    const { title, description, destination, startDate, endDate, visibility } = req.body;

    const trip = await Trip.create({
      title,
      description,
      destination,
      startDate,
      endDate,
      visibility,
      organizer: req.session.userId,
      participants: [req.session.userId]
    });

    res.status(201).json({
      data: { trip },
      meta: { message: 'Trip created successfully' }
    });
  } catch (error) {
    next(error);
  }
};

export const getAllTrips = async (req, res, next) => {
  try {
    // Return trips where user is a participant or organizer, or public trips
    const trips = await Trip.find({
      $or: [
        { organizer: req.session.userId },
        { participants: req.session.userId },
        { visibility: 'public' }
      ]
    }).populate('organizer', 'username profilePicture');

    res.status(200).json({
      data: { trips },
      meta: { count: trips.length }
    });
  } catch (error) {
    next(error);
  }
};

export const getTripById = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id)
      .populate('organizer', 'username profilePicture')
      .populate('participants', 'username profilePicture');

    if (!trip) {
      const error = new Error('Trip not found');
      error.status = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    // Basic visibility check
    if (trip.visibility === 'private' && 
        trip.organizer._id.toString() !== req.session.userId && 
        !trip.participants.some(p => p._id.toString() === req.session.userId)) {
      const error = new Error('Not authorized to view this trip');
      error.status = 403;
      error.code = 'FORBIDDEN';
      throw error;
    }

    res.status(200).json({ data: { trip } });
  } catch (error) {
    next(error);
  }
};

export const updateTrip = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      const error = new Error('Trip not found');
      error.status = 404;
      throw error;
    }

    if (trip.organizer.toString() !== req.session.userId) {
      const error = new Error('Only the organizer can update the trip');
      error.status = 403;
      throw error;
    }

    const updatedTrip = await Trip.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      data: { trip: updatedTrip },
      meta: { message: 'Trip updated successfully' }
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTrip = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      const error = new Error('Trip not found');
      error.status = 404;
      throw error;
    }

    if (trip.organizer.toString() !== req.session.userId) {
      const error = new Error('Only the organizer can delete the trip');
      error.status = 403;
      throw error;
    }

    await Trip.findByIdAndDelete(req.params.id);

    res.status(200).json({
      data: null,
      meta: { message: 'Trip deleted successfully' }
    });
  } catch (error) {
    next(error);
  }
};
