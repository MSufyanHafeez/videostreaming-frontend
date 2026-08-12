import React, { createContext, useContext, useEffect, useState } from 'react';
import { getSocket } from '../services/socket';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [activeUsersCount, setActiveUsersCount] = useState(1);

  useEffect(() => {
    const socket = getSocket();

    if (user?.id || user?._id) {
      socket.emit('join', user.id || user._id);
    }

    const handleNotification = (data) => {
      setNotifications((prev) => [data, ...prev]);
    };

    const handleActiveUsers = (count) => {
      setActiveUsersCount(count);
    };

    socket.on('notification', handleNotification);
    socket.on('active_users_count', handleActiveUsers);

    return () => {
      socket.off('notification', handleNotification);
      socket.off('active_users_count', handleActiveUsers);
    };
  }, [user]);

  const clearNotifications = () => setNotifications([]);

  return (
    <SocketContext.Provider value={{ notifications, activeUsersCount, clearNotifications }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
