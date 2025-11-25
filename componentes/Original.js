import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Alert
} from 'react-native';

import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db, auth } from '../firebase/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ-:\' '.split('');
const MAX_ATTEMPTS = 5;

export default function JuegoGOT() {
  const [name, setName] = useState('');
  const [image, setImage] = useState('');
  const [family, setFamily] = useState('');
  const [guessedLetters, setGuessedLetters] = useState([]);
  const [wrongGuesses, setWrongGuesses] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [loading, setLoading] = useState(true);

  const [userWin, setUserWin] = useState(0);
  const [userLose, setUserLose] = useState(0);
  const [uid, setUid] = useState(null);

  // Escuchar login
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) setUid(user.uid);
    });
    return unsubscribe;
  }, []);

  // cargar datos del usuario
  useEffect(() => {
    if (!uid) return;

    const traerDatos = async () => {
      const refU = doc(db, 'usuarios', uid);
      const snap = await getDoc(refU);

      if (snap.exists()) {
        let data = snap.data();
        setUserWin(data.ganados || 0);
        setUserLose(data.perdidos || 0);
      } else {
        await setDoc(refU, { ganados: 0, perdidos: 0 });
      }

      setLoading(false);
    };

    traerDatos();
  }, [uid]);

  // Guardar resultados
  const guardarResultado = async (acierto) => {
    if (!uid) return;

    const fecha = new Date().toISOString();

    const resultado = {
      uid,
      personaje: name,
      aciertos: acierto ? 1 : 0,
      errores: acierto ? 0 : 1,
      fecha
    };

    await setDoc(doc(db, 'resultados', `${uid}_${fecha}`), resultado);

    const refU = doc(db, 'usuarios', uid);
    await updateDoc(refU, {
      ganados: acierto ? userWin + 1 : userWin,
      perdidos: !acierto ? userLose + 1 : userLose
    });
  };

  // Traer personaje de GOT
  const fetchCharacter = async () => {
    setLoading(true);

    try {
      const response = await fetch("https://thronesapi.com/api/v2/Characters");
      const characters = await response.json();

      const randomChar = characters[Math.floor(Math.random() * characters.length)];

      setName(randomChar.fullName.toUpperCase());
      setImage(randomChar.imageUrl);
      setFamily(randomChar.family);

      setLoading(false);

    } catch (err) {
      console.log("Error obteniendo personaje:", err);
    }
  };

  // cargar primer personaje
  useEffect(() => {
    fetchCharacter();
  }, []);

  const handleLetterClick = async (letter) => {
    if (guessedLetters.includes(letter) || gameOver || gameWon) return;

    const newGuess = [...guessedLetters, letter];
    setGuessedLetters(newGuess);

    if (!name.includes(letter)) {
      const fails = wrongGuesses + 1;
      setWrongGuesses(fails);

      if (fails >= MAX_ATTEMPTS) {
        setGameOver(true);
        setUserLose(userLose + 1);
        await guardarResultado(false);
      }
    } else {
      const allCorrect = name.split('').every((l) => newGuess.includes(l) || l === ' ');
      if (allCorrect) {
        setGameWon(true);
        setUserWin(userWin + 1);
        await guardarResultado(true);
      }
    }
  };

  const renderWord = () =>
    name.split('').map((letter, index) => (
      <Text key={index} style={styles.letter}>
        {guessedLetters.includes(letter) || gameOver || gameWon || letter === ' '
          ? letter
          : '_'}
      </Text>
    ));

  const restartGame = () => {
    setGuessedLetters([]);
    setWrongGuesses(0);
    setGameOver(false);
    setGameWon(false);

    fetchCharacter();
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Adivina el Personaje de GOT</Text>
      <Text style={styles.stats}>Ganados: {userWin} | Perdidos: {userLose}</Text>

      {loading ? (
        <ActivityIndicator size="large" />
      ) : (
        <>
          <Image source={{ uri: image }} style={styles.image} />

          <Text style={styles.family}>Casa: {family}</Text>

          <View style={styles.wordContainer}>{renderWord()}</View>

          <View style={styles.keyboard}>
            {ALPHABET.map((letter) => (
              <TouchableOpacity
                key={letter}
                onPress={() => handleLetterClick(letter)}
                disabled={guessedLetters.includes(letter) || gameOver || gameWon}
                style={[
                  styles.key,
                  guessedLetters.includes(letter) && styles.keyDisabled,
                ]}
              >
                <Text>{letter}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.attempts}>
            Fallos: {wrongGuesses} / {MAX_ATTEMPTS}
          </Text>

          {gameOver && <Text style={styles.lost}>💀 ¡Perdiste! Era: {name}</Text>}
          {gameWon && <Text style={styles.won}>🎉 ¡Ganaste!</Text>}

          {(gameWon || gameOver) && (
            <TouchableOpacity style={styles.button} onPress={restartGame}>
              <Text style={styles.buttonText}>Jugar otra vez</Text>
            </TouchableOpacity>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, alignItems: 'center' },
  title: { fontSize: 24, marginBottom: 10 },
  image: { width: 150, height: 150, marginVertical: 10 },
  family: { fontSize: 16, marginBottom: 10 },
  stats: { marginBottom: 10, fontSize: 16 },
  wordContainer: { flexDirection: 'row', marginBottom: 20, flexWrap: 'wrap' },
  letter: { fontSize: 28, marginHorizontal: 4 },
  keyboard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 20,
  },
  key: {
    backgroundColor: '#eee',
    padding: 10,
    margin: 4,
    borderRadius: 4,
    width: 40,
    alignItems: 'center',
  },
  keyDisabled: { backgroundColor: '#ccc' },
  attempts: { fontSize: 16, marginBottom: 10 },
  lost: { color: 'red', fontSize: 18 },
  won: { color: 'green', fontSize: 18 },
  button: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#0066cc',
    borderRadius: 5,
  },
  buttonText: { color: 'white', fontWeight: 'bold' },
});
