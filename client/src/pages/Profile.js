import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { sessionsAPI } from '../utils/api';
import { 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  Trophy,
  Edit,
  Save,
  X,
  Clock,
  Users
} from 'lucide-react';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userStats, setUserStats] = useState({
    sessionsCreated: 0,
    sessionsJoined: 0,
    totalSessions: 0
  });
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    dateOfBirth: user?.dateOfBirth ? user.dateOfBirth.split('T')[0] : '',
    skillLevel: user?.skillLevel || 'beginner'
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchUserStats();
  }, []);

  const fetchUserStats = async () => {
    try {
      const response = await sessionsAPI.getSessions();
      const allSessions = response.data;
      
      const userSessions = allSessions.filter(session => 
        session.createdBy._id === user.id || 
        session.participants.some(p => p.user._id === user.id)
      );
      
      const sessionsCreated = userSessions.filter(session => 
        session.createdBy._id === user.id
      );
      
      const sessionsJoined = userSessions.filter(session => 
        session.participants.some(p => p.user._id === user.id) && 
        session.createdBy._id !== user.id
      );

      setUserStats({
        sessionsCreated: sessionsCreated.length,
        sessionsJoined: sessionsJoined.length,
        totalSessions: userSessions.length
      });
    } catch (error) {
      console.error('Error fetching user stats:', error);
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

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (formData.phone && !/^[\+]?[1-9][\d]{0,15}$/.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      // In a real app, you'd make an API call to update the user
      // For now, we'll just update the local state
      updateUser(formData);
      setIsEditing(false);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      phone: user?.phone || '',
      dateOfBirth: user?.dateOfBirth ? user.dateOfBirth.split('T')[0] : '',
      skillLevel: user?.skillLevel || 'beginner'
    });
    setErrors({});
    setIsEditing(false);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not specified';
    return new Date(dateString).toLocaleDateString();
  };

  const getSkillLevelColor = (level) => {
    const colors = {
      beginner: 'bg-green-100 text-green-800',
      intermediate: 'bg-yellow-100 text-yellow-800',
      advanced: 'bg-red-100 text-red-800'
    };
    return colors[level] || colors.beginner;
  };

  const getRoleColor = (role) => {
    return role === 'admin' 
      ? 'bg-purple-100 text-purple-800' 
      : 'bg-blue-100 text-blue-800';
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Profile</h1>
        <p className="text-gray-600">Manage your account information and preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Information */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-800">Personal Information</h2>
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="btn btn-outline btn-sm"
                >
                  <Edit className="h-4 w-4" />
                  Edit Profile
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={handleCancel}
                    className="btn btn-outline btn-sm"
                    disabled={loading}
                  >
                    <X className="h-4 w-4" />
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    className="btn btn-primary btn-sm"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <div className="spinner"></div>
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-6">
              {/* Name */}
              <div>
                <label className="form-label">Full Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    name="name"
                    className={`form-input ${errors.name ? 'border-red-500' : ''}`}
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                  />
                ) : (
                  <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <User className="h-5 w-5 text-gray-400 mr-3" />
                    <span className="text-gray-800">{user?.name}</span>
                  </div>
                )}
                {errors.name && (
                  <p className="form-error">{errors.name}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="form-label">Email Address</label>
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <Mail className="h-5 w-5 text-gray-400 mr-3" />
                  <span className="text-gray-800">{user?.email}</span>
                  <span className="ml-auto text-xs text-gray-500">Cannot be changed</span>
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="form-label">Phone Number</label>
                {isEditing ? (
                  <input
                    type="tel"
                    name="phone"
                    className={`form-input ${errors.phone ? 'border-red-500' : ''}`}
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter your phone number"
                  />
                ) : (
                  <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <Phone className="h-5 w-5 text-gray-400 mr-3" />
                    <span className="text-gray-800">{user?.phone || 'Not specified'}</span>
                  </div>
                )}
                {errors.phone && (
                  <p className="form-error">{errors.phone}</p>
                )}
              </div>

              {/* Date of Birth */}
              <div>
                <label className="form-label">Date of Birth</label>
                {isEditing ? (
                  <input
                    type="date"
                    name="dateOfBirth"
                    className="form-input"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                  />
                ) : (
                  <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                    <span className="text-gray-800">{formatDate(user?.dateOfBirth)}</span>
                  </div>
                )}
              </div>

              {/* Skill Level */}
              <div>
                <label className="form-label">Skill Level</label>
                {isEditing ? (
                  <select
                    name="skillLevel"
                    className="form-input form-select"
                    value={formData.skillLevel}
                    onChange={handleChange}
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                ) : (
                  <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <Trophy className="h-5 w-5 text-gray-400 mr-3" />
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSkillLevelColor(user?.skillLevel)}`}>
                      {user?.skillLevel}
                    </span>
                  </div>
                )}
              </div>

              {/* Role */}
              <div>
                <label className="form-label">Account Type</label>
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <User className="h-5 w-5 text-gray-400 mr-3" />
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(user?.role)}`}>
                    {user?.role}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Statistics & Quick Actions */}
        <div className="space-y-6">
          {/* Statistics */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Your Statistics</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Trophy className="h-5 w-5 text-blue-600 mr-2" />
                  <span className="text-gray-600">Sessions Created</span>
                </div>
                <span className="font-semibold text-gray-800">{userStats.sessionsCreated}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Users className="h-5 w-5 text-green-600 mr-2" />
                  <span className="text-gray-600">Sessions Joined</span>
                </div>
                <span className="font-semibold text-gray-800">{userStats.sessionsJoined}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Clock className="h-5 w-5 text-purple-600 mr-2" />
                  <span className="text-gray-600">Total Sessions</span>
                </div>
                <span className="font-semibold text-gray-800">{userStats.totalSessions}</span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <a href="/sessions/create" className="btn btn-primary w-full">
                Create Session
              </a>
              <a href="/sessions" className="btn btn-outline w-full">
                Browse Sessions
              </a>
              <a href="/sports" className="btn btn-outline w-full">
                View Sports
              </a>
              {user?.role === 'admin' && (
                <>
                  <a href="/admin/sports" className="btn btn-outline w-full">
                    Manage Sports
                  </a>
                  <a href="/admin/reports" className="btn btn-outline w-full">
                    View Reports
                  </a>
                </>
              )}
            </div>
          </div>

          {/* Account Information */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Account Information</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p><strong>Member since:</strong> {formatDate(user?.createdAt)}</p>
              <p><strong>Last updated:</strong> {formatDate(user?.updatedAt)}</p>
              <p><strong>Account ID:</strong> {user?.id}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
