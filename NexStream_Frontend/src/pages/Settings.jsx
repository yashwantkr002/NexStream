import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { saveUserSettings, updateUserProfile } from '../store/slices/authSlice';
import { addNotification } from '../store/slices/uiSlice';
import { applyTheme, persistTheme, loadTheme } from '../utils/theme';

const Settings = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const auth = useSelector(state => state.auth);
  const { isLoggedIn, user } = auth;
  const [activeTab, setActiveTab] = useState('account');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [userSettings, setUserSettings] = useState({
    account: {
      username: '',
      email: '',
      avatar: '',
      name: '',
      phone: ''
    },
    privacy: {
      searchable: true,
      subscriptions: 'public',
      playlists: 'public',
      likedVideos: 'private',
      activity: true
    },
    notifications: {
      email: {
        comments: true,
        replies: true,
        subscriptions: true,
        mentions: true
      },
      push: {
        comments: true,
        replies: true,
        subscriptions: true,
        mentions: true
      }
    },
    playback: {
      quality: 'auto',
      autoplay: true,
      subtitles: true,
      theme: 'light'
    }
  });
  const fileInputRef = useRef(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: '/settings' } });
    }
  }, [isLoggedIn, navigate]);

  // Fetch user settings
  useEffect(() => {
    // apply persisted theme (if any)
    const persistedTheme = loadTheme();
    if (persistedTheme) {
      applyTheme(persistedTheme === 'dark' || persistedTheme === 'Dark' ? 'dark' : 'light');
      setUserSettings(prev => ({ ...prev, playback: { ...prev.playback, theme: persistedTheme } }));
    }

    if (!isLoggedIn && !user) return;

    setIsLoading(true);

    const timeoutId = setTimeout(() => {
      setUserSettings(prev => ({
        ...prev,
        account: {
          ...prev.account,
          username: user?.username ?? 'johndoe',
          email: user?.email ?? 'john.doe@example.com',
          avatar: user?.avatar ?? 'http://res.cloudinary.com/dzrezalpw/image/upload/v1741940676/lllz6mgpophtta1fvfbs.jpg',
          name: user?.fullName ?? 'John Doe',
          phone: user?.phone ?? '+1 (555) 123-4567',
        }
      }));
      setIsLoading(false);
    }, 800);

    return () => clearTimeout(timeoutId); // cleanup on unmount or dependency change
  }, [isLoggedIn, user]);


  if (!isLoggedIn) {
    return <LoadingSpinner />;
  }

  const handleInputChange = (section, field, value) => {
    setUserSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));

    // If theme changed, apply immediately and persist
    if (section === 'playback' && field === 'theme') {
      const themeValue = value;
      persistTheme(themeValue);
      applyTheme(themeValue === 'dark' ? 'dark' : 'light');
    }
  };

  const handleNestedInputChange = (section, subsection, field, value) => {
    setUserSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [subsection]: {
          ...prev[section][subsection],
          [field]: value
        }
      }
    }));
  };

  const handleSave = async () => {
      setIsSaving(true);

      try {
        if (activeTab === 'account') {
          const fullName = userSettings.account.name.trim();
          const username = userSettings.account.username.trim();
          const email = userSettings.account.email.trim();

          if (!fullName || !username || !email) {
            throw new Error('Name, username and email are required.');
          }

      const formData = new FormData();
      formData.append('fullName', fullName);
      formData.append('username', username);
      formData.append('email', email);

      if (avatarFile) {
        formData.append('avatar', avatarFile);
      }

      const result = await dispatch(
        updateUserProfile(formData)
      ).unwrap();

          const updatedUser = result.user;

          if (!updatedUser) {
            throw new Error('Updated profile was not returned by the server.');
          }

          setUserSettings((prev) => ({
            ...prev,
            account: {
              ...prev.account,
              name: updatedUser.fullName,
              username: updatedUser.username,
              email: updatedUser.email,
              avatar: updatedUser.avatar,
            },
          }));

      setAvatarFile(null);

      dispatch(
            addNotification({
              message: 'Account profile updated successfully.',
              type: 'success',
            })
          );

          return;
        }

        // Non-account preferences remain locally persisted.
        dispatch(saveUserSettings(userSettings));

        persistTheme(userSettings.playback.theme);
        applyTheme(
          userSettings.playback.theme === 'dark' ? 'dark' : 'light'
        );

        dispatch(
          addNotification({
            message: 'Preferences saved on this device.',
            type: 'success',
          })
        );
      } catch (error) {
        dispatch(
          addNotification({
            message:
              typeof error === 'string'
                ? error
                : error?.message || 'Failed to save settings.',
            type: 'error',
          })
        );
      } finally {
      setIsSaving(false);
    }
// theme is persisted when preferences are saved
  
  };

  // Avatar upload handler
  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!allowedTypes.includes(file.type)) {
      dispatch(addNotification({
        message: 'Only JPEG, PNG and WebP images are allowed.',
        type: 'error',
      }));
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      dispatch(addNotification({
        message: 'Image size must not exceed 5 MB.',
        type: 'error',
      }));
      e.target.value = '';
      return;
    }

    setAvatarFile(file);

    const reader = new FileReader();

    reader.onloadend = () => {
      if (typeof reader.result !== 'string') return;

      setUserSettings((prev) => ({
        ...prev,
        account: {
          ...prev.account,
          avatar: reader.result,
        },
      }));
    };

    reader.readAsDataURL(file);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6 text-white">Settings</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="md:col-span-1">
          <div className="bg-gray-800 shadow-sm rounded-lg overflow-hidden text-white">
            <nav className="flex flex-col">
              {[
                { id: 'account', label: 'Account' },
                { id: 'privacy', label: 'Privacy' },
                { id: 'notifications', label: 'Notifications' },
                { id: 'playback', label: 'Playback' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-3 text-left hover:bg-gray-700 ${activeTab === tab.id ? 'bg-gray-700 font-medium text-white' : 'text-gray-200'
                    }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Main content */}
        <div className="md:col-span-3">
          {isLoading ? (
            <div className="flex justify-center items-center h-64 bg-gray-800 rounded-lg shadow-sm text-white">
              <LoadingSpinner />
            </div>
          ) : (
            <div className="bg-gray-800 rounded-lg shadow-sm p-6 text-white">
              {/* Account Settings */}
              {activeTab === 'account' && (
                <div>
                  <h2 className="text-xl font-semibold mb-6">Account Settings</h2>

                  <div className="flex items-center mb-8">
                    <div
                      className="w-24 h-24 bg-gray-700 rounded-full overflow-hidden relative flex items-center justify-center mr-6"
                      style={{ backgroundImage: `url(${userSettings.account.avatar})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
                    >
                      <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => fileInputRef.current.click()}
                          className="bg-white text-gray-800 p-2 rounded-full"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    <div>
                      <p className="text-lg font-medium">{userSettings.account.name}</p>
                      <p className="text-gray-400">@{userSettings.account.username}</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <label htmlFor="name" className="block text-gray-200 font-medium mb-2">Name</label>
                      <input
                        type="text"
                        id="name"
                        value={userSettings.account.name}
                        onChange={(e) => handleInputChange('account', 'name', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-800 text-white"
                      />
                    </div>

                    <div>
                      <label htmlFor="username" className="block text-gray-200 font-medium mb-2">Username</label>
                      <input
                        type="text"
                        id="username"
                        value={userSettings.account.username}
                        onChange={(e) => handleInputChange('account', 'username', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-800 text-white"
                      />
                      <p className="text-sm text-gray-400 mt-1">youtube.com/@{userSettings.account.username}</p>
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-gray-200 font-medium mb-2">Email</label>
                      <input
                        type="email"
                        id="email"
                        value={userSettings.account.email}
                        onChange={(e) => handleInputChange('account', 'email', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-800 text-white"
                      />
                    </div>

                    <div>
                      <label htmlFor="phone" className="block text-gray-200 font-medium mb-2">Phone</label>
                      <input
                        type="tel"
                        id="phone"
                        value={userSettings.account.phone}
                        onChange={(e) => handleInputChange('account', 'phone', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="pt-4 border-t border-gray-700">
                      <button
                        className="text-red-600 hover:text-red-800"
                      >
                        Delete Account
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Privacy Settings */}
              {activeTab === 'privacy' && (
                <div>
                  <h2 className="text-xl font-semibold mb-6">Privacy Settings</h2>

                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium mb-1">Allow your account to be searchable</h3>
                        <p className="text-sm text-gray-400">Let others find your channel by searching your username</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={userSettings.privacy.searchable}
                          onChange={(e) => handleInputChange('privacy', 'searchable', e.target.checked)}
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>

                    <div>
                      <h3 className="font-medium mb-3">Who can see your subscriptions</h3>
                      <div className="space-y-2">
                        {[
                          { id: 'public', label: 'Public', description: 'Anyone can see which channels you subscribe to' },
                          { id: 'private', label: 'Private', description: 'No one can see which channels you subscribe to' }
                        ].map(option => (
                          <div
                            key={option.id}
                            className="flex items-center"
                          >
                            <input
                              type="radio"
                              id={`subscriptions-${option.id}`}
                              name="subscriptions"
                              className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                              checked={userSettings.privacy.subscriptions === option.id}
                              onChange={() => handleInputChange('privacy', 'subscriptions', option.id)}
                            />
                            <label htmlFor={`subscriptions-${option.id}`} className="ml-3 text-gray-200">
                              <span className="font-medium">{option.label}</span>
                              <p className="text-sm text-gray-400">{option.description}</p>
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-medium mb-3">Who can see your saved playlists</h3>
                      <div className="space-y-2">
                        {[
                          { id: 'public', label: 'Public', description: 'Anyone can see your playlists' },
                          { id: 'unlisted', label: 'Unlisted', description: 'Anyone with the link can see your playlists' },
                          { id: 'private', label: 'Private', description: 'Only you can see your playlists' }
                        ].map(option => (
                          <div
                            key={option.id}
                            className="flex items-center"
                          >
                            <input
                              type="radio"
                              id={`playlists-${option.id}`}
                              name="playlists"
                              className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                              checked={userSettings.privacy.playlists === option.id}
                              onChange={() => handleInputChange('privacy', 'playlists', option.id)}
                            />
                            <label htmlFor={`playlists-${option.id}`} className="ml-3 text-gray-200">
                              <span className="font-medium">{option.label}</span>
                              <p className="text-sm text-gray-400">{option.description}</p>
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium mb-1">Save watch activity</h3>
                        <p className="text-sm text-gray-400">This helps improve your recommendations</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={userSettings.privacy.activity}
                          onChange={(e) => handleInputChange('privacy', 'activity', e.target.checked)}
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Notifications Settings */}
              {activeTab === 'notifications' && (
                <div>
                  <h2 className="text-xl font-semibold mb-6">Notification Settings</h2>

                  <div className="space-y-6">
                    <div>
                      <h3 className="font-medium mb-4">Email Notifications</h3>
                      <div className="space-y-3">
                        {[
                          { id: 'comments', label: 'Comments on your videos' },
                          { id: 'replies', label: 'Replies to your comments' },
                          { id: 'subscriptions', label: 'New videos from subscribed channels' },
                          { id: 'mentions', label: 'Mentions and tags' }
                        ].map(option => (
                          <div key={option.id} className="flex items-center justify-between">
                            <label htmlFor={`email-${option.id}`} className="cursor-pointer text-gray-200">{option.label}</label>
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                id={`email-${option.id}`}
                                className="sr-only peer"
                                checked={userSettings.notifications.email[option.id]}
                                onChange={(e) => handleNestedInputChange('notifications', 'email', option.id, e.target.checked)}
                              />
                              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-gray-200 pt-6">
                      <h3 className="font-medium mb-4">Push Notifications</h3>
                      <div className="space-y-3">
                        {[
                          { id: 'comments', label: 'Comments on your videos' },
                          { id: 'replies', label: 'Replies to your comments' },
                          { id: 'subscriptions', label: 'New videos from subscribed channels' },
                          { id: 'mentions', label: 'Mentions and tags' }
                        ].map(option => (
                          <div key={option.id} className="flex items-center justify-between">
                            <label htmlFor={`push-${option.id}`} className="cursor-pointer text-gray-200">{option.label}</label>
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                id={`push-${option.id}`}
                                className="sr-only peer"
                                checked={userSettings.notifications.push[option.id]}
                                onChange={(e) => handleNestedInputChange('notifications', 'push', option.id, e.target.checked)}
                              />
                              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Playback Settings */}
              {activeTab === 'playback' && (
                <div>
                  <h2 className="text-xl font-semibold mb-6">Playback Settings</h2>

                  <div className="space-y-6">
                    <div>
                      <h3 className="font-medium mb-3">Default Quality</h3>
                      <select
                        value={userSettings.playback.quality}
                        onChange={(e) => handleInputChange('playback', 'quality', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-800 text-white"
                      >
                        <option value="auto">Auto</option>
                        <option value="1080p">1080p</option>
                        <option value="720p">720p</option>
                        <option value="480p">480p</option>
                        <option value="360p">360p</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium mb-1">Autoplay videos</h3>
                        <p className="text-sm text-gray-500">Automatically play the next recommended video</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={userSettings.playback.autoplay}
                          onChange={(e) => handleInputChange('playback', 'autoplay', e.target.checked)}
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium mb-1">Always show subtitles</h3>
                        <p className="text-sm text-gray-500">Automatically display subtitles when available</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={userSettings.playback.subtitles}
                          onChange={(e) => handleInputChange('playback', 'subtitles', e.target.checked)}
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>

                    <div>
                      <h3 className="font-medium mb-3">Theme</h3>
                      <div className="grid grid-cols-3 gap-4">
                        {[
                          { id: 'light', label: 'Light' },
                          { id: 'dark', label: 'Dark' },
                          { id: 'system', label: 'Use system setting' }
                        ].map(option => (
                          <div
                            key={option.id}
                            onClick={() => handleInputChange('playback', 'theme', option.id)}
                            className={`border-2 p-4 rounded-lg cursor-pointer text-center ${userSettings.playback.theme === option.id
                                ? 'border-blue-500 bg-blue-500/20'
                                : 'border-gray-700 hover:border-gray-500'
                              } text-white`}
                          >
                            {option.label}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-8 flex justify-end">
                <button
 onClick={handleSave}
 disabled={isSaving || isLoading}
 className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
 {isSaving ? 'Saving...' : activeTab === 'account' ? 'Save Account' : 'Save Settings'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Hidden file input for avatar upload */}
      <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" ref={fileInputRef} />
    </div>
  );
};

export default Settings;
