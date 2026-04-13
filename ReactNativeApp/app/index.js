import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  RefreshControl
} from 'react-native';
import axios from 'axios';
import { useRouter } from 'expo-router';

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  const API_URL = 'http://192.168.1.5:8000/api/posts/';

  const getPlainPreview = (html) => {
    if (!html) return "";
    return html
      .replace(/<[^>]*>?/gm, '')     
      .replace(/&nbsp;/g, ' ')       
      .replace(/&rsquo;/g, "'")      
      .trim();                      
  };
  const fetchPosts = async () => {
    try {
      const response = await axios.get(API_URL);
      console.log("Posts fetched successfully:", response.data.length);
      setPosts(response.data);
    } catch (error) {
      console.error("Error fetching posts:", error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPosts();
  };

  const renderBlogItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push({
        pathname: '/BlogDetail',
        params: { id: item.id }
      })}
    >
      {item.featured_image ? (
        <Image
          source={{
            uri: item.featured_image?.startsWith('http')
              ? item.featured_image
              : `http://192.168.1.5:8000${item.featured_image}`
          }}
          style={{
            width: '100%',
            height: 200,
            borderRadius: 12,
            backgroundColor: '#eee'
          }}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.placeholder}>
          <Text style={styles.placeholderText}>
            {item.title ? item.title.charAt(0).toUpperCase() : 'B'}
          </Text>
        </View>
      )}

      <View style={styles.content}>
        <Text style={styles.category}>{item.category || 'General'}</Text>
        <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
        <Text numberOfLines={2} style={styles.excerpt}>
          {getPlainPreview(item.content) || 'No content...'}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.author}>By {item.author_name || 'Admin'}</Text>
          <Text style={styles.date}>
            {item.created_at ? new Date(item.created_at).toLocaleDateString() : ''}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={{ marginTop: 10 }}>Loading Blogs...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderBlogItem}
        contentContainerStyle={styles.listPadding}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.center}>
            <Text style={styles.emptyText}>No posts found. Swipe down to refresh!</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  listPadding: { padding: 15 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 20,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  image: { width: '100%', height: 180, resizeMode: 'cover' },
  placeholder: { width: '100%', height: 180, backgroundColor: '#e1e4e8', justifyContent: 'center', alignItems: 'center' },
  placeholderText: { fontSize: 40, fontWeight: 'bold', color: '#999' },
  content: { padding: 15 },
  category: { color: '#007AFF', fontSize: 12, fontWeight: 'bold', marginBottom: 5, textTransform: 'uppercase' },
  title: { fontSize: 18, fontWeight: 'bold', color: '#1a1a1a', marginBottom: 8 },
  excerpt: { fontSize: 14, color: '#666', lineHeight: 20, marginBottom: 12 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 10 },
  author: { fontSize: 12, color: '#888', fontStyle: 'italic' },
  date: { fontSize: 12, color: '#888' },
  emptyText: { color: '#999', fontSize: 16, textAlign: 'center' }
});