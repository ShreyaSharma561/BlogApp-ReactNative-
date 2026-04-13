import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, usePathname, useRootNavigationState } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

function Navbar() {
  const router = useRouter();
  const pathname = usePathname(); 
  const rootNavigationState = useRootNavigationState();
  const [token, setToken] = useState(null);

  const isReady = rootNavigationState?.key;

  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = await AsyncStorage.getItem('token');
      setToken(storedToken);
    };
    
    checkAuth();
  }, [pathname]);

  const handleNavigate = (path) => {
    if (!isReady) return; 
    router.push(path);
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('username');
    setToken(null);
    router.replace('/');
  };

  if (!isReady) return null;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.navbar}>
        {/* Logo */}
        <TouchableOpacity onPress={() => handleNavigate('/')}>
          <Text style={styles.logo}>
            <Text style={{color: '#007AFF'}}>📝 Blog</Text>App
          </Text>
        </TouchableOpacity>

        <View style={styles.menu}>
          {token ? (
            <View style={styles.row}>
              <TouchableOpacity onPress={() => handleNavigate('/Dashboard')}>
                <Text style={[styles.link, pathname === '/Dashboard' && styles.active]}>
                  My Blogs
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity onPress={() => handleNavigate('/CreateBlog')}>
                <Text style={[styles.link, pathname === '/CreateBlog' && styles.active]}>
                  Create
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                <Text style={styles.logoutText}>Logout</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.row}>
              <TouchableOpacity onPress={() => handleNavigate('/Login')}>
                <Text style={[styles.link, pathname === '/Login' && styles.active]}>
                  Login
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.signupBtn} 
                onPress={() => handleNavigate('/Signup')}
              >
                <Text style={styles.signupText}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { 
    backgroundColor: '#fff',
    elevation: 4,
    zIndex: 1000,
  },
  navbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fff',
  },
  logo: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  menu: { flexDirection: 'row', alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  link: { marginHorizontal: 8, color: '#555', fontSize: 14, fontWeight: '500' },
  active: { color: '#007AFF', fontWeight: 'bold' },
  signupBtn: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    marginLeft: 5,
  },
  signupText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
  logoutBtn: { 
    marginLeft: 10,
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: '#ff4d4d',
    borderRadius: 5,
  },
  logoutText: { color: '#ff4d4d', fontSize: 12, fontWeight: 'bold' },
});

export default Navbar;