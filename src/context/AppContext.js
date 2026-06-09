import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [cart, setCart] = useState([]);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Load session on startup
  useEffect(() => {
    const loadSession = async () => { // Async/Await concept [cite: 8]
      try {
        const storedUser = await AsyncStorage.getItem('user'); // Local Storage [cite: 9]
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          setIsAdmin(parsedUser.email === 'admin@gmail.com'); // Role-based logic 
        }
      } catch (error) {
        console.error("Failed to load session", error);
      }
    };
    loadSession();
  }, []);

  const loginContext = async (userData) => {
    setUser(userData);
    setIsAdmin(userData.email === 'admin@gmail.com');
    await AsyncStorage.setItem('user', JSON.stringify(userData));
  };

  const logoutContext = async () => {
    setUser(null);
    setIsAdmin(false);
    await AsyncStorage.removeItem('user');
  };

  return (
    <AppContext.Provider value={{ user, isAdmin, cart, setCart, isDarkMode, setIsDarkMode, loginContext, logoutContext }}>
      {children}
    </AppContext.Provider>
  );
};