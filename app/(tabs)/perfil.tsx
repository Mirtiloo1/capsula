import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { styles } from '@/src/styles/perfilStyles';
import { colors } from '@/assets/colors/colors';

export default function PerfilScreen() {
    const [email, setEmail] = useState('');
    const [totalCapsulas, setTotalCapsulas] = useState(0);
    const [capsulasBloqueadas, setCapsulasBloqueadas] = useState(0);

    useEffect(() => {
        const carregarUsuario = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setEmail(user.email || 'Usuário Desconhecido');

                const { data } = await supabase
                    .from('capsulas')
                    .select('status')
                    .eq('user_id', user.id);

                if (data) {
                    setTotalCapsulas(data.length);
                    setCapsulasBloqueadas(data.filter(c => c.status === 'locked').length);
                }
            }
        };
        carregarUsuario();
    }, []);

    const inicialNome = () => {
        if (!email) return '?';
        return email.charAt(0).toUpperCase();
    };

    const deslogar = async () => {
        Alert.alert('Sair da Conta', 'Tem certeza que deseja sair do TimeCapsule?', [
            { text: 'Cancelar', style: 'cancel' },
            {
                text: 'Sair',
                style: 'destructive',
                onPress: async () => {
                    await supabase.auth.signOut();
                    router.replace('/');
                }
            }
        ]);
    };


    const apagarConta = () => {
        Alert.alert(
            'Apagar Conta',
            'Esta ação é irreversível! Todas as suas cápsulas e memórias serão perdidas para sempre. Deseja continuar?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Apagar Tudo',
                    style: 'destructive',
                    onPress: () => Alert.alert('Aviso', 'Para a segurança do app, a exclusão definitiva exige configuração de Edge Functions no painel do Supabase.')
                }
            ]
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={[styles.avatar, { backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' }]}>
                    <Text style={{ color: '#FFF', fontSize: 36, fontWeight: 'bold' }}>
                        {inicialNome()}
                    </Text>
                </View>

                <Text style={styles.emailText}>{email}</Text>

                <View style={styles.badge}>
                    <Text style={styles.badgeText}>Viajante do Tempo</Text>
                </View>

                <View style={{ flexDirection: 'row', gap: 24, marginTop: 12 }}>
                    <View style={{ alignItems: 'center' }}>
                        <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#111' }}>{totalCapsulas}</Text>
                        <Text style={{ fontSize: 12, color: '#6B7280' }}>Cápsulas</Text>
                    </View>
                    <View style={{ alignItems: 'center' }}>
                        <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#111' }}>{capsulasBloqueadas}</Text>
                        <Text style={{ fontSize: 12, color: '#6B7280' }}>Trancadas</Text>
                    </View>
                    <View style={{ alignItems: 'center' }}>
                        <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#111' }}>{totalCapsulas - capsulasBloqueadas}</Text>
                        <Text style={{ fontSize: 12, color: '#6B7280' }}>Abertas</Text>
                    </View>
                </View>
            </View>

            {/* MENU DE OPÇÕES */}
            <View style={styles.menuContainer}>


                <TouchableOpacity style={styles.menuItem} onPress={deslogar} activeOpacity={0.6}>
                    <MaterialIcons name="logout" size={24} color="#6B7280" />
                    <Text style={styles.menuItemText}>Sair da Conta</Text>
                    <MaterialIcons name="chevron-right" size={24} color="#D1D5DB" />
                </TouchableOpacity>

                <TouchableOpacity style={[styles.menuItem, styles.menuItemNoBorder]} onPress={apagarConta} activeOpacity={0.6}>
                    <MaterialIcons name="delete-forever" size={24} color="#EF4444" />
                    <Text style={[styles.menuItemText, styles.menuItemDangerText]}>Apagar Conta</Text>
                    <MaterialIcons name="chevron-right" size={24} color="#EF4444" />
                </TouchableOpacity>

            </View>
        </View>
    );
}