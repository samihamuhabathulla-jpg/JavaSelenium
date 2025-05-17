import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import ContactsScreen from '../screens/contacts/ContactsScreen';

const Stack = createStackNavigator();

const ContactsNavigator = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="ContactsList" 
        component={ContactsScreen}
        options={{
          headerShown: false
        }}
      />
    </Stack.Navigator>
  );
};

export default ContactsNavigator; 