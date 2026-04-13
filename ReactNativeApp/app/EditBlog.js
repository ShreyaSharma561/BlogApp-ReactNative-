import React, { useState, useEffect, useRef } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  ScrollView, Alert, Image, ActivityIndicator, KeyboardAvoidingView, Platform 
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { Picker } from '@react-native-picker/picker';
import { RichEditor, RichToolbar, actions } from 'react-native-pell-rich-editor';
import axios from 'axios';

export default function EditBlog() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const richText = useRef(); // Ref for the Rich Editor

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('draft');
  const [currentImage, setCurrentImage] = useState(null);
  const [newImage, setNewImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const BASE_URL = 'http://192.168.1.5:8000';

  useEffect(() => {
    if (id) fetchBlog();
  }, [id]);

  const fetchBlog = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await axios.get(`${BASE_URL}/api/posts/${id}/`, {
        headers: { 'Authorization': `Token ${token}` }
      });
      
      const blog = response.data;
      setTitle(blog.title);
      setContent(blog.content); // This is the HTML string
      setCategory(blog.category || '');
      setStatus(blog.status);
      setCurrentImage(blog.featured_image);
    } catch (err) {
      Alert.alert('Error', 'Could not load blog data');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.7,
    });
    if (!result.canceled) setNewImage(result.assets[0]);
  };

  const handleSubmit = async () => {
    if (!title || !content || content === '<p><br></p>') {
      Alert.alert('Validation', 'Title and Content are required');
      return;
    }

    setSaving(true);
    const token = await AsyncStorage.getItem('token');
    const formData = new FormData();
    formData.append('title', title);
    formData.append('content', content); // Sending the HTML from the editor
    formData.append('category', category);
    formData.append('status', status);
    
    if (newImage) {
      const filename = newImage.uri.split('/').pop();
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : `image/jpeg`;
      formData.append('featured_image', { uri: newImage.uri, name: filename, type });
    }

    try {
      await axios.put(`${BASE_URL}/api/posts/${id}/`, formData, {
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      Alert.alert('Success', 'Blog updated!');
      router.replace('/');
    } catch (err) {
      Alert.alert('Error', 'Failed to update blog');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#007AFF" /></View>;
  }

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollPadding}>
          <Text style={styles.header}>Edit Blog Post</Text>

          <Text style={styles.label}>Title *</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Enter blog title"
          />

          <Text style={styles.label}>Content *</Text>
          <View style={styles.editorContainer}>
            <RichToolbar
              editor={richText}
              actions={[
                actions.setBold,
                actions.setItalic,
                actions.insertBulletsList,
                actions.insertOrderedList,
                actions.insertLink,
                actions.undo,
                actions.redo,
              ]}
              iconTint="#555"
              selectedIconTint="#007AFF"
              style={styles.toolbar}
            />
            <RichEditor
              ref={richText}
              initialContentHTML={content} // LOAD THE SAVED HTML HERE
              onChange={setContent}
              placeholder="Write your content here..."
              androidHardwareAccelerationDisabled={true}
              initialHeight={250}
              style={styles.richEditor}
            />
          </View>

          <View style={styles.row}>
            <View style={styles.halfInput}>
              <Text style={styles.label}>Category</Text>
              <View style={styles.pickerContainer}>
                <Picker selectedValue={category} onValueChange={setCategory}>
                  <Picker.Item label="Select" value="" />
                  <Picker.Item label="Tech" value="tech" />
                  <Picker.Item label="Lifestyle" value="lifestyle" />
                </Picker>
              </View>
            </View>

            <View style={styles.halfInput}>
              <Text style={styles.label}>Status</Text>
              <View style={styles.pickerContainer}>
                <Picker selectedValue={status} onValueChange={setStatus}>
                  <Picker.Item label="Draft" value="draft" />
                  <Picker.Item label="Published" value="published" />
                </Picker>
              </View>
            </View>
          </View>

          <Text style={styles.label}>Featured Image</Text>
          {(newImage || currentImage) && (
            <Image 
              source={{ uri: newImage ? newImage.uri : currentImage }} 
              style={styles.previewImage} 
            />
          )}
          
          <TouchableOpacity style={styles.imageBtn} onPress={pickImage}>
            <Text style={styles.imageBtnText}>Change Image</Text>
          </TouchableOpacity>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.submitBtn, saving && { opacity: 0.7 }]} 
              onPress={handleSubmit}
              disabled={saving}
            >
              {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Update Blog</Text>}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollPadding: { padding: 20, paddingBottom: 40 },
  header: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 20 },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 8, color: '#555' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 20 },
  editorContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 20,
    minHeight: 300,
  },
  richEditor: { flex: 1, minHeight: 250 },
  toolbar: { backgroundColor: '#f8f8f8', borderBottomWidth: 1, borderBottomColor: '#ddd' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  halfInput: { width: '48%' },
  pickerContainer: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, marginBottom: 20 },
  imageBtn: { backgroundColor: '#f0f0f0', padding: 12, borderRadius: 8, alignItems: 'center', marginBottom: 20 },
  imageBtnText: { color: '#333', fontWeight: 'bold' },
  previewImage: { width: '100%', height: 180, borderRadius: 8, marginBottom: 10 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  cancelBtn: { flex: 1, padding: 15, alignItems: 'center' },
  submitBtn: { flex: 2, backgroundColor: '#28a745', padding: 15, borderRadius: 8, alignItems: 'center' },
  cancelText: { color: '#666', fontSize: 16 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});