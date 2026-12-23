import * as React from 'react'
import * as ReactDOM from 'react-dom'
import { createRoot, hydrateRoot } from 'react-dom/client'
import $ from 'jquery'
import 'admin-lte'
import { getExtraData } from '../extra'
import '../i18n'
import { get, post, put, del } from '../net'
import { showModal, toast } from '../notify'

// Classic scripts injected through Hook run before the browser starts modules.
blessing.extra = getExtraData()
blessing.fetch = { get, post, put, del }
blessing.notify = { showModal, toast }
Object.assign(window, {
  React,
  ReactDOM: { ...ReactDOM, createRoot, hydrateRoot },
  $,
})
