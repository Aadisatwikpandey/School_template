// pages/admin/events/create.js
import Head from 'next/head';
import AdminLayout from '../../../components/admin/AdminLayout';
import EventForm from '../../../components/admin/EventForm';
import styles from '../../../styles/admin/Dashboard.module.css';

const CreateEvent = () => {
  return (
    <AdminLayout>
      <Head>
        <title>Create Event | MITRA Admin</title>
      </Head>

      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Create New Event</h1>
        </div>

        <EventForm isEdit={false} />
      </div>
    </AdminLayout>
  );
};

export default CreateEvent;
