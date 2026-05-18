import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ImageBackground, Alert, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { BlurView } from 'expo-blur';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { colors } from '@/assets/colors/colors';
import { styles } from '@/src/styles/criarStyles';
import { supabase } from '@/lib/supabase';
import { router } from 'expo-router';
import * as FileSystem from 'expo-file-system/legacy';
import { decode } from 'base64-arraybuffer';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TelaCriarCapsula() {
    const insets = useSafeAreaInsets();
    const [titulo, setTitulo] = useState('');
    const [descricao, setDescricao] = useState('');
    const [tempoAbertura, setTempoAbertura] = useState(1);
    const [imagemUri, setImagemUri] = useState<string | null>(null);
    const [coordenadas, setCoordenadas] = useState<{ lat: number, lng: number } | null>(null);
    const [carregando, setCarregando] = useState(false);

    useEffect(() => {
        pegarLocalizacaoAtual();
    }, []);

    const pegarLocalizacaoAtual = async () => {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Atenção', 'Precisamos do seu GPS para enterrar a cápsula no lugar certo!');
            return;
        }

        const localizacao = await Location.getCurrentPositionAsync({});
        setCoordenadas({
            lat: localizacao.coords.latitude,
            lng: localizacao.coords.longitude
        });
    };

    const tirarFoto = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Ops!', 'Precisamos de permissão para usar sua câmera.');
            return;
        }

        const resultado = await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            quality: 0.7,
        });

        if (!resultado.canceled) {
            setImagemUri(resultado.assets[0].uri);
        }
    };

    const escolherDaGaleria = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Ops!', 'Precisamos de permissão para acessar suas fotos.');
            return;
        }

        const resultado = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            quality: 0.7,
        });

        if (!resultado.canceled) {
            setImagemUri(resultado.assets[0].uri);
        }
    };

    const salvarMemoria = async () => {
        if (!titulo.trim()) {
            Alert.alert('Faltou o título!', 'Dá um nome pra sua memória antes de enterrar.');
            return;
        }

        if (!descricao.trim()) {
            Alert.alert('Faltou a descrição!', 'Conta um pouco sobre esse momento.');
            return;
        }

        if (!imagemUri) {
            Alert.alert('Faltou a foto!', 'Adicione uma foto para a cápsula.');
            return;
        }

        if (!coordenadas) {
            Alert.alert('GPS não encontrado', 'Aguarde o GPS localizar você antes de salvar.');
            return;
        }

        setCarregando(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('Você precisa estar logado para criar uma cápsula.');

            const base64 = await FileSystem.readAsStringAsync(imagemUri, {
                encoding: 'base64'
            });

            const extensao = imagemUri.split('.').pop() || 'jpg';
            const nomeArquivo = `${user.id}/${Date.now()}.${extensao}`;

            const { error: erroUpload } = await supabase.storage
                .from('capsula-fotos')
                .upload(nomeArquivo, decode(base64), {
                    contentType: `image/${extensao === 'jpg' ? 'jpeg' : extensao}`
                });

            if (erroUpload) throw erroUpload;

            const { data: urlPublica } = supabase.storage
                .from('capsula-fotos')
                .getPublicUrl(nomeArquivo);

            const dataFutura = new Date();
            dataFutura.setFullYear(dataFutura.getFullYear() + tempoAbertura);

            const { error: erroBanco } = await supabase
                .from('capsulas')
                .insert({
                user_id: user.id,
                titulo: titulo.trim(),
                description: descricao.trim(),
                foto_url: urlPublica.publicUrl,
                latitude: coordenadas.lat,
                longitude: coordenadas.lng,
                data_desbloqueio: dataFutura.toISOString(),
                criar_em: new Date().toISOString(),
                status: 'locked'
            });
            if (erroBanco) throw erroBanco;

            Alert.alert(
                'Sucesso!',
                'Sua memória foi enterrada com sucesso. Nos vemos no futuro!',
                [{ text: 'OK', onPress: () => router.replace('/(tabs)/home') }]
            );

        } catch (erro: any) {
            console.log('Erro ao salvar:', erro);
            Alert.alert('Erro ao Salvar', erro.message || 'Algo deu errado. Tenta de novo!');
        } finally {
            setCarregando(false);
        }
    };

    return (
        <ImageBackground
            source={{ uri: imagemUri || 'https://images.unsplash.com/photo-1517685352821-92cf88aee5a5?q=80&w=1000&auto=format&fit=crop' }}
            style={styles.container}
            blurRadius={imagemUri ? 0 : 10}
        >
            <View style={styles.overlay}>

                <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                    <MaterialIcons name="chevron-left" size={32} color="#FFF" />
                </TouchableOpacity>

                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.bottomSheetContainer}
                >
                    <BlurView intensity={80} tint="light" style={[styles.bottomSheet, { paddingBottom: insets.bottom + 12 }]}>
                        <View style={styles.dragHandle} />

                        <Text style={styles.title}>Enterrar Cápsula</Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Título da Memória"
                            placeholderTextColor="#6B7280"
                            value={titulo}
                            onChangeText={setTitulo}
                            maxLength={50}
                        />

                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Descreva este momento..."
                            placeholderTextColor="#6B7280"
                            multiline
                            numberOfLines={3}
                            value={descricao}
                            onChangeText={setDescricao}
                            maxLength={300}
                        />

                        <Text style={styles.label}>Abrir daqui a:</Text>
                        <View style={styles.tempoContainer}>
                            {[1, 3, 5].map((ano) => (
                                <TouchableOpacity
                                    key={ano}
                                    style={[styles.tempoBtn, tempoAbertura === ano && styles.tempoBtnAtivo]}
                                    onPress={() => setTempoAbertura(ano)}
                                >
                                    <Text style={[styles.tempoTxt, tempoAbertura === ano && styles.tempoTxtAtivo]}>
                                        {ano} {ano === 1 ? 'Ano' : 'Anos'}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <View style={styles.locationBox}>
                            <MaterialIcons name="location-on" size={20} color={colors.primary} />
                            <Text style={styles.locationText}>
                                {coordenadas
                                    ? `Lat: ${coordenadas.lat.toFixed(3)}, Lng: ${coordenadas.lng.toFixed(3)}`
                                    : 'Buscando GPS...'}
                            </Text>
                            {coordenadas && <MaterialIcons name="check-circle-outline" size={20} color={colors.primary} />}
                        </View>

                        <View style={styles.actionButtons}>
                            <TouchableOpacity style={styles.btnMedia} onPress={tirarFoto}>
                                <MaterialIcons name="photo-camera" size={24} color="#FFF" />
                                <Text style={styles.btnMediaTxt}>Tirar Foto</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.btnMedia} onPress={escolherDaGaleria}>
                                <MaterialIcons name="photo-library" size={24} color="#FFF" />
                                <Text style={styles.btnMediaTxt}>Galeria</Text>
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={styles.btnSubmit}
                            onPress={salvarMemoria}
                            disabled={carregando}
                        >
                            {carregando ? (
                                <ActivityIndicator color="#FFF" />
                            ) : (
                                <Text style={styles.btnSubmitTxt}>Salvar Memória</Text>
                            )}
                        </TouchableOpacity>

                    </BlurView>
                </KeyboardAvoidingView>
            </View>
        </ImageBackground>
    );
}