import AsyncStorage from '@react-native-async-storage/async-storage';
import {createSessionRepository} from './sessionStore';
export const sessions=createSessionRepository(AsyncStorage);
