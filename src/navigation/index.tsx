import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { AddTaskScreen } from '../screens/AddTaskScreen';
import { TaskListScreen } from '../screens/TaskListScreen';
import { RootStackParamList } from '../types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const Navigation = () => {
  return (
    <Stack.Navigator
      initialRouteName="TaskList"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="TaskList" component={TaskListScreen} />
      <Stack.Screen name="AddTask" component={AddTaskScreen} />
      <Stack.Screen name="EditTask" component={AddTaskScreen} />
    </Stack.Navigator>
  );
};
export type NavigationRef = React.RefObject<any>;
