import { View, Text, Alert, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import React, { useEffect, useState } from 'react'
import { useRouter } from 'expo-router'
import { useAuthStore } from '../store/authStore'
import { API_URL } from '@/constants/Api'
import styles from '../../assets/styles/profile.styles.js'
import ProfileHeader from '../components/ProfileHeader'
import LogoutButton from '../components/LogoutButton'
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/COLORS.js'
import { Image } from 'expo-image';
import Loader from '../components/Loader';

export default function ProfileScreen() {
  const [books, setBooks] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [deleteBookId, setDeleteBookId] = useState<string | null>(null)

  const router = useRouter()

  const { token } = useAuthStore()

  const handleRefresh = async () => {
    setRefreshing(true)
    await fetchBooks()
    setRefreshing(false)
  }

  const handleDelete = async (bookId: string) => {
    try {
      setDeleteBookId(bookId)
      const response = await fetch(`${API_URL}/books/${bookId}`, {
        method: 'DELETE',
        headers: {
          "Authorization": `Bearer ${token}`
        }
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete book')
      }

      setBooks(books.filter((book: any) => book._id !== bookId))
      Alert.alert("Success", "Recommendation deleted successfully.")
    } catch (error) {
      Alert.alert("Error", "Could not delete the recommendation. Please try again.")
      console.error('Error deleting book:', error)
    } finally {
      setDeleteBookId(null)
    }
  }

  const confirmDelete = (bookId: any) => {
    Alert.alert("Delete", "Are you sure you want to delete this recommendation? This action cannot be undone.", [
        {text: "Cancel", style: "cancel"},
        {text: "Delete", style: "destructive", onPress: () => {handleDelete(bookId)}}
      ])
  }

  const renderStars = (rating: number) => {
    const stars = []
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Ionicons
          key={i}
          name={i <= rating ? "star" : "star-outline"}
          size={14}
          color={i <= rating ? "#f4b400" : COLORS.textSecondary}
        />
      )
    }
    return <View style={styles.ratingContainer}>{stars}</View>
  }

  const renderBookItem = ({ item }: { item: any }) => (
    <View style={styles.bookItem}>
      <Image 
        source={{ uri: item.coverImage }} 
        style={styles.bookImage}
        placeholder="L6PZfSi_.AyE_3t7t7R**0o#DgR4"
        contentFit="cover"
        transition={200}
        cachePolicy="memory-disk"
      />
      <View style={styles.bookInfo}>
        <Text style={styles.bookTitle}>{item.title}</Text>
        <View style={styles.ratingContainer}>{renderStars(item.rating)}</View>
        <Text style={styles.bookCaption}>{item.description}</Text>
        <Text>{new Date(item.createdAt).toLocaleDateString()}</Text>
      </View>
      <TouchableOpacity style={styles.deleteButton} onPress={() => confirmDelete(item._id)}>
        {deleteBookId === item._id ? (
          <ActivityIndicator size="small" color={COLORS.primary} />
        ) : (
          <Ionicons name="trash-outline" size={20} color={COLORS.textSecondary}/>
        )}
      </TouchableOpacity>
      
    </View>
  );

  const fetchBooks = async () => {
    try {
      setIsLoading(true)

      const response = await fetch(`${API_URL}/books/user`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch books')
      }
      setBooks(data)
    } catch (error: any) {
      console.error('Error fetching books:', error)
      Alert.alert("Error", error.message || "An error occurred while fetching your books.")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchBooks()
  }, [])

  if (isLoading && !refreshing) {
    return <Loader />
      
  }

  return (
    <View style={styles.container}>
      <ProfileHeader />
      <LogoutButton />

      <View style={styles.booksHeader}>
        <Text style={styles.booksTitle}>Your recomendations</Text>
        <Text style={styles.booksCount}>{books.length} books</Text>
      </View>

      <FlatList
        data={books}
        renderItem={renderBookItem}
        keyExtractor={(item: any) => item._id}
        contentContainerStyle={styles.booksList}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="book-outline" size={50} color={COLORS.textSecondary}/>
            <Text style={styles.emptyText}>No recomendations yet</Text>
            <TouchableOpacity style={styles.addButton} onPress={() => router.push('/create')}>
              <Text style={styles.addButtonText}>Add your first Book</Text>
            </TouchableOpacity>
          </View>
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
      />
    </View>
  )
}