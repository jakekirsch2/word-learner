import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { spanishWords } from '../../data/spanishWords';
import { tagalogWords } from '../../data/tagalogWords';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 40;

const Dropdown = ({ label, value, options, onSelect, isOpen, onToggle }) => {
  return (
    <View style={styles.dropdownContainer}>
      <Text style={styles.dropdownLabel}>{label}</Text>
      <TouchableOpacity style={styles.dropdownButton} onPress={onToggle}>
        <Text style={styles.dropdownButtonText}>{value}</Text>
        <Text style={styles.dropdownArrow}>{isOpen ? '▲' : '▼'}</Text>
      </TouchableOpacity>
      {isOpen && (
        <View style={styles.dropdownList}>
          {options.map((option, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.dropdownItem,
                option === value && styles.dropdownItemSelected,
              ]}
              onPress={() => onSelect(option)}
            >
              <Text
                style={[
                  styles.dropdownItemText,
                  option === value && styles.dropdownItemTextSelected,
                ]}
              >
                {option}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

const FlipCard = ({ word, translation, language }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const flipAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setIsFlipped(false);
    flipAnimation.setValue(0);
  }, [word]);

  const flipCard = () => {
    const toValue = isFlipped ? 0 : 1;
    Animated.spring(flipAnimation, {
      toValue,
      friction: 8,
      tension: 10,
      useNativeDriver: true,
    }).start();
    setIsFlipped(!isFlipped);
  };

  const frontInterpolate = flipAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const backInterpolate = flipAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['180deg', '360deg'],
  });

  const frontAnimatedStyle = {
    transform: [{ rotateY: frontInterpolate }],
  };

  const backAnimatedStyle = {
    transform: [{ rotateY: backInterpolate }],
  };

  return (
    <TouchableOpacity onPress={flipCard} activeOpacity={0.9}>
      <View style={styles.cardContainer}>
        <Animated.View style={[styles.card, styles.cardFront, frontAnimatedStyle]}>
          <Text style={styles.cardLanguageLabel}>{language}</Text>
          <Text style={styles.cardWord}>{word}</Text>
          <Text style={styles.tapHint}>Tap to reveal translation</Text>
        </Animated.View>
        <Animated.View style={[styles.card, styles.cardBack, backAnimatedStyle]}>
          <Text style={styles.cardLanguageLabel}>English</Text>
          <Text style={styles.cardTranslation}>{translation}</Text>
          <Text style={styles.tapHint}>Tap to flip back</Text>
        </Animated.View>
      </View>
    </TouchableOpacity>
  );
};

export default function HomeScreen() {
  const [language, setLanguage] = useState('Spanish');
  const [wordCount, setWordCount] = useState('5');
  const [dailyWords, setDailyWords] = useState([]);
  const [languageDropdownOpen, setLanguageDropdownOpen] = useState(false);
  const [countDropdownOpen, setCountDropdownOpen] = useState(false);

  const languages = ['Spanish', 'Tagalog', 'Both'];
  const wordCounts = ['3', '5', '10', '15', '20', '25', '30'];

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const savedLang = await AsyncStorage.getItem('languagePreference');
      const savedCount = await AsyncStorage.getItem('wordCount');
      if (savedLang) setLanguage(savedLang);
      if (savedCount) setWordCount(savedCount);
    } catch (error) {
      console.error('Failed to load preferences:', error);
    }
  };

  const savePreference = async (key, value) => {
    try {
      await AsyncStorage.setItem(key, value);
    } catch (error) {
      console.error('Failed to save preference:', error);
    }
  };

  const getWordList = () => {
    if (language === 'Both') {
      const spanishTagged = spanishWords.map(w => ({ ...w, language: 'Spanish' }));
      const tagalogTagged = tagalogWords.map(w => ({ ...w, language: 'Tagalog' }));
      return [...spanishTagged, ...tagalogTagged];
    } else if (language === 'Tagalog') {
      return tagalogWords.map(w => ({ ...w, language: 'Tagalog' }));
    } else {
      return spanishWords.map(w => ({ ...w, language: 'Spanish' }));
    }
  };

  const getRandomWords = (count) => {
    const wordList = getWordList();
    const today = new Date();
    const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();

    const seededRandom = (s) => {
      const x = Math.sin(s) * 10000;
      return x - Math.floor(x);
    };

    const shuffled = [...wordList].sort((a, b) => {
      const randA = seededRandom(seed + wordList.indexOf(a));
      const randB = seededRandom(seed + wordList.indexOf(b));
      return randA - randB;
    });

    return shuffled.slice(0, parseInt(count));
  };

  useEffect(() => {
    setDailyWords(getRandomWords(wordCount));
  }, [wordCount, language]);

  const handleLanguageSelect = async (lang) => {
    setLanguage(lang);
    setLanguageDropdownOpen(false);
    await savePreference('languagePreference', lang);
  };

  const handleCountSelect = async (count) => {
    setWordCount(count);
    setCountDropdownOpen(false);
    await savePreference('wordCount', count);
  };

  const handleLanguageToggle = () => {
    setLanguageDropdownOpen(!languageDropdownOpen);
    setCountDropdownOpen(false);
  };

  const handleCountToggle = () => {
    setCountDropdownOpen(!countDropdownOpen);
    setLanguageDropdownOpen(false);
  };

  const refreshWords = () => {
    const wordList = getWordList();
    const shuffled = [...wordList].sort(() => Math.random() - 0.5);
    setDailyWords(shuffled.slice(0, parseInt(wordCount)));
  };

  const getSubtitleText = () => {
    if (language === 'Both') {
      return `Learn ${wordCount} new words in Spanish & Tagalog`;
    }
    return `Learn ${wordCount} new words in ${language}`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Daily Word Learner</Text>
        <Text style={styles.subtitle}>{getSubtitleText()}</Text>
      </View>

      <View style={styles.controls}>
        <Dropdown
          label="Language"
          value={language}
          options={languages}
          onSelect={handleLanguageSelect}
          isOpen={languageDropdownOpen}
          onToggle={handleLanguageToggle}
        />
        <Dropdown
          label="Words/Day"
          value={wordCount}
          options={wordCounts}
          onSelect={handleCountSelect}
          isOpen={countDropdownOpen}
          onToggle={handleCountToggle}
        />
      </View>

      <TouchableOpacity style={styles.refreshButton} onPress={refreshWords}>
        <Text style={styles.refreshButtonText}>Shuffle New Words</Text>
      </TouchableOpacity>

      <ScrollView
        style={styles.cardsContainer}
        contentContainerStyle={styles.cardsContent}
        showsVerticalScrollIndicator={false}
      >
        {dailyWords.map((item, index) => (
          <FlipCard
            key={`${item.language}-${index}-${item.word}`}
            word={item.word}
            translation={item.translation}
            language={item.language}
          />
        ))}
        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9f9fc',
    paddingTop: Platform.OS === 'android' ? 40 : 60,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666666',
  },
  controls: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 15,
    zIndex: 1000,
    justifyContent: 'space-between',
  },
  dropdownContainer: {
    width: '48%',
    zIndex: 1000,
  },
  dropdownLabel: {
    fontSize: 12,
    color: '#888888',
    marginBottom: 5,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  dropdownButton: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d0d0d0',
  },
  dropdownButtonText: {
    color: '#222222',
    fontSize: 16,
  },
  dropdownArrow: {
    color: '#0078d7',
    fontSize: 12,
  },
  dropdownList: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderRadius: 10,
    marginTop: 5,
    borderWidth: 1,
    borderColor: '#d0d0d0',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  dropdownItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  dropdownItemSelected: {
    backgroundColor: '#e6f0ff',
  },
  dropdownItemText: {
    color: '#222222',
    fontSize: 16,
  },
  dropdownItemTextSelected: {
    color: '#0078d7',
    fontWeight: 'bold',
  },
  refreshButton: {
    backgroundColor: '#0078d7',
    marginHorizontal: 20,
    marginBottom: 15,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  refreshButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  cardsContainer: {
    flex: 1,
  },
  cardsContent: {
    paddingHorizontal: 20,
  },
  cardContainer: {
    width: CARD_WIDTH,
    height: 180,
    marginBottom: 15,
  },
  card: {
    width: '100%',
    height: '100%',
    borderRadius: 15,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    backfaceVisibility: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  cardFront: {
    backgroundColor: '#ffffff',
  },
  cardBack: {
    backgroundColor: '#f1f0ff',
  },
  cardLanguageLabel: {
    position: 'absolute',
    top: 15,
    left: 20,
    fontSize: 12,
    color: '#777777',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  cardWord: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#222222',
    textAlign: 'center',
  },
  cardTranslation: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#222222',
    textAlign: 'center',
  },
  tapHint: {
    position: 'absolute',
    bottom: 15,
    fontSize: 12,
    color: '#777777',
  },
  bottomPadding: {
    height: 30,
  },
});
