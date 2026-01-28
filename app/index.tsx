/* eslint-disable @typescript-eslint/no-unused-vars */
 
import { DifficultyLevel } from "@/types";
import { DIFFICULTY_LEVELS } from "@/utils/puzzleUtils";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Dimensions,
  Image,
  ImageStyle,
  ScrollView,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";

const { width } = Dimensions.get("window");

export default function HomeScreen(): React.JSX.Element {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<DifficultyLevel | null>(null);

  const requestPermissions = async (): Promise<boolean> => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("İzin Gerekli", "Galeriye erişim için izin gereklidir.", [
        { text: "Tamam" },
      ]);
      return false;
    }
    return true;
  };

  const pickImage = async (): Promise<void> => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      // Önce editing olmadan deneyelim (daha hızlı ve güvenli)
      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 0.9,
        selectionLimit: 1,
      });

      // Eğer hata olursa, editing ile tekrar deneyelim
      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      const asset = result.assets[0];
      if (asset && asset.uri) {
        setSelectedImage(asset.uri);
      }
    } catch (error: any) {
      console.error("Image picker error:", error);

      // Dosya yazma hatası varsa, editing ile tekrar dene
      if (
        error?.message?.includes("Failed to write data") ||
        error?.message?.includes("doesn't exist")
      ) {
        try {
          // Editing ile tekrar dene (format dönüşümü yapar)
          const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.9,
            selectionLimit: 1,
          });

          if (!result.canceled && result.assets && result.assets.length > 0) {
            const asset = result.assets[0];
            if (asset && asset.uri) {
              setSelectedImage(asset.uri);
              return;
            }
          }
        } catch (retryError: any) {
          Alert.alert(
            "Fotoğraf Seçilemedi",
            "Fotoğraf seçilirken bir sorun oluştu. Lütfen:\n\n• JPEG veya PNG formatında fotoğraf seçin\n• Simülatörü yeniden başlatın\n• Gerçek cihazda deneyin",
            [{ text: "Tamam" }],
          );
        }
      } else {
        Alert.alert(
          "Hata",
          "Fotoğraf seçilirken bir hata oluştu. Lütfen tekrar deneyin.",
          [{ text: "Tamam" }],
        );
      }
    }
  };

  const startPuzzle = (): void => {
    if (!selectedImage) {
      Alert.alert("Uyarı", "Lütfen bir fotoğraf seçin.");
      return;
    }
    if (!selectedDifficulty) {
      Alert.alert("Uyarı", "Lütfen bir zorluk seviyesi seçin.");
      return;
    }

    router.push({
      pathname: "/puzzle",
      params: {
        imageUri: selectedImage,
        difficulty: JSON.stringify(selectedDifficulty),
      },
    });
  };

  return (
      <LinearGradient
        colors={["#667eea", "#764ba2", "#f093fb"]}
        style={styles.container}
      >
        <ScrollView 
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
        <Text style={styles.title}>🧩 PuzzleForge</Text>
        <Text style={styles.subtitle}>Fotoğrafınızı Puzzle&apos;a Dönüştürün</Text>

        {/* Fotoğraf Seçimi */}
        <TouchableOpacity style={styles.imageContainer} onPress={pickImage}>
          {selectedImage ? (
            <Image
              source={{ uri: selectedImage }}
              style={styles.selectedImage}
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.imagePlaceholderText}>📷</Text>
              <Text style={styles.imagePlaceholderSubtext}>Fotoğraf Seç</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Zorluk Seviyesi */}
        <Text style={styles.sectionTitle}>Zorluk Seviyesi</Text>
        <View style={styles.difficultyContainer}>
          {Object.entries(DIFFICULTY_LEVELS).map(([key, level]) => (
            <TouchableOpacity
              key={key}
              style={[
                styles.difficultyButton,
                selectedDifficulty?.rows === level.rows &&
                  styles.difficultyButtonSelected,
              ].filter(Boolean)}
              onPress={() => setSelectedDifficulty(level)}
            >
              <Text
                style={[
                  styles.difficultyText,
                  selectedDifficulty?.rows === level.rows &&
                    styles.difficultyTextSelected,
                ].filter(Boolean)}
              >
                {level.name}
              </Text>
              <Text
                style={[
                  styles.difficultySubtext,
                  selectedDifficulty?.rows === level.rows &&
                    styles.difficultySubtextSelected,
                ].filter(Boolean)}
              >
                {level.rows} x {level.cols}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Başla Butonu */}
        <TouchableOpacity
          style={[
            styles.startButton,
            (!selectedImage || !selectedDifficulty) &&
              styles.startButtonDisabled,
          ].filter(Boolean)}
          onPress={startPuzzle}
          disabled={Boolean(!selectedImage || !selectedDifficulty)}
        >
          <Text style={styles.startButtonText}>🎮 Puzzle&apos;ı Başlat</Text>
        </TouchableOpacity>
        </ScrollView>
      </LinearGradient>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  } as ViewStyle,
  container: {
    flex: 1,
  } as ViewStyle,
  content: {
    flexGrow: 1,
    padding: 20,
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100%",
  } as ViewStyle,
  title: {
    fontSize: 42,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 10,
    textAlign: "center",
  } as TextStyle,
  subtitle: {
    fontSize: 18,
    color: "#fff",
    marginBottom: 40,
    textAlign: "center",
    opacity: 0.9,
  } as TextStyle,
  imageContainer: {
    width: width * 0.7,
    height: width * 0.7,
    borderRadius: 25,
    overflow: "hidden",
    marginBottom: 30,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    borderWidth: 4,
    borderColor: "rgba(255, 255, 255, 0.4)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  } as ViewStyle,
  selectedImage: {
    width: "100%",
    height: "100%",
  } as ImageStyle,
  imagePlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  } as ViewStyle,
  imagePlaceholderText: {
    fontSize: 60,
    marginBottom: 10,
  } as TextStyle,
  imagePlaceholderSubtext: {
    fontSize: 18,
    color: "#fff",
    fontWeight: "600",
  } as TextStyle,
  sectionTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 15,
    textAlign: "center",
  } as TextStyle,
  difficultyContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    marginBottom: 30,
  } as ViewStyle,
  difficultyButton: {
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    paddingVertical: 18,
    paddingHorizontal: 28,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: "rgba(255, 255, 255, 0.4)",
    minWidth: 100,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  } as ViewStyle,
  difficultyButtonSelected: {
    backgroundColor: "rgba(255, 255, 255, 0.45)",
    borderColor: "#FFD700",
    borderWidth: 4,
    shadowColor: "#FFD700",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 6,
  } as ViewStyle,
  difficultyText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 5,
  } as TextStyle,
  difficultyTextSelected: {
    fontSize: 20,
  } as TextStyle,
  difficultySubtext: {
    fontSize: 12,
    color: "#fff",
    opacity: 0.8,
  } as TextStyle,
  difficultySubtextSelected: {
    opacity: 1,
    fontWeight: "600",
  } as TextStyle,
  startButton: {
    backgroundColor: "#fff",
    paddingVertical: 20,
    paddingHorizontal: 60,
    borderRadius: 30,
    marginTop: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 2,
    borderColor: "rgba(102, 126, 234, 0.3)",
  } as ViewStyle,
  startButtonDisabled: {
    backgroundColor: "rgba(255, 255, 255, 0.5)",
    opacity: 0.6,
  } as ViewStyle,
  startButtonText: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#667eea",
    letterSpacing: 0.5,
  } as TextStyle,
});
