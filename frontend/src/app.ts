import { createApp } from 'vue'
import { createPinia } from 'pinia'
import NutUI from '@nutui/nutui-taro'
import '@nutui/nutui-taro/dist/style.css'
import './app.scss'

const App = createApp({
  onShow(options: any) {
    console.log('App onShow:', options)
  },
  onLaunch() {
    console.log('App onLaunch')
  },
  onHide() {
    console.log('App onHide')
  }
})

const pinia = createPinia()
App.use(pinia)
App.use(NutUI)

export default App
