import React, { useState, useEffect, useContext } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, TextInput, Alert, Image,
  StyleSheet, Modal, ActivityIndicator, SafeAreaView, Dimensions, KeyboardAvoidingView, Platform, ScrollView, StatusBar
} from 'react-native';
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { AppContext } from '../context/AppContext';
import { globalStyles, colors } from '../styles/globalStyles';
import { Ionicons, MaterialIcons, Feather } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
const cardWidth = (width - 40) / 2; // 2 columns with padding

export default function ProductListingScreen({ route }) {
  const { isAdmin, setCart, cart, isDarkMode } = useContext(AppContext);
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Get navigation params for filtering
  const categoryFilter = route?.params?.category || null;
  const subCategoryFilter = route?.params?.subCategory || null;

  // Admin Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Form State
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [category, setCategory] = useState('');
  const [subCategory, setSubCategory] = useState('');
  const [stockStatus, setStockStatus] = useState('In Stock');

  const themeColors = {
    bg: isDarkMode ? colors.backgroundDark : colors.backgroundLight,
    text: isDarkMode ? colors.textLight : colors.textDark,
    cardBg: isDarkMode ? '#1E1E1E' : '#FFFFFF',
    subText: isDarkMode ? '#A0A0A0' : '#757575',
    accent: colors.accent,
    border: isDarkMode ? '#333333' : '#E0E0E0'
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const querySnapshot = await getDocs(collection(db, "products"));
      const productsList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setProducts(productsList);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const openAddModal = () => {
    setEditingId(null);
    setName('');
    setPrice('');
    setImageUrl('');
    // Auto-fill based on where the admin currently is
    setCategory(categoryFilter || '');
    setSubCategory(subCategoryFilter || '');
    setStockStatus('In Stock');
    setModalVisible(true);
  };

  const openEditModal = (product) => {
    setEditingId(product.id);
    setName(product.name);
    setPrice(product.price ? product.price.toString() : '');
    setImageUrl(product.imageUrl || '');
    setCategory(product.category || '');
    setSubCategory(product.subCategory || '');
    setStockStatus(product.stockStatus || 'In Stock');
    setModalVisible(true);
  };

  const handleSaveProduct = async () => {
    if (!name || !price || !category) {
      return Alert.alert("Required", "Please provide a name, price, and category.");
    }

    try {
      const productData = {
        name,
        price: parseFloat(price),
        imageUrl: imageUrl || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=500&q=80',
        category: category.toUpperCase().trim(), // Normalize category string
        subCategory: subCategory.trim(),
        stockStatus: stockStatus || 'In Stock'
      };

      if (editingId) {
        await updateDoc(doc(db, "products", editingId), productData);
        Alert.alert("Success", "Product updated successfully.");
      } else {
        await addDoc(collection(db, "products"), productData);
        Alert.alert("Success", "Product added successfully.");
      }

      setModalVisible(false);
      fetchProducts();
    } catch (error) {
      Alert.alert("Error", "Failed to save product.");
      console.error(error);
    }
  };

  const confirmDelete = (id) => {
    Alert.alert(
      "Delete Product",
      "Are you sure you want to remove this item?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", onPress: () => deleteProduct(id), style: "destructive" }
      ]
    );
  };

  const deleteProduct = async (id) => {
    try {
      await deleteDoc(doc(db, "products", id));
      fetchProducts();
    } catch (error) {
      Alert.alert("Error", "Could not delete product");
    }
  };

  const addToCart = (product) => {
    if (product.stockStatus === 'Out of Stock') {
      return Alert.alert("Unavailable", "This item is currently out of stock.");
    }
    setCart([...cart, { ...product, quantity: 1 }]);
    Alert.alert("Added to Bag", `${product.name} is now in your cart.`);
  };

  // Advanced Filtering Logic
  const filteredProducts = products.filter(p => {
    // 1. Search Query Match
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());

    // 2. Category Match (if navigating from a specific category)
    let matchesCategory = true;
    if (categoryFilter) {
      matchesCategory = p.category && p.category.toUpperCase() === categoryFilter.toUpperCase();
    }

    // 3. Subcategory Match (if navigating from a specific subcategory)
    let matchesSubCategory = true;
    if (subCategoryFilter) {
      matchesSubCategory = p.subCategory && p.subCategory.toLowerCase() === subCategoryFilter.toLowerCase();
    }

    return matchesSearch && matchesCategory && matchesSubCategory;
  });

  const renderProduct = ({ item }) => {
    const isOutOfStock = item.stockStatus === 'Out of Stock';

    return (
      <View style={[styles.productCard, { backgroundColor: themeColors.cardBg, borderColor: themeColors.border }]}>
        <TouchableOpacity activeOpacity={0.9} onPress={() => !isAdmin && addToCart(item)}>
          <View>
            <Image
              source={{ uri: item.imageUrl || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=500&q=80' }}
              style={[styles.productImage, isOutOfStock && { opacity: 0.6 }]}
            />
            {isOutOfStock && (
              <View style={styles.outOfStockOverlay}>
                <Text style={styles.outOfStockText}>SOLD OUT</Text>
              </View>
            )}
            {!isOutOfStock && !isAdmin && (
              <TouchableOpacity style={styles.addToCartQuickBtn} onPress={() => addToCart(item)}>
                <Ionicons name="bag-add" size={20} color="#FFF" />
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.productInfo}>
            <Text style={[styles.productName, { color: themeColors.text }]} numberOfLines={1}>{item.name}</Text>
            <Text style={[styles.productPrice, { color: themeColors.subText }]}>PKR {item.price}</Text>

            {isAdmin ? (
              <View style={styles.adminActions}>
                <TouchableOpacity style={[styles.adminBtn, { backgroundColor: '#333' }]} onPress={() => openEditModal(item)}>
                  <Feather name="edit-2" size={14} color="#FFF" />
                  <Text style={styles.adminBtnText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.adminBtn, { backgroundColor: '#8B0000' }]} onPress={() => confirmDelete(item.id)}>
                  <Feather name="trash-2" size={14} color="#FFF" />
                  <Text style={styles.adminBtnText}>Delete</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <Text style={[
                styles.stockStatus,
                { color: isOutOfStock ? '#8B0000' : themeColors.accent }
              ]}>
                {item.stockStatus || 'In Stock'}
              </Text>
            )}
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  const renderAdminModal = () => (
    <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setModalVisible(false)}>
      <SafeAreaView style={[styles.modalContainer, { backgroundColor: themeColors.bg }]}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
          <View style={[styles.modalHeader, { borderBottomColor: themeColors.border }]}>
            <Text style={[styles.modalTitle, { color: themeColors.text }]}>{editingId ? 'Edit Product' : 'Add New Product'}</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Ionicons name="close" size={28} color={themeColors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <Text style={[styles.inputLabel, { color: themeColors.text }]}>Product Name *</Text>
            <TextInput
              style={[styles.inputField, { color: themeColors.text, borderColor: themeColors.border, backgroundColor: themeColors.cardBg }]}
              placeholder="e.g. Silk Embroidered Dress"
              placeholderTextColor={themeColors.subText}
              value={name}
              onChangeText={setName}
            />

            <Text style={[styles.inputLabel, { color: themeColors.text }]}>Price (PKR) *</Text>
            <TextInput
              style={[styles.inputField, { color: themeColors.text, borderColor: themeColors.border, backgroundColor: themeColors.cardBg }]}
              placeholder="e.g. 5500"
              placeholderTextColor={themeColors.subText}
              keyboardType="numeric"
              value={price}
              onChangeText={setPrice}
            />

            <Text style={[styles.inputLabel, { color: themeColors.text }]}>Category *</Text>
            <TextInput
              style={[styles.inputField, { color: themeColors.text, borderColor: themeColors.border, backgroundColor: themeColors.cardBg }]}
              placeholder="e.g. WOMEN, MEN, FRAGRANCE"
              placeholderTextColor={themeColors.subText}
              value={category}
              onChangeText={setCategory}
              autoCapitalize="characters"
            />

            <Text style={[styles.inputLabel, { color: themeColors.text }]}>Sub-Category</Text>
            <TextInput
              style={[styles.inputField, { color: themeColors.text, borderColor: themeColors.border, backgroundColor: themeColors.cardBg }]}
              placeholder="e.g. Summer, Stitch, Male"
              placeholderTextColor={themeColors.subText}
              value={subCategory}
              onChangeText={setSubCategory}
            />

            <Text style={[styles.inputLabel, { color: themeColors.text }]}>Image URL</Text>
            <TextInput
              style={[styles.inputField, { color: themeColors.text, borderColor: themeColors.border, backgroundColor: themeColors.cardBg }]}
              placeholder="https://..."
              placeholderTextColor={themeColors.subText}
              value={imageUrl}
              onChangeText={setImageUrl}
            />

            <Text style={[styles.inputLabel, { color: themeColors.text }]}>Stock Status</Text>
            <View style={styles.stockOptions}>
              <TouchableOpacity
                style={[styles.stockBtn, stockStatus === 'In Stock' ? { backgroundColor: themeColors.text } : { borderColor: themeColors.border }]}
                onPress={() => setStockStatus('In Stock')}
              >
                <Text style={{ color: stockStatus === 'In Stock' ? themeColors.bg : themeColors.text }}>In Stock</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.stockBtn, stockStatus === 'Out of Stock' ? { backgroundColor: themeColors.text } : { borderColor: themeColors.border }]}
                onPress={() => setStockStatus('Out of Stock')}
              >
                <Text style={{ color: stockStatus === 'Out of Stock' ? themeColors.bg : themeColors.text }}>Out of Stock</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={[styles.saveButton, { backgroundColor: themeColors.accent }]} onPress={handleSaveProduct}>
              <Text style={styles.saveButtonText}>{editingId ? 'UPDATE PRODUCT' : 'PUBLISH PRODUCT'}</Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );

  // Dynamic Heading based on current category filters
  let pageTitle = 'THE COLLECTION';
  if (subCategoryFilter) pageTitle = subCategoryFilter.toUpperCase();
  else if (categoryFilter) pageTitle = categoryFilter.toUpperCase();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: themeColors.bg }}>

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: themeColors.border }]}>
        <Text style={[styles.headerTitle, { color: themeColors.text }]}>{pageTitle}</Text>
        {isAdmin && (
          <TouchableOpacity style={styles.headerAddBtn} onPress={openAddModal}>
            <Ionicons name="add" size={24} color={themeColors.bg} />
          </TouchableOpacity>
        )}
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={themeColors.subText} style={styles.searchIcon} />
        <TextInput
          style={[styles.searchInput, { color: themeColors.text, backgroundColor: themeColors.cardBg, borderColor: themeColors.border }]}
          placeholder="Search products..."
          placeholderTextColor={themeColors.subText}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Product List */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={themeColors.accent} />
        </View>
      ) : filteredProducts.length === 0 ? (
        <View style={styles.centerContainer}>
          <MaterialIcons name="inventory" size={60} color={themeColors.subText} />
          <Text style={[styles.emptyText, { color: themeColors.subText }]}>NO PRODUCTS FOUND.</Text>
        </View>
      ) : (
        <FlatList
          data={filteredProducts}
          keyExtractor={item => item.id}
          renderItem={renderProduct}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={styles.row}
        />
      )}

      {/* Admin Modal */}
      {isAdmin && renderAdminModal()}

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 15,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 15 : 15,
    borderBottomWidth: 1,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontFamily: 'serif',
    fontSize: 20,
    letterSpacing: 4,
    fontWeight: '300',
  },
  headerAddBtn: {
    position: 'absolute',
    right: 20,
    bottom: 12,
    backgroundColor: colors.textDark,
    borderRadius: 20,
    padding: 4,
  },
  searchContainer: {
    paddingHorizontal: 15,
    paddingVertical: 15,
    position: 'relative',
  },
  searchIcon: {
    position: 'absolute',
    left: 25,
    top: 27,
    zIndex: 1,
  },
  searchInput: {
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    paddingLeft: 40,
    paddingRight: 15,
    fontSize: 14,
    letterSpacing: 0.5,
  },
  listContent: {
    paddingHorizontal: 10,
    paddingBottom: 40,
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: 5,
  },
  productCard: {
    width: cardWidth,
    marginBottom: 20,
    borderWidth: 0.5,
    borderRadius: 8,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  productImage: {
    width: '100%',
    height: cardWidth * 1.4, // elegant tall aspect ratio
    resizeMode: 'cover',
  },
  addToCartQuickBtn: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.7)',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  outOfStockOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  outOfStockText: {
    color: '#000',
    fontWeight: 'bold',
    letterSpacing: 2,
    fontSize: 12,
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  productInfo: {
    padding: 12,
  },
  productName: {
    fontFamily: 'serif',
    fontSize: 13,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  productPrice: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  stockStatus: {
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '500',
  },
  adminActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  adminBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 4,
    flex: 0.48,
  },
  adminBtnText: {
    color: '#FFF',
    fontSize: 10,
    marginLeft: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: 'serif',
    marginTop: 15,
    letterSpacing: 2,
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontFamily: 'serif',
    fontSize: 18,
    letterSpacing: 2,
  },
  modalContent: {
    padding: 20,
  },
  inputLabel: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 15,
  },
  inputField: {
    borderWidth: 1,
    borderRadius: 4,
    padding: 14,
    fontSize: 15,
  },
  stockOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
    marginBottom: 30,
  },
  stockBtn: {
    flex: 0.48,
    borderWidth: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 4,
  },
  saveButton: {
    paddingVertical: 16,
    borderRadius: 4,
    alignItems: 'center',
    marginBottom: 40,
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 2,
  }
});