import { useState } from 'react'
import { AuthProvider } from './contexts/authContext'
import '@fontsource/roboto/300.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import './App.css'
import MainRoute from './routes/MainRoute';



function App() {

  return (
    <AuthProvider>
       <MainRoute/>
    </AuthProvider> 
  )
}

export default App
