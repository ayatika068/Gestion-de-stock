import React, { useContext, useEffect, useLayoutEffect, useState } from 'react'
import "./Login.css"
import { CircularProgress, TextField } from '@mui/material'
import { AuthContext } from '../../contexts/authContext'
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth'
import { child, get, getDatabase, ref, set } from 'firebase/database'
import { rdb } from '../../services/FirebaseConfig.js'
import { getUserData } from '../../utils/AuthUtils'
import { useNavigate } from 'react-router'

const Login = () => {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [spinner, setSpinner] = useState(false);
    const [error, setError] = useState("");
    const {user} = useContext(AuthContext);
    const navigate = useNavigate();


    const handleLogin = async(e) =>{
      e.preventDefault(); 

      const auth = getAuth();
      setSpinner(true);
      await signInWithEmailAndPassword(auth, email, password).then((userCredential) => {
          const user = userCredential.user;
          if(user){ 
            setSpinner(false);
            navigate("/");
          }

        }).catch((error) => {
          setSpinner(false);
          const errorCode = error.code;
          const errorMessage = error.message;

          if (errorCode === 'auth/wrong-password') {
            setError("Incorrect password. Please try again.");
          } else if (errorCode === 'auth/user-not-found') {
            setError("No user found with this email. Please check and try again.");
          } else if (errorCode === 'auth/invalid-email') {
            setError("Invalid email format. Please enter a valid email address.");
          } else if (errorCode === 'auth/too-many-requests') {
            setError("Too many failed login attempts. Please try again later.");
          }else if (errorCode === 'auth/network-request-failed') {
            setError("Network error. Please check your connection and try again.");
          } else if (errorCode === 'auth/invalid-credential') {
            setError("Invalid credentials. Please check your email and password.");
          }
        });
      }

  useLayoutEffect(()=>{
      if (user.uid) {
        console.log("User is logged in, navigating to dashboard...");
        navigate("/");
      }
    },[user]);

  return (
    <div className='loginPage'>
        <div className="loginPageContainer">
            <div className="loginForm">
                <h2>Login Form</h2>
                <form onSubmit={handleLogin}>
                    <TextField
                      id="filled-helperText"
                      label="Email"
                      defaultValue={email}
                      variant="filled"
                      type='email'
                      required
                      size='small'
                      className='emailInput'
                      fullWidth
                      onChange={(e)=> setEmail(e.target.value)}
                      />
                    <TextField
                      id="filled-helperText"
                      label="Password"
                      defaultValue={password}
                      variant="filled"
                      type='password'
                      required
                      size='small'
                      className='passwordInput'
                      fullWidth
                      onChange={(e)=> setPassword(e.target.value)}
                      />
                      {error && <p className='loginError'>{error}</p>}
                      
                    <button disabled={spinner} type="submit"> {spinner ? <p className='loading'>{<CircularProgress color='white' size={16} />}</p> : "Login"}</button>
                </form>
            </div>
        </div>
    </div>
  )
}

export default Login