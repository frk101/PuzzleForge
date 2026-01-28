import { DifficultyLevel, PuzzlePiece } from '@/types';
import {
  createPuzzlePieces,
  isPuzzleSolved,
  swapPieces,
} from '@/utils/puzzleUtils';
import { LinearGradient } from 'expo-linear-gradient';
import * as MediaLibrary from 'expo-media-library';
import { router, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Image,
  ImageStyle,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { GestureHandlerRootView, PanGestureHandler, State } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';

const { width, height } = Dimensions.get('window');

// Confetti component
const Confetti = ({ delay }: { delay: number }) => {
  const translateY = useRef(new Animated.Value(-50)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const rotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const randomX = (Math.random() - 0.5) * width;
    const randomDuration = 2000 + Math.random() * 1000;
    
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: height + 100,
        duration: randomDuration,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(translateX, {
        toValue: randomX,
        duration: randomDuration,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: randomDuration,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(rotation, {
        toValue: 1,
        duration: randomDuration,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rotate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8'];
  const color = colors[Math.floor(Math.random() * colors.length)];

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: width / 2,
        top: 0,
        width: 10,
        height: 10,
        backgroundColor: color,
        transform: [
          { translateX },
          { translateY },
          { rotate },
        ],
        opacity,
      }}
    />
  );
};

export default function PuzzleScreen(): React.JSX.Element {
  const params = useLocalSearchParams<{ imageUri: string; difficulty: string }>();
  const imageUri = params.imageUri;
  const difficulty: DifficultyLevel = useMemo(() => {
    return params.difficulty ? JSON.parse(params.difficulty) : { rows: 3, cols: 3, name: 'Kolay' };
  }, [params.difficulty]);

  const [pieces, setPieces] = useState<PuzzlePiece[]>([]);
  const [moves, setMoves] = useState<number>(0);
  const [solved, setSolved] = useState<boolean>(false);
  const [showSuccessModal, setShowSuccessModal] = useState<boolean>(false);
  const [showConfetti, setShowConfetti] = useState<boolean>(false);
  const [draggingPiece, setDraggingPiece] = useState<number | null>(null);
  const successScale = useRef(new Animated.Value(0)).current;
  const puzzleRef = useRef<View>(null);
  const insets = useSafeAreaInsets();
  
  // Her parça için drag animasyon değerleri
  const dragAnimations = useRef<Map<number, { x: Animated.Value; y: Animated.Value; scale: Animated.Value }>>(new Map()).current;

  useEffect(() => {
    if (!imageUri || !difficulty) {
      router.back();
      return;
    }
    const puzzlePieces = createPuzzlePieces(difficulty.rows, difficulty.cols);
    setPieces(puzzlePieces);
    
    // Her parça için animasyon değerlerini başlat
    puzzlePieces.forEach((piece) => {
      if (!piece.isEmpty && !dragAnimations.has(piece.id)) {
        dragAnimations.set(piece.id, {
          x: new Animated.Value(0),
          y: new Animated.Value(0),
          scale: new Animated.Value(1),
        });
      }
    });
  }, [difficulty, imageUri, dragAnimations]);

  // Modal açıldığında animasyonu başlat
  useEffect(() => {
    if (showSuccessModal) {
      Animated.spring(successScale, {
        toValue: 1,
        friction: 3,
        tension: 40,
        useNativeDriver: true,
      }).start();
    } else {
      successScale.setValue(0);
    }
  }, [showSuccessModal, successScale]);

  // Drag başladığında
  const handleDragStart = useCallback((index: number, event: any) => {
    if (solved) return;
    
    setDraggingPiece(index);
    const anim = dragAnimations.get(pieces[index].id);
    if (anim) {
      Animated.spring(anim.scale, {
        toValue: 1.1,
        useNativeDriver: true,
      }).start();
    }
  }, [pieces, solved, dragAnimations]);

  // Drag sırasında
  const handleDrag = useCallback((index: number, event: any) => {
    if (draggingPiece !== index) return;
    
    const { translationX, translationY } = event.nativeEvent;
    const anim = dragAnimations.get(pieces[index].id);
    if (anim) {
      anim.x.setValue(translationX);
      anim.y.setValue(translationY);
    }
  }, [draggingPiece, pieces, dragAnimations]);

  // Drag bittiğinde - parçayı doğru pozisyona yerleştir
  const handleDragEnd = useCallback((index: number, event: any) => {
    if (draggingPiece !== index) {
      // Animasyonları sıfırla
      const anim = dragAnimations.get(pieces[index]?.id);
      if (anim) {
        Animated.parallel([
          Animated.spring(anim.x, {
            toValue: 0,
            useNativeDriver: true,
          }),
          Animated.spring(anim.y, {
            toValue: 0,
            useNativeDriver: true,
          }),
          Animated.spring(anim.scale, {
            toValue: 1,
            useNativeDriver: true,
          }),
        ]).start();
      }
      setDraggingPiece(null);
      return;
    }
    
    const { translationX, translationY } = event.nativeEvent;
    const puzzleSize = Dimensions.get('window').width - 40;
    const pieceWidth = puzzleSize / difficulty.cols;
    const pieceHeight = puzzleSize / difficulty.rows;
    
    // Hangi pozisyona bırakıldığını hesapla
    const currentRow = Math.floor(pieces[index].currentPosition / difficulty.cols);
    const currentCol = pieces[index].currentPosition % difficulty.cols;
    
    // Eğer yeterince hareket edildiyse, pozisyonu değiştir
    const threshold = Math.min(pieceWidth, pieceHeight) * 0.3; // %30 threshold
    
    let newRow = currentRow;
    let newCol = currentCol;
    
    if (Math.abs(translationY) > threshold) {
      newRow = translationY > 0 ? currentRow + 1 : currentRow - 1;
    }
    if (Math.abs(translationX) > threshold) {
      newCol = translationX > 0 ? currentCol + 1 : currentCol - 1;
    }
    
    // Sınırları kontrol et
    const clampedRow = Math.max(0, Math.min(difficulty.rows - 1, newRow));
    const clampedCol = Math.max(0, Math.min(difficulty.cols - 1, newCol));
    const newPosition = clampedRow * difficulty.cols + clampedCol;
    
    // Eğer pozisyon değiştiyse, parçaları değiştir
    if (newPosition !== pieces[index].currentPosition) {
      const targetPieceIndex = pieces.findIndex(p => p.currentPosition === newPosition);
      if (targetPieceIndex !== -1) {
        // İki parçayı değiştir
        const newPieces = swapPieces(pieces, index, targetPieceIndex);
        setPieces(newPieces);
        setMoves(prevMoves => {
          const newMoves = prevMoves + 1;
          
          if (isPuzzleSolved(newPieces)) {
            setSolved(true);
            setShowConfetti(true);
            setTimeout(() => {
              setShowSuccessModal(true);
              Animated.spring(successScale, {
                toValue: 1,
                friction: 3,
                tension: 40,
                useNativeDriver: true,
              }).start();
            }, 800);
          }
          
          return newMoves;
        });
      }
    }
    
    // Animasyonları sıfırla
    const anim = dragAnimations.get(pieces[index].id);
    if (anim) {
      Animated.parallel([
        Animated.spring(anim.x, {
          toValue: 0,
          useNativeDriver: true,
        }),
        Animated.spring(anim.y, {
          toValue: 0,
          useNativeDriver: true,
        }),
        Animated.spring(anim.scale, {
          toValue: 1,
          useNativeDriver: true,
        }),
      ]).start();
    }
    
    setDraggingPiece(null);
  }, [draggingPiece, pieces, difficulty, dragAnimations, successScale]);

  const handleShare = async (): Promise<void> => {
    try {
      if (!puzzleRef.current) return;

      const uri = await captureRef(puzzleRef.current, {
        format: 'png',
        quality: 1,
      });

      const hasPermission = await MediaLibrary.requestPermissionsAsync();
      if (!hasPermission.granted) {
        Alert.alert('İzin Gerekli', 'Fotoğrafı kaydetmek için galeri izni gereklidir.');
        return;
      }

      await MediaLibrary.createAssetAsync(uri);
      
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: 'image/png',
          dialogTitle: 'Puzzle&apos;ı Paylaş',
        });
      } else {
        Alert.alert('Başarılı', 'Fotoğraf galerinize kaydedildi!');
      }
    } catch (error) {
      console.error('Share error:', error);
      Alert.alert('Hata', 'Paylaşım sırasında bir hata oluştu.');
    }
  };

  const handleNewPuzzle = (): void => {
    router.back();
  };

  const handlePlayAgain = (): void => {
    const newPuzzlePieces = createPuzzlePieces(difficulty.rows, difficulty.cols);
    setPieces(newPuzzlePieces);
    setMoves(0);
    setSolved(false);
    setShowSuccessModal(false);
    setShowConfetti(false);
    successScale.setValue(0);
  };

  const getPieceStyle = (piece: PuzzlePiece): ViewStyle => {
    const puzzleSize = width - 40; // Puzzle board boyutu (kare)
    const pieceWidth = puzzleSize / difficulty.cols;
    const pieceHeight = puzzleSize / difficulty.rows;
    const row = Math.floor(piece.currentPosition / difficulty.cols);
    const col = piece.currentPosition % difficulty.cols;

    return {
      width: pieceWidth,
      height: pieceHeight,
      position: 'absolute',
      left: col * pieceWidth,
      top: row * pieceHeight,
    };
  };

  const getImageStyle = (piece: PuzzlePiece): ImageStyle => {
    const puzzleSize = width - 40; // Puzzle board boyutu (kare)
    const pieceWidth = puzzleSize / difficulty.cols;
    const pieceHeight = puzzleSize / difficulty.rows;
    
    // Görsel boyutu puzzle board boyutuyla aynı olmalı
    const imageWidth = puzzleSize;
    const imageHeight = puzzleSize;
    
    // Parçanın doğru pozisyonundaki row ve col
    const correctRow = Math.floor(piece.correctPosition / difficulty.cols);
    const correctCol = piece.correctPosition % difficulty.cols;

    return {
      width: imageWidth,
      height: imageHeight,
      position: 'absolute',
      left: -correctCol * pieceWidth,
      top: -correctRow * pieceHeight,
    };
  };

  if (!imageUri || !difficulty) {
    return (
      <LinearGradient
        colors={['#667eea', '#764ba2', '#f093fb']}
        style={styles.loadingContainer}
      >
        <Text style={styles.loadingText}>Yükleniyor...</Text>
      </LinearGradient>
    );
  }

  if (pieces.length === 0) {
    return (
      <LinearGradient
        colors={['#667eea', '#764ba2', '#f093fb']}
        style={styles.loadingContainer}
      >
        <Text style={styles.loadingText}>Yükleniyor...</Text>
      </LinearGradient>
    );
  }

  return (
    <GestureHandlerRootView style={styles.container}>
      <LinearGradient
        colors={['#667eea', '#764ba2', '#f093fb']}
        style={styles.container}
      >
        {showConfetti && (
          <View style={styles.confettiContainer} pointerEvents="none">
            {Array.from({ length: 50 }).map((_, i) => (
              <Confetti key={i} delay={i * 50} />
            ))}
          </View>
        )}

        <ScrollView 
          contentContainerStyle={[
            styles.scrollContent,
            { paddingTop: Math.max(insets.top, 10) }
          ]}
          showsVerticalScrollIndicator={false}
        >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>← Geri</Text>
          </TouchableOpacity>
          <View style={styles.statsContainer}>
            <View style={styles.statBadge}>
              <Text style={styles.statEmoji}>🎯</Text>
              <Text style={styles.statsText}>{moves}</Text>
            </View>
            <View style={styles.statBadge}>
              <Text style={styles.statEmoji}>⚡</Text>
              <Text style={styles.statsText}>{difficulty.name}</Text>
            </View>
          </View>
        </View>

        {/* Puzzle Container */}
        <View style={styles.puzzleContainer}>
          {/* Referans Görsel (Tamamlanmış puzzle) */}
          <View style={styles.referenceContainer}>
            <Text style={styles.referenceTitle}>📋 Referans</Text>
            <Image
              source={{ uri: imageUri }}
              style={styles.referenceImage}
              resizeMode="cover"
            />
          </View>
          
          <View 
            ref={puzzleRef}
            style={[
              styles.puzzleBoard, 
              { 
                width: width - 40, 
                height: width - 40, // Puzzle kare olduğu için yükseklik genişlikle aynı
              }
            ]}
          >
            {pieces.map((piece, index) => {
              const anim = dragAnimations.get(piece.id);
              const isDragging = draggingPiece === index;

              return (
                <PanGestureHandler
                  key={piece.id}
                  onGestureEvent={(event) => handleDrag(index, event)}
                  onHandlerStateChange={(event) => {
                    if (event.nativeEvent.state === State.BEGAN) {
                      handleDragStart(index, event);
                    } else if (event.nativeEvent.state === State.END || event.nativeEvent.state === State.CANCELLED) {
                      handleDragEnd(index, event);
                    }
                  }}
                  enabled={!solved}
                >
                  <Animated.View
                    style={[
                      getPieceStyle(piece),
                      styles.piece,
                      solved && styles.pieceSolved,
                      isDragging && styles.pieceDragging,
                      anim && {
                        transform: [
                          { translateX: anim.x },
                          { translateY: anim.y },
                          { scale: anim.scale },
                        ],
                        zIndex: isDragging ? 1000 : 1,
                      },
                    ].filter(Boolean)}
                  >
                    <Image
                      source={{ uri: imageUri }}
                      style={getImageStyle(piece)}
                      resizeMode="cover"
                    />
                  </Animated.View>
                </PanGestureHandler>
              );
            })}
          </View>
        </View>

        {/* Instructions */}
        {!solved && (
          <View style={styles.instructionsContainer}>
            <Text style={styles.instructionsText}>
              💡 Parçaları sürükleyip doğru pozisyona bırakın
            </Text>
          </View>
        )}

        {solved && !showSuccessModal && (
          <View style={styles.solvedContainer}>
            <Text style={styles.solvedText}>🎉 Puzzle Tamamlandı!</Text>
          </View>
        )}
      </ScrollView>

      {/* Success Modal */}
      <Modal
        visible={showSuccessModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSuccessModal(false)}
        statusBarTranslucent
      >
        <View style={styles.modalOverlay}>
          <Animated.View
            style={[
              styles.modalContent,
              {
                transform: [{ scale: successScale }],
                opacity: successScale, // Opacity de ekleyelim görünürlük için
              },
            ]}
          >
            <LinearGradient
              colors={['#FFD700', '#FFA500', '#FF6347']}
              style={styles.modalGradient}
            >
              <Text style={styles.modalEmoji}>🎉</Text>
              <Text style={styles.modalTitle}>Harika!</Text>
              <Text style={styles.modalSubtitle}>
                Puzzle&apos;ı {moves} hamlede çözdünüz!
              </Text>
              
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.shareButton]}
                  onPress={handleShare}
                >
                  <Text style={styles.modalButtonText}>📤 Paylaş</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.modalButton, styles.playAgainButton]}
                  onPress={handlePlayAgain}
                >
                  <Text style={styles.modalButtonText}>🔄 Tekrar Oyna</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.modalButton, styles.newPuzzleButton]}
                  onPress={handleNewPuzzle}
                >
                  <Text style={styles.modalButtonText}>🏠 Yeni Puzzle</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </Animated.View>
        </View>
      </Modal>
      </LinearGradient>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  } as ViewStyle,
  container: {
    flex: 1,
  } as ViewStyle,
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
  loadingText: {
    fontSize: 24,
    color: '#fff',
    fontWeight: '600',
  } as TextStyle,
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 20,
  } as ViewStyle,
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  } as ViewStyle,
  backButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  } as ViewStyle,
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  } as TextStyle,
  statsContainer: {
    flexDirection: 'row',
    gap: 10,
  } as ViewStyle,
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    gap: 6,
  } as ViewStyle,
  statEmoji: {
    fontSize: 18,
  } as TextStyle,
  statsText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  } as TextStyle,
  puzzleContainer: {
    alignItems: 'center',
    marginVertical: 20,
    width: '100%',
  } as ViewStyle,
  referenceContainer: {
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 15,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    width: '100%',
    maxWidth: 200,
    alignSelf: 'center',
  } as ViewStyle,
  referenceTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  } as TextStyle,
  referenceImage: {
    width: 150,
    height: 150,
    borderRadius: 15,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  } as ImageStyle,
  puzzleBoard: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  } as ViewStyle,
  piece: {
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  } as ViewStyle,
  pieceDragging: {
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.8,
    shadowRadius: 12,
    elevation: 10,
    borderColor: '#FFD700',
    borderWidth: 3,
  } as ViewStyle,
  pieceSolved: {
    borderColor: '#FFD700',
    borderWidth: 3,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 5,
  } as ViewStyle,
  emptyPiece: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderStyle: 'dashed',
  } as ViewStyle,
  instructionsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    padding: 18,
    borderRadius: 20,
    marginTop: 20,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  } as ViewStyle,
  instructionsText: {
    color: '#fff',
    fontSize: 17,
    textAlign: 'center',
    fontWeight: '600',
  } as TextStyle,
  solvedContainer: {
    backgroundColor: 'rgba(255, 215, 0, 0.3)',
    padding: 20,
    borderRadius: 20,
    marginTop: 20,
    borderWidth: 3,
    borderColor: '#FFD700',
  } as ViewStyle,
  solvedText: {
    color: '#fff',
    fontSize: 26,
    textAlign: 'center',
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  } as TextStyle,
  confettiContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  } as ViewStyle,
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    zIndex: 9999,
  } as ViewStyle,
  modalContent: {
    width: width * 0.85,
    maxWidth: 400,
    borderRadius: 30,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  } as ViewStyle,
  modalGradient: {
    padding: 30,
    alignItems: 'center',
    minHeight: 300,
    justifyContent: 'center',
  } as ViewStyle,
  modalEmoji: {
    fontSize: 80,
    marginBottom: 10,
  } as TextStyle,
  modalTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  } as TextStyle,
  modalSubtitle: {
    fontSize: 20,
    color: '#fff',
    marginBottom: 30,
    textAlign: 'center',
    fontWeight: '600',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  } as TextStyle,
  modalButtons: {
    width: '100%',
    gap: 12,
  } as ViewStyle,
  modalButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  } as ViewStyle,
  shareButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  } as ViewStyle,
  playAgainButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  } as ViewStyle,
  newPuzzleButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  } as ViewStyle,
  modalButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  } as TextStyle,
});
