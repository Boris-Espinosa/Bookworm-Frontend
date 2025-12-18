import { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { useAuthStore } from '../store/authStore';
import styles from '../../assets/styles/home.styles.js'
import { API_URL } from '@/constants/Api';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/COLORS.js'
import { formatPublishDate } from '../../lib/utils.js';
import Loader from '../components/Loader';


export default function HomeScreen() {
  const { token } = useAuthStore()
  const [books, setBooks] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)

  const handleLoadMore = () => {
    if (hasMore && !isLoading && !refreshing) {
      fetchBooks(page + 1)
    }
  }

  const fetchBooks = async (pageNumber = 1, refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true)
      } else if(pageNumber === 1) {
        setIsLoading(true)
      }

      const response = await fetch(`${API_URL}/books?page=${pageNumber}&limit=5`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch books')
      }

      const uniqueBooks = refresh || pageNumber === 1
      ? data.books
      : Array.from(new Set([...books, ...data.books].map((book) => book._id))).map((id) =>
      [...books, ...data.books].find((book) => book._id === id))

      setBooks(uniqueBooks)
      setHasMore(pageNumber < data.totalPages)
      setPage(pageNumber)
    } catch (error) {
      console.error('Error fetching books:', error)
    } finally {
      if(refresh) setRefreshing(false)
      else setIsLoading(false)
    }
  }

  const renderItem = ({ item }: any) => (
    <View style={styles.bookCard}>
      <View style={styles.bookHeader}>
        <View style={styles.userInfo}>
          <Image source={{ uri: item.user.profileImage }} style={styles.avatar} />
          <Text style={styles.username}>{item.user.username}</Text>
        </View>
      </View>

      <View style={styles.bookImageContainer}>
        <Image
          source={{uri: item.coverImage}}
          style={styles.bookImage}
          contentFit='cover'
          placeholder="L6PZfSi_.AyE_3t7t7R**0o#DgR4"
          transition={200}
          cachePolicy="memory-disk"
        />
      </View>
      
      <View style={styles.bookDetails}>
        <Text style={styles.bookTitle}>{item.title}</Text>
        {renderStars(item.rating)}
        <Text style={styles.caption}>{item.description}</Text>
        <Text style={styles.date}>{formatPublishDate(item.createdAt)}</Text>
      </View>
    </View>
  )

  const renderStars = (rating: number) => {
    const stars = []
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Ionicons
          key={i}
          name={i <= rating ? "star" : "star-outline"}
          size={20}
          color={i <= rating ? "#f4b400" : COLORS.textSecondary}
        />
      )
    }
    return <View style={styles.ratingContainer}>{stars}</View>
  }

  useEffect(()=> {
    fetchBooks()
  }, [])

  if (isLoading) {
    return <Loader />
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={books}
        renderItem={renderItem}
        keyExtractor={(item: any) => item._id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        onEndReached={handleLoadMore}
        refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => fetchBooks(1, true)}
          colors={[COLORS.primary]}
          tintColor={COLORS.primary}
        />}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerTitle}>BookWorm</Text>
            <Text style={styles.headerSubtitle}>Discover great reads</Text>
          </View>
        }
        ListFooterComponent={hasMore && books.length >0 ? (<ActivityIndicator
          size="small" color={COLORS.primary} style={styles.footerLoader}/>
        ) : null}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name='book-outline' size={60} color={COLORS.textSecondary}/>
            <Text style={styles.emptyText}>No books available.</Text>
            <Text style={styles.emptySubtext}>Be the first to add one!</Text>
          </View>
        }

      />
    </View>
  )
}