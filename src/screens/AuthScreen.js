import React, { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ImageBackground, StyleSheet, StatusBar, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { auth } from '../config/firebase'; 
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth'; 
import { AppContext } from '../context/AppContext';
import { Ionicons, Feather } from '@expo/vector-icons';

export default function AuthScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { loginContext } = useContext(AppContext);

  const handleAuth = async () => {
    if (!email || !password) {
      return Alert.alert("Required", "Please enter both email and password.");
    }
    if (!email.includes('@')) {
      return Alert.alert("Invalid Email", "Email must contain the '@' symbol.");
    }
    if (password.length < 6) {
      return Alert.alert("Weak Password", "Password must be at least 6 characters long.");
    }

    setIsLoading(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
        loginContext({ email: email.toLowerCase() });
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
        Alert.alert("Success", "Account created successfully!");
        loginContext({ email: email.toLowerCase() });
      }
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') {
        Alert.alert("Already Registered", "This user has already been registered. Please login instead.");
      } else if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
        Alert.alert("Login Failed", "Incorrect email or password.");
      } else {
        Alert.alert("Error", error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      <ImageBackground 
        source={{ uri: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1200&auto=format&fit=crop' }} 
        style={styles.backgroundImage}
      >
        <View style={styles.overlay}>
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
              
              <View style={styles.headerContainer}>
                <Text style={styles.brandTitle}>ATELIER</Text>
                <Text style={styles.brandSubtitle}>SMART SHOPPING</Text>
              </View>

              <View style={styles.formContainer}>
                <Text style={styles.formTitle}>{isLogin ? 'WELCOME BACK' : 'CREATE ACCOUNT'}</Text>
                <Text style={styles.formSubtitle}>
                  {isLogin ? 'Sign in to access your premium collections.' : 'Join us to discover the latest trends.'}
                </Text>

                <View style={styles.inputContainer}>
                  <Feather name="mail" size={20} color="#FFF" style={styles.inputIcon} />
                  <TextInput 
                    style={styles.input}
                    placeholder="Email Address"
                    placeholderTextColor="rgba(255,255,255,0.6)"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Feather name="lock" size={20} color="#FFF" style={styles.inputIcon} />
                  <TextInput 
                    style={styles.input}
                    placeholder="Password"
                    placeholderTextColor="rgba(255,255,255,0.6)"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                    <Ionicons name={showPassword ? "eye-outline" : "eye-off-outline"} size={20} color="rgba(255,255,255,0.6)" />
                  </TouchableOpacity>
                </View>

                <TouchableOpacity 
                  style={styles.authButton} 
                  onPress={handleAuth}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <ActivityIndicator color="#000" />
                  ) : (
                    <Text style={styles.authButtonText}>{isLogin ? 'SIGN IN' : 'SIGN UP'}</Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity onPress={() => setIsLogin(!isLogin)} style={styles.switchButton}>
                  <Text style={styles.switchText}>
                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                    <Text style={styles.switchTextBold}>{isLogin ? "Sign Up" : "Sign In"}</Text>
                  </Text>
                </TouchableOpacity>
                
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)', // Dark gradient overlay effect
    justifyContent: 'center',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 25,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 60,
    marginTop: Platform.OS === 'android' ? StatusBar.currentHeight + 40 : 40,
  },
  brandTitle: {
    fontFamily: 'serif',
    fontSize: 42,
    color: '#FFF',
    letterSpacing: 8,
    fontWeight: '300',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  brandSubtitle: {
    fontSize: 12,
    color: '#FFF',
    letterSpacing: 4,
    marginTop: 5,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  formContainer: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    padding: 25,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  formTitle: {
    fontFamily: 'serif',
    fontSize: 22,
    color: '#FFF',
    letterSpacing: 2,
    marginBottom: 8,
  },
  formSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 30,
    lineHeight: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.5)',
    marginBottom: 25,
    paddingBottom: 8,
  },
  inputIcon: {
    marginRight: 15,
  },
  input: {
    flex: 1,
    color: '#FFF',
    fontSize: 16,
    paddingVertical: 5,
  },
  eyeIcon: {
    padding: 5,
  },
  authButton: {
    backgroundColor: '#FFF',
    paddingVertical: 16,
    borderRadius: 4,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },
  authButtonText: {
    color: '#000',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  switchButton: {
    marginTop: 25,
    alignItems: 'center',
  },
  switchText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
  },
  switchTextBold: {
    color: '#FFF',
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  }
});