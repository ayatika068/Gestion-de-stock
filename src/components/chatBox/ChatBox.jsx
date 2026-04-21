import React, { useContext, useEffect, useRef, useState } from 'react'
import "./ChatBox.css"
import CommentIcon from '@mui/icons-material/Comment';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';
import { get, off, onValue, ref, serverTimestamp, set } from 'firebase/database';
import { rdb } from '../../services/FirebaseConfig';
import { AuthContext } from '../../contexts/authContext';

const Message = ({message,index,user}) =>{

 const scrollRef = useRef();

  useEffect(()=>{
    scrollRef.current.scrollIntoView();
  },[message]);

  return(
    <>
    {user.role === "Agent" ? (
      <div key={index} className={message.role === "Agent" ? "agentMessageContainer" : "adminMessageContainer"}>
      <div ref={scrollRef} className={message.role === "Agent" ? "agentMessage" : "adminMessage"}>
        <p>{message.message}</p>
      </div>
      <p className={message.role === "Agent" ? "agentDateText": "adminDateText"} >{new Date(message.date).toLocaleString().substring(0,11)}</p>
    </div>
    ) : (
      <div key={index} className={message.role === "Agent" ? "adminMessageContainer" : "agentMessageContainer"}>
      <div ref={scrollRef} className={message.role === "Agent" ? "agentMessage" : "adminMessage"}>
        <p>{message.message}</p>
      </div>
      <p className={message.role === "Agent" ? "adminDateText": "agentDateText"} >{new Date(message.date).toLocaleString().substring(0,11)}</p>
    </div>
    )}
    </>
    
  );
}

const ChatBox = () => { 
  const [messages,setMessages] = useState([]);
  const [message,setMessage] = useState(null);

  const {user,isOpen,setIsOpen,getOrCreateConversation,convId,setConvId} = useContext(AuthContext);

  
  useEffect(()=>{
    console.log("convId tbdl: " + convId)
  },[convId])

  const sendMessage=async(e)=>{
    e.preventDefault();

    console.log(convId)

    if (!message && !convId || convId == undefined) {
      return;
    }

    const id = Date.now();

    const data = {
      id:id,
      uid:user.uid,
      sent_by:user.userName,
      role:user.role,
      message:message,
      date:serverTimestamp()
    }

    set(ref(rdb, 'messages/' + convId + "/" + data.id), data);
    setMessage("");
  }


useEffect(() => {
  if (!convId) return;

  const messagesRef = ref(rdb, `messages/${convId}`);

  const callback = (snapshot) => {
    const data = snapshot.val();

    if (data) {
      const messagesArray = Object.entries(data)
        .map(([id, msg]) => ({
          id,
          ...msg
        }))
        .sort((a, b) => a.timestamp - b.timestamp);

        console.log(messagesArray)
      setMessages(messagesArray);
    } else {
      setMessages([]);
    }
  };

  onValue(messagesRef, callback);

  return () => {
    off(messagesRef, "value", callback);
  };
}, [convId]);




  return (
    <div className='chatBoxContainer'>
      {((user && user?.role === "Agent") || isOpen ) && (
        <div onClick={async()=> {setConvId(await getOrCreateConversation(user.uid)); setIsOpen(true)}} className={isOpen ? "iconContainerMessaging" : "iconContainer"}>
        {isOpen && (
          <>
          <div className="chatHeader">
            <h4 className='title'>ADMIN</h4>
            <div onClick={(e)=> {e.stopPropagation(); setIsOpen(false)}}>
              <CloseIcon sx={{ display: { xs: 'none', md: 'flex' }, mr: 1,color:"white",cursor:"pointer" }}/> 
            </div>
            
          </div>

          <div className="messages">
            {messages.map((m,index) => {return(
              <Message key={index} message={m} index={index} user={user} />
            )})}
          </div>

          <form onSubmit={sendMessage} className="chatBottom">
            <input value={message} onClick={(e)=> e.stopPropagation()} onChange={(e)=> {setMessage(e.target.value)}} type="text" placeholder='Message...'/>
            <button onClick={(e)=> e.stopPropagation()} disabled={!message} type='submit'>
              <SendIcon sx={{ display: { xs: 'none', md: 'flex' }, mr: 0.5,color:"#1976d2",cursor:"pointer" }}/>
            </button>
          </form>
          </>

        )}
        <center>
            <CommentIcon sx={{ display: { xs: 'none', md: 'flex' }, mr: 1,color:"white" }}/> 
        </center>
      </div>
      ) }
    </div>
  )
}

export default ChatBox;