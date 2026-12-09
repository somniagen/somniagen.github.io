import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/500.css'
import '@fontsource/ibm-plex-sans/600.css'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import './lib/ui/tokens.css'
import './lib/ui/global.css'
import { hydrate, mount } from 'svelte'
import App from './App.svelte'

const target = document.getElementById('app')!
// the built page ships prerendered html to pick up, the dev server does not
if (target.firstChild) hydrate(App, { target })
else mount(App, { target })
