// pages/admin/events/[id]/edit.js
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import AdminLayout from '../../../../components/admin/AdminLayout';
import EventForm from '../../../../components/admin/EventForm';
import LoadingScreen from '../../../../components/admin/LoadingScreen';
import { eventsService } from '../../../../lib/eventsService';
import styles from '../../../../styles/admin/Dashboard.module.css';

const EditEvent = () => {
  const router = useRouter();
  const { id } = router.query;
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvent = async () => {
      if (!id) return;

      setLoading(true);
      try {
        const eventData = await eventsService.getEventById(id);
        setEvent(eventData);
      } catch (err) {
        console.error('Error fetching event:', err);
        setError('Failed to load event. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  if (loading) {
    return (
      <AdminLayout>
        <LoadingScreen />
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout>
        <div className={styles.container}>
          <div className={styles.error}>{error}</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <Head>
        <title>Edit Event | MITRA Admin</title>
      </Head>

      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Edit Event</h1>
        </div>

        {event && <EventForm initialData={event} isEdit={true} />}
      </div>
    </AdminLayout>
  );
};

export default EditEvent;
