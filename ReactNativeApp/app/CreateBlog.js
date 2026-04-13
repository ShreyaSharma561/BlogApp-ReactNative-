import React, { useState, useRef } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  ScrollView, Alert, Image, ActivityIndicator, KeyboardAvoidingView, Platform 
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { Picker } from '@react-native-picker/picker';
import { RichEditor, RichToolbar, actions } from 'react-native-pell-rich-editor';
import axios from 'axios';

export default function CreateBlog() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState(''); 
  const [category, setCategory] = useState('');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const richText = useRef(); 
  const router = useRouter();

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], 
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.7,
    });
    if (!result.canceled) setImage(result.assets[0]);
  };

  const handleSubmit = async () => {
    if (!title || !content) {
      Alert.alert('Error', 'Title and Content are required');
      return;
    }

    setLoading(true);
    const token = await AsyncStorage.getItem('token');
    
    const formData = new FormData();
    formData.append('title', title);
    formData.append('content', content); 
    formData.append('category', category || 'Other');
    formData.append('status', 'published');
    
    if (image) {
      const filename = image.uri.split('/').pop();
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : `image/jpeg`;
      formData.append('featured_image', { uri: image.uri, name: filename, type });
    }

    try {
      await axios.post('http://192.168.1.5:8000/api/posts/', formData, {
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      Alert.alert('Success', 'Blog Published!');
      router.replace('/');
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to publish blog');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollPadding}>
          <Text style={styles.header}>Create New Blog</Text>

          <Text style={styles.label}>Title</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Enter a catchy title"
          />

          <Text style={styles.label}>Content</Text>
          <View style={styles.editorWrapper}>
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
              onChange={setContent}
              placeholder="Write your story..."
              initialHeight={250}
              androidHardwareAccelerationDisabled={true}
              style={styles.richEditor}
            />
          </View>

          <Text style={styles.label}>Category</Text>
          <View style={styles.pickerContainer}>
            <Picker selectedValue={category} onValueChange={setCategory}>
              <Picker.Item label="Select Category" value="" />
              <Picker.Item label="Tech" value="tech" />
              <Picker.Item label="Lifestyle" value="lifestyle" />
              <Picker.Item label="Education" value="education" />
              <Picker.Item label="Other" value="other" />
              
            </Picker>
          </View>

          <Text style={styles.label}>Featured Image</Text>
          <TouchableOpacity style={styles.imageBtn} onPress={pickImage}>
            <Text>{image ? 'Change Image' : 'Choose from Gallery'}</Text>
          </TouchableOpacity>
          {image && <Image source={{ uri: image.uri }} style={styles.previewImage} />}

          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Publish Blog</Text>}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollPadding: { padding: 20, paddingBottom: 40 },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 8, color: '#555' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 20 },
  editorWrapper: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 20,
    minHeight: 300,
  },
  richEditor: { flex: 1, minHeight: 250 },
  toolbar: { backgroundColor: '#f8f8f8', borderBottomWidth: 1, borderBottomColor: '#ddd' },
  pickerContainer: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, marginBottom: 20 },
  imageBtn: { backgroundColor: '#f0f0f0', padding: 15, borderRadius: 8, alignItems: 'center', marginBottom: 10 },
  previewImage: { width: '100%', height: 180, borderRadius: 8, marginBottom: 20 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  cancelBtn: { flex: 1, padding: 15, alignItems: 'center' },
  submitBtn: { flex: 2, backgroundColor: '#007AFF', padding: 15, borderRadius: 8, alignItems: 'center' },
  cancelText: { color: '#666' },
  submitText: { color: '#fff', fontWeight: 'bold' }
});