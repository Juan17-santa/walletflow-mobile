import AsyncStorage from '@react-native-async-storage/async-storage';

const NAME_KEY = '@walletflow/name';

export async function getUserName() {
    return AsyncStorage.getItem(NAME_KEY);
}

export async function setUserName(name: string) {
    await AsyncStorage.setItem(NAME_KEY, name.trim());
}

export async function removeUserName() {
    await AsyncStorage.removeItem(NAME_KEY);
}
