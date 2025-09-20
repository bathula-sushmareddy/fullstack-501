import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { sessionsAPI, sportsAPI } from '../utils/api';
import { 
  Calendar, 
  Users, 
  Trophy, 
  MapPin,
  Clock,
  Filter,
  Search,
  Plus,
  UserCheck,
  UserX
} from 'lucide-react';
import { format, isToday, isTomorrow, isThisWeek } from 'date-fns';
import toast from 'react-hot-toast';

const Sessions = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [sports, setSports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    sport: '',
    date: '',
    status: '',
    skillLevel: ''
  });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchSessions();
    fetchSports();
  }, [filters]);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const response = await sessionsAPI.getSessions(filters);
      setSessions(response.data);
    } catch (error) {
      console.error('Error fetching sessions:', error);
      toast.error('Failed to fetch sessions');
    } finally {
      setLoading(false);
    }
  };

  const fetchSports = async () => {
    try {
      const response = await sportsAPI.getSports();
      setSports(response.data);
    } catch (error) {
      console.error('Error fetching sports:', error);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleJoinSession = async (sessionId) => {
    try {
      await sessionsAPI.joinSession(sessionId);
      toast.success('Successfully joined the session!');
      fetchSessions(); // Refresh sessions
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to join session';
      toast.error(message);
    }
  };

  const handleLeaveSession = async (sessionId) => {
    try {
      await sessionsAPI.leaveSession(sessionId);
      toast.success('Successfully left the session!');
      fetchSessions(); // Refresh sessions
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to leave session';
      toast.error(message);
    }
  };

  const formatSessionDate = (date) => {
    const sessionDate = new Date(date);
    if (isToday(sessionDate)) {
      return 'Today';
    } else if (isTomorrow(sessionDate)) {
      return 'Tomorrow';
    } else if (isThisWeek(sessionDate)) {
      return format(sessionDate, 'EEEE');
    } else {
      return format(sessionDate, 'MMM dd, yyyy');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'upcoming':
        return 'text-blue-600 bg-blue-100';
      case 'ongoing':
        return 'text-green-600 bg-green-100';
      case 'completed':
        return 'text-gray-600 bg-gray-100';
      case 'cancelled':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const isUserParticipant = (session) => {
    return session.participants.some(p => p.user._id === user.id);
  };

  const isSessionFull = (session) => {
    return session.currentParticipants >= session.maxParticipants;
  };

  const filteredSessions = sessions.filter(session => {
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      return (
        session.title.toLowerCase().includes(searchLower) ||
        session.sport.name.toLowerCase().includes(searchLower) ||
        session.location.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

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
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Sports Sessions</h1>
          <p className="text-gray-600">Discover and join sports sessions</p>
        </div>
        <Link to="/sessions/create" className="btn btn-primary mt-4 md:mt-0">
          <Plus className="h-4 w-4" />
          Create Session
        </Link>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search sessions..."
                className="form-input pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Sport Filter */}
          <div className="md:w-48">
            <select
              className="form-input form-select"
              value={filters.sport}
              onChange={(e) => handleFilterChange('sport', e.target.value)}
            >
              <option value="">All Sports</option>
              {sports.map(sport => (
                <option key={sport._id} value={sport._id}>
                  {sport.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="md:w-48">
            <select
              className="form-input form-select"
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <option value="">All Status</option>
              <option value="upcoming">Upcoming</option>
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {/* Skill Level Filter */}
          <div className="md:w-48">
            <select
              className="form-input form-select"
              value={filters.skillLevel}
              onChange={(e) => handleFilterChange('skillLevel', e.target.value)}
            >
              <option value="">All Skill Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
              <option value="all">All Levels</option>
            </select>
          </div>
        </div>
      </div>

      {/* Sessions Grid */}
      {filteredSessions.length === 0 ? (
        <div className="text-center py-12">
          <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">No sessions found</h3>
          <p className="text-gray-500 mb-6">
            {searchTerm || Object.values(filters).some(f => f) 
              ? 'Try adjusting your search or filters'
              : 'Be the first to create a session!'
            }
          </p>
          <Link to="/sessions/create" className="btn btn-primary">
            <Plus className="h-4 w-4" />
            Create Session
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSessions.map((session) => (
            <div key={session._id} className="card hover:shadow-lg transition-shadow">
              {/* Session Header */}
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-semibold text-gray-800 text-lg">{session.title}</h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(session.status)}`}>
                  {session.status}
                </span>
              </div>

              {/* Sport */}
              <div className="flex items-center text-gray-600 mb-2">
                <Trophy className="h-4 w-4 mr-2" />
                <span>{session.sport.name}</span>
              </div>

              {/* Date & Time */}
              <div className="flex items-center text-gray-600 mb-2">
                <Calendar className="h-4 w-4 mr-2" />
                <span>{formatSessionDate(session.date)} at {session.startTime}</span>
              </div>

              {/* Location */}
              <div className="flex items-center text-gray-600 mb-2">
                <MapPin className="h-4 w-4 mr-2" />
                <span>{session.location}</span>
              </div>

              {/* Participants */}
              <div className="flex items-center text-gray-600 mb-3">
                <Users className="h-4 w-4 mr-2" />
                <span>{session.currentParticipants}/{session.maxParticipants} participants</span>
              </div>

              {/* Skill Level */}
              {session.skillLevel && session.skillLevel !== 'all' && (
                <div className="mb-3">
                  <span className="inline-block px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                    {session.skillLevel}
                  </span>
                </div>
              )}

              {/* Description */}
              {session.description && (
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {session.description}
                </p>
              )}

              {/* Actions */}
              <div className="flex justify-between items-center">
                <Link 
                  to={`/sessions/${session._id}`}
                  className="btn btn-outline btn-sm"
                >
                  View Details
                </Link>
                
                {session.status === 'upcoming' && (
                  <div className="flex gap-2">
                    {isUserParticipant(session) ? (
                      <button
                        onClick={() => handleLeaveSession(session._id)}
                        className="btn btn-danger btn-sm"
                        disabled={loading}
                      >
                        <UserX className="h-4 w-4" />
                        Leave
                      </button>
                    ) : (
                      <button
                        onClick={() => handleJoinSession(session._id)}
                        className="btn btn-success btn-sm"
                        disabled={isSessionFull(session) || loading}
                      >
                        <UserCheck className="h-4 w-4" />
                        {isSessionFull(session) ? 'Full' : 'Join'}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Creator Info */}
              <div className="mt-3 pt-3 border-t text-xs text-gray-500">
                Created by {session.createdBy.name}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Sessions;
