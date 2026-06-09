import React, { useEffect, useContext, useRef } from 'react';
import { View, Text, StatusBar, Animated, StyleSheet } from 'react-native';
import { AppContext } from '../context/AppContext';
import { colors } from '../styles/globalStyles';

export default function SplashScreen({ navigation }) {
  const { user, isDarkMode } = useContext(AppContext);
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  // We use dark mode logic, but if context isn't loaded yet, it defaults to a clean look.
  const themeBg = isDarkMode ? colors.backgroundDark : colors.backgroundLight;
  const themeText = isDarkMode ? colors.textLight : colors.textDark;

  useEffect(() => {
    // Start subtle entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      })
    ]).start();

    // Navigation timer
    const timer = setTimeout(() => {
      if (user) {
        navigation.replace('Main');
      } else {
        navigation.replace('Auth');
      }
    }, 2500); 

    return () => clearTimeout(timer);
  }, [user, navigation, fadeAnim, scaleAnim]);

  return (
    <View style={[styles.container, { backgroundColor: themeBg }]}>
      <StatusBar 
        barStyle={isDarkMode ? "light-content" : "dark-content"} 
        backgroundColor={themeBg} 
      />
      
      <Animated.View 
        style={[
          styles.logoContainer, 
          { 
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }]
          }
        ]}
      >
        <Text style={[styles.logoText, { color: themeText }]}>ATELIER</Text>
        <View style={[styles.divider, { backgroundColor: themeText }]} />
        <Text style={[styles.subText, { color: themeText }]}>SMART SHOPPING</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
  },
  logoText: {
    fontFamily: 'serif',
    fontSize: 42,
    letterSpacing: 10,
    fontWeight: '300',
    marginLeft: 10, // offset for letter spacing centering
  },
  divider: {
    width: 40,
    height: 1,
    marginVertical: 15,
  },
  subText: {
    fontSize: 12,
    letterSpacing: 6,
    fontWeight: '400',
    marginLeft: 6, // offset for letter spacing centering
  }
});