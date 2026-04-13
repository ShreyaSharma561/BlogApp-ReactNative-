import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  Image, 
  TouchableOpacity, 
  StyleSheet, 
  ActivityIndicator, 
  Alert 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

function Dashboard() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState('');
  const navigation = useNavigation();

  const BASE_URL = `http://192.168.1.5:8000`;

  useEffect(() => {
    checkAuthAndFetch();
  }, []);

  const checkAuthAndFetch = async () => {
    const token = await AsyncStorage.getItem('token');
    const storedUser = await AsyncStorage.getItem('username');
    
    if (!token) {
      navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
      return;
    }
    
    setUsername(storedUser);
    fetchBlogs(token, storedUser);
  };

  const fetchBlogs = async (token, user) => {
    try {
      const response = await axios.get(`${BASE_URL}/api/posts/`, {
        headers: { 'Authorization': `Token ${token}` }
      });
      
      const myBlogs = response.data.filter(blog => blog.author_name === user);
      setBlogs(myBlogs);
    } catch (err) {
      console.error('Error fetching blogs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    Alert.alert(
      "Delete Post",
      "Are you sure you want to delete this blog?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive", 
          onPress: async () => {
            const token = await AsyncStorage.getItem('token');
            try {
              await axios.delete(`${BASE_URL}/api/posts/${id}/`, {
                headers: { 'Authorization': `Token ${token}` }
              });
              setBlogs(blogs.filter(blog => blog.id !== id));
              Alert.alert('Success', 'Blog deleted!');
            } catch (err) {
              Alert.alert('Error', 'Could not delete blog');
            }
          } 
        }
      ]
    );
  };

  const renderBlogItem = ({ item }) => {
    const cleanContent = item.content 
      ? item.content.replace(/<[^>]*>?/gm, '').replace(/&nbsp;/g, ' ').replace(/&rsquo;/g, "'").trim()
      : 'No content...';

    const imageUri = item.featured_image 
      ? (item.featured_image.startsWith('http') 
          ? item.featured_image 
          : `${BASE_URL}${item.featured_image}`)
      : null;

    return (
      <TouchableOpacity 
        style={styles.card} 
        onPress={() => navigation.navigate('BlogDetail', { id: item.id })}
      >
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.cardImage} resizeMode="cover" />
        ) : (
          <View style={styles.placeholderImage}>
            <Text style={{color: '#999'}}>No Image</Text>
          </View>
        )}
        
        <View style={styles.cardContent}>
          <Text style={styles.blogTitle}>{item.title}</Text>
          <Text numberOfLines={2} style={styles.excerpt}>
            {cleanContent}
          </Text>
          
          <View style={styles.metaRow}>
            <View style={[styles.statusBadge, { backgroundColor: item.status === 'published' ? '#e1f5fe' : '#fff3e0' }]}>
              <Text style={styles.statusText}>{item.status}</Text>
            </View>
            <Text style={styles.categoryText}>{item.category_name || 'General'}</Text>
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity 
              style={styles.editBtn} 
              onPress={() => navigation.navigate('EditBlog', { id: item.id })}
            >
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.deleteBtn} 
              onPress={() => handleDelete(item.id)}
            >
              <Text style={styles.deleteText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcomeText}>Welcome back, {username}! 👋</Text>
        <Text style={styles.subText}>Manage your blog posts</Text>
      </View>

      <FlatList
        data={blogs}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderBlogItem}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No blogs yet. Create your first one!</Text>
            <TouchableOpacity 
              style={styles.createBtn} 
              onPress={() => navigation.navigate('CreateBlog')}
            >
              <Text style={styles.createBtnText}>Create Blog</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  welcomeText: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  subText: { fontSize: 14, color: '#666', marginTop: 4 },
  listContainer: { padding: 15 },
  card: { backgroundColor: '#fff', borderRadius: 12, marginBottom: 15, overflow: 'hidden', elevation: 2 },
  cardImage: { width: '100%', height: 150 },
  placeholderImage: { width: '100%', height: 150, backgroundColor: '#eee', justifyContent: 'center', alignItems: 'center' },
  cardContent: { padding: 15 },
  blogTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 5 },
  excerpt: { color: '#666', fontSize: 14, marginBottom: 10 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, marginRight: 10 },
  statusText: { fontSize: 12, fontWeight: '600', color: '#007AFF' },
  categoryText: { fontSize: 12, color: '#888' },
  actionRow: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 10 },
  editBtn: { flex: 1, alignItems: 'center' },
  deleteBtn: { flex: 1, alignItems: 'center' },
  editText: { color: '#007AFF', fontWeight: 'bold' },
  deleteText: { color: '#ff3b30', fontWeight: 'bold' },
  emptyContainer: { alignItems: 'center', marginTop: 50 },
  emptyText: { color: '#999', marginBottom: 20 },
  createBtn: { backgroundColor: '#007AFF', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 8 },
  createBtnText: { color: '#fff', fontWeight: 'bold' }
});

export default Dashboard;