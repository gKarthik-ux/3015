import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Alert,
  Dimensions,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  Text,
  TextInput,
  Surface,
  FAB,
} from 'react-native-paper';
import Voice from '@react-native-voice/voice';
import Tts from 'react-native-tts';
import { useSocket } from '../services/SocketService';
import { theme } from '../utils/theme';

const { width } = Dimensions.get('window');

const VoiceScreen = () => {
  const { isConnected, emit, on, off } = useSocket();
  const [isListening, setIsListening] = useState(false);
  const [recognizedText, setRecognizedText] = useState('');
  const [textInput, setTextInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastResponse, setLastResponse] = useState('');

  // Animation values
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const waveAnims = useRef([...Array(5)].map(() => new Animated.Value(10))).current;

  useEffect(() => {
    // Initialize Text-to-Speech
    Tts.setDefaultLanguage('en-US');
    Tts.setDefaultRate(0.5);
    Tts.setDefaultPitch(1.0);

    // Initialize Voice Recognition
    Voice.onSpeechStart = onSpeechStart;
    Voice.onSpeechRecognized = onSpeechRecognized;
    Voice.onSpeechEnd = onSpeechEnd;
    Voice.onSpeechError = onSpeechError;
    Voice.onSpeechResults = onSpeechResults;
    Voice.onSpeechPartialResults = onSpeechPartialResults;

    return () => {
      Voice.destroy();
      Tts.stop();
    };
  }, []);

  useEffect(() => {
    // Socket event listeners
    const handleCommandResult = (result) => {
      setIsProcessing(false);
      setLastResponse(result.response);
      
      if (result.response) {
        // Speak the response
        Tts.speak(result.response);
      }
    };

    on('command-result', handleCommandResult);

    return () => {
      off('command-result', handleCommandResult);
    };
  }, [on, off]);

  useEffect(() => {
    // Pulse animation for listening state
    if (isListening) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();

      // Wave animation
      const waves = waveAnims.map((anim, index) =>
        Animated.loop(
          Animated.sequence([
            Animated.timing(anim, {
              toValue: 30 + Math.random() * 20,
              duration: 400 + index * 100,
              useNativeDriver: false,
            }),
            Animated.timing(anim, {
              toValue: 10,
              duration: 400 + index * 100,
              useNativeDriver: false,
            }),
          ])
        )
      );

      waves.forEach((wave, index) => {
        setTimeout(() => wave.start(), index * 50);
      });

      return () => {
        pulse.stop();
        waves.forEach(wave => wave.stop());
      };
    } else {
      pulseAnim.setValue(1);
      waveAnims.forEach(anim => anim.setValue(10));
    }
  }, [isListening, pulseAnim, waveAnims]);

  const onSpeechStart = (e) => {
    console.log('Speech started');
    setRecognizedText('');
  };

  const onSpeechRecognized = (e) => {
    console.log('Speech recognized');
  };

  const onSpeechEnd = (e) => {
    console.log('Speech ended');
    setIsListening(false);
  };

  const onSpeechError = (e) => {
    console.error('Speech error:', e.error);
    setIsListening(false);
    Alert.alert('Speech Error', `${e.error?.message || 'Unknown error'}`);
  };

  const onSpeechResults = (e) => {
    const text = e.value?.[0] || '';
    setRecognizedText(text);
    if (text && isConnected) {
      processCommand(text);
    }
  };

  const onSpeechPartialResults = (e) => {
    const text = e.value?.[0] || '';
    setRecognizedText(text);
  };

  const startListening = async () => {
    if (!isConnected) {
      Alert.alert('Not Connected', 'Please check your connection to the Jarvis server.');
      return;
    }

    try {
      await Voice.start('en-US');
      setIsListening(true);
      setRecognizedText('');
    } catch (error) {
      console.error('Start listening error:', error);
      Alert.alert('Error', 'Failed to start voice recognition');
    }
  };

  const stopListening = async () => {
    try {
      await Voice.stop();
      setIsListening(false);
    } catch (error) {
      console.error('Stop listening error:', error);
    }
  };

  const processCommand = (command) => {
    if (!command.trim() || !isConnected) return;

    setIsProcessing(true);
    setLastResponse('');
    emit('voice-command', { command: command.trim() });
  };

  const handleTextSubmit = () => {
    if (!textInput.trim() || !isConnected) return;

    processCommand(textInput);
    setTextInput('');
  };

  const handleToggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const stopSpeaking = () => {
    Tts.stop();
  };

  return (
    <View style={styles.container}>
      {/* Voice Button */}
      <View style={styles.voiceSection}>
        <Animated.View
          style={[
            styles.voiceButtonContainer,
            {
              transform: [{ scale: pulseAnim }],
            },
          ]}
        >
          <FAB
            style={[
              styles.voiceButton,
              {
                backgroundColor: isListening 
                  ? theme.colors.accent 
                  : theme.colors.primary,
              },
            ]}
            icon={isListening ? 'stop' : 'microphone'}
            size="large"
            onPress={handleToggleListening}
            disabled={!isConnected || isProcessing}
          />
        </Animated.View>

        {/* Voice Visualizer */}
        {isListening && (
          <View style={styles.visualizer}>
            {waveAnims.map((anim, index) => (
              <Animated.View
                key={index}
                style={[
                  styles.waveBar,
                  {
                    height: anim,
                  },
                ]}
              />
            ))}
          </View>
        )}

        {/* Status Text */}
        <Text style={styles.statusText}>
          {!isConnected && 'Not connected to server'}
          {isConnected && !isListening && !isProcessing && 'Tap to start voice command'}
          {isListening && 'Listening... Speak now'}
          {isProcessing && 'Processing command...'}
        </Text>

        {/* Recognized Text */}
        {recognizedText && (
          <Card style={styles.recognizedCard}>
            <Card.Content>
              <Text style={styles.recognizedText}>{recognizedText}</Text>
            </Card.Content>
          </Card>
        )}
      </View>

      {/* Text Input Section */}
      <Surface style={styles.textSection}>
        <Title style={styles.sectionTitle}>Type Command</Title>
        <View style={styles.textInputContainer}>
          <TextInput
            style={styles.textInput}
            mode="outlined"
            placeholder="Type your command here..."
            value={textInput}
            onChangeText={setTextInput}
            disabled={!isConnected || isProcessing}
            theme={{ colors: { primary: theme.colors.primary } }}
          />
          <Button
            mode="contained"
            style={styles.sendButton}
            onPress={handleTextSubmit}
            disabled={!isConnected || !textInput.trim() || isProcessing}
          >
            Send
          </Button>
        </View>
      </Surface>

      {/* Response Section */}
      {lastResponse && (
        <Card style={styles.responseCard}>
          <Card.Content>
            <View style={styles.responseHeader}>
              <Title style={styles.responseTitle}>Jarvis Response</Title>
              <Button
                mode="text"
                onPress={stopSpeaking}
                style={styles.stopButton}
              >
                Stop
              </Button>
            </View>
            <Paragraph style={styles.responseText}>{lastResponse}</Paragraph>
          </Card.Content>
        </Card>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: theme.spacing.md,
  },
  voiceSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
  },
  voiceButtonContainer: {
    marginBottom: theme.spacing.lg,
  },
  voiceButton: {
    width: 120,
    height: 120,
  },
  visualizer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    height: 50,
    marginVertical: theme.spacing.lg,
    gap: 4,
  },
  waveBar: {
    width: 4,
    backgroundColor: theme.colors.primary,
    borderRadius: 2,
    minHeight: 10,
  },
  statusText: {
    color: theme.colors.placeholder,
    fontSize: theme.fontSize.md,
    textAlign: 'center',
    marginVertical: theme.spacing.md,
  },
  recognizedCard: {
    width: '100%',
    marginTop: theme.spacing.md,
    backgroundColor: theme.colors.surface,
  },
  recognizedText: {
    color: theme.colors.text,
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.medium,
    textAlign: 'center',
  },
  textSection: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.medium,
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: theme.fontSize.lg,
    marginBottom: theme.spacing.sm,
  },
  textInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  textInput: {
    flex: 1,
  },
  sendButton: {
    backgroundColor: theme.colors.primary,
  },
  responseCard: {
    backgroundColor: theme.colors.surface,
    marginBottom: theme.spacing.md,
  },
  responseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  responseTitle: {
    color: theme.colors.text,
    fontSize: theme.fontSize.lg,
  },
  stopButton: {
    minWidth: 60,
  },
  responseText: {
    color: theme.colors.placeholder,
    fontSize: theme.fontSize.md,
    lineHeight: 22,
  },
});

export default VoiceScreen;
