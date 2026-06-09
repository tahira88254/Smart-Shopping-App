import React, { useState, useEffect, useContext } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, Image, StyleSheet, SafeAreaView, ActivityIndicator, StatusBar, Platform } from 'react-native';
import { AppContext } from '../context/AppContext';
import { globalStyles, colors } from '../styles/globalStyles';
import { Ionicons, Feather } from '@expo/vector-icons';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

export default function CartScreen({ navigation }) {
  const { cart, setCart, user, isDarkMode } = useContext(AppContext);
  const [loading, setLoading] = useState(true);

  const themeColors = {
    bg: isDarkMode ? colors.backgroundDark : colors.backgroundLight,
    text: isDarkMode ? colors.textLight : colors.textDark,
    cardBg: isDarkMode ? '#1E1E1E' : '#FFFFFF',
    subText: isDarkMode ? '#A0A0A0' : '#757575',
    accent: colors.accent,
    border: isDarkMode ? '#333333' : '#E0E0E0'
  };

  // Fetch cart items from Firebase
  useEffect(() => {
    const fetchCartFromFirebase = async () => {
      if (user?.email) {
        try {
          const cartRef = doc(db, 'carts', user.email.toLowerCase());
          const cartSnap = await getDoc(cartRef);
          if (cartSnap.exists()) {
            setCart(cartSnap.data().items || []);
          }
        } catch (error) {
          console.error("Error fetching cart:", error);
        }
      }
      setLoading(false);
    };
    
    fetchCartFromFirebase();
  }, [user]);

  // Save cart to Firebase
  const syncCartToFirebase = async (newCart) => {
    if (user?.email) {
      try {
        const cartRef = doc(db, 'carts', user.email.toLowerCase());
        await setDoc(cartRef, { items: newCart }, { merge: true });
      } catch (error) {
        console.error("Error syncing cart:", error);
      }
    }
  };

  // Update Quantity Feature 
  const updateQuantity = (index, delta) => {
    const newCart = [...cart];
    newCart[index].quantity += delta;
    if (newCart[index].quantity <= 0) {
      newCart.splice(index, 1); // Remove item if quantity is 0 
    }
    setCart(newCart);
    syncCartToFirebase(newCart);
  };

  const removeItem = (index) => {
    Alert.alert(
      "Remove Item",
      "Are you sure you want to remove this item from your bag?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Remove", 
          onPress: () => {
            const newCart = [...cart];
            newCart.splice(index, 1);
            setCart(newCart);
            syncCartToFirebase(newCart);
          },
          style: "destructive"
        }
      ]
    );
  };

  const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const renderItem = ({ item, index }) => (
    <View style={[styles.cartItem, { backgroundColor: themeColors.cardBg, borderColor: themeColors.border }]}>
      <Image 
        source={{ uri: item.imageUrl || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=500&q=80' }} 
        style={styles.itemImage} 
      />
      
      <View style={styles.itemDetails}>
        <View style={styles.itemHeader}>
          <Text style={[styles.itemName, { color: themeColors.text }]} numberOfLines={2}>{item.name}</Text>
          <TouchableOpacity onPress={() => removeItem(index)} style={styles.removeButton}>
            <Ionicons name="close-outline" size={24} color={themeColors.subText} />
          </TouchableOpacity>
        </View>
        
        <Text style={[styles.itemPrice, { color: themeColors.text }]}>PKR {item.price}</Text>
        
        <View style={styles.quantityContainer}>
          <TouchableOpacity 
            style={[styles.qtyBtn, { borderColor: themeColors.border }]} 
            onPress={() => updateQuantity(index, -1)}
          >
            <Feather name="minus" size={16} color={themeColors.text} />
          </TouchableOpacity>
          <Text style={[styles.qtyText, { color: themeColors.text }]}>{item.quantity}</Text>
          <TouchableOpacity 
            style={[styles.qtyBtn, { borderColor: themeColors.border }]} 
            onPress={() => updateQuantity(index, 1)}
          >
            <Feather name="plus" size={16} color={themeColors.text} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: themeColors.bg }]}>
        <ActivityIndicator size="large" color={themeColors.accent} />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: themeColors.bg }}>
      
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: themeColors.border }]}>
        <Text style={[styles.headerTitle, { color: themeColors.text }]}>SHOPPING BAG</Text>
        <Text style={[styles.headerSub, { color: themeColors.subText }]}>{cart.length} ITEMS</Text>
      </View>

      {cart.length === 0 ? (
        <View style={styles.centerContainer}>
          <Ionicons name="bag-handle-outline" size={64} color={themeColors.subText} style={{ marginBottom: 20 }} />
          <Text style={[styles.emptyText, { color: themeColors.text }]}>Your bag is empty.</Text>
          <Text style={[styles.emptySubText, { color: themeColors.subText }]}>Discover our latest collections.</Text>
          <TouchableOpacity 
            style={[styles.continueShoppingBtn, { borderColor: themeColors.text }]}
            onPress={() => navigation.navigate('Products')}
          >
            <Text style={[styles.continueShoppingText, { color: themeColors.text }]}>CONTINUE SHOPPING</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList 
            data={cart}
            keyExtractor={(item, index) => index.toString()}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
          
          <View style={[styles.footer, { backgroundColor: themeColors.bg, borderTopColor: themeColors.border }]}>
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: themeColors.subText }]}>Subtotal</Text>
              <Text style={[styles.summaryValue, { color: themeColors.text }]}>PKR {totalPrice.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: themeColors.subText }]}>Shipping</Text>
              <Text style={[styles.summaryValue, { color: themeColors.text }]}>Calculated at checkout</Text>
            </View>
            <View style={[styles.totalRow, { borderTopColor: themeColors.border }]}>
              <Text style={[styles.totalLabel, { color: themeColors.text }]}>TOTAL</Text>
              <Text style={[styles.totalValue, { color: themeColors.text }]}>PKR {totalPrice.toFixed(2)}</Text>
            </View>

            <TouchableOpacity 
              style={[styles.checkoutBtn, { backgroundColor: themeColors.text }]} 
              onPress={() => navigation.navigate('Checkout')}
            >
              <Text style={[styles.checkoutBtnText, { color: themeColors.bg }]}>PROCEED TO CHECKOUT</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 20 : 20,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontFamily: 'serif',
    fontSize: 20,
    letterSpacing: 4,
    fontWeight: '300',
    marginBottom: 4,
  },
  headerSub: {
    fontSize: 12,
    letterSpacing: 1,
  },
  emptyText: {
    fontFamily: 'serif',
    fontSize: 22,
    marginBottom: 10,
  },
  emptySubText: {
    fontSize: 14,
    marginBottom: 30,
  },
  continueShoppingBtn: {
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 4,
  },
  continueShoppingText: {
    fontSize: 12,
    letterSpacing: 2,
    fontWeight: '600',
  },
  listContent: {
    padding: 15,
    paddingBottom: 30,
  },
  cartItem: {
    flexDirection: 'row',
    marginBottom: 15,
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
    padding: 10,
  },
  itemImage: {
    width: 90,
    height: 120,
    borderRadius: 4,
    resizeMode: 'cover',
  },
  itemDetails: {
    flex: 1,
    marginLeft: 15,
    justifyContent: 'space-between',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  itemName: {
    fontFamily: 'serif',
    fontSize: 15,
    flex: 1,
    paddingRight: 10,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  removeButton: {
    padding: 2,
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 5,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
  },
  qtyBtn: {
    width: 32,
    height: 32,
    borderWidth: 1,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyText: {
    fontSize: 16,
    width: 40,
    textAlign: 'center',
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 14,
  },
  summaryValue: {
    fontSize: 14,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 15,
    borderTopWidth: 1,
    marginBottom: 20,
  },
  totalLabel: {
    fontFamily: 'serif',
    fontSize: 16,
    letterSpacing: 2,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  checkoutBtn: {
    paddingVertical: 18,
    alignItems: 'center',
    borderRadius: 4,
  },
  checkoutBtnText: {
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 2,
  }
});