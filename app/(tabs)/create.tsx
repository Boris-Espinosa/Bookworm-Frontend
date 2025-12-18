import { View, Text, TextInput, TouchableOpacity, Platform, Alert, ActivityIndicator } from 'react-native';
import styles from '../../assets/styles/create.styles.js'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/COLORS.js';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { useAuthStore } from '../store/authStore.js';
import { API_URL } from '@/constants/Api.js';

export default function CreateScreen() {
    const [title, setTitle] = useState('')
    const [rating, setRating] = useState(3)
    const [image, setImage] = useState<string | null>(null)
    const [caption, setCaption] = useState('')
    const [imageBase64, setImageBase64] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(false)

    const router =  useRouter()
    const { token } = useAuthStore()

    const pickImage = async () => {

        try {
            if (Platform.OS !== 'web') {
                const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
                if (status !== 'granted') {
                    alert('Sorry, we need camera roll permissions to make this work!')
                    return
                }
                const result = await ImagePicker.launchImageLibraryAsync({
                    mediaTypes: "images",
                    allowsEditing: true,
                    aspect: [4, 3],
                    quality: 0.1,
                    base64: true,
                })

                if (!result.canceled) {
                    const asset = result.assets[0];

                    if (asset.fileSize && asset.fileSize > 5000000) { // 5MB
                        Alert.alert("Error", "Image is too large. Please select a smaller image.");
                        return;
                    }

                    setImage(asset.uri)
                    if (asset.base64) {
                        setImageBase64(asset.base64)
                    } else {
                        // Fallback for large images where base64 is not provided
                        try {
                            const base64 = await FileSystem.readAsStringAsync(asset.uri, { encoding: 'base64' })
                            setImageBase64(base64)
                        } catch (error) {
                            Alert.alert("Error", "Could not process the selected image. Please try a different image.");
                            return;
                        }
                    }
                }
            }
        } catch (error) {
            Alert.alert("Error", "An error occurred while selecting the image.")
        }
    }

    const handleSubmit = async () => {

        if (!title || !imageBase64 || !caption || !rating) {
            Alert.alert("Error", "Please fill in all fields and select an image.")
            return
        }

        try {
            setIsLoading(true)
            
            // Validate the size of the image in base64
            if (imageBase64 && imageBase64.length > 5000000) { // ~5MB in base64
                Alert.alert("Error", "Image is too large. Please select a smaller image.")
                return
            }
            
            const uriParts = image ? image.split('.') : []
            const fileType = uriParts.length > 1 ? uriParts[uriParts.length - 1] : 'jpg'
            const imageType = fileType ? `image/${fileType.toLowerCase()}` : 'image/jpeg'

            const imageDataUrl = `data:${imageType};base64,${imageBase64}`

            const response = await fetch(`${API_URL}/books`, {
                method: 'POST',
                headers: {
                    "Authorization": `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title,
                    rating,
                    description: caption,
                    coverImage: imageDataUrl,
                })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Something went wrong')
            }

            setTitle('')
            setRating(3)
            setImage(null)
            setCaption('')
            setImageBase64(null)
            router.replace('/')

            Alert.alert("Success", "Book recommendation posted successfully!")
        } catch (error: string | any) {
            console.error(error)
            Alert.alert("Error", error.message || "An error occurred while posting the recommendation.")
        } finally {
            setIsLoading(false)
        }

    }

    const renderRatingStars = (rating: number, setRating: (rating: number) => void) => {
        const stars = []
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <TouchableOpacity key={i} onPress={() => setRating(i)}>
                    <Ionicons
                        name={i <= rating ? "star" : "star-outline"}
                        size={32}
                        color={i <= rating ? "#f4b400" : COLORS.textSecondary}
                    />
                </TouchableOpacity>)
        }
        return <View style={styles.ratingContainer}>{stars}</View>
    }

  return (
    <KeyboardAwareScrollView style={styles.scrollViewStyle} contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false} enableOnAndroid={true}>
        <View style={ styles.container }>
            <View style={ styles.card }>

                <View style={ styles.header}>
                    <Text style={ styles.title }>Add Book Recomendation</Text>
                    <Text style={ styles.subtitle }>Share your favourite reads with others</Text>
                </View>

                <View style={ styles.form }>
                    <View style={ styles.formGroup }>
                        <Text style={ styles.label }>Book Title</Text>
                        <View style={ styles.inputContainer }>
                            <Ionicons name="book-outline" style={styles.inputIcon} size={20} color={COLORS.textSecondary}/>
                            <TextInput
                                style={ styles.input }
                                placeholder='Enter book title'
                                placeholderTextColor={COLORS.placeholderText}
                                value={title}
                                onChangeText={setTitle}
                            />
                        </View>
                    </View>

                    <View style={ styles.formGroup }>
                        <Text style={ styles.label }>Your Rating</Text>
                        {renderRatingStars(rating, setRating)}
                    </View>

                    <View style={ styles.formGroup }>
                        <Text style={ styles.label }>Book Image</Text>
                            <TouchableOpacity style={ styles.imagePicker } onPress={ pickImage }>
                                    {image ? (
                                        <Image source={{ uri: image }} style={ styles.previewImage } />
                                    ) : (
                                        <View style={ styles.placeholderContainer }>
                                            <Ionicons name="image-outline" size={42} color={COLORS.textSecondary} />
                                            <Text style={ styles.placeholderText }>Tap to select image</Text>
                                        </View>
                                    )}
                            <Text style={ styles.placeholderText }>Select a book cover image</Text>
                            </TouchableOpacity>
                    </View>

                    <View style={ styles.formGroup }>
                        <Text style={ styles.label }>Caption</Text>
                            <TextInput
                                style={ styles.textArea }
                                placeholder='Write your reviews or thoughts about this book...'
                                placeholderTextColor={COLORS.placeholderText}
                                value={caption}
                                onChangeText={setCaption}
                                multiline
                                />
                        
                    </View>

                    <TouchableOpacity style={ styles.button } onPress={ handleSubmit } disabled={isLoading}>
                        {isLoading ? (<ActivityIndicator color="white"/>) : (
                            <>
                            <Ionicons name="cloud-upload-outline" style={styles.buttonIcon} size={20} color={COLORS.white}/>
                            <Text style={styles.buttonText}>Post recomendation</Text>
                            </>
                        )}
                        
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    </KeyboardAwareScrollView>
  )
}