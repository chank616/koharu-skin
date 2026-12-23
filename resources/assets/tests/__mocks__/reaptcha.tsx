import React from 'react'
import type { Props as ReaptchaProps } from 'reaptcha'

class Reaptcha extends React.Component<ReaptchaProps, {}> {
  execute() {
    this.props.onVerify('token')
  }

  reset() {}

  render() {
    return <></>
  }
}

export default Reaptcha
