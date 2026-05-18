import React, { useState, useEffect, useCallback } from 'react';
import { View, TextInput, TouchableOpacity, Text, Alert, ActivityIndicator } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { MaterialIcons, Feather } from '@expo/vector-icons';
import { colors } from '@/assets/colors/colors';
import { router, useFocusEffect } from 'expo-router';
import { styles } from '@/src/styles/homeStyles';
import { supabase } from '@/lib/supabase';
import * as Location from 'expo-location';

const RAIO_METROS = 100;

function calcularDistancia(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371000;
    const rad = (x: number) => (x * Math.PI) / 180;
    const dLat = rad(lat2 - lat1);
    const dLng = rad(lng2 - lng1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(rad(lat1)) * Math.cos(rad(lat2)) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function CapsulePin({ capsule, onPress }: { capsule: any; onPress: (c: any) => void }) {
    const [pronto, setPronto] = useState(false);
    const desbloqueada = capsule.status === 'unlocked';

    useEffect(() => {
        setPronto(false);
    }, [capsule.status]);

    return (
        <Marker
            coordinate={{ latitude: Number(capsule.latitude), longitude: Number(capsule.longitude) }}
            onPress={() => onPress(capsule)}
            title={capsule.titulo}
            description={desbloqueada ? 'Desbloqueada' : 'Trancada'}
            tracksViewChanges={!pronto}
        >
            <View
                style={styles.pinWrapper}
                onLayout={() => setPronto(true)}
            >
                <View style={[styles.markerCircle, desbloqueada ? styles.markerUnlocked : styles.markerLocked]}>
                    <MaterialIcons
                        name={desbloqueada ? 'lock-open' : 'lock-outline'}
                        size={18}
                        color="#FFF"
                    />
                </View>
                <View style={[styles.markerTail, desbloqueada ? styles.tailUnlocked : styles.tailLocked]} />
            </View>
        </Marker>
    );
}

export default function HomeScreen() {
    const [searchQuery, setSearchQuery] = useState('');
    const [capsules, setCapsules] = useState<any[]>([]);
    const [filteredCapsules, setFilteredCapsules] = useState<any[]>([]);
    const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
    const [initialRegion, setInitialRegion] = useState<any>(null);
    const [userEmail, setUserEmail] = useState('');
    const [carregandoMapa, setCarregandoMapa] = useState(true);

    useEffect(() => {
        pegarGPS();
        carregarUsuario();

        const subscription = supabase
            .channel('capsulas_changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'capsulas' }, (payload) => {
                if (payload.eventType === 'UPDATE') {
                    const atualizada = payload.new;
                    setCapsules(prev => {
                        const novas = prev.map(c => c.id === atualizada.id ? { ...c, ...atualizada } : c);
                        setFilteredCapsules(novas);
                        return novas;
                    });
                }
            })
            .subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, []);

    useFocusEffect(
        useCallback(() => {
            fetchCapsules();
        }, [])
    );

    const pegarGPS = async () => {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
            setInitialRegion({ latitude: -24.008, longitude: -46.413, latitudeDelta: 0.05, longitudeDelta: 0.05 });
            setCarregandoMapa(false);
            return;
        }

        const ultima = await Location.getLastKnownPositionAsync({});
        if (ultima) {
            const coords = { latitude: ultima.coords.latitude, longitude: ultima.coords.longitude };
            setUserLocation(coords);
            setInitialRegion({ ...coords, latitudeDelta: 0.01, longitudeDelta: 0.01 });
            setCarregandoMapa(false);
        }

        try {
            const atual = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
            const coords = { latitude: atual.coords.latitude, longitude: atual.coords.longitude };
            setUserLocation(coords);
            if (!ultima) {
                setInitialRegion({ ...coords, latitudeDelta: 0.01, longitudeDelta: 0.01 });
                setCarregandoMapa(false);
            }
        } catch (e) {
            if (!ultima) {
                setInitialRegion({ latitude: -24.008, longitude: -46.413, latitudeDelta: 0.05, longitudeDelta: 0.05 });
                setCarregandoMapa(false);
            }
        }
    };

    const carregarUsuario = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) setUserEmail(user.email || '');
    };

    const fetchCapsules = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data, error } = await supabase
            .from('capsulas')
            .select('*')
            .eq('user_id', user.id);

        if (error) { console.log('Erro ao buscar capsulas:', error); return; }
        if (!data) return;

        const hoje = new Date();
        const paraDesbloquear = data.filter(c =>
            c.status === 'locked' && new Date(c.data_desbloqueio) <= hoje
        );

        if (paraDesbloquear.length > 0) {
            await supabase
                .from('capsulas')
                .update({ status: 'unlocked' })
                .in('id', paraDesbloquear.map(c => c.id));
            paraDesbloquear.forEach(c => { c.status = 'unlocked'; });
        }

        setCapsules(data);
        setFilteredCapsules(data);
    };

    const handleCapsulePress = async (capsule: any) => {
        if (capsule.status === 'locked') {
            const dias = Math.ceil((new Date(capsule.data_desbloqueio).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
            Alert.alert(
                'Capsula trancada',
                `Faltam ${dias} ${dias === 1 ? 'dia' : 'dias'} para a abertura.`
            );
            return;
        }

        let locAtual = userLocation;
        try {
            const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
            locAtual = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
            setUserLocation(locAtual);
        } catch (e) {}

        if (!locAtual) {
            Alert.alert('GPS indisponivel', 'Nao foi possivel verificar sua localizacao.');
            return;
        }

        const distancia = calcularDistancia(
            locAtual.latitude, locAtual.longitude,
            Number(capsule.latitude), Number(capsule.longitude)
        );

        if (distancia > RAIO_METROS) {
            Alert.alert(
                'Fora do alcance',
                `Voce esta a ${Math.round(distancia)}m. Chegue a menos de ${RAIO_METROS}m para abrir.`
            );
            return;
        }

        router.push(`/(tabs)/view?id=${capsule.id}`);
    };

    const handleSearch = (texto: string) => {
        setSearchQuery(texto);
        if (texto.trim() === '') {
            setFilteredCapsules(capsules);
        } else {
            const q = texto.toLowerCase();
            setFilteredCapsules(capsules.filter(c =>
                c.titulo?.toLowerCase().includes(q) ||
                c.description?.toLowerCase().includes(q)
            ));
        }
    };

    if (carregandoMapa) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <MapView
                style={styles.map}
                initialRegion={initialRegion}
                showsUserLocation={true}
                showsMyLocationButton={false}
            >
                {filteredCapsules.map((capsule) => (
                    <CapsulePin
                        key={capsule.id}
                        capsule={capsule}
                        onPress={handleCapsulePress}
                    />
                ))}
            </MapView>

            <View style={styles.headerContainer}>
                <Feather name="search" size={20} color="#9CA3AF" style={styles.searchIcon} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Buscar memorias..."
                    placeholderTextColor="#9CA3AF"
                    value={searchQuery}
                    onChangeText={handleSearch}
                />
            </View>

            <TouchableOpacity style={styles.fab} onPress={() => router.push('/(tabs)/criar')} activeOpacity={0.8}>
                <MaterialIcons name="add" size={32} color="#FFF" />
            </TouchableOpacity>
        </View>
    );
}