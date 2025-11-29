import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { styles } from './Styles'
import MapView, { Polyline } from 'react-native-maps';
import geoJsonData from './InterpolatedItenario4326.json';

import {
  requestForegroundPermissionsAsync,
  getCurrentPositionAsync,
  LocationObject
}
  from 'expo-location';


export default function App() {
  const [location, setLocation] = useState<LocationObject | null>(null);

  async function requestLocationPermission() {
    const { granted } = await requestForegroundPermissionsAsync();

    if (granted) {
      const currentPosition = await getCurrentPositionAsync();
      setLocation(currentPosition);

      console.log("Loalização atual: ", currentPosition);
    }
  }

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const groupedCoordinates = (geoJsonData as any).features.reduce((acc: any, feature: any) => {
    const name = feature.properties.Name;
    if (!acc[name]) {
      acc[name] = [];
    }
    acc[name].push({
      latitude: feature.geometry.coordinates[1],
      longitude: feature.geometry.coordinates[0],
    });
    return acc;
  }, {});

  const paths = Object.values(groupedCoordinates) as { latitude: number; longitude: number }[][];

  return (
    <View style={styles.container}>
      {
        location &&
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            latitudeDelta: 0.0922,
            longitudeDelta: 0.0421,
          }}
        >
          {paths.map((coordinates, index) => (
            <Polyline
              key={index}
              coordinates={coordinates}
              strokeColor="#0004ff71"
              strokeWidth={3}
            />
          ))}
        </MapView>
      }
    </View>
  );
}
