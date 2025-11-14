// pages/admin/events/index.js
import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { FaPlus, FaEdit, FaTrash, FaCalendarAlt, FaMapMarkerAlt, FaClock } from 'react-icons/fa';
import { eventsService } from '../../../lib/eventsService';
import AdminLayout from '../../../components/admin/AdminLayout';
import styles from '../../../styles/admin/Dashboard.module.css';

const EventsDashboard = () => {
  const router = useRouter();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState(null);
  const [stats, setStats] = useState({
    totalEvents: 0,
    upcomingEvents: 0,
    pastEvents: 0
  });

  // Load events data
  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        // Get all events
        const allEvents = await eventsService.getAllEvents();
        setEvents(allEvents);

        // Get statistics
        const statistics = await eventsService.getStatistics();
        setStats(statistics);
      } catch (err) {
        console.error('Error fetching events:', err);
        setError('Failed to load events. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // Handle delete confirmation
  const openDeleteModal = (event) => {
    setEventToDelete(event);
    setDeleteModalOpen(true);
  };

  // Close delete modal
  const closeDeleteModal = () => {
    setDeleteModalOpen(false);
    setEventToDelete(null);
  };

  // Handle delete
  const confirmDelete = async () => {
    if (!eventToDelete) return;

    try {
      await eventsService.deleteEvent(eventToDelete.id);

      // Remove from state
      setEvents(prev => prev.filter(item => item.id !== eventToDelete.id));

      // Show success message
      alert('Event deleted successfully!');

      closeDeleteModal();
    } catch (err) {
      console.error('Error deleting event:', err);
      setError('Failed to delete event. Please try again.');
      closeDeleteModal();
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Check if event is upcoming
  const isUpcoming = (dateString) => {
    const eventDate = new Date(dateString);
    const today = new Date();
    eventDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    return eventDate >= today;
  };

  return (
    <AdminLayout>
      <Head>
        <title>Events Management | MITRA Admin</title>
      </Head>

      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Events Management</h1>
          <Link href="/admin/events/create">
            <button className={styles.createButton}>
              <FaPlus /> Add New Event
            </button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className={styles.statsGrid}>
          <div className={styles.card}>
            <div className={styles.cardIconContainer} style={{ backgroundColor: 'rgba(30, 132, 73, 0.1)' }}>
              <div className={styles.cardIcon} style={{ color: '#1E8449' }}>
                <FaCalendarAlt />
              </div>
            </div>
            <div className={styles.cardContent}>
              <h3 className={styles.cardTitle}>Total Events</h3>
              <p className={styles.cardValue}>{stats.totalEvents}</p>
            </div>
          </div>

          <div className={styles.card}>
            <div className={styles.cardIconContainer} style={{ backgroundColor: 'rgba(243, 156, 18, 0.1)' }}>
              <div className={styles.cardIcon} style={{ color: '#F39C12' }}>
                <FaCalendarAlt />
              </div>
            </div>
            <div className={styles.cardContent}>
              <h3 className={styles.cardTitle}>Upcoming Events</h3>
              <p className={styles.cardValue}>{stats.upcomingEvents}</p>
            </div>
          </div>

          <div className={styles.card}>
            <div className={styles.cardIconContainer} style={{ backgroundColor: 'rgba(52, 152, 219, 0.1)' }}>
              <div className={styles.cardIcon} style={{ color: '#3498DB' }}>
                <FaCalendarAlt />
              </div>
            </div>
            <div className={styles.cardContent}>
              <h3 className={styles.cardTitle}>Past Events</h3>
              <p className={styles.cardValue}>{stats.pastEvents}</p>
            </div>
          </div>
        </div>

        {error && <div className={styles.error}>{error}</div>}

        {loading ? (
          <div className={styles.loading}>
            <div className={styles.spinner}></div>
            <p>Loading events...</p>
          </div>
        ) : events.length === 0 ? (
          <div className={styles.noResults}>
            <h3>No events found</h3>
            <p>Click "Add New Event" to create your first event</p>
          </div>
        ) : (
          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map(event => (
                  <tr key={event.id}>
                    <td>{event.title}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <FaCalendarAlt />
                        {formatDate(event.date)}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <FaClock />
                        {event.time}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <FaMapMarkerAlt />
                        {event.location}
                      </div>
                    </td>
                    <td>
                      {isUpcoming(event.date) ? (
                        <span className={styles.featured} style={{ backgroundColor: '#1E8449' }}>
                          Upcoming
                        </span>
                      ) : (
                        <span style={{
                          padding: '0.25rem 0.75rem',
                          borderRadius: '20px',
                          backgroundColor: '#95A5A6',
                          color: 'white',
                          fontSize: '0.85rem'
                        }}>
                          Past
                        </span>
                      )}
                    </td>
                    <td>
                      <div className={styles.actionButtons}>
                        <Link href={`/admin/events/${event.id}/edit`}>
                          <button className={styles.editButton} title="Edit">
                            <FaEdit />
                          </button>
                        </Link>

                        <button
                          className={styles.deleteButton}
                          onClick={() => openDeleteModal(event)}
                          title="Delete"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteModalOpen && (
          <div className={styles.deleteModal}>
            <div className={styles.modalContent}>
              <h3 className={styles.modalTitle}>Confirm Deletion</h3>
              <p className={styles.modalText}>
                Are you sure you want to delete "{eventToDelete?.title}"? This action cannot be undone.
              </p>
              <div className={styles.modalButtons}>
                <button
                  className={styles.cancelButton}
                  onClick={closeDeleteModal}
                >
                  Cancel
                </button>
                <button
                  className={styles.confirmButton}
                  onClick={confirmDelete}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default EventsDashboard;
