import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { sportsAPI } from '../utils/api';
import { 
  Trophy, 
  Users, 
  Clock, 
  Filter,
  Search,
  Plus,
  Calendar,
  MapPin
} from 'lucide-react';
import toast from 'react-hot-toast';

const Sports = () => {
  const { user } = useAuth();
  const [sports, setSports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    search: ''
  });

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

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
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

  const filteredSports = sports.filter(sport => {
    const matchesCategory = !filters.category || sport.category === filters.category;
    const matchesSearch = !filters.search || 
      sport.name.toLowerCase().includes(filters.search.toLowerCase()) ||
      sport.description.toLowerCase().includes(filters.search.toLowerCase());
    
    return matchesCategory && matchesSearch;
  });

  const categories = [
    { value: '', label: 'All Categories' },
    { value: 'indoor', label: 'Indoor' },
    { value: 'outdoor', label: 'Outdoor' },
    { value: 'water', label: 'Water Sports' },
    { value: 'winter', label: 'Winter Sports' },
    { value: 'combat', label: 'Combat Sports' },
    { value: 'other', label: 'Other' }
  ];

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
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Available Sports</h1>
          <p className="text-gray-600">Discover sports you can participate in</p>
        </div>
        <div className="flex gap-3 mt-4 md:mt-0">
          <Link to="/sessions/create" className="btn btn-primary">
            <Plus className="h-4 w-4" />
            Create Session
          </Link>
          {user.role === 'admin' && (
            <Link to="/admin/sports" className="btn btn-outline">
              Manage Sports
            </Link>
          )}
        </div>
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
                placeholder="Search sports..."
                className="form-input pl-10"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
              />
            </div>
          </div>

          {/* Category Filter */}
          <div className="md:w-64">
            <select
              className="form-input form-select"
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
            >
              {categories.map(category => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Sports Grid */}
      {filteredSports.length === 0 ? (
        <div className="text-center py-12">
          <Trophy className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">No sports found</h3>
          <p className="text-gray-500 mb-6">
            {filters.search || filters.category 
              ? 'Try adjusting your search or filters'
              : 'No sports are currently available'
            }
          </p>
          {user.role === 'admin' && (
            <Link to="/admin/sports" className="btn btn-primary">
              Add Sports
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSports.map((sport) => (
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
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Equipment Needed:</h4>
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
                <Link 
                  to="/sessions"
                  className="btn btn-outline btn-sm"
                >
                  <Calendar className="h-4 w-4" />
                  View Sessions
                </Link>
                
                <Link 
                  to="/sessions/create"
                  state={{ sportId: sport._id }}
                  className="btn btn-primary btn-sm"
                >
                  <Plus className="h-4 w-4" />
                  Create Session
                </Link>
              </div>

              {/* Creator Info */}
              <div className="mt-3 pt-3 border-t text-xs text-gray-500">
                Added by {sport.createdBy.name}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Stats */}
      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card text-center">
          <Trophy className="h-8 w-8 text-blue-600 mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-gray-800">{sports.length}</h3>
          <p className="text-gray-600">Total Sports</p>
        </div>
        
        <div className="card text-center">
          <Users className="h-8 w-8 text-green-600 mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-gray-800">
            {sports.reduce((sum, sport) => sum + sport.maxPlayers, 0)}
          </h3>
          <p className="text-gray-600">Max Participants</p>
        </div>
        
        <div className="card text-center">
          <Clock className="h-8 w-8 text-purple-600 mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-gray-800">
            {sports.length > 0 ? Math.round(sports.reduce((sum, sport) => sum + sport.duration, 0) / sports.length) : 0}
          </h3>
          <p className="text-gray-600">Avg Duration (min)</p>
        </div>
      </div>
    </div>
  );
};

export default Sports;
