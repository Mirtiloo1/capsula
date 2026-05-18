import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { styles } from '@/src/styles/indexStyles';
import { MaterialIcons } from '@expo/vector-icons';
import { colors } from '@/assets/colors/colors'; 
import { supabase } from '@/lib/supabase';
import { router } from 'expo-router';

export default function LoginScreen() {
    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    async function loginEmail() {
        const emailFormatado = email.trim();
        if (!emailFormatado || !password) {
            Alert.alert('Atenção', 'Preencha e-mail e senha para entrar.');
            return;
        }
        
        setLoading(true);
        const { error } = await supabase.auth.signInWithPassword({ email: emailFormatado, password });
        
        if (error) {
            let msgFormatada = 'Ocorreu um erro inesperado. Tente novamente mais tarde.';

            if (error.message.includes('Invalid login credentials')) {
                msgFormatada = 'E-mail ou senha incorretos. Você tem certeza que já criou sua conta?';
            } else if (error.message.includes('Email not confirmed')) {
                msgFormatada = 'Sua conta existe, mas você precisa confirmar o e-mail primeiro!';
            } else if (error.message.includes('Network request failed')) {
                msgFormatada = 'Parece que você está sem internet. Verifique sua conexão.';
            }

            Alert.alert('Ops, algo deu errado!', msgFormatada);
        } else {
            router.replace('/(tabs)/home'); 
        }
        setLoading(false);
    }

    async function cadastroEmail() {
        const emailFormatado = email.trim();
        if (!emailFormatado || !password) {
            Alert.alert('Atenção', 'Preencha e-mail e senha para cadastrar.');
            return;
        }

        setLoading(true);
        const { error } = await supabase.auth.signUp({ email: emailFormatado, password });
        
        if (error) {
            Alert.alert('Erro no Cadastro', error.message);
        } else {
            Alert.alert('Sucesso!', 'Sua conta foi criada. Você já pode entrar!');
        }
        setLoading(false);
    }

  return (
    <View style={styles.container}>
      <View style={styles.containerTopo}>
        <Text style={styles.title}>TimeCapsule</Text>
        <Text style={styles.subtitle}>Guarde momentos. Viva o presente.</Text>
      </View>

        <View style={styles.containerInputs}>
            <View style={styles.containerEmail}>
            <Text style={styles.label}>E-mail</Text>

            <View style={styles.inputIcon}>
                <TextInput 
                    placeholder="seu@email.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    style={styles.input}
                    value={email}
                    onChangeText={setEmail}
                />
                <MaterialIcons name="person-outline" size={24} color={colors.neutral} style={styles.icon}/>
            </View>

        </View>  
        <View style={styles.containerSenha}>
            <Text style={styles.label}>Senha</Text>

           <View style={styles.inputIcon}>
                <MaterialIcons name="lock-outline" size={24} color={colors.neutral} style={styles.icon}/>
                
                <TextInput 
                    placeholder="••••••••••"
                    secureTextEntry={!mostrarSenha}
                    style={styles.inputSenha}
                    value={password}
                    onChangeText={setPassword}
                />
                
                <TouchableOpacity 
                    style={styles.iconRight} 
                    onPress={() => setMostrarSenha(!mostrarSenha)}
                    activeOpacity={0.8}
                >
                    <MaterialIcons 
                        name={mostrarSenha ? "visibility" : "visibility-off"} 
                        size={24} 
                        color={colors.neutral}
                    />
                </TouchableOpacity>
           </View>

            <TouchableOpacity>
                <Text style={styles.esqueceuSenha}>Esqueceu sua senha?</Text>
            </TouchableOpacity>
        </View>
        </View>

        <View style={styles.containerLoginRegistro}>
            <TouchableOpacity 
                style={styles.btnEntrar} 
                onPress={loginEmail}
                disabled={loading}
            >
                {loading ? (
                    <ActivityIndicator color="#FFF" /> 
                ) : (
                    <Text style={styles.txtEntrar}>Entrar</Text>
                )}
            </TouchableOpacity>

            <TouchableOpacity 
                style={styles.btnRegistro} 
                onPress={cadastroEmail}
                disabled={loading}
            >
                <Text style={styles.txtRegistro}>Criar Nova Conta</Text>
            </TouchableOpacity>
        </View>
    </View>
  );
}