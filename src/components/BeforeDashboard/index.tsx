import React from 'react'

import './index.scss'

const baseClass = 'before-dashboard'

/** Welcome panel at the top of the Dakshakala studio admin */
const BeforeDashboard: React.FC = () => {
  return (
    <div className={baseClass}>
      <h4>Welcome to the Dakshakala studio admin</h4>
      <ul className={`${baseClass}__instructions`}>
        <li>Add a class under Academy → Classes &amp; workshops, then add its dates under Batches.</li>
        <li>Add masters, art forms, artworks and materials; untick “Show on the website” to hide one.</li>
        <li>Students, enrolments and orders are under People and Store.</li>
      </ul>
    </div>
  )
}

export default BeforeDashboard
