import React, { useState } from 'react';
import { groupService } from '../services/api';

const RelocationMode = () => {
  const [formData, setFormData] = useState({
    fromCity: '',
    toCity: '',
    activities: ''
  });
  const [groups, setGroups] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!formData.toCity) {
      alert('Please enter your current city');
      return;
    }

    setIsLoading(true);
    setHasSearched(true);

    try {
      const results = await groupService.getRelocationGroups(formData.fromCity, formData.toCity);
      setGroups(results);
    } catch (error) {
      console.error('Error searching relocation groups:', error);
      setGroups([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnectWithLocals = (group) => {
    // Extract WhatsApp/Telegram links from description
    const whatsappMatch = group.description.match(/https?:\/\/wa\.me\/[^\s]+/i);
    const telegramMatch = group.description.match(/https?:\/\/t\.me\/[^\s]+/i);
    
    if (whatsappMatch) {
      window.open(whatsappMatch[0], '_blank');
    } else if (telegramMatch) {
      window.open(telegramMatch[0], '_blank');
    } else {
      alert('Contact information not available in group description.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Relocation Mode</h1>
          <p className="text-gray-600">Find groups in your new city based on your interests</p>
        </div>

        {/* Relocation Form */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Tell us about your move</h2>
            <p className="text-gray-600">
              We'll help you find groups in your new city that match your interests.
            </p>
          </div>

          <form onSubmit={handleSearch} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="fromCity" className="block text-sm font-medium text-gray-700 mb-2">
                  Previous City (Optional)
                </label>
                <input
                  type="text"
                  id="fromCity"
                  name="fromCity"
                  value={formData.fromCity}
                  onChange={handleChange}
                  placeholder="e.g., Madurai, Chennai"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
                />
              </div>

              <div>
                <label htmlFor="toCity" className="block text-sm font-medium text-gray-700 mb-2">
                  Current City *
                </label>
                <input
                  type="text"
                  id="toCity"
                  name="toCity"
                  value={formData.toCity}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Bangalore, Mumbai, Delhi"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
                />
              </div>
            </div>

            <div>
              <label htmlFor="activities" className="block text-sm font-medium text-gray-700 mb-2">
                Your Favorite Activities (Optional)
              </label>
              <input
                type="text"
                id="activities"
                name="activities"
                value={formData.activities}
                onChange={handleChange}
                placeholder="e.g., Football, Painting, Photography, Chess"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              />
              <p className="text-sm text-gray-500 mt-1">
                Separate multiple activities with commas
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Finding Groups...' : 'Find Groups in My New City'}
            </button>
          </form>
        </div>

        {/* Results */}
        {hasSearched && (
          <div>
            {isLoading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                <p className="mt-4 text-gray-600">Finding groups in {formData.toCity}...</p>
              </div>
            ) : groups.length > 0 ? (
              <div>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    Groups in {formData.toCity}
                  </h2>
                  <p className="text-gray-600">
                    Found {groups.length} group{groups.length !== 1 ? 's' : ''} in your new city
                  </p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {groups.map((group) => (
                    <div key={group._id} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-gray-900 mb-1">{group.groupName}</h3>
                          <div className="flex items-center text-sm text-gray-600 mb-2">
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            {group.location}
                          </div>
                          <div className="flex items-center text-sm text-gray-600">
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                            {group.activity}
                          </div>
                        </div>
                        {group.verified && (
                          <div className="ml-2">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                              Verified
                            </span>
                          </div>
                        )}
                      </div>

                      <p className="text-gray-700 mb-4 line-clamp-3">{group.description}</p>

                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">
                          Created {new Date(group.createdAt).toLocaleDateString()}
                        </span>
                        <button
                          onClick={() => handleConnectWithLocals(group)}
                          className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                        >
                          Connect with Locals
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No groups found in {formData.toCity}</h3>
                <p className="text-gray-600 mb-4">
                  We couldn't find any groups in your new city yet.
                </p>
                <p className="text-sm text-gray-500">
                  Be the first to{' '}
                  <a href="/create-group" className="text-primary-600 hover:text-primary-700 font-medium">
                    create a group
                  </a>{' '}
                  in {formData.toCity}!
                </p>
              </div>
            )}
          </div>
        )}

        {/* Tips Section */}
        <div className="mt-12 bg-blue-50 rounded-xl p-8">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Tips for Newcomers</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Getting Started</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Join groups that match your interests</li>
                <li>• Don't hesitate to reach out to group organizers</li>
                <li>• Attend group events to meet new people</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Building Community</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Create your own group if none exist</li>
                <li>• Share your group on social media</li>
                <li>• Be active and engage with other members</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RelocationMode;
