import React, { useContext, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, StyleSheet, ScrollView, SafeAreaView, ActivityIndicator, KeyboardAvoidingView, Platform, Alert, StatusBar } from 'react-native';
import { Formik } from 'formik';
import { collection, addDoc, doc, setDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { AppContext } from '../context/AppContext';
import { colors } from '../styles/globalStyles';
import { Ionicons } from '@expo/vector-icons';

export default function CheckoutScreen({ navigation }) {
  const { user, cart, setCart, isDarkMode } = useContext(AppContext);
  const [modalVisible, setModalVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [invoiceId, setInvoiceId] = useState('');

  const themeColors = {
    bg: isDarkMode ? colors.backgroundDark : colors.backgroundLight,
    text: isDarkMode ? colors.textLight : colors.textDark,
    cardBg: isDarkMode ? '#1E1E1E' : '#FFFFFF',
    subText: isDarkMode ? '#A0A0A0' : '#757575',
    accent: colors.accent,
    border: isDarkMode ? '#333333' : '#E0E0E0'
  };

  const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shippingFee = totalPrice > 0 ? 250 : 0; // Flat shipping rate
  const finalTotal = totalPrice + shippingFee;

  const clearCartInFirebase = async () => {
    if (user?.email) {
      try {
        const cartRef = doc(db, 'carts', user.email.toLowerCase());
        await setDoc(cartRef, { items: [] }, { merge: true });
      } catch (error) {
        console.error("Error clearing cart:", error);
      }
    }
  };

  const placeOrder = async (values) => {
    if (!values.name || !values.address || !values.phone) {
      return; 
    }
    
    setIsSubmitting(true);
    try {
      const generatedInvoiceId = `INV-${Math.floor(Math.random() * 1000000)}`;
      setInvoiceId(generatedInvoiceId);
      
      // Auto-generate invoice and store in Firebase 
      await addDoc(collection(db, "orders"), {
        invoiceId: generatedInvoiceId,
        userEmail: user?.email || 'guest',
        name: values.name,
        phone: values.phone,
        address: values.address,
        items: cart,
        subTotal: totalPrice,
        shippingFee: shippingFee,
        totalPrice: finalTotal,
        date: new Date().toISOString(),
        status: 'Processing'
      });

      setCart([]); 
      await clearCartInFirebase();
      setModalVisible(true);
    } catch (error) {
      console.error("Error placing order: ", error);
      Alert.alert("Error", "Failed to place order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: themeColors.bg }}>
      
      <View style={[styles.header, { borderBottomColor: themeColors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={themeColors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: themeColors.text }]}>CHECKOUT</Text>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          
          {/* Order Summary */}
          <View style={[styles.section, { backgroundColor: themeColors.cardBg, borderColor: themeColors.border }]}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>ORDER SUMMARY</Text>
            {cart.map((item, index) => (
              <View key={index} style={styles.summaryItem}>
                <Text style={[styles.summaryItemName, { color: themeColors.text }]} numberOfLines={1}>
                  {item.quantity}x {item.name}
                </Text>
                <Text style={[styles.summaryItemPrice, { color: themeColors.text }]}>
                  PKR {item.price * item.quantity}
                </Text>
              </View>
            ))}
            
            <View style={[styles.divider, { backgroundColor: themeColors.border }]} />
            
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: themeColors.subText }]}>Subtotal</Text>
              <Text style={[styles.summaryValue, { color: themeColors.text }]}>PKR {totalPrice}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: themeColors.subText }]}>Shipping</Text>
              <Text style={[styles.summaryValue, { color: themeColors.text }]}>PKR {shippingFee}</Text>
            </View>
            <View style={[styles.totalRow, { borderTopColor: themeColors.border }]}>
              <Text style={[styles.totalLabel, { color: themeColors.text }]}>TOTAL</Text>
              <Text style={[styles.totalValue, { color: themeColors.text }]}>PKR {finalTotal}</Text>
            </View>
          </View>

          {/* Shipping Form */}
          <Formik
            initialValues={{ name: '', phone: '', address: '' }}
            onSubmit={values => placeOrder(values)}
            validate={values => {
              const errors = {};
              if (!values.name) {
                errors.name = 'Required';
              }
              
              if (!values.phone) {
                errors.phone = 'Required';
              } else {
                const digitsOnly = values.phone.replace(/[^0-9]/g, '');
                if (digitsOnly.length < 11 || digitsOnly.length > 15) {
                  errors.phone = 'Please enter a valid phone number (11-15 digits)';
                }
              }
              
              if (!values.address) {
                errors.address = 'Required';
              } else if (values.address.trim().length < 10) {
                errors.address = 'Address is too short. Please provide complete details.';
              }
              return errors;
            }}
          >
            {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
              <View style={[styles.section, { backgroundColor: themeColors.cardBg, borderColor: themeColors.border, marginBottom: 40 }]}>
                <Text style={[styles.sectionTitle, { color: themeColors.text }]}>SHIPPING DETAILS</Text>
                
                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: themeColors.subText }]}>Full Name</Text>
                  <TextInput
                    style={[styles.inputField, { color: themeColors.text, borderBottomColor: touched.name && errors.name ? 'red' : themeColors.border }]}
                    placeholder="e.g. Jane Doe"
                    placeholderTextColor={themeColors.border}
                    onChangeText={handleChange('name')}
                    onBlur={handleBlur('name')}
                    value={values.name}
                  />
                  {touched.name && errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: themeColors.subText }]}>Phone Number</Text>
                  <TextInput
                    style={[styles.inputField, { color: themeColors.text, borderBottomColor: touched.phone && errors.phone ? 'red' : themeColors.border }]}
                    placeholder="e.g. 0300 1234567"
                    placeholderTextColor={themeColors.border}
                    keyboardType="phone-pad"
                    onChangeText={handleChange('phone')}
                    onBlur={handleBlur('phone')}
                    value={values.phone}
                  />
                  {touched.phone && errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: themeColors.subText }]}>Delivery Address</Text>
                  <TextInput
                    style={[styles.inputField, { color: themeColors.text, borderBottomColor: touched.address && errors.address ? 'red' : themeColors.border, height: 80, textAlignVertical: 'top', paddingTop: 10 }]}
                    placeholder="Street, City, Province"
                    placeholderTextColor={themeColors.border}
                    multiline
                    numberOfLines={3}
                    onChangeText={handleChange('address')}
                    onBlur={handleBlur('address')}
                    value={values.address}
                  />
                  {touched.address && errors.address && <Text style={styles.errorText}>{errors.address}</Text>}
                </View>

                <TouchableOpacity 
                  style={[styles.placeOrderBtn, { backgroundColor: themeColors.text, opacity: isSubmitting || cart.length === 0 ? 0.7 : 1 }]} 
                  onPress={handleSubmit}
                  disabled={isSubmitting || cart.length === 0}
                >
                  {isSubmitting ? (
                    <ActivityIndicator color={themeColors.bg} />
                  ) : (
                    <Text style={[styles.placeOrderText, { color: themeColors.bg }]}>PLACE ORDER • PKR {finalTotal}</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </Formik>

        </ScrollView>
      </KeyboardAvoidingView>

      {/* Success Modal  */}
      <Modal transparent={true} visible={modalVisible} animationType="fade">
        <View style={styles.modalBackground}>
          <View style={[styles.modalContainer, { backgroundColor: themeColors.cardBg }]}>
            <View style={styles.iconCircle}>
              <Ionicons name="checkmark" size={40} color="#FFF" />
            </View>
            
            <Text style={[styles.modalTitle, { color: themeColors.text }]}>ORDER PLACED</Text>
            <Text style={[styles.modalSub, { color: themeColors.subText }]}>
              Successfully placed. Your invoice ID is {"\n"}<Text style={{fontWeight:'bold', color:themeColors.text}}>{invoiceId}</Text>.
            </Text>

            <TouchableOpacity 
              style={[styles.modalBtn, { backgroundColor: themeColors.text }]} 
              onPress={() => {
                setModalVisible(false);
                navigation.reset({
                  index: 0,
                  routes: [{ name: 'Main' }],
                });
              }}
            >
              <Text style={[styles.modalBtnText, { color: themeColors.bg }]}>BACK TO HOME</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 15 : 15,
    borderBottomWidth: 1,
  },
  backBtn: {
    padding: 5,
    marginLeft: -5,
  },
  headerTitle: {
    fontFamily: 'serif',
    fontSize: 18,
    letterSpacing: 4,
  },
  scrollContent: {
    padding: 15,
  },
  section: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 20,
    marginBottom: 15,
  },
  sectionTitle: {
    fontFamily: 'serif',
    fontSize: 14,
    letterSpacing: 2,
    marginBottom: 20,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryItemName: {
    flex: 1,
    fontSize: 14,
    paddingRight: 10,
  },
  summaryItemPrice: {
    fontSize: 14,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    marginVertical: 15,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 15,
    borderTopWidth: 1,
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
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 5,
  },
  inputField: {
    borderBottomWidth: 1,
    paddingVertical: 10,
    fontSize: 15,
  },
  errorText: {
    color: 'red',
    fontSize: 10,
    marginTop: 5,
    textTransform: 'uppercase',
  },
  placeOrderBtn: {
    paddingVertical: 18,
    alignItems: 'center',
    borderRadius: 4,
    marginTop: 10,
  },
  placeOrderText: {
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  modalBackground: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: 'rgba(0,0,0,0.6)' 
  },
  modalContainer: { 
    width: '85%', 
    padding: 30, 
    borderRadius: 8, 
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontFamily: 'serif',
    fontSize: 22,
    letterSpacing: 2,
    marginBottom: 10,
    textAlign: 'center',
  },
  modalSub: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 30,
  },
  modalBtn: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 4,
    alignItems: 'center',
  },
  modalBtnText: {
    fontSize: 13,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  viewOrdersText: {
    fontSize: 12,
    letterSpacing: 1,
    textDecorationLine: 'underline',
  }
});