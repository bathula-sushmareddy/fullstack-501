import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { sessionsAPI, sportsAPI } from '../utils/api';
import { 
  Calendar, 
  Users, 
  Trophy, 
  Plus,
  Clock,
  MapPin,
  User,
  BarChart3,
  TrendingUp
} from 'lucide-react';
import { format, isToday, isTomorrow, isThisWeek } from 'date-fns';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalSessions: 0,
    upcomingSessions: 0,
    sessionsCreated: 0,
    sessionsJoined: 0
  });
  const [recentSessions, setRecentSessions] = useState([]);
  const [upcomingSessions, setUpcomingSessions] = useState([]);
  const [sports, setSports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch user's sessions
      const sessionsResponse = await sessionsAPI.getSessions();
      const allSessions = sessionsResponse.data;
      
      // Filter user's sessions
      const userSessions = allSessions.filter(session => 
        session.createdBy._id === user.id || 
        session.participants.some(p => p.user._id === user.id)
      );
      
      // Calculate stats
      const now = new Date();
      const upcomingSessions = userSessions.filter(session => 
        new Date(session.date) > now && session.status === 'upcoming'
      );
      
      const sessionsCreated = userSessions.filter(session => 
        session.createdBy._id === user.id
      );
      
      const sessionsJoined = userSessions.filter(session => 
        session.participants.some(p => p.user._id === user.id) && 
        session.createdBy._id !== user.id
      );

      setStats({
        totalSessions: userSessions.length,
        upcomingSessions: upcomingSessions.length,
        sessionsCreated: sessionsCreated.length,
        sessionsJoined: sessionsJoined.length
      });

      // Set recent sessions (last 5)
      setRecentSessions(userSessions.slice(0, 5));
      
      // Set upcoming sessions (next 5)
      setUpcomingSessions(upcomingSessions.slice(0, 5));

      // Fetch sports
      const sportsResponse = await sportsAPI.getSports();
      setSports(sportsResponse.data.slice(0, 6));

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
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
      return format(sessionDate, 'MMM dd');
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
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Welcome back, {user.name}!
        </h1>
        <p className="text-gray-600">
          Here's what's happening with your sports sessions.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Calendar className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Sessions</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalSessions}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <Clock className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Upcoming</p>
              <p className="text-2xl font-bold text-gray-900">{stats.upcomingSessions}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Plus className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Created</p>
              <p className="text-2xl font-bold text-gray-900">{stats.sessionsCreated}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Users className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Joined</p>
              <p className="text-2xl font-bold text-gray-900">{stats.sessionsJoined}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upcoming Sessions */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="card-header">
              <div className="flex justify-between items-center">
                <h2 className="card-title">Upcoming Sessions</h2>
                <Link 
                  to="/sessions" 
                  className="btn btn-outline btn-sm"
                >
                  View All
                </Link>
              </div>
            </div>
            
            {upcomingSessions.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">No upcoming sessions</p>
                <Link to="/sessions/create" className="btn btn-primary">
                  Create Session
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingSessions.map((session) => (
                  <div key={session._id} className="border rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-gray-800">{session.title}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(session.status)}`}>
                        {session.status}
                      </span>
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-600 mb-2">
                      <Trophy className="h-4 w-4 mr-2" />
                      {session.sport.name}
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-600 mb-2">
                      <Calendar className="h-4 w-4 mr-2" />
                      {formatSessionDate(session.date)} at {session.startTime}
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-600 mb-2">
                      <MapPin className="h-4 w-4 mr-2" />
                      {session.location}
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-600 mb-3">
                      <Users className="h-4 w-4 mr-2" />
                      {session.currentParticipants}/{session.maxParticipants} participants
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <Link 
                        to={`/sessions/${session._id}`}
                        className="btn btn-outline btn-sm"
                      >
                        View Details
                      </Link>
                      {session.createdBy._id === user.id && (
                        <span className="text-xs text-gray-500">You created this</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions & Sports */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="card">
            <h3 className="card-title mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Link to="/sessions/create" className="btn btn-primary w-full">
                <Plus className="h-4 w-4" />
                Create Session
              </Link>
              <Link to="/sessions" className="btn btn-outline w-full">
                <Calendar className="h-4 w-4" />
                Browse Sessions
              </Link>
              <Link to="/sports" className="btn btn-outline w-full">
                <Trophy className="h-4 w-4" />
                View Sports
              </Link>
              {user.role === 'admin' && (
                <>
                  <Link to="/admin/sports" className="btn btn-outline w-full">
                    <Trophy className="h-4 w-4" />
                    Manage Sports
                  </Link>
                  <Link to="/admin/reports" className="btn btn-outline w-full">
                    <BarChart3 className="h-4 w-4" />
                    View Reports
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Available Sports */}
          <div className="card">
            <div className="card-header">
              <div className="flex justify-between items-center">
                <h3 className="card-title">Available Sports</h3>
                <Link to="/sports" className="text-sm text-blue-600 hover:text-blue-500">
                  View All
                </Link>
              </div>
            </div>
            
            <div className="space-y-3">
              {sports.map((sport) => (
                <div key={sport._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-800">{sport.name}</h4>
                    <p className="text-sm text-gray-600 capitalize">{sport.category}</p>
                  </div>
                  <span className="text-xs text-gray-500">
                    {sport.minPlayers}-{sport.maxPlayers} players
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
