// components/admin/EventForm.js
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { eventsService } from '../../lib/eventsService';
import ImageUpload from './ImageUpload';
import styles from '../../styles/admin/NewsForm.module.css';

const EventForm = ({ initialData = null, isEdit = false }) => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: '',
    date: '',
    time: '',
    location: '',
    description: '',
    image: '',
    buttonText: 'Learn More'
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  // Initialize form with existing data if in edit mode
  useEffect(() => {
    if (isEdit && initialData) {
      setFormData({
        title: initialData.title || '',
        date: initialData.date || '',
        time: initialData.time || '',
        location: initialData.location || '',
        description: initialData.description || '',
        image: initialData.image || '',
        buttonText: initialData.buttonText || 'Learn More'
      });
    }
  }, [isEdit, initialData]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error for this field if it exists
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  // Handle image upload
  const handleImageUpload = (imageUrl) => {
    setFormData(prev => ({
      ...prev,
      image: imageUrl
    }));

    if (errors.image) {
      setErrors(prev => ({ ...prev, image: null }));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Event title is required';
    }

    if (!formData.date) {
      newErrors.date = 'Event date is required';
    }

    if (!formData.time.trim()) {
      newErrors.time = 'Event time is required';
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Event location is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Event description is required';
    }

    if (!formData.image) {
      newErrors.image = 'Event image is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setSuccess('');

    try {
      const eventData = {
        ...formData
      };

      if (isEdit && initialData?.id) {
        // Update existing event
        await eventsService.updateEvent(initialData.id, eventData);
        setSuccess('Event updated successfully!');
        setTimeout(() => {
          router.push('/admin/events');
        }, 1500);
      } else {
        // Create new event
        await eventsService.createEvent(eventData);
        setSuccess('Event created successfully!');
        setTimeout(() => {
          router.push('/admin/events');
        }, 1500);
      }
    } catch (error) {
      console.error('Error saving event:', error);
      setErrors({ submit: 'Failed to save event. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.formContainer}>
      <form onSubmit={handleSubmit} className={styles.form}>
        {errors.submit && (
          <div className={styles.errorMessage}>{errors.submit}</div>
        )}

        {success && (
          <div className={styles.successMessage}>{success}</div>
        )}

        {/* Title */}
        <div className={styles.formGroup}>
          <label htmlFor="title" className={styles.label}>
            Event Title *
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className={`${styles.input} ${errors.title ? styles.inputError : ''}`}
            placeholder="Enter event title"
          />
          {errors.title && <span className={styles.error}>{errors.title}</span>}
        </div>

        {/* Date and Time */}
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label htmlFor="date" className={styles.label}>
              Event Date *
            </label>
            <input
              type="text"
              id="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              className={`${styles.input} ${errors.date ? styles.inputError : ''}`}
              placeholder="e.g., May 15, 2025"
            />
            {errors.date && <span className={styles.error}>{errors.date}</span>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="time" className={styles.label}>
              Event Time *
            </label>
            <input
              type="text"
              id="time"
              name="time"
              value={formData.time}
              onChange={handleChange}
              className={`${styles.input} ${errors.time ? styles.inputError : ''}`}
              placeholder="e.g., 7:00 PM or 2:00 PM - 5:00 PM"
            />
            {errors.time && <span className={styles.error}>{errors.time}</span>}
          </div>
        </div>

        {/* Location */}
        <div className={styles.formGroup}>
          <label htmlFor="location" className={styles.label}>
            Location *
          </label>
          <input
            type="text"
            id="location"
            name="location"
            value={formData.location}
            onChange={handleChange}
            className={`${styles.input} ${errors.location ? styles.inputError : ''}`}
            placeholder="Enter event location"
          />
          {errors.location && <span className={styles.error}>{errors.location}</span>}
        </div>

        {/* Description */}
        <div className={styles.formGroup}>
          <label htmlFor="description" className={styles.label}>
            Description *
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            className={`${styles.textarea} ${errors.description ? styles.inputError : ''}`}
            placeholder="Enter event description"
            rows="4"
          />
          {errors.description && <span className={styles.error}>{errors.description}</span>}
        </div>

        {/* Button Text */}
        <div className={styles.formGroup}>
          <label htmlFor="buttonText" className={styles.label}>
            Button Text
          </label>
          <input
            type="text"
            id="buttonText"
            name="buttonText"
            value={formData.buttonText}
            onChange={handleChange}
            className={styles.input}
            placeholder="e.g., RSVP Now, Register, Learn More"
          />
        </div>

        {/* Image Upload */}
        <div className={styles.formGroup}>
          <label className={styles.label}>Event Image *</label>
          <ImageUpload
            currentImage={formData.image}
            onImageUpload={handleImageUpload}
          />
          {errors.image && <span className={styles.error}>{errors.image}</span>}
        </div>

        {/* Form Actions */}
        <div className={styles.formActions}>
          <button
            type="button"
            onClick={() => router.push('/admin/events')}
            className={styles.cancelButton}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className={styles.submitButton}
            disabled={loading}
          >
            {loading ? (isEdit ? 'Updating...' : 'Creating...') : (isEdit ? 'Update Event' : 'Create Event')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EventForm;
