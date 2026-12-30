import { useState } from 'react';
import { EVENT_CATEGORIES } from '../utils/categories';
import { toDateInputValue } from '../utils/formatters';
import AlertMessage from './AlertMessage';

/**
 * Reusable controlled form for both creating and editing college events.
 * Enforces client-side validation matching backend Mongoose rules before submitting.
 */
export default function EventForm({
  initialValues = null,
  minCapacity = 1,
  submitLabel = 'Create Event',
  submitting = false,
  apiError = '',
  onSubmit,
  onCancel,
}) {
  const [formData, setFormData] = useState({
    title: initialValues?.title || '',
    description: initialValues?.description || '',
    category: initialValues?.category || EVENT_CATEGORIES[0],
    date: initialValues?.date ? toDateInputValue(initialValues.date) : '',
    time: initialValues?.time || '',
    venue: initialValues?.venue || '',
    bannerImageUrl: initialValues?.bannerImageUrl || '',
    seatCapacity: initialValues?.seatCapacity ?? 100,
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear field error immediately as the user edits that input.
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};

    if (formData.title.trim().length < 3) {
      nextErrors.title = 'Title must be at least 3 characters.';
    }
    if (formData.description.trim().length < 10) {
      nextErrors.description = 'Description must be at least 10 characters.';
    }
    if (!formData.date) {
      nextErrors.date = 'Please pick an event date.';
    }
    if (formData.time.trim().length < 2) {
      nextErrors.time = 'Please enter the event timing (e.g., 10:00 AM - 1:00 PM).';
    }
    if (formData.venue.trim().length < 2) {
      nextErrors.venue = 'Please specify the venue.';
    }

    const capacityNum = Number(formData.seatCapacity);
    if (!Number.isInteger(capacityNum) || capacityNum < minCapacity || capacityNum > 10000) {
      nextErrors.seatCapacity =
        minCapacity > 1
          ? `Capacity must be a whole number of at least ${minCapacity} (existing RSVPs).`
          : 'Capacity must be a whole number between 1 and 10,000.';
    }

    const trimmedUrl = formData.bannerImageUrl.trim();
    if (trimmedUrl && !/^https?:\/\/.+/i.test(trimmedUrl)) {
      nextErrors.bannerImageUrl = 'Banner URL must begin with http:// or https://';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      title: formData.title.trim(),
      description: formData.description.trim(),
      category: formData.category,
      date: formData.date,
      time: formData.time.trim(),
      venue: formData.venue.trim(),
      bannerImageUrl: formData.bannerImageUrl.trim(),
      seatCapacity: Number(formData.seatCapacity),
    });
  };

  return (
    <form className="form-stack" onSubmit={handleSubmit} noValidate>
      <AlertMessage type="error" message={apiError} />

      <div className="form-group">
        <label htmlFor="title" className="form-label">
          Event Title *
        </label>
        <input
          id="title"
          name="title"
          type="text"
          className="form-control"
          placeholder="e.g., Annual Hackathon: CodeSprint 2027"
          value={formData.title}
          onChange={handleChange}
          maxLength={120}
        />
        {errors.title && <span className="form-error">{errors.title}</span>}
      </div>

      <div className="form-row-2">
        <div className="form-group">
          <label htmlFor="category" className="form-label">
            Category *
          </label>
          <select
            id="category"
            name="category"
            className="form-control"
            value={formData.category}
            onChange={handleChange}
          >
            {EVENT_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="seatCapacity" className="form-label">
            Seat Capacity *
          </label>
          <input
            id="seatCapacity"
            name="seatCapacity"
            type="number"
            min={minCapacity}
            max={10000}
            step={1}
            className="form-control"
            value={formData.seatCapacity}
            onChange={handleChange}
          />
          {minCapacity > 1 && (
            <span className="form-hint">Minimum {minCapacity} (already booked RSVPs).</span>
          )}
          {errors.seatCapacity && <span className="form-error">{errors.seatCapacity}</span>}
        </div>
      </div>

      <div className="form-row-2">
        <div className="form-group">
          <label htmlFor="date" className="form-label">
            Event Date *
          </label>
          <input
            id="date"
            name="date"
            type="date"
            className="form-control"
            value={formData.date}
            onChange={handleChange}
          />
          {errors.date && <span className="form-error">{errors.date}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="time" className="form-label">
            Time Schedule *
          </label>
          <input
            id="time"
            name="time"
            type="text"
            className="form-control"
            placeholder="e.g., 10:00 AM – 4:00 PM"
            value={formData.time}
            onChange={handleChange}
            maxLength={40}
          />
          {errors.time && <span className="form-error">{errors.time}</span>}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="venue" className="form-label">
          Venue *
        </label>
        <input
          id="venue"
          name="venue"
          type="text"
          className="form-control"
          placeholder="e.g., Main Auditorium, Block B"
          value={formData.venue}
          onChange={handleChange}
          maxLength={150}
        />
        {errors.venue && <span className="form-error">{errors.venue}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="bannerImageUrl" className="form-label">
          Banner Image URL <span className="muted-text">(Optional)</span>
        </label>
        <input
          id="bannerImageUrl"
          name="bannerImageUrl"
          type="url"
          className="form-control"
          placeholder="https://images.unsplash.com/..."
          value={formData.bannerImageUrl}
          onChange={handleChange}
        />
        <span className="form-hint">
          Leave blank to use a clean category-themed gradient banner automatically.
        </span>
        {errors.bannerImageUrl && <span className="form-error">{errors.bannerImageUrl}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="description" className="form-label">
          Event Description *
        </label>
        <textarea
          id="description"
          name="description"
          className="form-control"
          placeholder="Share the agenda, eligibility, prizes, speakers, and what students should bring..."
          value={formData.description}
          onChange={handleChange}
          maxLength={2000}
        />
        <span className="form-hint">{formData.description.length}/2000 characters</span>
        {errors.description && <span className="form-error">{errors.description}</span>}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingTop: 6 }}>
        {onCancel && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
