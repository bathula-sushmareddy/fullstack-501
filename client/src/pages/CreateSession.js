import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { sessionsAPI, sportsAPI } from '../utils/api';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  Trophy,
  DollarSign,
  FileText,
  ArrowLeft
} from 'lucide-react';
import toast from 'react-hot-toast';

const CreateSession = () => {
  const navigate = useNavigate();
  const [sports, setSports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    sport: '',
    title: '',
    description: '',
    date: '',
    startTime: '',
    endTime: '',
    location: '',
    maxParticipants: 10,
    skillLevel: 'all',
    cost: 0,
    notes: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchSports();
  }, []);

  const fetchSports = async () => {
    try {
      const response = await sportsAPI.getSports();
      setSports(response.data);
    } catch (error) {
      console.error('Error fetching sports:', error);
      toast.error('Failed to fetch sports');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.sport) {
      newErrors.sport = 'Please select a sport';
    }

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters';
    }

    if (!formData.date) {
      newErrors.date = 'Date is required';
    } else {
      const selectedDate = new Date(formData.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        newErrors.date = 'Date must be in the future';
      }
    }

    if (!formData.startTime) {
      newErrors.startTime = 'Start time is required';
    }

    if (!formData.endTime) {
      newErrors.endTime = 'End time is required';
    } else if (formData.startTime && formData.endTime) {
      const start = new Date(`2000-01-01T${formData.startTime}`);
      const end = new Date(`2000-01-01T${formData.endTime}`);
      if (end <= start) {
        newErrors.endTime = 'End time must be after start time';
      }
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Location is required';
    } else if (formData.location.trim().length < 3) {
      newErrors.location = 'Location must be at least 3 characters';
    }

    if (!formData.maxParticipants || formData.maxParticipants < 1) {
      newErrors.maxParticipants = 'Maximum participants must be at least 1';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await sessionsAPI.createSession(formData);
      toast.success('Session created successfully!');
      navigate('/sessions');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create session';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const selectedSport = sports.find(sport => sport._id === formData.sport);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate(-1)}
          className="btn btn-outline mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Create New Session</h1>
        <p className="text-gray-600">Organize a new sports session for players to join</p>
      </div>

      <div className="max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Sport Selection */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Trophy className="h-5 w-5 mr-2" />
              Sport Selection
            </h3>
            <div>
              <label htmlFor="sport" className="form-label">
                Select Sport *
              </label>
              <select
                id="sport"
                name="sport"
                className={`form-input form-select ${errors.sport ? 'border-red-500' : ''}`}
                value={formData.sport}
                onChange={handleChange}
              >
                <option value="">Choose a sport...</option>
                {sports.map(sport => (
                  <option key={sport._id} value={sport._id}>
                    {sport.name} ({sport.category})
                  </option>
                ))}
              </select>
              {errors.sport && (
                <p className="form-error">{errors.sport}</p>
              )}
              
              {selectedSport && (
                <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-2">
                    <strong>Description:</strong> {selectedSport.description}
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>Players:</strong> {selectedSport.minPlayers}-{selectedSport.maxPlayers} | 
                    <strong> Duration:</strong> {selectedSport.duration} minutes
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Session Details */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <FileText className="h-5 w-5 mr-2" />
              Session Details
            </h3>
            <div className="space-y-4">
              <div>
                <label htmlFor="title" className="form-label">
                  Session Title *
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  className={`form-input ${errors.title ? 'border-red-500' : ''}`}
                  placeholder="e.g., Weekend Basketball Game"
                  value={formData.title}
                  onChange={handleChange}
                />
                {errors.title && (
                  <p className="form-error">{errors.title}</p>
                )}
              </div>

              <div>
                <label htmlFor="description" className="form-label">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows="3"
                  className="form-input form-textarea"
                  placeholder="Describe the session, rules, or any special requirements..."
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          {/* Date & Time */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Calendar className="h-5 w-5 mr-2" />
              Date & Time
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="date" className="form-label">
                  Date *
                </label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  className={`form-input ${errors.date ? 'border-red-500' : ''}`}
                  value={formData.date}
                  onChange={handleChange}
                />
                {errors.date && (
                  <p className="form-error">{errors.date}</p>
                )}
              </div>

              <div>
                <label htmlFor="startTime" className="form-label">
                  Start Time *
                </label>
                <input
                  type="time"
                  id="startTime"
                  name="startTime"
                  className={`form-input ${errors.startTime ? 'border-red-500' : ''}`}
                  value={formData.startTime}
                  onChange={handleChange}
                />
                {errors.startTime && (
                  <p className="form-error">{errors.startTime}</p>
                )}
              </div>

              <div>
                <label htmlFor="endTime" className="form-label">
                  End Time *
                </label>
                <input
                  type="time"
                  id="endTime"
                  name="endTime"
                  className={`form-input ${errors.endTime ? 'border-red-500' : ''}`}
                  value={formData.endTime}
                  onChange={handleChange}
                />
                {errors.endTime && (
                  <p className="form-error">{errors.endTime}</p>
                )}
              </div>
            </div>
          </div>

          {/* Location & Participants */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <MapPin className="h-5 w-5 mr-2" />
              Location & Participants
            </h3>
            <div className="space-y-4">
              <div>
                <label htmlFor="location" className="form-label">
                  Location *
                </label>
                <input
                  type="text"
                  id="location"
                  name="location"
                  className={`form-input ${errors.location ? 'border-red-500' : ''}`}
                  placeholder="e.g., Central Park Basketball Court"
                  value={formData.location}
                  onChange={handleChange}
                />
                {errors.location && (
                  <p className="form-error">{errors.location}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="maxParticipants" className="form-label">
                    Maximum Participants *
                  </label>
                  <input
                    type="number"
                    id="maxParticipants"
                    name="maxParticipants"
                    min="1"
                    className={`form-input ${errors.maxParticipants ? 'border-red-500' : ''}`}
                    value={formData.maxParticipants}
                    onChange={handleChange}
                  />
                  {errors.maxParticipants && (
                    <p className="form-error">{errors.maxParticipants}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="skillLevel" className="form-label">
                    Skill Level
                  </label>
                  <select
                    id="skillLevel"
                    name="skillLevel"
                    className="form-input form-select"
                    value={formData.skillLevel}
                    onChange={handleChange}
                  >
                    <option value="all">All Levels</option>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Options */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <DollarSign className="h-5 w-5 mr-2" />
              Additional Options
            </h3>
            <div className="space-y-4">
              <div>
                <label htmlFor="cost" className="form-label">
                  Cost per Participant ($)
                </label>
                <input
                  type="number"
                  id="cost"
                  name="cost"
                  min="0"
                  step="0.01"
                  className="form-input"
                  placeholder="0.00"
                  value={formData.cost}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label htmlFor="notes" className="form-label">
                  Additional Notes
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  rows="3"
                  className="form-input form-textarea"
                  placeholder="Any additional information, requirements, or notes..."
                  value={formData.notes}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn btn-outline"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`btn btn-primary ${loading ? 'loading' : ''}`}
            >
              {loading ? (
                <>
                  <div className="spinner"></div>
                  Creating Session...
                </>
              ) : (
                'Create Session'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateSession;
