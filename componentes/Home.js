import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Image } from 'react-native';

export default function Home() {
  const [data, setData] = useState([]);

  useEffect(() => {
    const obtenerDatos = async () => {
      try {
        const res = await fetch("https://thronesapi.com/api/v2/Characters");
        const json = await res.json();
        setData(json);
      } catch (error) {
        console.log("Error al obtener personajes:", error);
      }
    };

    obtenerDatos();
  }, []);

  return (
    <ScrollView>
      <View style={styles.lista}>
        {data.map((personaje) => (
          <View key={personaje.id} style={styles.item}>
            <Text style={styles.nombre}>
              {personaje.fullName}
            </Text>
            <Text style={styles.detalle}>
              {personaje.title} — {personaje.family}
            </Text>

            <Image
              source={{ uri: personaje.imageUrl }}
              style={styles.imagen}
            />
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  lista: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    justifyContent: 'space-between',
    padding: 10,
  },
  item: {
    backgroundColor: 'aliceblue',
    width: '48%',
    padding: 10,
    alignItems: 'center',
    marginBottom: 10,
    borderRadius: 10
  },
  nombre: {
    fontWeight: 'bold',
    marginBottom: 5,
    textAlign: 'center'
  },
  detalle: {
    fontSize: 12,
    marginBottom: 10,
    textAlign: 'center'
  },
  imagen: {
    width: 120,
    height: 120,
    resizeMode: 'contain',
    borderRadius: 10
  }
});
