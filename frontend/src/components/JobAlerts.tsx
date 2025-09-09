import React, { useState } from 'react';
import { Bell, Plus, X, Search, MapPin, Building, DollarSign } from 'lucide-react';

interface JobAlert {
  id: string;
  title: string;
  keywords: string[];
  location?: string;
  salary?: {
    min: number;
    max: number;
  };
  frequency: 'daily' | 'weekly';
  isActive: boolean;
}

interface JobAlertsProps {
  onClose: () => void;
  isOpen: boolean;
}

export default function JobAlerts({ onClose, isOpen }: JobAlertsProps) {
  const [alerts, setAlerts] = useState<JobAlert[]>([
    {
      id: '1',
      title: 'React Developer',
      keywords: ['React', 'JavaScript', 'Frontend'],
      location: 'Remote',
      salary: { min: 80000, max: 120000 },
      frequency: 'daily',
      isActive: true,
    },
    {
      id: '2',
      title: 'Python Backend',
      keywords: ['Python', 'Django', 'Backend'],
      location: 'San Francisco',
      salary: { min: 100000, max: 150000 },
      frequency: 'weekly',
      isActive: true,
    },
  ]);

  const [newAlert, setNewAlert] = useState({
    title: '',
    keywords: '',
    location: '',
    salaryMin: '',
    salaryMax: '',
    frequency: 'daily' as const,
  });

  const [showForm, setShowForm] = useState(false);

  const addAlert = () => {
    if (!newAlert.title.trim()) return;

    const alert: JobAlert = {
      id: Date.now().toString(),
      title: newAlert.title,
      keywords: newAlert.keywords.split(',').map(k => k.trim()).filter(k => k),
      location: newAlert.location || undefined,
      salary: newAlert.salaryMin || newAlert.salaryMax ? {
        min: parseInt(newAlert.salaryMin) || 0,
        max: parseInt(newAlert.salaryMax) || 0,
      } : undefined,
      frequency: newAlert.frequency,
      isActive: true,
    };

    setAlerts([...alerts, alert]);
    setNewAlert({
      title: '',
      keywords: '',
      location: '',
      salaryMin: '',
      salaryMax: '',
      frequency: 'daily',
    });
    setShowForm(false);
  };

  const toggleAlert = (id: string) => {
    setAlerts(alerts.map(alert =>
      alert.id === id ? { ...alert, isActive: !alert.isActive } : alert
    ));
  };

  const deleteAlert = (id: string) => {
    setAlerts(alerts.filter(alert => alert.id !== id));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Bell className="h-5 w-5 text-blue-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Job Alerts</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            >
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Active Alerts */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Alerts</h3>
            <div className="space-y-4">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="bg-gray-50 rounded-lg p-4 border border-gray-200"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h4 className="font-semibold text-gray-900">{alert.title}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          alert.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {alert.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      
                      <div className="space-y-2 text-sm text-gray-600">
                        {alert.keywords.length > 0 && (
                          <div className="flex items-center space-x-2">
                            <Search className="h-4 w-4" />
                            <span>{alert.keywords.join(', ')}</span>
                          </div>
                        )}
                        
                        {alert.location && (
                          <div className="flex items-center space-x-2">
                            <MapPin className="h-4 w-4" />
                            <span>{alert.location}</span>
                          </div>
                        )}
                        
                        {alert.salary && (
                          <div className="flex items-center space-x-2">
                            <DollarSign className="h-4 w-4" />
                            <span>${alert.salary.min.toLocaleString()} - ${alert.salary.max.toLocaleString()}</span>
                          </div>
                        )}
                        
                        <div className="flex items-center space-x-2">
                          <Bell className="h-4 w-4" />
                          <span className="capitalize">{alert.frequency} notifications</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 ml-4">
                      <button
                        onClick={() => toggleAlert(alert.id)}
                        className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors duration-200 ${
                          alert.isActive
                            ? 'bg-red-100 text-red-700 hover:bg-red-200'
                            : 'bg-green-100 text-green-700 hover:bg-green-200'
                        }`}
                      >
                        {alert.isActive ? 'Pause' : 'Activate'}
                      </button>
                      <button
                        onClick={() => deleteAlert(alert.id)}
                        className="p-1 hover:bg-red-100 rounded transition-colors duration-200"
                      >
                        <X className="h-4 w-4 text-red-500" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Add New Alert */}
          {!showForm ? (
            <button
              onClick={() => setShowForm(true)}
              className="w-full flex items-center justify-center space-x-2 p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-all duration-200"
            >
              <Plus className="h-5 w-5 text-gray-400" />
              <span className="text-gray-600 font-medium">Add New Job Alert</span>
            </button>
          ) : (
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <h4 className="font-semibold text-gray-900 mb-4">Create New Alert</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Job Title
                  </label>
                  <input
                    type="text"
                    value={newAlert.title}
                    onChange={(e) => setNewAlert({ ...newAlert, title: e.target.value })}
                    placeholder="e.g., React Developer"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Keywords (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={newAlert.keywords}
                    onChange={(e) => setNewAlert({ ...newAlert, keywords: e.target.value })}
                    placeholder="e.g., React, JavaScript, TypeScript"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      value={newAlert.location}
                      onChange={(e) => setNewAlert({ ...newAlert, location: e.target.value })}
                      placeholder="e.g., Remote, San Francisco"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Frequency
                    </label>
                    <select
                      value={newAlert.frequency}
                      onChange={(e) => setNewAlert({ ...newAlert, frequency: e.target.value as 'daily' | 'weekly' })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                    </select>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Min Salary
                    </label>
                    <input
                      type="number"
                      value={newAlert.salaryMin}
                      onChange={(e) => setNewAlert({ ...newAlert, salaryMin: e.target.value })}
                      placeholder="80000"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Max Salary
                    </label>
                    <input
                      type="number"
                      value={newAlert.salaryMax}
                      onChange={(e) => setNewAlert({ ...newAlert, salaryMax: e.target.value })}
                      placeholder="120000"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                
                <div className="flex space-x-3">
                  <button
                    onClick={addAlert}
                    className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200"
                  >
                    Create Alert
                  </button>
                  <button
                    onClick={() => setShowForm(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 