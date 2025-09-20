import React, { useState, useEffect } from 'react';
import { sportsAPI } from '../utils/api';
import { 
  Trophy, 
  Plus, 
  Edit, 
  Trash2, 
  Users, 
  Clock,
  Eye,
  EyeOff
} from 'lucide-react';
import toast from 'react-hot-toast';

const AdminSports = () => {
  const [sports, setSports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingSport, setEditingSport] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'outdoor',
    equipment: [],
    minPlayers: 2,
    maxPlayers: 10,
    duration: 60
  });
  const [equipmentInput, setEquipmentInput] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchSports();
  }, []);

  const fetchSports = async () => {
    try {
      setLoading(true);
      const response = await sportsAPI.getSports();
      setSports(response.data);
    } catch (error) {
      console.error('Error fetching sports:', error);
      toast.error('Failed to fetch sports');
    } finally {
      setLoading(false);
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

  const handleAddEquipment = () => {
    if (equipmentInput.trim()) {
      setFormData(prev => ({
        ...prev,
        equipment: [...prev.equipment, equipmentInput.trim()]
      }));
      setEquipmentInput('');
    }
  };

  const handleRemoveEquipment = (index) => {
    setFormData(prev => ({
      ...prev,
      equipment: prev.equipment.filter((_, i) => i !== index)
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Sport name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Sport name must be at least 2 characters';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.trim().length < 10) {
      newErrors.description = 'Description must be at least 10 characters';
    }

    if (!formData.minPlayers || formData.minPlayers < 1) {
      newErrors.minPlayers = 'Minimum players must be at least 1';
    }

    if (!formData.maxPlayers || formData.maxPlayers < 1) {
      newErrors.maxPlayers = 'Maximum players must be at least 1';
    }

    if (formData.minPlayers && formData.maxPlayers && formData.minPlayers > formData.maxPlayers) {
      newErrors.maxPlayers = 'Maximum players must be greater than minimum players';
    }

    if (!formData.duration || formData.duration < 15) {
      newErrors.duration = 'Duration must be at least 15 minutes';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      if (editingSport) {
        await sportsAPI.updateSport(editingSport._id, formData);
        toast.success('Sport updated successfully!');
      } else {
        await sportsAPI.createSport(formData);
        toast.success('Sport created successfully!');
      }
      
      setShowCreateForm(false);
      setEditingSport(null);
      resetForm();
      fetchSports();
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to save sport';
      toast.error(message);
    }
  };

  const handleEdit = (sport) => {
    setEditingSport(sport);
    setFormData({
      name: sport.name,
      description: sport.description,
      category: sport.category,
      equipment: sport.equipment || [],
      minPlayers: sport.minPlayers,
      maxPlayers: sport.maxPlayers,
      duration: sport.duration
    });
    setShowCreateForm(true);
  };

  const handleDelete = async (sportId) => {
    if (window.confirm('Are you sure you want to delete this sport? This action cannot be undone.')) {
      try {
        await sportsAPI.deleteSport(sportId);
        toast.success('Sport deleted successfully!');
        fetchSports();
      } catch (error) {
        const message = error.response?.data?.message || 'Failed to delete sport';
        toast.error(message);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      category: 'outdoor',
      equipment: [],
      minPlayers: 2,
      maxPlayers: 10,
      duration: 60
    });
    setEquipmentInput('');
    setErrors({});
  };

  const handleCancel = () => {
    setShowCreateForm(false);
    setEditingSport(null);
    resetForm();
  };

  const getCategoryColor = (category) => {
    const colors = {
      indoor: 'bg-blue-100 text-blue-800',
      outdoor: 'bg-green-100 text-green-800',
      water: 'bg-cyan-100 text-cyan-800',
      winter: 'bg-gray-100 text-gray-800',
      combat: 'bg-red-100 text-red-800',
      other: 'bg-purple-100 text-purple-800'
    };
    return colors[category] || colors.other;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center min-h-64">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Manage Sports</h1>
          <p className="text-gray-600">Create and manage available sports</p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="btn btn-primary mt-4 md:mt-0"
        >
          <Plus className="h-4 w-4" />
          Add Sport
        </button>
      </div>

      {/* Create/Edit Form */}
      {showCreateForm && (
        <div className="card mb-8">
          <h2 className="text-xl font-semibold mb-6">
            {editingSport ? 'Edit Sport' : 'Add New Sport'}
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="name" className="form-label">
                  Sport Name *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  className={`form-input ${errors.name ? 'border-red-500' : ''}`}
                  placeholder="e.g., Basketball"
                  value={formData.name}
                  onChange={handleChange}
                />
                {errors.name && (
                  <p className="form-error">{errors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="category" className="form-label">
                  Category *
                </label>
                <select
                  id="category"
                  name="category"
                  className="form-input form-select"
                  value={formData.category}
                  onChange={handleChange}
                >
                  <option value="indoor">Indoor</option>
                  <option value="outdoor">Outdoor</option>
                  <option value="water">Water Sports</option>
                  <option value="winter">Winter Sports</option>
                  <option value="combat">Combat Sports</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="description" className="form-label">
                Description *
              </label>
              <textarea
                id="description"
                name="description"
                rows="3"
                className={`form-input form-textarea ${errors.description ? 'border-red-500' : ''}`}
                placeholder="Describe the sport, rules, and requirements..."
                value={formData.description}
                onChange={handleChange}
              />
              {errors.description && (
                <p className="form-error">{errors.description}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label htmlFor="minPlayers" className="form-label">
                  Minimum Players *
                </label>
                <input
                  type="number"
                  id="minPlayers"
                  name="minPlayers"
                  min="1"
                  className={`form-input ${errors.minPlayers ? 'border-red-500' : ''}`}
                  value={formData.minPlayers}
                  onChange={handleChange}
                />
                {errors.minPlayers && (
                  <p className="form-error">{errors.minPlayers}</p>
                )}
              </div>

              <div>
                <label htmlFor="maxPlayers" className="form-label">
                  Maximum Players *
                </label>
                <input
                  type="number"
                  id="maxPlayers"
                  name="maxPlayers"
                  min="1"
                  className={`form-input ${errors.maxPlayers ? 'border-red-500' : ''}`}
                  value={formData.maxPlayers}
                  onChange={handleChange}
                />
                {errors.maxPlayers && (
                  <p className="form-error">{errors.maxPlayers}</p>
                )}
              </div>

              <div>
                <label htmlFor="duration" className="form-label">
                  Duration (minutes) *
                </label>
                <input
                  type="number"
                  id="duration"
                  name="duration"
                  min="15"
                  className={`form-input ${errors.duration ? 'border-red-500' : ''}`}
                  value={formData.duration}
                  onChange={handleChange}
                />
                {errors.duration && (
                  <p className="form-error">{errors.duration}</p>
                )}
              </div>
            </div>

            <div>
              <label className="form-label">Equipment Needed</label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  className="form-input flex-1"
                  placeholder="Add equipment item..."
                  value={equipmentInput}
                  onChange={(e) => setEquipmentInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddEquipment())}
                />
                <button
                  type="button"
                  onClick={handleAddEquipment}
                  className="btn btn-outline"
                >
                  Add
                </button>
              </div>
              {formData.equipment.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.equipment.map((item, index) => (
                    <span key={index} className="flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 text-sm rounded">
                      {item}
                      <button
                        type="button"
                        onClick={() => handleRemoveEquipment(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={handleCancel}
                className="btn btn-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
              >
                {editingSport ? 'Update Sport' : 'Create Sport'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Sports List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sports.map((sport) => (
          <div key={sport._id} className="card hover:shadow-lg transition-shadow">
            {/* Sport Header */}
            <div className="flex justify-between items-start mb-3">
              <h3 className="font-semibold text-gray-800 text-lg">{sport.name}</h3>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(sport.category)}`}>
                {sport.category}
              </span>
            </div>

            {/* Description */}
            <p className="text-gray-600 text-sm mb-4 line-clamp-3">
              {sport.description}
            </p>

            {/* Sport Details */}
            <div className="space-y-2 mb-4">
              <div className="flex items-center text-sm text-gray-600">
                <Users className="h-4 w-4 mr-2" />
                <span>{sport.minPlayers}-{sport.maxPlayers} players</span>
              </div>
              
              <div className="flex items-center text-sm text-gray-600">
                <Clock className="h-4 w-4 mr-2" />
                <span>{sport.duration} minutes</span>
              </div>
            </div>

            {/* Equipment */}
            {sport.equipment && sport.equipment.length > 0 && (
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Equipment:</h4>
                <div className="flex flex-wrap gap-1">
                  {sport.equipment.map((item, index) => (
                    <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-between items-center">
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(sport)}
                  className="btn btn-outline btn-sm"
                >
                  <Edit className="h-4 w-4" />
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(sport._id)}
                  className="btn btn-danger btn-sm"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
              
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                sport.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {sport.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>

            {/* Creator Info */}
            <div className="mt-3 pt-3 border-t text-xs text-gray-500">
              Created by {sport.createdBy.name}
            </div>
          </div>
        ))}
      </div>

      {sports.length === 0 && (
        <div className="text-center py-12">
          <Trophy className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">No sports found</h3>
          <p className="text-gray-500 mb-6">Create your first sport to get started</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="btn btn-primary"
          >
            <Plus className="h-4 w-4" />
            Add Sport
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminSports;
