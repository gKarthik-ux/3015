import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 32px;
  padding: 32px;
  height: 100%;
  justify-content: center;
`;

const VoiceButton = styled(motion.button)`
  width: 200px;
  height: 200px;
  border-radius: 50%;
  border: none;
  background: ${props => props.isListening 
    ? 'linear-gradient(135deg, #ff00a2 0%, #00a2ff 100%)'
    : 'linear-gradient(135deg, #00a2ff 0%, #ff00a2 100%)'
  };
  color: white;
  font-size: 24px;
  font-weight: bold;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 10px;
    left: 10px;
    right: 10px;
    bottom: 10px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(10px);
  }

  &:hover {
    transform: scale(1.05);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
  }
`;

const ButtonText = styled.span`
  position: relative;
  z-index: 2;
`;

const VoiceVisualizer = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
  height: 40px;
  margin-top: 16px;
`;

const VisualBar = styled(motion.div)`
  width: 4px;
  background: ${props => props.theme.colors.primary};
  border-radius: 2px;
  min-height: 10px;
`;

const StatusText = styled.div`
  color: ${props => props.theme.colors.text.secondary};
  font-size: 16px;
  margin-top: 16px;
  text-align: center;
`;

const CommandInput = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
  width: 100%;
  max-width: 500px;
`;

const TextInput = styled.input`
  flex: 1;
  padding: 16px;
  border-radius: 25px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  color: white;
  font-size: 16px;

  &::placeholder {
    color: ${props => props.theme.colors.text.muted};
  }

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
    box-shadow: 0 0 20px rgba(0, 162, 255, 0.3);
  }
`;

const SendButton = styled(motion.button)`
  padding: 16px 24px;
  border-radius: 25px;
  border: none;
  background: ${props => props.theme.colors.primary};
  color: white;
  font-weight: bold;
  cursor: pointer;

  &:hover {
    background: ${props => props.theme.colors.secondary};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const VoiceInterface = ({ 
  isListening, 
  onStartListening, 
  onStopListening, 
  onVoiceCommand,
  onTextCommand,
  isConnected 
}) => {
  const [textInput, setTextInput] = useState('');
  const [isRecognizing, setIsRecognizing] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Initialize speech recognition if available
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onstart = () => {
        setIsRecognizing(true);
        onStartListening();
      };

      recognitionRef.current.onend = () => {
        setIsRecognizing(false);
        onStopListening();
      };

      recognitionRef.current.onresult = (event) => {
        const last = event.results.length - 1;
        const command = event.results[last][0].transcript;
        
        if (event.results[last].isFinal) {
          onVoiceCommand(command);
        }
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsRecognizing(false);
        onStopListening();
      };
    }
  }, [onStartListening, onStopListening, onVoiceCommand]);

  const handleVoiceButtonClick = () => {
    if (!isConnected) return;

    if (isRecognizing) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
    }
  };

  const handleTextSubmit = (e) => {
    e.preventDefault();
    if (textInput.trim() && isConnected) {
      onTextCommand(textInput.trim());
      setTextInput('');
    }
  };

  const visualBars = Array.from({ length: 5 }, (_, i) => (
    <VisualBar
      key={i}
      animate={{
        height: isListening 
          ? [10, Math.random() * 30 + 20, 10]
          : 10
      }}
      transition={{
        duration: 0.5,
        repeat: isListening ? Infinity : 0,
        delay: i * 0.1
      }}
    />
  ));

  return (
    <Container>
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <VoiceButton
          isListening={isListening}
          onClick={handleVoiceButtonClick}
          disabled={!isConnected}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          animate={isListening ? {
            boxShadow: [
              '0 0 20px rgba(255, 0, 162, 0.5)',
              '0 0 40px rgba(0, 162, 255, 0.5)',
              '0 0 20px rgba(255, 0, 162, 0.5)'
            ]
          } : {}}
          transition={{ duration: 1, repeat: isListening ? Infinity : 0 }}
        >
          <ButtonText>
            {!isConnected ? 'Offline' : isListening ? 'Listening...' : 'Talk to Jarvis'}
          </ButtonText>
        </VoiceButton>

        <AnimatePresence>
          {isListening && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <VoiceVisualizer>
                {visualBars}
              </VoiceVisualizer>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <StatusText>
        {!isConnected && 'Connecting to Jarvis...'}
        {isConnected && !isListening && 'Click the button or type a command'}
        {isConnected && isListening && 'Listening for your command...'}
      </StatusText>

      <form onSubmit={handleTextSubmit}>
        <CommandInput>
          <TextInput
            type="text"
            placeholder="Type a command here..."
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            disabled={!isConnected}
          />
          <SendButton
            type="submit"
            disabled={!isConnected || !textInput.trim()}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Send
          </SendButton>
        </CommandInput>
      </form>
    </Container>
  );
};

export default VoiceInterface;
