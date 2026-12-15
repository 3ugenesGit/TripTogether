import Place from '../models/Place.js';
import Trip from '../models/Trip.js';

export const addPlace = async (req, res, next) => {
  try {
    const { tripId } = req.params;
    const { name, address, location, startTime, endTime, notes } = req.body;

    // Check if trip exists and user is participant/organizer
    const trip = await Trip.findById(tripId);
    if (!trip) {
      const error = new Error('Trip not found');
      error.status = 404;
      throw error;
    }

    const isParticipant = trip.organizer.toString() === req.session.userId || 
                          trip.participants.some(p => p.toString() === req.session.userId);

    if (!isParticipant) {
      const error = new Error('You must be a participant of this trip to add places');
      error.status = 403;
      throw error;
    }

    const place = await Place.create({
      name,
      address,
      location,
      startTime,
      endTime,
      notes,
      trip: tripId,
      addedBy: req.session.userId
    });

    res.status(201).json({
      data: { place },
      meta: { message: 'Place added to trip successfully' }
    });
  } catch (error) {
    next(error);
  }
};

export const getPlacesByTrip = async (req, res, next) => {
  try {
    const { tripId } = req.params;

    const trip = await Trip.findById(tripId);
    if (!trip) {
      const error = new Error('Trip not found');
      error.status = 404;
      throw error;
    }

    // Visibility check
    const isParticipant = trip.organizer.toString() === req.session.userId || 
                          trip.participants.some(p => p.toString() === req.session.userId);

    if (trip.visibility === 'private' && !isParticipant) {
      const error = new Error('Not authorized to view places for this trip');
      error.status = 403;
      throw error;
    }

    const places = await Place.find({ trip: tripId }).sort('startTime');

    res.status(200).json({
      data: { places },
      meta: { count: places.length }
    });
  } catch (error) {
    next(error);
  }
};

export const updatePlace = async (req, res, next) => {
  try {
    const place = await Place.findById(req.params.id).populate('trip');

    if (!place) {
      const error = new Error('Place not found');
      error.status = 404;
      throw error;
    }

    // Authorization: AddedBy or Trip Organizer
    const isAuthorized = place.addedBy.toString() === req.session.userId || 
                         place.trip.organizer.toString() === req.session.userId;

    if (!isAuthorized) {
      const error = new Error('Not authorized to update this place');
      error.status = 403;
      throw error;
    }

    const updatedPlace = await Place.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      data: { place: updatedPlace },
      meta: { message: 'Place updated successfully' }
    });
  } catch (error) {
    next(error);
  }
};

export const deletePlace = async (req, res, next) => {
  try {
    const place = await Place.findById(req.params.id).populate('trip');

    if (!place) {
      const error = new Error('Place not found');
      error.status = 404;
      throw error;
    }

    const isAuthorized = place.addedBy.toString() === req.session.userId || 
                         place.trip.organizer.toString() === req.session.userId;

    if (!isAuthorized) {
      const error = new Error('Not authorized to delete this place');
      error.status = 403;
      throw error;
    }

    await Place.findByIdAndDelete(req.params.id);

    res.status(200).json({
      data: null,
      meta: { message: 'Place removed from trip' }
    });
  } catch (error) {
    next(error);
  }
};
