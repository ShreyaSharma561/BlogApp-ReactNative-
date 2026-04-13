import React, { useState, useEffect } from 'react';
import { 
  View, Text, Image, ScrollView, StyleSheet, 
  ActivityIndicator, useWindowDimensions 
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import RenderHTML from 'react-native-render-html';
import axios from 'axios';

export default function BlogDetail() {
  const { width } = useWindowDimensions();
  const { id } = useLocalSearchParams();
  
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) fetchBlog();
  }, [id]);

  const fetchBlog = async () => {
    try {
      const response = await axios.get(`http://192.168.1.5:8000/api/posts/${id}/`);
      setBlog(response.data);
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const tagsStyles = {
    body: {
      color: '#333',
    },
    p: {
      fontSize: 16,
      lineHeight: 24,
      marginBottom: 10,
    },
    b: { fontWeight: 'bold' },
    strong: { fontWeight: 'bold' },
    i: { fontStyle: 'italic' },
    em: { fontStyle: 'italic' },
    h1: { fontSize: 24, fontWeight: 'bold', marginVertical: 10 },
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (!blog) {
    return (
      <View style={styles.center}>
        <Text>Blog not found!</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {blog.featured_image && (
        <Image source={{ uri: blog.featured_image }} style={styles.featuredImage} />
      )}

      <View style={styles.contentPadding}>
        <Text style={styles.title}>{blog.title}</Text>
        
        <View style={styles.metaInfo}>
          <Text style={styles.metaText}>By {blog.author_name}</Text>
          <Text style={styles.metaText}> • {new Date(blog.created_at).toLocaleDateString()}</Text>
        </View>

        <RenderHTML
          contentWidth={width - 40}
          source={{ html: blog.content || '<p></p>' }}
          tagsStyles={tagsStyles}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  featuredImage: { width: '100%', height: 250 },
  contentPadding: { padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 10 },
  metaInfo: { flexDirection: 'row', marginBottom: 20 },
  metaText: { color: '#666', fontSize: 13 },
});