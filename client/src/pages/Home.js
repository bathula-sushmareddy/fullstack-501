import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Calendar, 
  Users, 
  Trophy, 
  BarChart3,
  ArrowRight,
  CheckCircle
} from 'lucide-react';

const Home = () => {
  const { user } = useAuth();

  const features = [
    {
      icon: <Calendar className="h-8 w-8 text-blue-600" />,
      title: "Create Sessions",
      description: "Organize sports sessions with date, time, location, and participant limits."
    },
    {
      icon: <Users className="h-8 w-8 text-green-600" />,
      title: "Join Sessions",
      description: "Discover and join sports sessions that match your interests and skill level."
    },
    {
      icon: <Trophy className="h-8 w-8 text-yellow-600" />,
      title: "Multiple Sports",
      description: "Support for various sports including football, basketball, tennis, and more."
    },
    {
      icon: <BarChart3 className="h-8 w-8 text-purple-600" />,
      title: "Analytics",
      description: "Track participation, session statistics, and user engagement metrics."
    }
  ];

  const benefits = [
    "Easy session creation and management",
    "Real-time participant tracking",
    "Skill level matching",
    "Comprehensive reporting system",
    "Mobile-responsive design",
    "Secure user authentication"
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Sports Scheduler
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-blue-100">
            Organize, join, and manage sports sessions with ease
          </p>
          {user ? (
            <Link 
              to="/dashboard" 
              className="btn btn-lg bg-white text-blue-600 hover:bg-gray-100"
            >
              Go to Dashboard
              <ArrowRight className="h-5 w-5" />
            </Link>
          ) : (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                to="/register" 
                className="btn btn-lg bg-white text-blue-600 hover:bg-gray-100"
              >
                Get Started
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link 
                to="/login" 
                className="btn btn-lg border-2 border-white text-white hover:bg-white hover:text-blue-600"
              >
                Sign In
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            Why Choose Sports Scheduler?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center p-6">
                <div className="flex justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-3 text-gray-800">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-6 text-gray-800">
                Everything You Need to Manage Sports Sessions
              </h2>
              <p className="text-lg text-gray-600 mb-8">
                Our platform provides all the tools you need to create, manage, and participate 
                in sports sessions. Whether you're an organizer or a participant, we've got you covered.
              </p>
              <div className="space-y-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center">
                    <CheckCircle className="h-5 w-5 text-green-600 mr-3" />
                    <span className="text-gray-700">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white p-8 rounded-lg shadow-lg">
              <h3 className="text-2xl font-bold mb-6 text-gray-800">
                Ready to Get Started?
              </h3>
              <p className="text-gray-600 mb-6">
                Join thousands of sports enthusiasts who are already using our platform 
                to organize and participate in sports sessions.
              </p>
              {!user && (
                <div className="space-y-4">
                  <Link 
                    to="/register" 
                    className="btn btn-primary w-full"
                  >
                    Create Account
                  </Link>
                  <Link 
                    to="/login" 
                    className="btn btn-outline w-full"
                  >
                    Sign In
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-blue-600 text-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold mb-2">1000+</div>
              <div className="text-blue-100">Active Users</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">500+</div>
              <div className="text-blue-100">Sessions Created</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">50+</div>
              <div className="text-blue-100">Sports Available</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <p>&copy; 2024 Sports Scheduler. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
