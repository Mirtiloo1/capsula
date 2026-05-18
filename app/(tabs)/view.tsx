import React, { useState, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView, Share, ActivityIndicator, Alert } from 'react-native';
import { MaterialIcons, FontAwesome } from '@expo/vector-icons';
import { colors } from '@/assets/colors/colors';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { styles } from '@/src/styles/viewStyles';
import { supabase } from '@/lib/supabase';
import MapView, { Marker } from 'react-native-maps';

export default function TelaVisualizarCapsula() {
    const insets = useSafeAreaInsets();
    const { id } = useLocalSearchParams();
    const [capsula, setCapsula] = useState<any>(null);
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        if (id) {
            buscarCapsula();
        }
    }, [id]);

    const buscarCapsula = async () => {
        try {
            const { data, error } = await supabase
                .from('capsulas')
                .select('*')
                .eq('id', id)
                .single();

            if (error) throw error;
            setCapsula(data);
        } catch (erro) {
            Alert.alert('Erro', 'Nao foi possivel carregar esta memoria.');
            router.back();
        } finally {
            setCarregando(false);
        }
    };

    const formatarData = (dataIso: string) => {
        if (!dataIso) return 'DATA INVALIDA';
        const data = new Date(dataIso);
        return data.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        }).toUpperCase();
    };

    const deletarCapsula = async () => {
        Alert.alert(
            'Apagar memoria',
            'Esta ação é irreversível. Deseja continuar?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Apagar',
                    style: 'destructive',
                    onPress: async () => {
                        const { error } = await supabase
                            .from('capsulas')
                            .delete()
                            .eq('id', id);

                        if (error) {
                            Alert.alert('Erro', 'Nao foi possivel apagar esta memoria.');
                            return;
                        }
                        router.replace('/(tabs)/home');
                    }
                }
            ]
        );
    };

    const compartilharMemoria = async () => {
        if (!capsula) return;
        try {
            await Share.share({
                message: `Olha essa lembranca que eu desenterrei no TimeCapsule: ${capsula.titulo}!\n\n"${capsula.description}"`,
            });
        } catch (error) {
            console.log(error);
        }
    };

    if (carregando) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    if (!capsula) return null;

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                <View style={styles.header}>
                    <TouchableOpacity style={styles.iconButton} onPress={() => router.back()}>
                        <MaterialIcons name="chevron-left" size={28} color="#FFF" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>TimeCapsule Urbana</Text>
                    <TouchableOpacity style={styles.iconButton} onPress={deletarCapsula}>
                        <MaterialIcons name="delete" size={24} color="#FFF" />
                    </TouchableOpacity>
                </View>

                <View style={styles.polaroidContainer}>
                    <View style={styles.polaroid}>
                        <Image
                            source={{ uri: capsula.foto_url }}
                            style={styles.polaroidImage}
                        />
                        <Text style={styles.polaroidTitle}>{capsula.titulo}</Text>
                        <Text style={styles.polaroidDate}>{formatarData(capsula.criar_em)}</Text>

                        <View style={styles.badge}>
                            <MaterialIcons name="workspace-premium" size={20} color="#FFF" />
                        </View>
                    </View>
                </View>

                <View style={styles.mapCard}>
                    {capsula.latitude && capsula.longitude ? (
                        <MapView
                            style={styles.mapImage}
                            initialRegion={{
                                latitude: Number(capsula.latitude),
                                longitude: Number(capsula.longitude),
                                latitudeDelta: 0.005,
                                longitudeDelta: 0.005,
                            }}
                            scrollEnabled={false}
                            zoomEnabled={false}
                            pitchEnabled={false}
                            rotateEnabled={false}
                        >
                            <Marker
                                coordinate={{ latitude: Number(capsula.latitude), longitude: Number(capsula.longitude) }}
                            />
                        </MapView>
                    ) : (
                        <View style={[styles.mapImage, { backgroundColor: '#E5E7EB', justifyContent: 'center', alignItems: 'center' }]}>
                            <MaterialIcons name="location-off" size={32} color="#9CA3AF" />
                        </View>
                    )}
                    <View style={styles.mapOverlay}>
                        <MaterialIcons name="location-on" size={16} color="#9CA3AF" />
                        <Text style={styles.mapText}>
                            Lat: {capsula.latitude?.toFixed(3)}, Lng: {capsula.longitude?.toFixed(3)}
                        </Text>
                    </View>
                </View>

                <View style={styles.quoteBox}>
                    <FontAwesome name="quote-left" size={16} color={colors.primary} style={styles.quoteIcon} />
                    <Text style={styles.quoteText}>"{capsula.description}"</Text>
                </View>

                <TouchableOpacity style={styles.btnShare} onPress={compartilharMemoria} activeOpacity={0.8}>
                    <MaterialIcons name="library-add-check" size={20} color="#FFF" />
                    <Text style={styles.btnShareText}>Compartilhar Memoria</Text>
                </TouchableOpacity>

                <Text style={styles.footerText}>DESENTERRADA EM {formatarData(capsula.data_desbloqueio)}</Text>

            </ScrollView>
        </View>
    );
}