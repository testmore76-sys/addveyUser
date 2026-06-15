import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Image } from 'react-native';

const MapViewButton = ({title ="Map", onPress }) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.button} onPress={onPress}>
      <Text style={styles.text}>{title ?? 'Map'}</Text>
        <Image
          source={require("../../assets/images/map-icon.png")}
          style={styles.icon}
        />
       
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 10,
    alignSelf: 'center',
    zIndex: 1000,
  },
  button: {
    backgroundColor: '#333',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  icon: {
    width: 16,
    height: 16,
    resizeMode: 'contain',
    tintColor: '#fff',
    marginHorizontal:4
  },
  text: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 8,
    fontSize: 15,
  },
});

export default MapViewButton;