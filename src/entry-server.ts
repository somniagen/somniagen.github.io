import { render } from 'svelte/server'
import App from './App.svelte'

export const prerender = () => render(App)
