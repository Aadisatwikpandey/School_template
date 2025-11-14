// lib/eventsService.js
import {
  db,
  collection,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  doc
} from './firebase';

// Helper to convert Firestore timestamps to JS Dates
const convertTimestamps = (data) => {
  if (!data) return null;

  const result = { ...data };

  // Convert all potential timestamp fields to dates
  if (result.createdAt && typeof result.createdAt.toDate === 'function') {
    result.createdAt = result.createdAt.toDate();
  }

  if (result.updatedAt && typeof result.updatedAt.toDate === 'function') {
    result.updatedAt = result.updatedAt.toDate();
  }

  return result;
};

export const eventsService = {
  // Get all events
  getAllEvents: async () => {
    try {
      const querySnapshot = await getDocs(
        query(collection(db, 'events'), orderBy('date', 'asc'))
      );

      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...convertTimestamps(doc.data())
      }));
    } catch (error) {
      console.error('Error getting all events:', error);
      throw error;
    }
  },

  // Get upcoming events (events with date >= today)
  getUpcomingEvents: async () => {
    try {
      const querySnapshot = await getDocs(
        query(collection(db, 'events'), orderBy('date', 'asc'))
      );

      const allEvents = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...convertTimestamps(doc.data())
      }));

      // Filter events that are today or in the future
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      return allEvents.filter(event => {
        const eventDate = new Date(event.date);
        eventDate.setHours(0, 0, 0, 0);
        return eventDate >= today;
      });
    } catch (error) {
      console.error('Error getting upcoming events:', error);
      throw error;
    }
  },

  // Get a single event by ID
  getEventById: async (id) => {
    try {
      const docRef = doc(db, 'events', id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        return {
          id: docSnap.id,
          ...convertTimestamps(docSnap.data())
        };
      } else {
        throw new Error('Event not found');
      }
    } catch (error) {
      console.error('Error getting event by ID:', error);
      throw error;
    }
  },

  // Create a new event
  createEvent: async (eventData) => {
    try {
      const newEvent = {
        ...eventData,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      };

      const docRef = await addDoc(collection(db, 'events'), newEvent);

      return {
        id: docRef.id,
        ...newEvent
      };
    } catch (error) {
      console.error('Error creating event:', error);
      throw error;
    }
  },

  // Update an existing event
  updateEvent: async (id, eventData) => {
    try {
      const docRef = doc(db, 'events', id);

      const updateData = {
        ...eventData,
        updatedAt: Timestamp.now()
      };

      await updateDoc(docRef, updateData);

      return {
        id,
        ...updateData
      };
    } catch (error) {
      console.error('Error updating event:', error);
      throw error;
    }
  },

  // Delete an event
  deleteEvent: async (id) => {
    try {
      const docRef = doc(db, 'events', id);
      await deleteDoc(docRef);
      return { success: true, id };
    } catch (error) {
      console.error('Error deleting event:', error);
      throw error;
    }
  },

  // Get event statistics
  getStatistics: async () => {
    try {
      const allEvents = await eventsService.getAllEvents();
      const upcomingEvents = await eventsService.getUpcomingEvents();

      return {
        totalEvents: allEvents.length,
        upcomingEvents: upcomingEvents.length,
        pastEvents: allEvents.length - upcomingEvents.length
      };
    } catch (error) {
      console.error('Error getting event statistics:', error);
      throw error;
    }
  }
};
