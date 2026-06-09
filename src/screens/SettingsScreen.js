import React, { useContext, useEffect } from 'react';
import { View, Text, Switch, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView, StatusBar, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppContext } from '../context/AppContext';
import { colors } from '../styles/globalStyles';
import { Ionicons, Feather } from '@expo/vector-icons';

export default function SettingsScreen() {
  const { isDarkMode, setIsDarkMode, logoutContext, user, isAdmin } = useContext(AppContext);

  const themeColors = {
    bg: isDarkMode ? colors.backgroundDark : colors.backgroundLight,
    text: isDarkMode ? colors.textLight : colors.textDark,
    cardBg: isDarkMode ? '#1E1E1E' : '#FFFFFF',
    subText: isDarkMode ? '#A0A0A0' : '#757575',
    accent: colors.accent,
    border: isDarkMode ? '#333333' : '#E0E0E0',
    danger: isDarkMode ? '#FF6B6B' : '#D32F2F',
  };

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('app_theme');
        if (savedTheme !== null) {
          setIsDarkMode(savedTheme === 'dark');
        }
      } catch (error) {
        console.error("Failed to load theme preference", error);
      }
    };
    loadTheme();
  }, []);

  const handleThemeToggle = async (value) => {
    setIsDarkMode(value);
    try {
      await AsyncStorage.setItem('app_theme', value ? 'dark' : 'light');
    } catch (error) {
      console.error("Failed to save theme preference", error);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: themeColors.bg }}>
      
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: themeColors.border }]}>
        <Text style={[styles.headerTitle, { color: themeColors.text }]}>PREFERENCES</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Profile Section */}
        <View style={styles.profileSection}>
          <View style={[styles.avatarCircle, { backgroundColor: themeColors.cardBg, borderColor: themeColors.border }]}>
            <Text style={[styles.avatarText, { color: themeColors.text }]}>
              {user?.email ? user.email.charAt(0).toUpperCase() : 'U'}
            </Text>
          </View>
          <Text style={[styles.userEmail, { color: themeColors.text }]}>
            {user?.email || 'guest@smartshopping.com'}
          </Text>
          <View style={[styles.roleBadge, { backgroundColor: isAdmin ? themeColors.text : themeColors.border }]}>
            <Text style={[styles.roleText, { color: isAdmin ? themeColors.bg : themeColors.subText }]}>
              {isAdmin ? 'ADMINISTRATOR' : 'CUSTOMER'}
            </Text>
          </View>
        </View>

        {/* Settings List */}
        <View style={styles.settingsGroup}>
          <Text style={[styles.groupTitle, { color: themeColors.subText }]}>APP SETTINGS</Text>
          
          <View style={[styles.settingItem, { backgroundColor: themeColors.cardBg, borderColor: themeColors.border }]}>
            <View style={styles.settingItemLeft}>
              <Ionicons name={isDarkMode ? "moon" : "sunny"} size={22} color={themeColors.text} style={styles.settingIcon} />
              <View>
                <Text style={[styles.settingTitle, { color: themeColors.text }]}>Dark Mode</Text>
                <Text style={[styles.settingDesc, { color: themeColors.subText }]}>Enhance readability in low light</Text>
              </View>
            </View>
            <Switch 
              value={isDarkMode} 
              onValueChange={handleThemeToggle} 
              trackColor={{ false: themeColors.border, true: themeColors.text }}
              thumbColor={isDarkMode ? themeColors.bg : "#f4f3f4"}
              ios_backgroundColor={themeColors.border}
            />
          </View>
          
          <TouchableOpacity style={[styles.settingItem, { backgroundColor: themeColors.cardBg, borderColor: themeColors.border }]}>
            <View style={styles.settingItemLeft}>
              <Ionicons name="notifications-outline" size={22} color={themeColors.text} style={styles.settingIcon} />
              <View>
                <Text style={[styles.settingTitle, { color: themeColors.text }]}>Notifications</Text>
                <Text style={[styles.settingDesc, { color: themeColors.subText }]}>Manage alerts and emails</Text>
              </View>
            </View>
            <Feather name="chevron-right" size={20} color={themeColors.subText} />
          </TouchableOpacity>
          
        </View>

        <View style={styles.settingsGroup}>
          <Text style={[styles.groupTitle, { color: themeColors.subText }]}>SUPPORT</Text>
          
          <TouchableOpacity style={[styles.settingItem, { backgroundColor: themeColors.cardBg, borderColor: themeColors.border }]}>
            <View style={styles.settingItemLeft}>
              <Ionicons name="help-buoy-outline" size={22} color={themeColors.text} style={styles.settingIcon} />
              <Text style={[styles.settingTitle, { color: themeColors.text }]}>Help Center</Text>
            </View>
            <Feather name="chevron-right" size={20} color={themeColors.subText} />
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.settingItem, { backgroundColor: themeColors.cardBg, borderColor: themeColors.border }]}>
            <View style={styles.settingItemLeft}>
              <Ionicons name="document-text-outline" size={22} color={themeColors.text} style={styles.settingIcon} />
              <Text style={[styles.settingTitle, { color: themeColors.text }]}>Terms & Conditions</Text>
            </View>
            <Feather name="chevron-right" size={20} color={themeColors.subText} />
          </TouchableOpacity>
        </View>

        {/* Logout Button */}
        <TouchableOpacity 
          style={[styles.logoutButton, { borderColor: themeColors.danger }]} 
          onPress={logoutContext}
        >
          <Feather name="log-out" size={18} color={themeColors.danger} style={{ marginRight: 10 }} />
          <Text style={[styles.logoutText, { color: themeColors.danger }]}>LOG OUT</Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={[styles.versionText, { color: themeColors.subText }]}>SmartShopping App v1.0.0</Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 20 : 20,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontFamily: 'serif',
    fontSize: 18,
    letterSpacing: 4,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  profileSection: {
    alignItems: 'center',
    marginVertical: 30,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  avatarText: {
    fontFamily: 'serif',
    fontSize: 32,
    fontWeight: '300',
  },
  userEmail: {
    fontSize: 18,
    fontWeight: '500',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  roleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  roleText: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  settingsGroup: {
    marginBottom: 30,
  },
  groupTitle: {
    fontSize: 12,
    letterSpacing: 2,
    marginBottom: 10,
    marginLeft: 5,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 10,
  },
  settingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingIcon: {
    marginRight: 15,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '500',
  },
  settingDesc: {
    fontSize: 12,
    marginTop: 4,
  },
  logoutButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    borderWidth: 1,
    borderRadius: 8,
    marginTop: 10,
    marginBottom: 30,
  },
  logoutText: {
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  footer: {
    alignItems: 'center',
  },
  versionText: {
    fontSize: 12,
    letterSpacing: 1,
  }
});