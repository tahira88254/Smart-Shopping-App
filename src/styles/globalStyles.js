import { StyleSheet } from 'react-native';

export const colors = {
  primary: '#000000', // Classic Black
  secondary: '#555555', // Charcoal
  backgroundLight: '#FAF9F6', // Off-white/Cream (Very Khaadi)
  backgroundDark: '#121212',
  textLight: '#ffffff',
  textDark: '#111111',
  accent: '#D4AF37', // Subtle Gold accent
  adminAccent: '#8B0000', // Dark Red for admin delete
  error: '#e53935'
};

export const globalStyles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: colors.backgroundLight,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 4, // Sharper, more elegant corners
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0', // Thin elegant borders instead of heavy shadows
  },
  input: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    padding: 15,
    marginBottom: 16,
    backgroundColor: '#fff',
    fontSize: 16,
    letterSpacing: 0.5, // Spaced out letters look premium
  },
  button: {
    backgroundColor: colors.primary,
    padding: 18,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  buttonText: {
    color: colors.textLight,
    fontWeight: '600',
    fontSize: 16,
    letterSpacing: 1,
    textTransform: 'uppercase', // ALL CAPS for buttons is very fashion-brand
  },
  productImage: {
    width: '100%',
    height: 200, // Taller, fashion-style images
    marginBottom: 10,
    resizeMode: 'cover',
  }
});