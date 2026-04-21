import React, { useEffect, useState } from 'react'
import "./Register.css"
import { FormControl, InputLabel, MenuItem, Select, TextField } from '@mui/material'
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import { rdb } from '../../services/FirebaseConfig.js';
import { ref, set, update } from 'firebase/database';


const Register = ({ modify = false, agent,setUpdatedSign}) => {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [password2, setPassword2] = useState("")
    const [userName, setUserName] = useState("")
    const [role, setRole] = useState("")
    const [phone, setPhone] = useState("")
    const [adresse, setAdresse] = useState("")
    const [error, setError] = useState("");


    const saveUserData = async (email, userName, role,uid) => {
        const userData = {
            uid:uid,
            email: email,
            userName: userName,
            role: role
        };

        try{
            set(ref(rdb, 'users/' + userData.uid), userData);
        }catch(error){
            console.error("Error saving user data:", error);
        }
    }
    
    const handleRegister = async (e) =>{
        e.preventDefault();

        const auth = getAuth();

        if (password !== password2) {
            setError("Passwords do not match");
            return;
        }

        await createUserWithEmailAndPassword(auth, email, password).then(async (userCredential) => {
            const user = userCredential.user;
            await saveUserData(email, userName, role, user.uid);
        }).catch((error) => {
          const errorCode = error.code;
          const errorMessage = error.message;
          setError(errorMessage);
        });
    }

    const handleUpdateRegister = async(e)=>{
        e.preventDefault();

        const userData = {
            userName: userName,
            role: role,
            phone: phone,
            adresse: adresse
        };

        update(ref(rdb, 'users/' + agent?.uid), userData).then(() => {
            console.log("Data updated successfully");
            setUpdatedSign(true);
        }).catch((error) => {
            console.error(error);
        });
    }

    useEffect(()=>{
        if (modify) {
            console.log(agent);
            setUserName(agent?.userName);
            setRole(agent?.role);
            setPhone(agent?.phone);
            setAdresse(agent?.adresse);
        }
    },[modify])

  return (
    <div className='registerPage'>
        <div className="registerPageContainer">
            <div className="registerForm">
                <h2>Agents/Admins Form</h2>
                <form onSubmit={modify ? handleUpdateRegister : handleRegister}>
                    <TextField
                      id="filled-helperText"
                      label="Username"
                      defaultValue={userName}
                      variant="filled"
                      type='text'
                      required
                      size='small'
                      className='emailInput'
                      fullWidth
                      onChange={(e)=> setUserName(e.target.value)}
                      />
                    {modify === true && (
                        <>
                        <TextField
                      id="filled-helperText"
                      label="Telephone"
                      defaultValue={phone}
                      variant="filled"
                      type='text'
                      required
                      size='small'
                      className='emailInput'
                      fullWidth
                      onChange={(e)=> setPhone(e.target.value)}
                      />
                      <TextField
                      id="filled-helperText"
                      label="Adresse"
                      defaultValue={adresse}
                      variant="filled"
                      type='text'
                      required
                      size='small'
                      className='emailInput'
                      fullWidth
                      onChange={(e)=> setAdresse(e.target.value)}
                      />
                        </>
                    )}
                    {modify === false && (
                        <>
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
                      <TextField
                      id="filled-helperText"
                      label="Repeat Password"
                      defaultValue={password2}
                      variant="filled"
                      type='password'
                      required
                      size='small'
                      className='passwordInput'
                      fullWidth
                      onChange={(e)=> setPassword2(e.target.value)}
                      />
                        </>
                    )}

                      <FormControl fullWidth variant="standard" sx={{ minWidth: 120 ,backgroundColor:"rgba(0, 0, 0, 0.06)" }}>
                        <InputLabel sx={{paddingLeft:"12px"}} id="demo-simple-select-standard-label">Role</InputLabel>
                            <Select
                              labelId="demo-simple-select-standard-label" 
                              id="demo-simple-select-standard"
                              value={role}
                              onChange={(e) => setRole(e.target.value)}
                              label="Role"
                            >
                                <MenuItem value={"Admin"}>Admin</MenuItem>
                                <MenuItem value={"Agent"}>Agent</MenuItem>
                            </Select>
                      </FormControl>

                    <button type="submit">Sauvgarder</button>
                </form>
            </div>
        </div>
    </div>
  )
}

export default Register