import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { sessionsAPI } from '../utils/api';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  Trophy,
  UserCheck,
  UserX,
  Edit,
  Trash2,
  ArrowLeft,
  DollarSign,
  FileText
} from 'lucide-react';
import { format, isToday, isTomorrow, isThisWeek } from 'date-fns';
import toast from 'react-hot-toast';

const SessionDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchSession();
  }, [id]);

  const fetchSession = async () => {
    try {
      setLoading(true);
      const response = await sessionsAPI.getSession(id);
      setSession(response.data);
    } catch (error) {
      console.error('Error fetching session:', error);
      toast.error('Failed to fetch session details');
      navigate('/sessions');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinSession = async () => {
    setActionLoading(true);
    try {
      await sessionsAPI.joinSession(id);
      toast.success('Successfully joined the session!');
      fetchSession(); // Refresh session data
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to join session';
      toast.error(message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleLeaveSession = async () => {
    setActionLoading(true);
    try {
      await sessionsAPI.leaveSession(id);
      toast.success('Successfully left the session!');
      fetchSession(); // Refresh session data
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to leave session';
      toast.error(message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelSession = async () => {
    if (window.confirm('Are you sure you want to cancel this session? This action cannot be undone.')) {
      setActionLoading(true);
      try {
        await sessionsAPI.cancelSession(id);
        toast.success('Session cancelled successfully!');
        navigate('/sessions');
      } catch (error) {
        const message = error.response?.data?.message || 'Failed to cancel session';
        toast.error(message);
      } finally {
        setActionLoading(false);
      }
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
      return format(sessionDate, 'MMMM dd, yyyy');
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

  const isUserParticipant = () => {
    return session?.participants.some(p => p.user._id === user.id);
  };

  const isUserCreator = () => {
    return session?.createdBy._id === user.id;
  };

  const isSessionFull = () => {
    return session?.currentParticipants >= session?.maxParticipants;
  };

  const canJoinSession = () => {
    return session?.status === 'upcoming' && !isUserParticipant() && !isSessionFull();
  };

  const canLeaveSession = () => {
    return session?.status === 'upcoming' && isUserParticipant();
  };

  const canEditSession = () => {
    return isUserCreator() && session?.status === 'upcoming';
  };

  const canCancelSession = () => {
    return (isUserCreator() || user?.role === 'admin') && session?.status === 'upcoming';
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

  if (!session) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Session Not Found</h1>
          <p className="text-gray-600 mb-6">The session you're looking for doesn't exist or has been removed.</p>
          <button onClick={() => navigate('/sessions')} className="btn btn-primary">
            Back to Sessions
          </button>
        </div>
      </div>
    );
  }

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
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">{session.title}</h1>
            <div className="flex items-center gap-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(session.status)}`}>
                {session.status}
              </span>
              {session.skillLevel && session.skillLevel !== 'all' && (
                <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded">
                  {session.skillLevel}
                </span>
              )}
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="flex gap-3 mt-4 md:mt-0">
            {canJoinSession() && (
              <button
                onClick={handleJoinSession}
                disabled={actionLoading}
                className="btn btn-success"
              >
                {actionLoading ? (
                  <>
                    <div className="spinner"></div>
                    Joining...
                  </>
                ) : (
                  <>
                    <UserCheck className="h-4 w-4" />
                    Join Session
                  </>
                )}
              </button>
            )}
            
            {canLeaveSession() && (
              <button
                onClick={handleLeaveSession}
                disabled={actionLoading}
                className="btn btn-danger"
              >
                {actionLoading ? (
                  <>
                    <div className="spinner"></div>
                    Leaving...
                  </>
                ) : (
                  <>
                    <UserX className="h-4 w-4" />
                    Leave Session
                  </>
                )}
              </button>
            )}
            
            {canEditSession() && (
              <button
                onClick={() => navigate(`/sessions/${id}/edit`)}
                className="btn btn-outline"
              >
                <Edit className="h-4 w-4" />
                Edit Session
              </button>
            )}
            
            {canCancelSession() && (
              <button
                onClick={handleCancelSession}
                disabled={actionLoading}
                className="btn btn-danger"
              >
                {actionLoading ? (
                  <>
                    <div className="spinner"></div>
                    Cancelling...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    Cancel Session
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Session Details */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Session Details</h2>
            <div className="space-y-4">
              <div className="flex items-center">
                <Trophy className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="font-medium text-gray-800">{session.sport.name}</p>
                  <p className="text-sm text-gray-600 capitalize">{session.sport.category}</p>
                </div>
              </div>
              
              <div className="flex items-center">
                <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="font-medium text-gray-800">{formatSessionDate(session.date)}</p>
                  <p className="text-sm text-gray-600">{session.startTime} - {session.endTime}</p>
                </div>
              </div>
              
              <div className="flex items-center">
                <MapPin className="h-5 w-5 text-gray-400 mr-3" />
                <p className="text-gray-800">{session.location}</p>
              </div>
              
              <div className="flex items-center">
                <Users className="h-5 w-5 text-gray-400 mr-3" />
                <p className="text-gray-800">
                  {session.currentParticipants}/{session.maxParticipants} participants
                </p>
              </div>
              
              {session.cost > 0 && (
                <div className="flex items-center">
                  <DollarSign className="h-5 w-5 text-gray-400 mr-3" />
                  <p className="text-gray-800">${session.cost} per participant</p>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          {session.description && (
            <div className="card">
              <h2 className="text-xl font-semibold mb-4">Description</h2>
              <p className="text-gray-700 whitespace-pre-wrap">{session.description}</p>
            </div>
          )}

          {/* Notes */}
          {session.notes && (
            <div className="card">
              <h2 className="text-xl font-semibold mb-4 flex items-center">
                <FileText className="h-5 w-5 mr-2" />
                Additional Notes
              </h2>
              <p className="text-gray-700 whitespace-pre-wrap">{session.notes}</p>
            </div>
          )}

          {/* Participants */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Participants ({session.participants.length})</h2>
            {session.participants.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No participants yet</p>
            ) : (
              <div className="space-y-3">
                {session.participants.map((participant, index) => (
                  <div key={participant.user._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                        <span className="text-blue-600 font-medium text-sm">
                          {participant.user.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{participant.user.name}</p>
                        <p className="text-sm text-gray-600">{participant.user.email}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">
                        Joined {format(new Date(participant.joinedAt), 'MMM dd, yyyy')}
                      </p>
                      {participant.user.skillLevel && (
                        <span className="inline-block px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded mt-1">
                          {participant.user.skillLevel}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Session Info */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Session Information</h3>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600">Created by</p>
                <p className="font-medium text-gray-800">{session.createdBy.name}</p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600">Created on</p>
                <p className="font-medium text-gray-800">
                  {format(new Date(session.createdAt), 'MMM dd, yyyy')}
                </p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600">Last updated</p>
                <p className="font-medium text-gray-800">
                  {format(new Date(session.updatedAt), 'MMM dd, yyyy')}
                </p>
              </div>
            </div>
          </div>

          {/* Sport Information */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Sport Information</h3>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600">Sport</p>
                <p className="font-medium text-gray-800">{session.sport.name}</p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600">Category</p>
                <p className="font-medium text-gray-800 capitalize">{session.sport.category}</p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600">Description</p>
                <p className="text-sm text-gray-700">{session.sport.description}</p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600">Players</p>
                <p className="font-medium text-gray-800">
                  {session.sport.minPlayers}-{session.sport.maxPlayers} players
                </p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600">Duration</p>
                <p className="font-medium text-gray-800">{session.sport.duration} minutes</p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button
                onClick={() => navigate('/sessions')}
                className="btn btn-outline w-full"
              >
                Browse All Sessions
              </button>
              
              <button
                onClick={() => navigate('/sessions/create')}
                className="btn btn-primary w-full"
              >
                Create New Session
              </button>
              
              <button
                onClick={() => navigate('/sports')}
                className="btn btn-outline w-full"
              >
                View All Sports
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SessionDetails;
