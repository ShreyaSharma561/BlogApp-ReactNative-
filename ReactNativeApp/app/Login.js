import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform, 
  Alert 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useRouter } from 'expo-router';

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleLogin = async () => {
   if (!username || !password) {
      setError('Please fill in all fields');
      return;
    }

    try {
      
      const response = await axios.post('http://192.168.1.5:8000/api/login/', {
        username: username,
        password: password
      });
      
      if (response.data.token) {
        await AsyncStorage.setItem('token', response.data.token);
        await AsyncStorage.setItem('username', username);
        
        Alert.alert('Success', 'Logged in successfully!');
        
        router.replace('/'); 
      }
      
    } catch (err) {
 
  console.log("Full Error Object:", err); 
  
  if (err.response) {
    console.log("Django Data Error:", err.response.data);
    console.log("Status Code:", err.response.status);
  } else if (err.request) {
    console.log("No response received. Check your Django IP/Firewall.");
  } else {
    console.log("Error message:", err.message);
  }
  
  setError('Connection error or invalid credentials');
}
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <View style={styles.authBox}>
        <Text style={styles.title}>Welcome Back</Text>
        
        <View style={styles.formGroup}>
          <Text style={styles.label}>Username</Text>
          <TextInput
            style={styles.input}
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            placeholder="Enter username"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="Enter password"
          />
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <TouchableOpacity style={styles.btnPrimary} onPress={handleLogin}>
          <Text style={styles.btnText}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={() => router.push('/Signup')}
          style={styles.footerLink}
        >
          <Text style={styles.footerText}>
            Don't have an account? <Text style={styles.link}>Sign up</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f5f5f5', 
    justifyContent: 'center', 
    padding: 20 
  },
  authBox: { 
    backgroundColor: '#fff', 
    padding: 25, 
    borderRadius: 15, 
    elevation: 4, // Android shadow
    shadowColor: '#000', // iOS shadow
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
  },
  title: { fontSize: 26, fontWeight: 'bold', marginBottom: 25, textAlign: 'center' },
  formGroup: { marginBottom: 20 },
  label: { fontSize: 14, color: '#333', marginBottom: 8, fontWeight: '500' },
  input: { 
    borderWidth: 1, 
    borderColor: '#ddd', 
    borderRadius: 8, 
    padding: 12, 
    fontSize: 16,
    backgroundColor: '#fafafa' 
  },
  errorText: { color: '#d32f2f', marginBottom: 15, textAlign: 'center' },
  btnPrimary: { 
    backgroundColor: '#007AFF', 
    padding: 15, 
    borderRadius: 8, 
    alignItems: 'center', 
    marginTop: 10 
  },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  footerLink: { marginTop: 25, alignItems: 'center' },
  footerText: { color: '#666', fontSize: 14 },
  link: { color: '#007AFF', fontWeight: 'bold' }
});

export default Login;