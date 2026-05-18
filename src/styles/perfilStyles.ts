import { StyleSheet } from 'react-native';
import { colors } from '@/assets/colors/colors';

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F3F4F6', 
        paddingHorizontal: 20,
    },
    header: {
        marginTop: 60,
        marginBottom: 40,
        alignItems: 'center',
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        marginBottom: 16,
        borderWidth: 3,
        borderColor: colors.primary,
    },
    emailText: {
        fontSize: 18,
        fontFamily: 'Inter-SemiBold',
        color: '#111827',
    },
    badge: {
        backgroundColor: '#E5E7EB',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
        marginTop: 8,
    },
    badgeText: {
        fontSize: 12,
        color: '#4B5563',
        fontFamily: 'Inter-SemiBold',
        textTransform: 'uppercase',
    },
    menuContainer: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    menuItemNoBorder: {
        borderBottomWidth: 0,
    },
    menuItemText: {
        flex: 1,
        fontSize: 16,
        fontFamily: 'Inter-Regular',
        color: '#111827',
        marginLeft: 16,
    },
    menuItemDangerText: {
        color: '#EF4444',
        fontFamily: 'Inter-SemiBold',
    },
});