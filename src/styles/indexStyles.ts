import { colors } from '@/assets/colors/colors'; 
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    marginTop: 40,
    backgroundColor: colors.background,
    gap: 30
  },
  containerTopo: {
    alignItems: 'center'
  },
  title: {
    color: colors.neutral, 
    fontFamily: 'Inter-Bold', 
    fontSize: 32,
    marginBottom: 8,
  },
  subtitle: {
    color: colors.txt_body,
    fontFamily: 'Inter-Regular',
    fontSize: 16,
  },
containerInputs: {
    flexDirection: 'column',
    gap: 24
  },
  containerEmail: {
    gap: 8,
  },
  containerSenha: {
    gap: 8,
  },
  label: {
    fontFamily: 'Inter-SemiBold',
    color: colors.neutral,
  },
  inputIcon: {
    position: 'relative',
    justifyContent: 'center',
  },
  input: {
    backgroundColor: '#f1f1f1',
    height: 50,
    borderRadius: 8,
    paddingRight: 16,
    paddingLeft: 44,
    fontFamily: 'Inter-Regular',
    color: colors.neutral,
  },
  icon: {
    position: 'absolute',
    left: 12,
    top: 13,
    zIndex: 1, 
  },
  inputSenha: {
    backgroundColor: '#f1f1f1',
    height: 50,
    borderRadius: 8,
    paddingLeft: 44,
    paddingRight: 44,
    fontFamily: 'Inter-Regular',
    color: colors.neutral,
  },
  iconRight: {
    position: 'absolute',
    right: 12,
    top: 13,
    zIndex: 1,
  },
  esqueceuSenha: {
    color: colors.txt_body,
    fontFamily: 'Inter-SemiBold',
    textAlign: 'right',
    marginTop: 4,
  },
  containerLoginRegistro: {
    alignItems: "center",
    flexDirection: 'column',
    gap: 26
  },
  btnEntrar: {
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primary,
    width: '100%',
    borderRadius: 8
  },
  txtEntrar: {
    fontSize: 20,
    fontFamily: 'Inter-SemiBold',
    color: 'white'
  },
  btnRegistro: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  txtRegistro: {
    fontSize: 20,
    fontFamily: 'Inter-SemiBold',
    color: colors.primary
  }
});