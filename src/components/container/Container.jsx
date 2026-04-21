import React from 'react'
import LeftNav from '../nav/LeftNav';
import Nav from '../nav/Nav';
import ChatBox from '../chatBox/ChatBox';

const Container = ({children}) => {
  return (
    <div className='pageContainer'>
      <LeftNav/>
      <div className="pageContainerFlex">
        <div>
          <Nav/>
          {children}
          <ChatBox/>
        </div>
        </div>
    </div>
  )
}

export default Container