import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Platform,
  Dimensions
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppContext } from '../context/AppContext';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { colors } from '../styles/globalStyles';

const { width } = Dimensions.get('window');

const categoryData = [
  {
    id: '1',
    title: 'WOMEN',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80',
    subCategories: ['Summer', 'Winter', 'Stitch', 'Unstitch']
  },
  {
    id: '2',
    title: 'MEN',
    image: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=800&q=80',
    subCategories: ['Summer', 'Winter', 'Stitch', 'Unstitch']
  },
  {
    id: '3',
    title: 'FRAGRANCE',
    image: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=80',
    subCategories: ['Male', 'Female']
  },
  {
    id: '4',
    title: 'SALE',
    image: 'https://images.unsplash.com/photo-1607083206968-13611e3d76db?auto=format&fit=crop&w=800&q=80',
    subCategories: ['Discounted Products'],
    isSale: true
  }
];

export default function HomeScreen({ navigation }) {
  const { user, isAdmin, cart, isDarkMode } = useContext(AppContext);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastVisited, setLastVisited] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadHomeData = async () => {
      try {
        setLoading(true);
        // Simulate a slight delay for premium feel and data loading
        await new Promise(resolve => setTimeout(resolve, 800));

        if (isMounted) {
          setCategories(categoryData);
        }

        // Load last visited category
        const savedCategory = await AsyncStorage.getItem('@last_visited_category');
        if (savedCategory && isMounted) {
          setLastVisited(savedCategory);
        }
      } catch (error) {
        console.error("Error loading home data:", error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadHomeData();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleCategoryPress = async (categoryTitle) => {
    try {
      await AsyncStorage.setItem('@last_visited_category', categoryTitle);
      setLastVisited(categoryTitle);
      navigation.navigate('Products', { category: categoryTitle });
    } catch (error) {
      console.error("Error saving category", error);
    }
  };

  const themeColors = {
    bg: isDarkMode ? colors.backgroundDark : colors.backgroundLight,
    text: isDarkMode ? colors.textLight : colors.textDark,
    cardBg: isDarkMode ? '#1A1A1A' : '#FAFAFA',
    subText: isDarkMode ? '#888888' : '#666666',
    accent: colors.accent,
    border: isDarkMode ? '#333' : '#EEE'
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: themeColors.bg }]}>
        <ActivityIndicator size="large" color={themeColors.text} />
        <Text style={[styles.loadingText, { color: themeColors.text }]}>Curating your experience...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: themeColors.bg }}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} translucent={true} backgroundColor="transparent" />

      {/* Absolute Header for Glassmorphism/Floating effect */}
      <View style={[styles.headerContainer, { backgroundColor: isDarkMode ? 'rgba(18,18,18,0.9)' : 'rgba(255,255,255,0.9)' }]}>
        <View style={[styles.headerLeft, { paddingTop: 6, alignItems: 'flex-start' }]}>
          <View style={{ alignItems: 'center' }}>
            <Feather name="user" size={18} color={themeColors.text} style={{ marginBottom: 4 }} />
            <Text style={[styles.welcomeGreeting, { color: themeColors.subText }]}>
              {isAdmin ? 'ADMIN PORTAL' : 'WELCOME'}
            </Text>
            <Text style={[styles.welcomeName, { color: themeColors.text }]}>
              {user?.email ? user.email.split('@')[0].toUpperCase() : 'GUEST'}
            </Text>
          </View>
        </View>

        <Text
          style={[styles.brandLogo, { color: themeColors.text }]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          ATELIER
        </Text>

        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.iconButton} onPress={() => navigation.navigate('Products')}>
            <Feather name="search" size={22} color={themeColors.text} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton} onPress={() => navigation.navigate('Cart')}>
            <View>
              <Feather name="shopping-bag" size={22} color={themeColors.text} />
              {cart?.length > 0 && (
                <View style={styles.cartBadge}>
                  <Text style={styles.cartBadgeText}>{cart.length}</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 90 : 100, paddingBottom: 60 }}
      >
        {/* Continue Shopping Banner */}
        {lastVisited && (
          <TouchableOpacity
            style={[styles.lastVisitedBanner, { backgroundColor: themeColors.cardBg, borderColor: themeColors.border }]}
            onPress={() => handleCategoryPress(lastVisited)}
          >
            <View style={styles.lastVisitedLeft}>
              <Feather name="clock" size={16} color={themeColors.text} />
              <Text style={[styles.lastVisitedText, { color: themeColors.subText }]}>
                Pick up where you left off
              </Text>
            </View>
            <View style={styles.lastVisitedRight}>
              <Text style={[styles.lastVisitedHighlight, { color: themeColors.text }]}>{lastVisited}</Text>
              <Feather name="arrow-right" size={16} color={themeColors.text} />
            </View>
          </TouchableOpacity>
        )}

        {/* Main Categories */}
        <View style={styles.categoriesContainer}>
          {categories.map((cat) => (
            <View key={cat.id} style={styles.categoryWrapper}>
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => handleCategoryPress(cat.title)}
              >
                <ImageBackground
                  source={{ uri: cat.image }}
                  style={styles.categoryImage}
                  imageStyle={styles.imageStyle}
                >
                  <View style={styles.gradientOverlay}>
                    {cat.isSale && (
                      <View style={styles.saleBadge}>
                        <Text style={styles.saleBadgeText}>FLASH SALE</Text>
                      </View>
                    )}
                    <Text
                      style={styles.categoryTitle}
                      numberOfLines={1}
                      adjustsFontSizeToFit
                    >
                      {cat.title}
                    </Text>
                    <Text style={styles.shopNowText}>EXPLORE <Feather name="chevron-right" size={12} /></Text>
                  </View>
                </ImageBackground>
              </TouchableOpacity>

              {/* Subcategories ScrollView */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.subCategoriesContainer}
              >
                {cat.subCategories.map((sub, idx) => (
                  <TouchableOpacity
                    key={idx}
                    style={[styles.subCatChip, { backgroundColor: isDarkMode ? '#2A2A2A' : '#F0F0F0', borderColor: isDarkMode ? '#444' : '#E0E0E0' }]}
                    onPress={() => {
                      AsyncStorage.setItem('@last_visited_category', cat.title);
                      setLastVisited(cat.title);
                      navigation.navigate('Products', { category: cat.title, subCategory: sub });
                    }}
                  >
                    <View style={[styles.chipDot, { backgroundColor: themeColors.text }]} />
                    <Text style={[styles.subCatText, { color: themeColors.text }]}>{sub}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          ))}
        </View>

        {/* Bottom Brand Message */}
        <View style={[styles.brandFooter, { borderTopColor: themeColors.border, borderTopWidth: StyleSheet.hairlineWidth }]}>
          <MaterialCommunityIcons name="diamond-stone" size={32} color={themeColors.text} style={{ marginBottom: 15 }} />
          <Text style={[styles.brandFooterTitle, { color: themeColors.text }]}>THE LUXURY ATELIER</Text>
          <Text style={[styles.brandFooterDesc, { color: themeColors.subText }]}>
            Discover the epitome of elegance. Our curated collections bring the finest craftsmanship directly to your wardrobe.
          </Text>
          <View style={styles.footerLinks}>
            <Text style={[styles.footerLink, { color: themeColors.text }]}>ABOUT US</Text>
            <Text style={[styles.footerDot, { color: themeColors.subText }]}>•</Text>
            <Text style={[styles.footerLink, { color: themeColors.text }]}>CONTACT</Text>
            <Text style={[styles.footerDot, { color: themeColors.subText }]}>•</Text>
            <Text style={[styles.footerLink, { color: themeColors.text }]}>TERMS</Text>
          </View>
          <Text style={[styles.brandFooterSub, { color: themeColors.subText }]}>© 2024 ATELIER. ALL RIGHTS RESERVED.</Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 20,
    fontSize: 12,
    fontFamily: 'serif',
    letterSpacing: 4,
    textTransform: 'uppercase',
  },
  headerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 15 : 50,
    paddingBottom: 15,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(150,150,150,0.2)',
  },
  headerLeft: {
    flex: 1,
  },
  welcomeGreeting: {
    fontSize: 9,
    letterSpacing: 2,
    marginBottom: 2,
  },
  welcomeName: {
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  brandLogo: {
    fontFamily: 'serif',
    fontSize: 20,
    letterSpacing: 4,
    flex: 1.2,
    textAlign: 'center',
  },
  headerIcons: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  iconButton: {
    marginLeft: 15,
  },
  cartBadge: {
    position: 'absolute',
    right: -8,
    top: -6,
    backgroundColor: '#000',
    borderWidth: 1,
    borderColor: '#FFF',
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartBadgeText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: 'bold',
  },
  lastVisitedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    padding: 15,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 30,
  },
  lastVisitedLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lastVisitedText: {
    marginLeft: 10,
    fontSize: 12,
    letterSpacing: 0.5,
  },
  lastVisitedRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lastVisitedHighlight: {
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginRight: 5,
    textTransform: 'uppercase',
  },
  categoriesContainer: {
    paddingHorizontal: 0, // Edge-to-edge
  },
  categoryWrapper: {
    marginBottom: 40,
  },
  categoryImage: {
    width: width,
    height: 450, // Tall, editorial style images
    justifyContent: 'flex-end',
  },
  imageStyle: {
    borderRadius: 0,
  },
  gradientOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.25)', // Subtle darkening
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 40,
  },
  saleBadge: {
    position: 'absolute',
    top: 30,
    left: 20,
    backgroundColor: '#8B0000',
    paddingHorizontal: 15,
    paddingVertical: 6,
  },
  saleBadgeText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 10,
    letterSpacing: 2,
  },
  categoryTitle: {
    color: '#FFF',
    fontSize: 34,
    fontFamily: 'serif',
    fontWeight: '300',
    letterSpacing: 10,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.4)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 8,
    marginBottom: 10,
    paddingHorizontal: 20,
  },
  shopNowText: {
    color: '#FFF',
    fontSize: 12,
    letterSpacing: 4,
    fontWeight: '600',
  },
  subCategoriesContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  subCatChip: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginRight: 12,
    borderRadius: 25,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 3,
  },
  chipDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginRight: 8,
  },
  subCatText: {
    fontSize: 11,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  brandFooter: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 30,
    marginTop: 20,
    backgroundColor: 'transparent',
  },
  brandFooterTitle: {
    fontFamily: 'serif',
    fontSize: 20,
    letterSpacing: 6,
    marginBottom: 15,
    textAlign: 'center',
  },
  brandFooterDesc: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 20,
    letterSpacing: 0.5,
    marginBottom: 30,
  },
  footerLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
  },
  footerLink: {
    fontSize: 10,
    letterSpacing: 2,
    fontWeight: '600',
  },
  footerDot: {
    marginHorizontal: 15,
    fontSize: 10,
  },
  brandFooterSub: {
    fontSize: 9,
    letterSpacing: 3,
    opacity: 0.5,
  }
});