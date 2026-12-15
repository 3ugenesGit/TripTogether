import { addMinutes, setHours, setMinutes, isBefore, isAfter, startOfDay, addDays } from 'date-fns';

/**
 * Deterministically generates an itinerary for a trip.
 * @param {Object} trip - The trip object.
 * @param {Array} activities - List of potential activities/places.
 * @param {Object} config - Scheduling configuration.
 */
export const generateItinerary = (trip, activities, config = { maxDaily: 2, bufferMinutes: 60, startHour: 9, endHour: 18 }) => {
  const sortedActivities = [...activities].sort((a, b) => {
    // Deterministic sort: Priority (if any), then by ID or name
    return a.name.localeCompare(b.name);
  });

  const itinerary = [];
  let currentDay = startOfDay(new Date(trip.startDate));
  const endDate = startOfDay(new Date(trip.endDate));

  let activityIndex = 0;

  while (isBefore(currentDay, addDays(endDate, 1)) && activityIndex < sortedActivities.length) {
    let dailyCount = 0;
    let nextAvailableTime = setMinutes(setHours(currentDay, config.startHour), 0);
    const dayEndTime = setMinutes(setHours(currentDay, config.endHour), 0);

    while (dailyCount < config.maxDaily && activityIndex < sortedActivities.length) {
      const activity = sortedActivities[activityIndex];
      const duration = activity.estimatedDuration || 120; // Default 2 hours if not specified

      const activityEndTime = addMinutes(nextAvailableTime, duration);

      if (isAfter(activityEndTime, dayEndTime)) {
        break; // Doesn't fit in today's window
      }

      itinerary.push({
        ...activity,
        scheduledStart: nextAvailableTime,
        scheduledEnd: activityEndTime
      });

      nextAvailableTime = addMinutes(activityEndTime, config.bufferMinutes);
      dailyCount++;
      activityIndex++;
    }

    currentDay = addDays(currentDay, 1);
  }

  return itinerary;
};

/**
 * Validates if the total cost of the itinerary fits within the budget.
 * @param {Array} scheduledActivities - Activities with costs.
 * @param {Number} totalBudget - Max allowed budget.
 */
export const validateBudget = (scheduledActivities, totalBudget) => {
  const totalCost = scheduledActivities.reduce((sum, act) => sum + (act.cost || 0), 0);
  return {
    isValid: totalCost <= totalBudget,
    totalCost,
    difference: totalBudget - totalCost
  };
};
